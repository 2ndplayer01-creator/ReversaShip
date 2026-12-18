const fs = require('node:fs/promises');
const { R_OK, W_OK, X_OK } = require('node:fs').constants;
const os = require('node:os');
const path = require('node:path');
const { folderAt } = require('./projects.cjs');

function defaultProjectBase(platform = process.platform, home = os.homedir()) {
  return platform === 'win32' ? 'C:\\Projetos' : path.posix.join(home, 'Projetos');
}

async function writableFolder(input, create, io, platform) {
  const windows = platform === 'win32';
  if (!(windows ? path.win32 : path.posix).isAbsolute(input)) throw Error('Informe o caminho completo da pasta.');
  if (create) {
    try { await io.stat(input); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      try { await io.mkdir(input); }
      catch (failure) { if (failure.code !== 'EEXIST') throw failure; }
    }
  }
  const folder = await io.folderAt(input);
  if (!windows) {
    // A POSIX directory cannot be opened for writing; check traversal and write permission instead.
    await io.access(folder, R_OK | W_OK | X_OK);
    await io.readdir(folder);
    return folder;
  }
  // On Windows, access(W_OK) alone can ignore directory ACLs. OPEN_EXISTING with
  // read/write access checks the token without creating or truncating anything.
  const handle = await io.open(folder, 'r+');
  try { await io.readdir(folder); }
  finally { await handle.close(); }
  return folder;
}

async function projectBase(store, choose, initial, io = { ...fs, folderAt }, platform = process.platform) {
  const data = store.data;
  if (data.projectBase) return data.projectBase;
  const existing = data.view || [data.accounts, data.projects, data.sessions].some(items => Object.keys(items).length);
  let folder = initial ?? defaultProjectBase(platform);
  if (!existing) {
    let suggested = true;
    for (;;) {
      try {
        folder = await writableFolder(folder, suggested, io, platform);
        break;
      } catch {
        folder = await choose(folder);
        if (!folder) return null;
        suggested = false;
      }
    }
  }
  data.projectBase = folder;
  try { await store.save(); }
  catch (error) { delete data.projectBase; throw error; }
  return folder;
}

module.exports = { defaultProjectBase, projectBase };
