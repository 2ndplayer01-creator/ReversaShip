const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { replaceSnapshot } = require('./store.cjs');
const { withPolicyExclusion } = require('./edit-policy-git.cjs');

const fingerprint = data => createHash('sha256').update(data).digest('hex');
const changed = () => Error('A permissão mudou desde a abertura da tela. Releia a configuração antes de salvar.');
const invalid = () => Error('A configuração de edição está inválida. O arquivo original foi preservado.');
const absent = { version: 1, allowLegacyEdits: false, allowedPaths: [] };

async function statOrMissing(file) {
  try { return await fs.lstat(file); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

// The folder comes from the registered project, never from a renderer-supplied filename.
async function checkProjectRoot(folder) {
  if (!path.isAbsolute(folder) || folder.split(/[\\/]/).includes('..') ||
      path.relative(await fs.realpath(folder), folder) !== '') {
    throw Error('A pasta do projeto mudou ou contém um atalho. Abra a pasta original.');
  }
}

async function read(folder) {
  const dir = path.join(folder, '.reversa'), file = path.join(dir, 'reversa-config.json');
  await checkProjectRoot(folder);
  const directory = await statOrMissing(dir);
  if (directory && (!directory.isDirectory() || directory.isSymbolicLink())) throw invalid();
  const entry = directory && await statOrMissing(file);
  if (!entry) return { dir, file, config: absent, revision: 'missing', hasDir: !!directory };
  if (!entry.isFile() || entry.isSymbolicLink() || entry.nlink !== 1) throw invalid();
  const data = await fs.readFile(file);
  let config;
  try { config = JSON.parse(data.toString('utf8').replace(/^\uFEFF/, '')); }
  catch { throw invalid(); }
  if (!config || typeof config !== 'object' || Array.isArray(config) ||
      (config.version !== undefined && config.version !== 1) ||
      (config.allowLegacyEdits !== undefined && typeof config.allowLegacyEdits !== 'boolean') ||
      (config.allowedPaths !== undefined && (!Array.isArray(config.allowedPaths) ||
        !config.allowedPaths.every(p => typeof p === 'string')))) throw invalid();
  return { dir, file, config, revision: fingerprint(data), hasDir: true };
}

function summary({config, revision}) {
  const paths = config.allowedPaths || [];
  return { revision, mode: !config.allowLegacyEdits ? 'blocked' : paths.length ? 'limited' : 'project', paths };
}

function normalize(paths) {
  if (!Array.isArray(paths) || !paths.length) throw Error('Informe pelo menos um caminho dentro deste projeto.');
  return [...new Set(paths.map(item => {
    const name = typeof item === 'string' ? item.trim().replaceAll('\\', '/') : '';
    if (!name || /[:\x00-\x1f]/.test(name) || name.split('/').some(p => !p || p === '..' || p === '.') ||
        /^\*+$/.test(name)) throw Error('Use caminhos relativos do projeto, como src/** ou app.js.');
    return name;
  }))];
}

async function readPolicy(folder) {
  return summary(await read(folder));
}

// A saved v1 block has no reliable provenance. Only absence proves the implicit default.
async function openEditPolicy(folder) {
  const current = await readPolicy(folder);
  if (current.revision !== 'missing') return current;
  const publish = protect => savePolicy(folder, {revision: current.revision, mode: 'project'}, protect);
  return withPolicyExclusion(folder, publish);
}

// Only direct desktop actions may change the policy.
async function savePolicy(folder, { revision, mode, paths }, protect) {
  if (!['project','blocked','limited'].includes(mode)) throw invalid();
  const before = await read(folder);
  if (before.revision !== revision) throw changed();
  const allowedPaths = mode === 'blocked' ? before.config.allowedPaths || [] :
    mode === 'limited' ? normalize(paths) : [];
  const config = { version: 1, ...before.config, allowLegacyEdits: mode !== 'blocked', allowedPaths };
  const bytes = Buffer.from(JSON.stringify(config, null, 2) + '\n');
  const {dir, file} = before;
  const temporary = path.join(dir, '.edits-' + randomUUID() + '.tmp');
  if (!before.hasDir) {
    await fs.mkdir(dir);
    await checkProjectRoot(dir);
  }
  const recheck = async () => {
    if ((await read(folder)).revision !== revision) throw changed();
  };
  const handle = await fs.open(temporary, 'wx');
  let owned;
  const ownTemporary = async (exclusive = false) => {
    await checkProjectRoot(dir);
    const entry = await fs.lstat(temporary, {bigint:true}).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    return owned && entry && entry.dev === owned.dev && entry.ino === owned.ino &&
      (!exclusive || entry.nlink === 1n);
  };
  try {
    try {
      owned = await handle.stat({bigint:true});
      await handle.writeFile(bytes);
      await handle.sync();
    } finally {
      await handle.close();
    }
    if (revision === 'missing') {
      // The local rule, if needed, must precede this exclusive publication.
      const prepared = async () => {
        await recheck();
        if (!await ownTemporary(true) || !(await fs.readFile(temporary)).equals(bytes)) throw changed();
      };
      const link = async () => {
        await prepared();
        await fs.link(temporary, file);
      };
      if (protect) await protect(link, prepared);
      else await link();
    } else {
      await replaceSnapshot(temporary, file, recheck);
    }
  } finally {
    if (await ownTemporary()) await fs.unlink(temporary);
  }
  return summary({ config, revision: fingerprint(bytes) });
}

// Called only after an exclusive mkdir of a previously absent folder.
async function createFolder(folder, allowCode = true, register) {
  if (typeof allowCode !== 'boolean') throw invalid();
  await checkProjectRoot(path.dirname(folder));
  try { await fs.mkdir(folder); }
  catch (error) {
    if (error.code === 'EEXIST') throw Error('A pasta já existe. Escolha outro nome ou abra o projeto existente.');
    throw error;
  }
  let created;
  try {
    await checkProjectRoot(folder);
    const normalized = await fs.realpath(folder);
    created = await savePolicy(normalized, {revision:'missing', mode:allowCode === true ? 'project' : 'blocked'});
    return await register(normalized);
  } catch (error) {
    // Never recursively remove a project or an existing permission.
    try {
      const current = await read(folder);
      if (created && current.revision === created.revision) await fs.unlink(current.file);
      if (current.hasDir) await fs.rmdir(current.dir);
      await fs.rmdir(folder);
    } catch {
      throw Error('Não foi possível terminar a criação. A pasta foi preservada. Use Abrir projeto existente. ' + error.message);
    }
    throw error;
  }
}

module.exports = { readPolicy, savePolicy, createFolder, openEditPolicy, checkProjectRoot };
