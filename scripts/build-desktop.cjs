
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { createReadStream, constants } = require('node:fs');
const { createHash, randomUUID } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const prefix = '.reversaship-build-';
const markerName = '.reversaship-owner.json';
const scopes = new Set(['reversaship-nsis', 'reversaship-appimage']);
const floor = 3500000000;
const day = 24 * 60 * 60 * 1000;
const normal = (filename, real) => path.relative(filename, real) === '';
async function plainDir(name) {
  const info = await fs.lstat(name);
  if (!info.isDirectory() || info.isSymbolicLink() || !normal(name, await fs.realpath(name))) {
    throw Error('A pasta de empacotamento não é uma pasta local comum.');
  }
}

function alive(pid) {
  try { process.kill(pid, 0); return true; }
  catch (err) { return err.code !== 'ESRCH'; }
}

async function removeOwned(output, name, isOwner) {
  if (!/^\.reversaship-build-[a-f0-9-]{36}$/.test(name)) return false;
  const target = path.join(output, name);
  await plainDir(output);
  await plainDir(target);
  const marker = path.join(target, markerName);
  const info = await fs.lstat(marker);
  if (!info.isFile() || info.nlink !== 1 || info.size > 1024) return false;
  const m = JSON.parse(await fs.readFile(marker, 'utf8'));
  if (m.schema !== 1 || !scopes.has(m.scope) || m.name !== name ||
      !Number.isSafeInteger(m.pid) || m.pid < 1 || !Number.isSafeInteger(m.at) || !isOwner(m)) return false;
  async function tree(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const child = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) {
        // AppImage uses local symlinks (including AppRun). Recycle only links within this build;
        // rm unlinks them, and traversal below never follows them.
        if (m.scope !== 'reversaship-appimage' || process.platform !== 'linux') return false;
        const link = await fs.readlink(child);
        const relative = path.relative(target, path.resolve(dir, link));
        if (path.isAbsolute(link) || relative === '..' || relative.startsWith('..' + path.sep)) return false;
        continue;
      }
      if (!entry.isFile() && !entry.isDirectory()) return false;
      if (entry.isDirectory()) {
        if (!normal(child, await fs.realpath(child)) || !await tree(child)) return false;
      } else if ((await fs.lstat(child)).nlink !== 1) return false;
    }
    return true;
  }
  if (!await tree(target)) return false;
  await plainDir(target);
  await fs.rm(target, { recursive: true, force: false });
  return true;
}

async function pruneStale(output, now = Date.now(), isBusy = alive, note = console.warn) {
  await plainDir(output);
  const candidates = (await fs.readdir(output)).filter(n => n.startsWith(prefix)).slice(0, 20);
  for (const name of candidates) {
    try { await removeOwned(output, name, m => now - m.at >= day && !isBusy(m.pid)); }
    catch (err) {
      if (err.code !== 'ENOENT') note('Mantive um preparo antigo que não pude validar.');
    }
  }
}

async function sha(file) {
  const hash = createHash('sha256');
  for await (const data of createReadStream(file)) hash.update(data);
  return hash.digest('hex');
}

function desktopTarget(version, platform = process.platform, arch = process.arch) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Versão de pacote inválida.');
  if (platform === 'win32') return {
    filename: 'ReversaShip Setup ' + version + '.exe', unpacked: 'win-unpacked',
    scope: 'reversaship-nsis', arch: 'x64', flags: ['--win', 'nsis', '--x64', '--publish', 'never'],
  };
  if (platform === 'linux' && ['x64','arm64'].includes(arch)) {
    const filename = 'ReversaShip-' + version + '-linux-' + arch + '.AppImage';
    return {
      filename, unpacked: arch === 'x64' ? 'linux-unpacked' : 'linux-' + arch + '-unpacked',
      scope:'reversaship-appimage', arch,
      flags:['--linux', 'AppImage', '--' + arch, '--publish', 'never', '--config.appImage.artifactName=' + filename,
        '--config.linux.icon=app/icon.png'],
    };
  }
  throw Error('Empacote no Windows ou Linux x64/arm64.');
}

async function packageDesktop({ output, version, platform = 'win32', arch, build, verify, provenance, checkFree, note = console.warn }) {
  const target = desktopTarget(version, platform, arch);
  await plainDir(output);
  await pruneStale(output, Date.now(), alive, note);
  const free = checkFree ? await checkFree(output) : await fs.statfs(output, { bigint: true }).then(s => Number(s.bavail * s.bsize));
  if (!Number.isFinite(free) || free < floor) throw Error('Espaço insuficiente: reserve 3,5 GB livres antes de empacotar. Nenhum build foi iniciado.');
  const { filename } = target;
  const final = path.join(output, filename);
  for (const file of [final, final + '.blockmap', final + '.sha256', final + '.proveniencia.json']) {
    try { await fs.lstat(file); throw Error('Já existe um pacote desta versão. Ele não será sobrescrito.'); }
    catch (err) { if (err.code !== 'ENOENT') throw err; }
  }
  const name = prefix + randomUUID();
  const temp = path.join(output, name);
  await fs.mkdir(temp);
  const meta = { schema: 1, scope: target.scope, name, pid: process.pid, at: Date.now() };
  const marker = path.join(temp, markerName);
  await fs.writeFile(marker, JSON.stringify(meta), { flag: 'wx' });
  const created = [];
  async function writeSidecar(location, body) {
    const handle = await fs.open(location, 'wx');
    created.push(location);
    try { await handle.writeFile(body, 'utf8'); }
    finally { await handle.close(); }
  }
  try {
    await build(temp, target);
    const setup = path.join(temp, filename);
    const file = await fs.lstat(setup);
    if (!file.isFile() || file.nlink !== 1 || file.size < 1) throw Error('Instalador ausente ou inesperado.');
    await verify({ setup, app: path.join(temp, target.unpacked, 'resources', 'app'), version, temp, target });
    const hash = await sha(setup);
    const receipt = provenance ? await provenance({version, hash}) : null;
    await fs.copyFile(setup, final, constants.COPYFILE_EXCL);
    created.push(final);
    if (platform === 'linux') await fs.chmod(final, 0o755);
    if (await sha(final) !== hash) throw Error('O instalador copiado não confere.');
    const blockmap = setup + '.blockmap';
    let block = await fs.lstat(blockmap).catch(e => { if(e.code === 'ENOENT') return null; throw e; });
    if (block) {
      if (!block.isFile() || block.nlink !== 1) throw Error('Arquivo auxiliar do instalador inesperado.');
      await fs.copyFile(blockmap, final + '.blockmap', constants.COPYFILE_EXCL);
      created.push(final + '.blockmap');
    }
    await writeSidecar(final + '.sha256', hash + '\n');
    if (receipt) await writeSidecar(final + '.proveniencia.json', JSON.stringify(receipt) + '\n');
    return { file: final, hash };
  } catch (error) {
    for (const item of created) await fs.unlink(item).catch(() => note('Não consegui recolher um arquivo incompleto do próprio build.'));
    throw error;
  } finally {
    try {
      const removed = await removeOwned(output, name, m => m.pid === meta.pid && m.at === meta.at);
      if (!removed) note('A pasta de preparo contém itens que não pude validar e foi preservada.');
    } catch {
      note('O preparo não pôde ser limpo agora. Ele será revisto no próximo empacotamento.');
    }
  }
}

function cleanGitCommit(root) {
  try {
    const git=args=>execFileSync('git',args,{cwd:root,windowsHide:true,encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:10000}).trim();
    if(path.relative(root,git(['rev-parse','--show-toplevel']))||git(['status','--porcelain']))return null;
    const commit=git(['rev-parse','HEAD']);return /^[0-9a-f]{40}$/.test(commit)?commit:null;
  }catch{return null;}
}

async function main() {
  const root = path.resolve(__dirname, '..'), output = path.join(root, 'release');
  const manifest = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
  const platform = process.platform;
  desktopTarget(manifest.version, platform);
  await plainDir(root);
  try { await fs.mkdir(output); } catch (err) { if (err.code !== 'EEXIST') throw err; }
  const run = (exe, args, options = {}) => execFileSync(exe, args, { cwd: root, windowsHide: true, stdio: 'inherit', ...options });
  const sourceCommit=cleanGitCommit(root);
  const built = await packageDesktop({
    output, version: manifest.version, platform,
    provenance: sourceCommit ? ({version,hash}) => {
      if (sourceCommit !== cleanGitCommit(root)) throw Error('O checkout mudou durante o build. Nenhum instalador foi selecionado para entrega.');
      return {version,commit:sourceCommit,sha256:hash};
    } : null,
    build(temp, target) {
      if (platform === 'win32') run('powershell.exe', ['-NoProfile', '-File', 'scripts/prepare-github.ps1']);
      run(process.execPath, [require.resolve('electron-builder/cli.js'), ...target.flags, '--config.directories.output=' + temp], {
        env: { ...process.env, ELECTRON_BUILDER_COMPRESSION_LEVEL: process.env.ELECTRON_BUILDER_COMPRESSION_LEVEL || '3' },
      });
    },
    async verify({ setup, app, version, temp, target }) {
      const verifyRuntime = folder => run(process.execPath, [path.join(__dirname, 'verify-runtime.cjs'), folder], {
        env: { ...process.env, REVERSASHIP_RUNTIME_PLATFORM: platform, REVERSASHIP_RUNTIME_ARCH:target.arch },
      });
      verifyRuntime(app);
      if (platform === 'linux') {
        const header = Buffer.alloc(11), fd = await fs.open(setup, 'r');
        try { await fd.read(header, 0, header.length, 0); } finally { await fd.close(); }
        if (header.subarray(0,4).toString('hex') !== '7f454c46' || header.subarray(8,11).toString('hex') !== '414902') {
          throw Error('O pacote não é um AppImage tipo 2.');
        }
        run(setup, ['--appimage-extract'], { cwd:temp, stdio:'ignore', timeout:180000 });
        const packedApp=path.join(temp,'squashfs-root','resources','app');
        verifyRuntime(packedApp);
        if (JSON.parse(await fs.readFile(path.join(packedApp,'package.json'),'utf8')).version !== version) {
          throw Error('O conteúdo do AppImage diverge da versão esperada.');
        }
        return;
      }
      const { getPath7za } = require('app-builder-lib/out/toolsets/7zip');
      const seven = await getPath7za();
      run(seven, ['t', '-bd', setup], { stdio: 'pipe', maxBuffer: 8 * 1024 * 1024 });
      const text = run(seven, ['x', '-so', '-bd', '-bb0', setup, 'resources/app/package.json'], {
        stdio: 'pipe', encoding: 'utf8', maxBuffer: 1024 * 1024,
      });
      if (JSON.parse(text).version !== version) throw Error('O conteúdo do instalador diverge da versão esperada.');
    },
  });
  console.log('Instalador conferido: ' + built.file + '\nSHA-256: ' + built.hash);
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { packageDesktop, pruneStale, floor, desktopTarget };
