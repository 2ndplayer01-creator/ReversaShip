const fs = require('node:fs/promises');
const path = require('node:path').win32;
const { folderAt } = require('./projects.cjs');

const defaultBase = 'C:\\Projetos';

async function writableFolder(input, create, io) {
  if (!path.isAbsolute(input)) throw Error('Informe o caminho completo da pasta.');
  if (create) {
    try { await io.stat(input); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      try { await io.mkdir(input); }
      catch (failure) { if (failure.code !== 'EEXIST') throw failure; }
    }
  }
  const folder = await io.folderAt(input);
  // On Windows, access(W_OK) alone can ignore directory ACLs. OPEN_EXISTING with
  // read/write access checks the token without creating or truncating anything.
  const handle = await io.open(folder, 'r+');
  try { await io.readdir(folder); }
  finally { await handle.close(); }
  return folder;
}

async function projectBase(store, choose, initial = defaultBase, io = { ...fs, folderAt }) {
  const data = store.data;
  if (data.projectBase) return data.projectBase;
  const existing = data.view || [data.accounts, data.projects, data.sessions].some(items => Object.keys(items).length);
  let folder = initial;
  if (!existing) {
    let suggested = true;
    for (;;) {
      try {
        folder = await writableFolder(folder, suggested, io);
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

module.exports = { projectBase };
