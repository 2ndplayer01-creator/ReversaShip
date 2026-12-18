const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { available, execute } = require('./process.cjs');

const startFiles = /^(package\.json|pyproject\.toml|Cargo\.toml|go\.mod|composer\.json|pubspec\.yaml|Gemfile|.*\.sln|.*\.csproj)$/i;
const excluded = /^(\.git|\.svn|\.agents|\.claude|\.reversa|\.reversaship(?:-local)?|node_modules|vendor|dist|build|coverage|target|\.venv|__pycache__|_reversa_.*)$/i;
const packageFolder = () => path.dirname(require.resolve('reversa/package.json')).replace(/app\.asar(?=[\\/])/i, 'app.asar.unpacked');

async function exists(file) {
  try { await fs.access(file); return true; } catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

async function folderAt(input) {
  if (typeof input !== 'string' || !path.isAbsolute(input) || /[\r\n\0]/.test(input)) throw Error('Informe o caminho completo de uma pasta.');
  const folder = await fs.realpath(input);
  if (process.platform === 'win32' && !/^[A-Za-z]:[\\/]/.test(folder)) {
    throw Error('Escolha uma pasta em uma unidade deste computador.');
  }
  if (!(await fs.stat(folder)).isDirectory()) throw Error('O caminho selecionado precisa ser uma pasta.');
  return folder;
}

async function discover(folder) {
  const entries = await fs.readdir(folder, { withFileTypes: true });
  const files = entries.filter(e => e.isFile()).map(e => e.name);
  const children = [];
  for (const entry of entries.filter(e => e.isDirectory() && !e.isSymbolicLink() && !excluded.test(e.name))) {
    try {
      const child = await discover(path.join(folder, entry.name));
      children.push({ name: entry.name, ...child });
    } catch (error) {
      if (!['EACCES', 'EPERM', 'ENOENT'].includes(error.code)) throw error;
    }
  }
  return { files, children, hasFiles: files.length > 0, entryFile: files.find(name => startFiles.test(name)) || '' };
}

function shellQuote(value) { return "'" + String(value).replaceAll("'", "'\\''") + "'"; }

function remoteSpec(host, folder, port, identityFile) {
  if (typeof host !== 'string' || !/^(?:[\w.-]+@)?(?:[\w.-]+|\[[a-f\d:]+\])$/i.test(host) || host.startsWith('-')) throw Error('Informe um servidor ou um apelido SSH válido.');
  if (typeof folder !== 'string' || !folder.startsWith('/') || /[\r\n\0]/.test(folder)) throw Error('Informe um caminho absoluto no servidor, como /srv/projetos/app.');
  const portText = port == null ? '' : String(port);
  if (portText && (!/^[0-9]{1,5}$/.test(portText) || Number(portText) < 1 || Number(portText) > 65535)) {
    throw Error('Informe uma porta SSH entre 1 e 65535.');
  }
  const number = Number(portText);
  if (identityFile && (typeof identityFile !== 'string' || !path.isAbsolute(identityFile) || /[\r\n\0]/.test(identityFile))) {
    throw Error('Informe o caminho completo do arquivo da chave privada.');
  }
  return { host, folder: folder.replace(/\/+$/, '') || '/', ...(number ? { port: number } : {}),
    ...(identityFile ? { identityFile } : {}) };
}

function sshOptions(remote) {
  return ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=9', '-o', 'StrictHostKeyChecking=yes',
    '-o', 'ForwardAgent=no', '-o', 'ClearAllForwardings=yes', '-o', 'UpdateHostKeys=no', '-o', 'ControlPath=none',
    ...(remote.identityFile ? ['-o', 'IdentitiesOnly=yes', '-i', remote.identityFile] : []),
    ...(remote.port ? ['-p', String(remote.port)] : [])];
}

function remoteRootCommand(folder) {
  return 'cd ' + shellQuote(folder) +
    ' || exit 44; prefix=$(git rev-parse --show-prefix 2>/dev/null) || exit 45; [ -z "$prefix" ] || exit 46; pwd -P';
}

async function confirmRemote(remote) {
  if (remote.identityFile) {
    try { if (!(await fs.stat(remote.identityFile)).isFile()) throw Error(); }
    catch { throw Error('O arquivo da chave privada SSH não está disponível neste computador.'); }
  }
  const host = remote.host.replace(/\[([a-f\d:]+)\]$/i, '$1');
  try {
    const { stdout } = await execute(await available('ssh'), [
      ...sshOptions(remote), host, remoteRootCommand(remote.folder)
    ], { windowsHide: true, timeout: 13000 });
    const folder = stdout.trimEnd().split(/\r?\n/).at(-1);
    if (!folder.startsWith('/')) throw Error('Endereço remoto inválido.');
    return folder;
  } catch (error) {
    if (error.code === 44) throw Error('O SSH conectou, mas a pasta informada não pôde ser aberta no servidor.');
    if (error.code === 45) throw Error('O SSH conectou, mas a pasta informada não contém um repositório Git acessível.');
    if (error.code === 46) throw Error('O SSH conectou. Informe a pasta raiz do repositório Git no servidor.');
    if (/REMOTE HOST IDENTIFICATION HAS CHANGED/i.test(error.stderr || '')) {
      throw Error('A identidade SSH do servidor mudou. Confirme a nova chave antes de atualizar o OpenSSH.');
    }
    if (/Host key verification failed/i.test(error.stderr || '')) {
      throw Error('O OpenSSH ainda não reconhece a identidade deste servidor. Confira a chave do servidor e registre-a no OpenSSH.');
    }
    if (/Permission denied/i.test(error.stderr || '')) {
      throw Error('O servidor recusou a autenticação. Confira o usuário ou informe a chave privada do projeto.');
    }
    if (/Connection refused|Connection timed out|Could not resolve hostname|No route to host/i.test(error.stderr || '')) {
      throw Error('O servidor SSH não respondeu. Confira o endereço, a porta e a conexão de rede.');
    }
    throw Error('Não foi possível abrir a pasta via SSH. Confirme a pasta, a chave e a identidade do servidor no OpenSSH.');
  }
}

async function installLocal(folder, questionMode) {
  const marker = path.join(folder, '.reversa', 'version');
  if (await exists(marker)) return (await fs.readFile(marker, 'utf8')).trim();
  const source = packageFolder();
  const load = part => import(pathToFileURL(path.join(source, 'lib', 'installer', part + '.js')));
  const [writerModule, detector, manifest] = await Promise.all([load('writer'), load('detector'), load('manifest')]);
  const metadata = JSON.parse(await fs.readFile(path.join(source, 'package.json'), 'utf8'));
  const agents = (await fs.readdir(path.join(source, 'agents'), { withFileTypes: true }))
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  const writer = new writerModule.Writer(folder);
  const engines = ['codex'];
  for (const subpath of ['.reversa', '.agents', '.agents/skills', ...agents.map(id => '.agents/skills/' + id)]) {
    try {
      if ((await fs.lstat(path.join(folder, subpath))).isSymbolicLink()) throw Error('O caminho de instalação ' + subpath + ' é um atalho.');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  for (const agent of agents) await writer.installSkill(agent, '.agents/skills');
  if (!(await exists(path.join(folder, 'AGENTS.md')))) {
    await writer.installEntryFile(detector.ENGINES.find(engine => engine.id === 'codex'), {
      outputFolder: '_reversa_sdd', forwardFolder: '_reversa_forward'
    });
  }
  writer.createReversaDir({
    project_name: path.basename(folder), user_name: '', chat_language: 'pt-br', doc_language: 'pt-br',
    answer_mode: questionMode === 'file' ? 'file' : 'chat', output_folder: '_reversa_sdd',
    forward_folder: '_reversa_forward', engines, agents
  }, metadata.version);
  writer.saveCreatedFiles();
  manifest.saveManifest(folder, manifest.buildManifest(folder, writer.manifestPaths));
  return metadata.version;
}

async function projectFile(project, relative) {
  if (!project.folder || typeof relative !== 'string' || path.isAbsolute(relative) || relative.split(/[\\/]/).includes('..')) return null;
  try {
    const root = path.resolve(project.folder);
    const file = await fs.realpath(path.join(root, relative));
    const within = path.relative(root, file);
    if (within === '..' || within.startsWith('..' + path.sep) || path.isAbsolute(within)) return null;
    const stat = await fs.stat(file);
    return stat.isFile() ? { file, size: stat.size } : null;
  } catch (error) {
    if (['ENOENT', 'EACCES', 'EPERM'].includes(error.code)) return null;
    throw error;
  }
}

async function readProject(project, relative, limit = 1024 * 1024) {
  const entry = await projectFile(project, relative);
  if (!entry || entry.size > limit) return null;
  try { return await fs.readFile(entry.file, 'utf8'); }
  catch (error) {
    if (['ENOENT', 'EACCES', 'EPERM'].includes(error.code)) return null;
    throw error;
  }
}

async function projectFilesNamed(project, base, pattern, maxDepth) {
  if (!project.folder) return [];
  try {
    const root = path.join(project.folder, base);
    if ((await fs.lstat(root)).isSymbolicLink()) return [];
    const paths = [];
    const descend = async (directory, depth) => {
      for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
        const file = path.join(directory, entry.name);
        if (entry.isDirectory() && depth < maxDepth) await descend(file, depth + 1);
        if (entry.isFile() && (pattern === entry.name || (pattern === '*.md' && /\.md$/i.test(entry.name)))) {
          paths.push(path.relative(project.folder, file).replaceAll('\\', '/'));
        }
      }
    };
    await descend(root, 1);
    return paths.sort();
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function localProjectFile(folder, relative, allowMissing = false) {
  if (typeof relative !== 'string' || path.isAbsolute(relative) || /[:\0\r\n]/.test(relative)) throw Error('Caminho inválido no projeto.');
  const root = await fs.realpath(folder);
  const parts = relative.split(/[\\/]/).filter(part => part && part !== '.');
  if (parts.some(part => part === '..' || /^(\.git|\.ssh|\.env.*)$/i.test(part))) throw Error('O caminho está fora dos arquivos disponíveis para esta operação.');
  let current = root;
  for (const part of parts) {
    current = path.join(current, part);
    try {
      if ((await fs.lstat(current)).isSymbolicLink()) throw Error('O caminho contém um atalho.');
    } catch (error) {
      if (error.code !== 'ENOENT' || !allowMissing) throw error;
    }
  }
  return current;
}

async function legacyEditInstructions() {
  const nativePolicy = path.join(packageFolder(), 'lib', 'installer', 'policy.js');
  const { renderLegacyEditPolicyParagraph } = await import(pathToFileURL(nativePolicy));
  return renderLegacyEditPolicyParagraph();
}

async function checkReversaWrite(folder, target) {
  const hook = path.join(packageFolder(), 'templates', 'hooks', 'check-legacy-policy.mjs');
  let decision;
  try {
    const result = execute(process.execPath, [hook], {
      cwd: folder, windowsHide: true, timeout: 5000, maxBuffer: 128 * 1024,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', CLAUDE_PROJECT_DIR: folder }
    });
    result.child.stdin.on('error', () => {});
    result.child.stdin.end(JSON.stringify({ cwd: folder, tool_name: 'Write', tool_input: { file_path: target } }));
    const { stdout } = await result;
    if (!stdout.trim()) return;
    decision = JSON.parse(stdout).hookSpecificOutput;
  } catch {
    throw Error('O verificador nativo do Reversa não pôde avaliar esta gravação.');
  }
  if (decision?.permissionDecision === 'deny' && typeof decision.permissionDecisionReason === 'string') {
    throw Error(decision.permissionDecisionReason);
  }
  throw Error('O verificador nativo do Reversa retornou uma resposta inesperada.');
}

async function projectFiles(project, { operation, file, text }, expectedText) {
  if (!project.folder) throw Error('Vincule a pasta do projeto neste computador.');
  const target = await localProjectFile(project.folder, file, operation === 'write');
  if (operation === 'list') {
    const items = await fs.readdir(target, { withFileTypes: true });
    return items.filter(entry => !entry.isSymbolicLink() && !/^(\.git|\.ssh|\.env.*)$/i.test(entry.name)).slice(0, 1600)
      .map(entry => entry.name + (entry.isDirectory() ? '/' : '')).join('\n');
  }
  if (operation === 'read') {
    const stat = await fs.stat(target);
    if (!stat.isFile() || stat.size > 1024 * 1024) throw Error('O arquivo não é um texto de até 1 MB.');
    return fs.readFile(target, 'utf8');
  }
  if (operation !== 'write' || typeof text !== 'string' || Buffer.byteLength(text, 'utf8') > 1024 * 1024) throw Error('Gravação inválida.');
  const relative = path.relative(project.folder, target).split(path.sep).join('/');
  if (/^(\.agents|\.opencode|\.claude|AGENTS\.md)(\/|$)/i.test(relative) ||
      /^\.reversa\/(?:version|_config|scripts|templates)(\/|$)/i.test(relative)) {
    throw Error('As skills e os arquivos de instalação do Reversa são preservados.');
  }
  // Keep the fallback writer from creating a second extraction inside Reversa's
  // workspace. Backups and the project's configured output remain valid targets.
  if (/^\.reversa\//i.test(relative) && !/^\.reversa\/backups\//i.test(relative)) {
    const output=outputFolder(await readState(project)).replaceAll('\\','/').replace(/\/$/,'').toLowerCase();
    const file=relative.toLowerCase();
    if (!file.startsWith(output+'/') &&
        (file.endsWith('/.reversa/state.json') || file.includes('/'+output+'/'))) {
      throw Error('Use a pasta de documentação do projeto. Uma cópia de segurança pertence a .reversa/backups/.');
    }
  }
  await checkReversaWrite(project.folder, target);
  await fs.mkdir(path.dirname(target), { recursive: true });
  if (expectedText === undefined) await fs.writeFile(target, text, 'utf8');
  else if (expectedText === null) {
    try { await fs.writeFile(target, text, { encoding: 'utf8', flag: 'wx' }); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (await fs.readFile(target, 'utf8') !== text) throw Error('Já existe um arquivo diferente com esse nome na pasta do Reversa.');
    }
  }
  else {
    const temporary = path.join(path.dirname(target), '.reversaship-' + randomUUID() + '.tmp');
    try {
      await fs.writeFile(temporary, text, { encoding: 'utf8', flag: 'wx' });
      const current = await localProjectFile(project.folder, file);
      if (await fs.readFile(current, 'utf8') !== expectedText) throw Error('O arquivo mudou enquanto você respondia. Confira a versão atual.');
      await fs.rename(temporary, current);
    } finally { await fs.rm(temporary, { force: true }); }
  }
  return 'Gravado: ' + relative;
}

function outputFolder(state) {
  const value = state?.output_folder || '_reversa_sdd';
  return typeof value === 'string' && !path.isAbsolute(value) && !value.split(/[\\/]/).includes('..') ? value : '_reversa_sdd';
}

async function readState(project) {
  try { return JSON.parse((await readProject(project, '.reversa/state.json'))?.replace(/^\ufeff/, '') || 'null'); }
  catch { return null; }
}

async function collectDocuments(project, base, appFolder) {
  const documents = {};
  const files = await projectFilesNamed(project, base, '*.md', 64);
  const destination = path.join(appFolder, 'Documentação', createHash('sha256').update(project.key).digest('hex').slice(0, 20));
  for (const relative of files.slice(0, 500)) {
    const body = await readProject(project, relative, 512 * 1024);
    if (body == null) continue;
    const name = relative;
    const target = path.join(destination, name);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, body);
    documents[name] = body;
  }
  return { documents, destination, omitted: files.length - Object.keys(documents).length };
}

async function applyDocuments(project, documents) {
  if (!project.folder) throw Error('Vincule a pasta do projeto neste computador.');
  const destination = path.join(project.folder, 'Documentação ReversaShip');
  if (await exists(destination) && (await fs.lstat(destination)).isSymbolicLink()) throw Error('A pasta de destino é um atalho.');
  await fs.mkdir(destination, { recursive: true });
  let copied = 0;
  let preserved = 0;
  for (const [relative, body] of Object.entries(documents)) {
    const filename = relative.replaceAll('/', ' · ').replace(/[<>:"|?*\\]/g, '-');
    try { await fs.writeFile(path.join(destination, filename), body, { flag: 'wx' });copied++; }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      preserved++;
    }
  }
  return { copied, preserved, folder: destination };
}

module.exports = { exists, folderAt, discover, remoteSpec, sshOptions, remoteRootCommand, confirmRemote, installLocal, legacyEditInstructions, projectFile, localProjectFile, readProject, readState, outputFolder, collectDocuments, shellQuote, projectFiles, projectFilesNamed, applyDocuments };
