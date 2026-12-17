const path = require('node:path');
const { randomUUID } = require('node:crypto');

const changed = 'Os dados mudaram ou a confirmação expirou. Verifique o destino novamente.';
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
const blocked = message => ({ state: 'blocked', message });

// A first publication never infers a source from HEAD or changes the checkout.
// A short-lived, single-use decision binds the next action to a specific project.
class FirstPublication {
  constructor(github) {
    this.github = github;
    this.decisions = new WeakMap();
  }

  forget(project) {
    this.decisions.delete(project);
  }

  async local(project) {
    const git = args => this.github.git(project, args);
    try {
      const top = (await git(['rev-parse', '--show-toplevel'])).stdout.trim();
      if (!top || path.relative(project.folder, top)) return blocked('A pasta faz parte de outro repositório Git. Abra a raiz do projeto.');
      if ((await git(['remote'])).stdout.split(/\r?\n/).includes('origin')) {
        return blocked('O origin já existe, mas não foi possível identificar um único destino GitHub. Confira o remoto.');
      }
      const refs = await git(['--no-replace-objects', 'for-each-ref', '--format=%(refname:lstrip=2)%09%(objectname)%09%(parent)', 'refs/heads/']);
      const candidates = refs.stdout.split(/\r?\n/).flatMap(line => {
        const [source, commit, parents] = line.split('\t');
        return source && /^[a-f0-9]{40}$/.test(commit) && parents === '' ? [{ source, commit }] : [];
      });
      const saved = project.githubDestination;
      const pinned = project.githubFirstCommit;
      const permitted = pinned ? candidates.filter(item => item.commit === pinned) : candidates;
      if (pinned && !permitted.length) return blocked('O commit definido para o primeiro envio não está mais disponível nas branches locais. Confira a versão aprovada.');
      return { folder: project.folder, candidates: permitted, pinned,
        repository: saved && saved.account === project.github ? saved.repository : '' };
    } catch {
      return blocked('Escolha a conta agora. A preparação do envio fica disponível quando a pasta tiver um repositório Git local acessível.');
    }
  }

  async context(project, input) {
    const account = this.github.accounts().find(a => a.id === project.github && a.id === input.account);
    if (!account || !same(input.owner, account.login) || !same(input.host, account.host)) throw Error('Confira e salve a conta proprietária do projeto.');
    const repository = input.repository;
    if (typeof repository !== 'string' || !/^[\w.-]{1,100}$/.test(repository) || /^\.{1,2}$|\.git$/i.test(repository)) {
      throw Error('Informe apenas o nome do repositório, sem o proprietário, barras ou a extensão .git.');
    }
    const local = await this.local(project);
    if (local.state === 'blocked') throw Error(local.message);
    const user = await this.github.verifyLogin(account);
    if (!Number.isSafeInteger(user.id) || user.id <= 0) throw Error('O GitHub não confirmou o proprietário da conta.');
    const owner = account.login;
    const target = { host: account.host, owner, repository, url: 'https://' + account.host + '/' + owner + '/' + repository + '.git' };
    return { project, account, local, target, ownerId: user.id, endpoint: '/repos/' + owner + '/' + repository };
  }

  validRepo(ctx, repo) {
    return repo?.owner?.id === ctx.ownerId && same(repo.owner.login, ctx.target.owner) &&
      same(repo.name, ctx.target.repository) && Number.isSafeInteger(repo.id) && repo.id > 0 &&
      repo.private === true && repo.visibility === 'private' && !repo.archived && !repo.disabled;
  }

  async check(ctx) {
    const { account, endpoint, target, project } = ctx;
    let repo;
    try { repo = await this.github.api(account, endpoint); }
    catch (error) {
      if (error.status !== 404) throw error;
      return { state: 'unknown', message: 'O GitHub respondeu 404. O repositório pode não existir ou estar fora do alcance desta conta. Confira o nome. Você pode pedir a criação de um novo repositório privado com esse nome.' };
    }
    if (!this.validRepo(ctx, repo)) return blocked('O destino precisa ser privado, estar ativo e pertencer à conta e ao nome informados. Confira o repositório.');
    if (repo.permissions?.push !== true) return blocked('A conta não tem permissão de escrita confirmada neste repositório privado.');
    let actions;
    try { actions = await this.github.api(account, endpoint + '/actions/permissions'); }
    catch (error) { return blocked('Não foi possível verificar o GitHub Actions. ' + error.message); }
    if (typeof actions?.enabled !== 'boolean') return blocked('O GitHub não confirmou o estado do Actions. Verifique novamente antes de enviar.');
    const refs = await this.github.transport(project, account, target);
    if (refs.empty !== true) return blocked('O repositório já contém referências. Escolha um destino vazio para o primeiro envio.');
    const checked = { repoId: repo.id, message: 'Repositório privado e vazio. Proprietário e permissão de escrita confirmados.' };
    if (actions.enabled) {
      if (repo.permissions.admin !== true) return blocked('GitHub Actions ativo. Apenas uma conta administradora pode desativá-lo para o primeiro envio.');
      return { ...checked, state: 'enabled', message: checked.message + ' O GitHub Actions está ativo. Desative-o para evitar execuções no primeiro envio.' };
    }
    return { ...checked, state: 'ready', message: checked.message + ' GitHub Actions desativado.' };
  }

  offer(ctx, result, revision) {
    const { project, account, ownerId, target, local } = ctx;
    if (result.state === 'blocked') return result;
    const ticket = randomUUID();
    const state = revision ? 'review' : result.state;
    const decision = { ticket, state, ownerId, account: account.id, url: target.url, folder: local.folder,
      repoId: result.repoId, expires: Date.now() + 5 * 60 * 1000, revision };
    this.decisions.set(project, decision);
    return { state, ticket, message: result.message, url: target.url, revision, folder: local.folder };
  }

  async candidate(ctx, input) {
    const { source, commit, branch } = input;
    if (!ctx.local.candidates.some(item => item.source === source && item.commit === commit)) {
      throw Error('Escolha uma versão local com um único commit, sem histórico anterior. Se ela mudou, reabra o GitHub do projeto.');
    }
    if (typeof branch !== 'string' || !/^[A-Za-z0-9_][A-Za-z0-9_./-]{0,199}$/.test(branch) || branch.startsWith('refs/')) {
      throw Error('Confira o nome da branch de destino.');
    }
    const git = args => this.github.git(ctx.project, args);
    await git(['check-ref-format', 'refs/heads/' + branch]).catch(() => { throw Error('Confira o nome da branch de destino.'); });
    const raw = (await git(['--no-replace-objects', 'cat-file', 'commit', commit])).stdout;
    if (!raw.startsWith('tree ') || /^parent /m.test(raw.split('\n\n')[0])) throw Error('O commit inclui histórico anterior. O envio foi bloqueado.');
    return { source, commit, branch };
  }

  async run(project, input) {
    const { action } = input;
    const prior = this.decisions.get(project);
    this.forget(project);
    const needed = { create: 'unknown', disable: 'enabled', review: 'ready', send: 'review' };
    if (action !== 'check' && (!prior || prior.ticket !== input.ticket || prior.expires <= Date.now() || needed[action] !== prior.state)) {
      throw Error(changed);
    }
    const ctx = await this.context(project, input);
    if (action !== 'check' && (prior.account !== ctx.account.id || prior.url !== ctx.target.url ||
        prior.ownerId !== ctx.ownerId || prior.folder !== ctx.local.folder)) throw Error(changed);
    const result = await this.check(ctx);
    if (project.github !== ctx.account.id) throw Error(changed);
    if (action === 'check') return this.offer(ctx, result);
    if (result.state !== (action === 'send' ? 'ready' : prior.state) || prior.repoId !== result.repoId) throw Error(changed);

    if (action === 'create' || action === 'disable') {
      const create = action === 'create';
      if (create) {
        const repo = await this.github.api(ctx.account, '/user/repos', ['--method', 'POST',
          '-f', 'name=' + ctx.target.repository, '-F', 'private=true', '-F', 'auto_init=false']);
        if (!this.validRepo(ctx, repo)) throw Error('A resposta de criação não confirmou o destino privado. Verifique novamente antes de prosseguir.');
        result.repoId = repo.id;
      } else {
        await this.github.api(ctx.account, ctx.endpoint + '/actions/permissions', ['--method', 'PUT', '-F', 'enabled=false']);
      }
      const receipt = create ? 'Repositório privado criado.' : 'Desativação solicitada.';
      const checked = await this.check(ctx).catch(error => blocked(error.message));
      if (checked.repoId !== result.repoId) return blocked(receipt + ' ' + (checked.state === 'blocked' ? checked.message : changed));
      return this.offer(ctx, { ...checked, message: receipt + ' ' + checked.message });
    }

    const revision = await this.candidate(ctx, input);
    if (action === 'review') {
      project.githubDestination = { account: ctx.account.id, repository: ctx.target.repository };
      await this.github.store.save();
      return this.offer(ctx, result, revision);
    }
    if (action !== 'send' || Object.keys(revision).some(key => revision[key] !== prior.revision[key])) throw Error(changed);
    const sent = await this.github.transport(project, ctx.account, ctx.target, { ...revision, first: true });
    const receipt = 'Envio confirmado por ' + sent.account + ' · ' + sent.output;
    if (project.githubFirstCommit) {
      delete project.githubFirstCommit;
      try { await this.github.store.save(); }
      catch {
        project.githubFirstCommit = revision.commit;
        return { state: 'sent', message: receipt + ' O envio terminou, mas a restrição local não pôde ser removida. Não repita o envio.' };
      }
    }
    return { state: 'sent', message: receipt };
  }
}

module.exports = { FirstPublication };
