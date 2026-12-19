const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { available, execute, desktopDockerHost } = require('./process.cjs');
const { checkComposeSpace } = require('./build-space.cjs');
const { dockerTrials } = require('./docker-trials.cjs');
const { exists, folderAt, shellQuote, sshOptions, confirmRemote } = require('./projects.cjs');

const projectRecipe = path.join('.reversaship', 'compose.yaml');
const legacyRecipe = path.join('.reversaship-local', 'compose.yaml');
const commitId = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
const localDocker = desktopDockerHost ? ['--host', desktopDockerHost] : [];
const gitEnvironment = () => Object.fromEntries(Object.entries(process.env).filter(([key])=>!/^GIT_/i.test(key)));

async function git(project, args, options = {}) {
  if (!project.folder) throw Error('Vincule a pasta do projeto neste computador.');
  return execute(await available('git'), args, {
    cwd: project.folder, windowsHide: true, timeout: 15000, env:gitEnvironment(), ...options
  });
}

async function cleanRevision(project) {
  try {
    const { stdout } = await git(project, ['status', '--porcelain=v2', '--branch', '--untracked-files=normal'],
      { env:{ ...gitEnvironment(), GIT_OPTIONAL_LOCKS:'0' } });
    const lines = stdout.trimEnd().split(/\r?\n/);
    const commit = lines.find(line => line.startsWith('# branch.oid '))?.slice('# branch.oid '.length);
    return commitId.test(commit || '') && lines.every(line => line.startsWith('# ')) ? commit : null;
  } catch {
    return null;
  }
}

function folderId(folder) {
  return createHash('sha256').update(folder.toLowerCase()).digest('hex').slice(0, 12);
}

async function environmentSource(project) {
  if (!project.folder) return null;
  if (await exists(path.join(project.folder, projectRecipe))) return 'project';
  if (await exists(path.join(project.folder, legacyRecipe))) return 'legacy';
  return null;
}

async function prepareRecipe(project) {
  if (!project.folder) throw Error('Vincule a pasta do projeto neste computador.');
  const existing = await environmentSource(project);
  if (existing) return existing;
  throw Error('A cópia local está pronta. Este projeto ainda precisa de uma receita de desenvolvimento local para iniciar o ambiente automaticamente.');
}

async function ensureDocker() {
  const docker = await available('docker');
  const options = { windowsHide: true, timeout: 9000 };
  try { await execute(docker, [...localDocker, 'info', '--format', '{{.ServerVersion}}'], options); }
  catch {
    if (process.platform !== 'win32') throw Error('Inicie o Docker neste computador e tente novamente.');
    try { await execute(docker, ['desktop', 'start', '--timeout', '90'], { ...options, timeout: 95000 }); }
    catch { throw Error('O Docker Desktop precisa estar disponível neste computador. Abra-o e tente novamente.'); }
  }
}

async function composeSettings(project, source) {
  const recipe = source === 'project' ? projectRecipe : legacyRecipe;
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toUpperCase().startsWith('COMPOSE_')));
  env.REVERSASHIP_PROJECT_NAME = 'rs-' + folderId(project.folder);
  env.COMPOSE_DISABLE_ENV_FILE = '1';
  const settings = path.join(path.dirname(recipe), '.env');
  const options = ['-f', recipe];
  if (await exists(path.join(project.folder, settings))) options.push('--env-file', settings);
  return { env, options };
}

async function compose(project, source, args, trials) {
  const { env, options } = await composeSettings(project, source);
  const docker = await available('docker');
  const engine = trials && await trials.local(docker, env);
  if (args.includes('--build') || args[0] === 'build' || (args[0] === 'up' && !args.includes('--no-build'))) {
    await checkComposeSpace({ docker, host:localDocker, env,
      run: (exe, argv) => {
        const pin = engine && exe === docker && argv[0] === 'info';
        return execute(exe, pin ? [...engine.host, ...argv] : argv, { env, windowsHide:true, timeout:9000 });
      } });
  }
  try {
    const run = (command, extra = []) => execute(docker, [...(engine?.host || localDocker), 'compose', ...options, ...extra, ...command], {
      cwd: project.folder, windowsHide: true, timeout: 900000, maxBuffer: 4 * 1024 * 1024, env
    });
    return await (engine ? trials.run(engine, run) : run(args));
  } catch (error) {
    const detail = String(error.stdout?.trim() || error.stderr?.trim() || error.message);
    throw Error(detail.split(/\r?\n/).slice(-28).join('\n'));
  }
}

async function localUrl(project, source) {
  const { stdout } = await compose(project, source, ['ps', '--status', 'running', '--format', 'json']);
  const containers = stdout.trim().split(/\r?\n/).filter(Boolean).flatMap(line => JSON.parse(line));
  return localAddress(containers);
}

function localAddress(containers) {
  const ready = containers.filter(container => container.State === 'running' && ['', 'healthy', null, undefined].includes(container.Health));
  const app = ready.filter(container => container.Service === 'app');
  if (!app.length) return null;
  const ports = [...app, ...ready.filter(container => container.Service !== 'app')].flatMap(container => container.Publishers || []);
  const publisher = ports.find(port => port.Protocol === 'tcp' && ['127.0.0.1', '::1'].includes(port.URL));
  if (!publisher) return null;
  const host = publisher.URL === '::1' ? '[::1]' : publisher.URL;
  return new URL(`http://${host}:${publisher.PublishedPort}/`).href;
}

async function startEnvironment(project) {
  const source = await prepareRecipe(project);
  await ensureDocker();
  const current = await localUrl(project, source);
  if (current && source === 'legacy') return { url: current, source };
  if (!current) await compose(project, source, ['run', '--build', '--rm', 'preparar']);
  await compose(project, source, ['up', '-d', '--wait', ...(current ? ['--build'] : [])]);
  const url = await localUrl(project, source);
  if (!url) throw Error('O ambiente iniciou, mas não publicou um endereço neste computador.');
  return { url, source };
}

async function testEnvironment(project, method='compose', trials=dockerTrials, approval) {
  if (method==='node') {
    const node=await available('node');
    const commit=await cleanRevision(project);
    if (!commit) throw Error('Registre as alterações antes de testar.');
    if (approval) {
      if (commit!==approval.commit) throw Error('A revisão aprovada mudou.');
      approval.check();
    }
    const env=gitEnvironment();
    for (const key of Object.keys(env)) if (/^NODE_|^ELECTRON_|TOKEN|PASSWORD|SECRET|API_KEY/i.test(key)) delete env[key];
    const {stdout}=await execute(node,['--test','--test-reporter=tap','.reversaship/test.cjs'],
      {cwd:project.folder,env,windowsHide:true,timeout:900000,maxBuffer:4*1024*1024,signal:approval?.signal})
      .catch(error=>{
        if (approval && error.code===1 && !error.killed && /^# fail [1-9]\d*\r?$/m.test(error.stdout))
          throw Object.assign(Error('Falha no teste Node.'),{code:'NODE_TEST_FAILED'});
        throw error;
      });
    if (!/^# pass [1-9]\d*\r?$/m.test(stdout) || !/^# fail 0\r?$/m.test(stdout) ||
        /^# (?:cancelled|skipped|todo) [1-9]/m.test(stdout)) throw Error('Testes locais incompletos.');
    return {commit:commit===await cleanRevision(project)?commit:null,at:Date.now(),report:createHash('sha256').update(stdout).digest('hex')};
  }
  const source = await prepareRecipe(project);
  const commit = await cleanRevision(project);
  const { stdout } = await compose(project, source, ['run', '--build'], trials);
  const tested = commit && commit === await cleanRevision(project) ? commit : null;
  return { commit: tested, at: Date.now(), report:createHash('sha256').update(stdout).digest('hex'),
    output: stdout.trim().split(/\r?\n/).slice(-12).join('\n') };
}

function productionUrl(target) {
  const folder = target.folder.split('/').map(encodeURIComponent).join('/');
  return 'ssh://' + target.host + (target.port ? ':' + target.port : '') + folder;
}

async function sshGitEnv(remote) {
  const ssh = await available('ssh');
  const command = [ssh.replaceAll('\\', '/'), ...sshOptions(remote).map(value =>
    path.isAbsolute(value) ? value.replaceAll('\\', '/') : value)].map(shellQuote).join(' ');
  return { ...gitEnvironment(), GIT_TERMINAL_PROMPT: '0', GIT_SSH_COMMAND: command };
}

async function verifyGitDestination(project, destination, env) {
  const resolved = (await git(project, ['ls-remote', '--get-url', destination], { env })).stdout.trim();
  if (resolved !== destination) throw Error('A configuração do Git redireciona o destino SSH escolhido.');
  const rules = await git(project, ['config','--null','--get-regexp','^url\\..*\\.pushinsteadof$'], { env })
    .catch(error => { if (error.code === 1 && !error.stderr) return {stdout:''}; throw error; });
  if (rules.stdout.split('\0').filter(Boolean).some(row => destination.startsWith(row.slice(row.indexOf('\n')+1)))) {
    throw Error('O Git redireciona a publicação para outro destino. Confira o SSH.');
  }
}

async function workingCopyPath(folder, rootFolder, remote) {
  const name = path.posix.basename(remote.folder).replace(/\.git$/i, '').replace(/[^\p{L}\p{N}_.-]/gu, '-');
  if (!folder && (!name || name === '.' || name === '..')) throw Error('Escolha onde guardar a cópia do projeto neste PC.');
  const candidate = folder || path.join(rootFolder, name);
  if (await exists(candidate)) return folderAt(candidate);
  const parent = await folderAt(path.dirname(candidate));
  return path.join(parent, path.basename(candidate));
}

async function bindWorkingCopy(folder, remote, prior) {
  const destination = productionUrl(remote);
  const linked = prior?.folder === folder && prior?.production && productionUrl(prior.production) === destination;
  if (linked && await exists(path.join(folder, '.git'))) return folderAt(folder);
  const env = await sshGitEnv(remote);
  const parent = { folder: path.dirname(folder) };
  await verifyGitDestination(parent, destination, env);
  if (!await exists(folder) || (await fs.readdir(folder)).length === 0) {
    try {
      await git(parent, ['clone', '--origin', 'reversaship-source', '--', destination, folder], { env, timeout: 180000 });
    } catch (error) {
      throw Error('Não foi possível copiar o repositório Git por SSH. ' + String(error.stderr || '').trim().split(/\r?\n/).at(-1));
    }
    await git({ folder }, ['remote', 'remove', 'reversaship-source']);
  } else {
    const { stdout } = await git(parent, ['ls-remote', '--exit-code', destination, 'HEAD'], { env });
    const head = stdout.trim().split(/\s+/)[0];
    try {
      if (!commitId.test(head) || !await exists(path.join(folder, '.git'))) throw Error();
      await git({ folder }, ['cat-file', '-e', head + '^{commit}']);
    } catch { throw Error('A pasta escolhida já tem arquivos. Escolha uma pasta vazia ou a cópia local que contém a revisão do servidor.'); }
  }
  return folderAt(folder);
}

async function reviewDelivery(project, test = project.localTest, plan) {
  if (!project.production) throw Error('Configure o destino de produção por SSH.');
  const checkout = await cleanRevision(project);
  if (plan && checkout!==plan.checkout) throw Error('A revisão local mudou. Confira a versão e os testes.');
  const commit = plan?.commit || checkout;
  if (!commit) throw Error('Registre as alterações da versão em um commit local.');
  if (test?.commit !== commit) throw Error('Rode os testes locais desta revisão antes do envio.');
  const { stdout } = await git(project, ['log', '-1', '--format=%s', commit]);
  return { commit, title: stdout.trim(), destination: productionUrl(project.production) };
}

async function stagedRevision(project, commit) {
  if (!commitId.test(commit)) throw Error('Commit inválido.');
  const destination = productionUrl(project.production);
  const env = await sshGitEnv(project.production);
  await verifyGitDestination(project, destination, env);
  const ref = 'refs/reversaship/releases/' + commit;
  const {stdout} = await git(project, ['ls-remote','--refs',destination,ref], {env, timeout:25000});
  if (!stdout.trim()) return false;
  if (stdout.trim() !== commit + '\t' + ref) throw Error('A referência no servidor diverge da revisão testada.');
  return true;
}

async function deliverRevision(project, expected, test, plan, record) {
  const reviewed = await reviewDelivery(project, test, plan);
  if (expected.commit !== reviewed.commit || expected.destination !== reviewed.destination) {
    throw Error('A revisão ou o destino mudou. Confira o envio novamente.');
  }
  const remote = project.production;
  if (await confirmRemote(remote) !== remote.folder) throw Error('A pasta de produção mudou no servidor.');
  const env = await sshGitEnv(remote);
  const ref = 'refs/reversaship/releases/' + reviewed.commit;
  await verifyGitDestination(project, reviewed.destination, env);
  const send=async()=> {
    await git(project, ['--no-replace-objects', 'push', '--no-follow-tags', '--recurse-submodules=no',
      '--force-with-lease='+ref+':', reviewed.destination, reviewed.commit + ':' + ref], { env, timeout: 120000 });
    return { ...reviewed, ref, at: Date.now() };
  };
  if (!record) return send();
  return record(reviewed,send,async()=>{
    if (productionUrl(project.production)!==reviewed.destination || !await stagedRevision(project,reviewed.commit)) return null;
    return {...reviewed,ref,at:Date.now()};
  });
}

module.exports = { cleanRevision, environmentSource, composeSettings, localAddress, startEnvironment, testEnvironment, workingCopyPath, bindWorkingCopy, reviewDelivery, deliverRevision, stagedRevision, productionUrl, git };
