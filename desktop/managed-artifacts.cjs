'use strict';
const fs = require('node:fs/promises');
const { lstatSync, realpathSync, rmdirSync, unlinkSync } = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash, randomUUID } = require('node:crypto');
const idle = require('./artifact-use.cjs');

const root = path.join(os.homedir(), '.reversaship-builds-v2');
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const limit = 50000;
const active = new Set();

function requireSafe(value) {
  if (!value) throw Error('Não foi possível confirmar a propriedade e a inatividade do preparo.');
}

function inside(parent, file) {
  const rel = path.relative(parent, file);
  return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

async function inspect(file, directory) {
  const st = await fs.lstat(file,{ bigint:true });
  requireSafe(!st.isSymbolicLink() && st.ino !== 0n &&
    (directory ? st.isDirectory() : st.isFile() && st.nlink === 1n) &&
    await fs.realpath(file) === file);
  return { id:[st.dev,st.ino,st.birthtimeNs].join(':'), dev:st.dev, size:st.size, uid:st.uid, mode:st.mode };
}

async function plainChain(folder) {
  requireSafe(path.isAbsolute(folder) && path.resolve(folder) === folder);
  for (let p = folder; path.dirname(p) !== p; p = path.dirname(p)) await inspect(p,true);
}

async function readRecord(file) {
  const info = await inspect(file,false);
  requireSafe(info.size > 0n && info.size <= 32n * 1024n * 1024n);
  const text = await fs.readFile(file,'utf8');
  requireSafe((await inspect(file,false)).id === info.id);
  return { text, id:info.id, value:JSON.parse(text) };
}

async function save(file, value) {
  const text = JSON.stringify(value);
  requireSafe(Buffer.byteLength(text) <= 32 * 1024 * 1024);
  const handle = await fs.open(file,'wx',0o600);
  let written;
  try {
    await handle.writeFile(text);
    await handle.sync();
    written = await handle.stat({bigint:true});
  }
  finally { await handle.close(); }
  const saved = await readRecord(file);
  requireSafe(saved.text === text && saved.id === [written.dev,written.ino,written.birthtimeNs].join(':'));
  return saved;
}

async function registry(base, create) {
  requireSafe(path.resolve(base) === base && path.dirname(base) !== base);
  await plainChain(path.dirname(base));
  const marker = path.join(base,'registry.json');
  let created = false;
  if (create) {
    try { await fs.mkdir(base,{ mode:0o700 }); created = true; }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
  }
  const info = await inspect(base,true);
  if (process.platform === 'linux') requireSafe(info.uid === BigInt(process.getuid()) && !(info.mode & 0o077n));
  if (created) await save(marker,{ schema:2, root:info.id, token:randomUUID() });
  const { value } = await readRecord(marker);
  requireSafe(value.schema === 2 && value.root === info.id && uuid.test(value.token));
  return {schema:2, root:info.id, token:value.token};
}

async function digest(file) {
  const hash = createHash('sha256');
  const handle = await fs.open(file,'r');
  try {
    for await (const chunk of handle.createReadStream({autoClose:false})) hash.update(chunk);
    return hash.digest('hex');
  } finally { await handle.close(); }
}

// Names come only from the live tree. Never resolve paths supplied by a receipt.
async function snapshot(lab, record, expected) {
  const entries = [];
  const folders = new Set();
  if (process.platform === 'linux') {
    const mounts = await fs.readFile('/proc/self/mountinfo','utf8');
    for (const row of mounts.trim().split('\n')) {
      const target = row.split(' ')[4].replace(/\\([0-7]{3})/g, (_,oct) => String.fromCharCode(parseInt(oct,8)));
      requireSafe(!inside(lab,target));
    }
  }
  async function visit(file,dir,depth) {
    requireSafe(depth < 64 && entries.length < limit);
    const name = path.relative(lab,file);
    const info = await inspect(file,dir);
    requireSafe(info.dev.toString() === record.root.split(':')[0]);
    if (!name) requireSafe(dir && info.id === record.lab);
    else if (name === 'output') requireSafe(dir && info.id === record.output);
    else requireSafe(name.startsWith('output' + path.sep));
    const entry = { name, dir, id:info.id };
    entries.push(entry);
    if (dir) {
      const names = (await fs.readdir(file)).sort();
      requireSafe(!name || name === 'output' || names.length > 0);
      for (const child of names) {
        requireSafe(!/[\\/:]/.test(child));
        const next = path.join(file,child);
        await visit(next,(await fs.lstat(next)).isDirectory(),depth+1);
      }
      folders.add(info.id);
    } else {
      entry.hash = await digest(file);
      if (expected) requireSafe(await expected(path.relative(path.join(lab,'output'),file),entry.hash) === true);
    }
    requireSafe((await inspect(file,dir)).id === info.id);
  }
  await visit(lab,true,0);
  requireSafe(folders.has(record.output));
  return entries;
}

function stopped(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try { process.kill(pid,0); return false; }
  catch (error) { return error.code === 'ESRCH'; }
}

async function same(file, previous) {
  const current = await readRecord(file);
  requireSafe(current.id === previous.id && current.text === previous.text);
}

function locations(base,id) {
  requireSafe(uuid.test(id));
  const lab = path.join(base,id);
  return { lab, output:path.join(lab,'output'), owner:lab+'.owner', ready:lab+'.ready', lock:lab+'.lock' };
}

function checksum(text) {
  return createHash('sha256').update(text).digest('hex');
}

// Keep the last identity check and the single-entry operation in one JS turn.
// Even for a directory, never remove contents that appeared after validation.
function removeOne(file, id, dir = false) {
  const info = lstatSync(file,{bigint:true});
  requireSafe([info.dev,info.ino,info.birthtimeNs].join(':') === id &&
    !info.isSymbolicLink() && realpathSync.native(file) === file &&
    (dir ? info.isDirectory() : info.isFile() && info.nlink === 1n));
  if (dir) rmdirSync(file);
  else unlinkSync(file);
}

async function remove(base,id,{ busy, probe = idle, protectedPaths = [] },local) {
  const { lab,owner,ready,lock } = locations(base,id);
  const reg = await registry(base,false);
  const source = await readRecord(owner);
  const record = source.value;
  const receipt = await readRecord(ready);
  const sealed = receipt.value;
  requireSafe(record.schema === 2 && record.id === id && record.root === reg.root && record.token === reg.token &&
    record.kind === 'desktop-build' && sealed.owner === source.id && sealed.id === id &&
    sealed.checksum === checksum(source.text + JSON.stringify([sealed.children,sealed.entries])) &&
    sealed.state === 'sealed' && Array.isArray(sealed.entries) && sealed.entries.length <= limit &&
    Array.isArray(sealed.children) && sealed.children.length <= 128);
  const inactive = () => !active.has(id) && sealed.children.every(stopped) &&
    (local ? record.pid === process.pid && local === source.id : stopped(record.pid));
  const available = async () => inactive() && (busy ? await busy() === false : !!local);
  requireSafe(await available());
  for (const folder of protectedPaths) {
    requireSafe(path.isAbsolute(folder) && !inside(folder,lab) && !inside(lab,folder));
    const actual = await fs.realpath(folder);
    requireSafe(!inside(actual,lab) && !inside(lab,actual));
  }
  const claim = await save(lock,{ id, nonce:randomUUID() });
  try {
    async function validate() {
      requireSafe((await registry(base,false)).token === reg.token);
      await same(owner,source);
      await same(ready,receipt);
      await same(lock,claim);
      const entries = await snapshot(lab,record);
      requireSafe(JSON.stringify(entries) === JSON.stringify(sealed.entries));
      return entries;
    }
    const entries = await validate();
    requireSafe(await probe(lab,entries,sealed.children) === true);
    await validate();
    requireSafe(await available());
    // No recursive deletion. Recheck each ancestor and file after acquiring
    // the claim. A newly arrived entry can only prevent rmdir.
    const ids = new Map(entries.map(entry => [entry.name,entry.id]));
    for (const entry of entries.reverse()) {
      const file = path.join(lab,entry.name);
      requireSafe(!busy || await busy() === false);
      requireSafe(inside(lab,file) && (await inspect(base,true)).id === reg.root);
      for (let p = path.dirname(file); p !== base; p = path.dirname(p)) {
        requireSafe(inside(lab,p) && (await inspect(p,true)).id === ids.get(path.relative(lab,p)));
      }
      requireSafe((await inspect(file,entry.dir)).id === entry.id);
      if (!entry.dir) requireSafe(await digest(file) === entry.hash);
      removeOne(file,entry.id,entry.dir);
    }
    await same(ready,receipt);
    removeOne(ready,receipt.id);
    await same(owner,source);
    removeOne(owner,source.id);
    return true;
  } finally {
    await same(lock,claim);
    removeOne(lock,claim.id);
  }
}

async function create({ base = root, protectedPaths = [] } = {}) {
  for (const folder of protectedPaths) requireSafe(!inside(folder,base) && !inside(base,folder));
  const reg = await registry(base,true);
  const id = randomUUID();
  const {lab,output,owner,ready} = locations(base,id);
  await fs.mkdir(lab,{ mode:0o700 });
  await fs.mkdir(output,{ mode:0o700 });
  const record = { ...reg, id, kind:'desktop-build', pid:process.pid,
    lab:(await inspect(lab,true)).id, output:(await inspect(output,true)).id };
  const source = await save(owner,record);
  active.add(id);
  let sealed = false;
  return {
    output,
    async seal(expected, children = []) {
      requireSafe(active.has(id) && typeof expected === 'function' && children.every(stopped));
      await same(owner,source);
      const entries = await snapshot(lab,record,expected);
      // Persist the manifest before copying the verified delivery. After a
      // crash the owner PID must be gone and the whole tree must still match.
      await save(ready,{ id, owner:source.id, state:'sealed', children, entries,
        checksum:checksum(source.text + JSON.stringify([children,entries])) });
      sealed = true;
    },
    async release(options) {
      requireSafe(active.delete(id) && sealed);
      return remove(base,id,{ protectedPaths,...options },source.id);
    }
  };
}

async function recover({ base = root, ...options }) {
  let removed = 0;
  try {
    await registry(base,false);
    if (await options.busy() !== false) return 0;
    for (const name of await fs.readdir(base)) {
      if (!name.endsWith('.ready') || !uuid.test(name.slice(0,-6))) continue;
      try { if (await remove(base,name.slice(0,-6),options)) removed++; }
      catch { /* Missing, changed, still in use or inconclusive: keep it. */ }
    }
  } catch { /* No verified registry. Never fall back to scanning other roots. */ }
  return removed;
}

module.exports = { root, create, recover };
