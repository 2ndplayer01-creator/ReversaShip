const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { available, execute, spawnTracked } = require('./process.cjs');
const { recordedDelivery } = require('./delivery-receipt.cjs');
const { assertPublishTree } = require('./git-hygiene.cjs');
const { FirstPublication } = require('./github-first.cjs');
const { Repositories } = require('./github-repositories.cjs');
const { inspectLocal } = require('./github-local.cjs');

function parseRemote(text) {
  const raw = text.trim();
  const url = raw.startsWith('git@') ? raw.replace(/^git@([^:]+):/, 'https://$1/') : raw.replace(/^ssh:\/\/git@/, 'https://');
  try {
    const address = new URL(url);
    const [owner, repository, ...extra] = address.pathname.replace(/^\//, '').replace(/\.git\/?$/, '').replace(/\/$/, '').split('/');
    if (!/^https?:$/.test(address.protocol) || extra.length || !/^[\w.-]+$/.test(owner || '') || !/^[\w.-]+$/.test(repository || '')) return null;
    return { host: address.hostname.toLowerCase(), owner, repository, url: 'https://' + address.hostname + '/' + owner + '/' + repository + '.git' };
  } catch { return null; }
}

function pickAccount(accounts, target, saved) {
  const usable = accounts.filter(account => account.push);
  if (saved && usable.some(account => account.id === saved)) return saved;
  const owners = usable.filter(account => account.login.toLowerCase() === target.owner.toLowerCase());
  if (owners.length === 1) return owners[0].id;
  return usable.length === 1 ? usable[0].id : null;
}

class GitHub {
  constructor(store, notify) {
    this.store = store;
    this.notify = notify;
    this.processes = new Map();
    this.first = new FirstPublication(this);
    this.repositories = new Repositories(this);
  }

  async binary() {
    if (process.platform !== 'win32') return available('gh');
    const bundled = path.join(__dirname, 'bin', 'gh.exe');
    if (await fs.access(bundled).then(() => true, () => false)) return bundled;
    return available('gh', ['C:\\Program Files\\GitHub CLI\\gh.exe']);
  }

  async git(project, args) {
    if (!project.folder) throw Error('Vincule a pasta do projeto neste computador.');
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
    return execute(await available('git'), args, { cwd: project.folder, env, windowsHide: true, timeout: 10000, maxBuffer: args[0] === 'ls-tree' ? 24 * 1024 * 1024 : 1024 * 1024 });
  }

  env(account) {
    const env = { ...process.env, GH_CONFIG_DIR: path.join(this.store.folder, 'github', account.id), GH_NO_UPDATE_NOTIFIER: '1' };
    for (const field of Object.keys(env)) {
      if (/^(?:GH|GITHUB)_(?:ENTERPRISE_TOKEN|TOKEN|HOST|PROMPT_DISABLED|DEBUG)$/i.test(field) || /^GIT_/i.test(field)) delete env[field];
    }
    return env;
  }

  async api(account, endpoint, fields = []) {
    try {
      const { stdout } = await execute(await this.binary(), ['api', '--hostname', account.host, endpoint, ...fields], {
        env: { ...this.env(account), GH_PROMPT_DISABLED: '1' }, windowsHide: true, timeout: 20000
      });
      return stdout.trim() ? JSON.parse(stdout) : null;
    } catch (error) {
      const status = Number(error.stderr?.match(/\(HTTP (\d{3})\)/)?.[1]);
      const message = {
        401: 'O GitHub recusou a autenticação desta conta.',
        403: 'O GitHub negou a operação. Confira as permissões desta conta ou o limite de consultas.',
        404: 'O GitHub não confirmou o acesso ao recurso (404).',
        422: 'O GitHub recusou a criação. O nome pode estar ocupado ou ser inválido.',
        429: 'O limite de consultas do GitHub foi atingido. Tente mais tarde.'
      }[status] || 'Não foi possível confirmar a resposta do GitHub. Verifique a conexão e consulte o destino novamente.';
      throw Object.assign(Error(message), { status });
    }
  }

  async verifyLogin(account) {
    const user = await this.api(account, '/user');
    if (!user?.login || user.login.toLowerCase() !== account.login.toLowerCase()) {
      throw Error('A conta autenticada difere da selecionada. Confira a conta GitHub deste projeto.');
    }
    return user;
  }

  async connect(host = 'github.com') {
    if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(host)) throw Error('Informe um domínio GitHub válido.');
    const account = { id: randomUUID(), host: host.toLowerCase() };
    const binary = await this.binary();
    await fs.mkdir(this.env(account).GH_CONFIG_DIR, { recursive: true });
    const child = spawnTracked(binary, ['auth', 'login', '--hostname', account.host, '--git-protocol', 'https', '--web'], {
      env: this.env(account), stdio: ['pipe', 'pipe', 'pipe']
    });
    const pending = { host: account.host, code: null };
    this.processes.set(account.id, pending);
    child.stdin.on('error', () => {});
    let progress = '';
    let opened = false;
    const output = chunk => {
      progress = (progress + chunk.toString('utf8')).slice(-3000);
      const code = progress.match(/\b[A-Z0-9]{4}-[A-Z0-9]{4}\b/)?.[0];
      if (code && !opened) {
        opened = true;
        pending.code = code;
        this.notify({ kind: 'github-code', id: account.id, host: account.host, code });
        child.stdin.write('\n');
      }
    };
    child.stdout.on('data', output);
    child.stderr.on('data', output);
    child.once('error', () => this.notify({ kind: 'github-error', id: account.id, message: 'O GitHub CLI não conseguiu iniciar.' }));
    child.once('close', async status => {
      this.processes.delete(account.id);
      try {
        if (status !== 0) throw Error('O login no GitHub não foi concluído.');
        const user = await this.api(account, '/user');
        if (!user.login) throw Error('O GitHub não devolveu o usuário autenticado.');
        const same = Object.values(this.store.data.accounts).find(other => other.type === 'github' && other.host === account.host && other.login === user.login);
        const saved = same ? { ...same, id: account.id } : { ...account, type: 'github', login: user.login, name: user.login };
        if (same) {
          delete this.store.data.accounts[same.id];
          for (const project of Object.values(this.store.data.projects)) if (project.github === same.id) project.github = saved.id;
        }
        this.store.data.accounts[saved.id] = saved;
        await this.store.save();
        this.notify({ kind: 'github-linked', account: saved });
      } catch (error) {
        this.notify({ kind: 'github-error', id: account.id, message: error.message });
      }
    });
    return { id: account.id };
  }

  accounts() {
    return Object.values(this.store.data.accounts).filter(account => account.type === 'github' && !account.disconnected)
      .map(({ id, host, login, name, type }) => ({ id, host, login, name, type }));
  }

  deviceLogin(id) {
    const pending = this.processes.get(id);
    if (!pending?.code) throw Error('Este código do GitHub expirou. Comece a vinculação novamente.');
    return pending;
  }

  async target(project) {
    try {
      const { stdout } = await this.git(project, ['remote', 'get-url', '--push', '--all', 'origin']);
      if (stdout.trim().includes('\n')) return null;
      return parseRemote(stdout);
    } catch { return null; }
  }

  async inspect(project) {
    const [info,local] = await Promise.all([this.publicationInfo(project),inspectLocal(this,project)]);
    return {...info,local};
  }

  async publicationInfo(project) {
    const target = await this.target(project);
    if (target && project.githubFirstCommit) {
      return { target: null, suggested: project.github || null, accounts: this.accounts(),
        initial: { state: 'blocked', message: 'Surgiu um origin durante a preparação do envio de um commit específico. Confira o destino antes de prosseguir.' } };
    }
    if (!target) return { target: null, suggested: project.github || null, accounts: this.accounts(),
      initial: await this.first.local(project) };
    const revision = await this.revision(project).catch(() => null);
    const accounts = await Promise.all(this.accounts().filter(account => account.host === target.host).map(async account => {
      try {
        await this.verifyLogin(account);
        const repo = await this.api(account, '/repos/' + target.owner + '/' + target.repository);
        const verifiedName = repo.full_name?.toLowerCase() === (target.owner + '/' + target.repository).toLowerCase();
        const repositoryVisibility = verifiedName && typeof repo.private === 'boolean' ? (repo.private ? 'private' : 'public') : null;
        return { ...account, push: repo.permissions?.push === true, repositoryVisibility };
      } catch (error) { return { ...account, push: false, reason: error.message }; }
    }));
    const suggested = project.github ? accounts.find(a => a.id === project.github && a.push)?.id || null : pickAccount(accounts, target);
    return { target, revision, suggested, accounts };
  }

  async revision(project) {
    const branch = (await this.git(project, ['branch', '--show-current'])).stdout.trim();
    if (!branch) throw Error('Selecione uma branch antes de enviar as alterações.');
    const commit = (await this.git(project, ['rev-parse', '--verify', 'refs/heads/' + branch + '^{commit}'])).stdout.trim();
    return { branch, commit };
  }

  async select(project, id) {
    if (id && !this.accounts().some(account => account.id === id)) throw Error('Escolha uma conta GitHub vinculada.');
    let changed=false;
    await this.store.save(data => {
      const current=data.projects[project.key];
      if (id && !data.accounts[id]) throw Error('Escolha uma conta GitHub vinculada.');
      if (current.github !== id) {
        changed=true;
        delete current.githubDestination;
      }
      current.github=id || null;
      current.githubAsked=true;
    });
    if (changed) this.first.forget(project);
  }

  async repositoryIdentity(project) {
    const inspected = await this.publicationInfo(project);
    const selected = project.github || inspected.suggested;
    const account = inspected.accounts.find(item => item.id === selected && item.push);
    if (!account || !inspected.target) return null;
    return { account, target: inspected.target };
  }

  async pushTarget(project) {
    if (project.githubFirstCommit || !await this.target(project)) throw Error('Prepare o primeiro envio privado em GitHub do projeto. Escolha a versão local e confirme o destino nessa janela.');
    const identity = await this.repositoryIdentity(project);
    if (!identity) throw Error('Escolha uma conta GitHub com permissão de escrita para o repositório.');
    const { account, target } = identity;
    return { account, target, ...await this.revision(project) };
  }

  async push(project, expected) {
    const { account, target, branch, commit } = await this.pushTarget(project);
    if (expected?.account !== account.id || expected.url !== target.url || expected.branch !== branch || expected.commit !== commit) {
      throw Error('A conta, o repositório, a branch ou o commit mudou desde a solicitação. Confira e confirme o envio novamente.');
    }
    return this.transport(project, account, target, { branch, commit }, true);
  }

  async transport(project, account, target, revision, record=false) {
    if (revision) await assertPublishTree(args => this.git(project,args), revision.commit);
    const [resolved, pushRules] = await Promise.all([
      this.git(project, ['ls-remote', '--get-url', target.url]),
      this.git(project, ['config', '--null', '--get-regexp', '^url\\..*\\.pushinsteadof$']).catch(error => {
        if (error.code === 1 && !error.stderr) return { stdout: '' };
        throw error;
      })
    ]);
    const redirectsPush = pushRules.stdout.split('\0').filter(Boolean)
      .some(rule => target.url.startsWith(rule.slice(rule.indexOf('\n') + 1)));
    if (resolved.stdout.trim() !== target.url || redirectsPush) {
      throw Error('A configuração do Git redireciona o destino aprovado. Confira o remoto antes de enviar.');
    }
    const binary = await this.binary();
    const helper = '!' + "'" + binary.replaceAll('\\', '/').replaceAll("'", "'\\''") + "'" + ' auth git-credential';
    const options = ['-c', 'credential.helper=', '-c', 'credential.helper=' + helper, '-c', 'http.followRedirects=false',
      '-c', 'http.extraHeader=', '-c', 'credential.interactive=false'];
    const ref = revision && 'refs/heads/' + revision.branch;
    const run=async (readback=false)=>{
    const args = readback ? ['ls-remote','--refs',target.url,ref] : revision ? ['push', '--no-follow-tags', '--recurse-submodules=no',
      ...(revision.first ? ['--force-with-lease=' + ref + ':'] : []), target.url, revision.commit + ':' + ref]
      : ['ls-remote', target.url];
      const { stdout } = await execute(gitBinary, [...options, ...args], {
        cwd: project.folder, env: { ...this.env(account), GH_PROMPT_DISABLED: '1', GIT_TERMINAL_PROMPT: '0',
          GIT_NO_REPLACE_OBJECTS: '1' }, windowsHide: true, timeout: revision && !readback ? 120000 : 20000
      });
      if (!revision) return { empty: !stdout.trim() };
      if (readback && stdout.trim() !== revision.commit + '\t' + ref) return null;
      return { account: account.login, branch: revision.branch, commit: revision.commit, output: target.url + ' · ' + ref + ' · ' + revision.commit };
    };
    const gitBinary=await available('git');
    if (record) {
      return recordedDelivery({project,slot:'githubTransfer',
        identity:{account:account.id,url:target.url,branch:revision.branch,commit:revision.commit},
        save:()=>this.store.save(),send:()=>run(),readback:()=>run(true)});
    }
    try { return await run(); }
    catch {
      throw Error(revision ? 'O Git não confirmou o envio. Verifique o destino antes de repetir.' :
        'Não foi possível conferir as branches e tags do destino com esta conta. O envio está bloqueado.');
    }
  }
}

module.exports = { GitHub, parseRemote, pickAccount };
