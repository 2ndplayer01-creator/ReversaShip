const fs = require('node:fs/promises');
const path = require('node:path');
const {createHash} = require('node:crypto');

function busy(data) {
  if (Object.values(data.sessions).some(j => j.running || j.awaitingApproval || j.activeApprovals?.length ||
      j.pendingPush || j.transfer || j.retryInput || j.events?.at(-1)?.type==='busy')) return true;
  if (Object.values(data.view?.projects || {}).some(p => {
    const r=p.journey;
    return p.engine?.run || r && (!r.idle && !r.outcome || r.awaitingReplay || r.activeTurn ||
      r.waitingForTurn || r.sendingAnswer || r.sendingInteraction || r.pendingMessage);
  })) return true;
  return Object.values(data.projects).some(p => Object.values(p.updateRuns || {}).some(r =>
    r.pending || r.registration?.state==='pending' || r.fault ||
    r.completed?.activate && !r.completed.verify && !r.completed.verifyRollback ||
    r.completed?.rollback && !r.completed.verifyRollback));
}

const same = (a,b) => path.relative(a,b)==='';
async function inspect(file) {
  const stat=await fs.lstat(file);
  if (stat.isSymbolicLink() || !same(file,await fs.realpath(file)) ||
      !(stat.isDirectory() || (stat.isFile() && stat.nlink===1))) throw Error('Item protegido.');
  return stat;
}

// Only the app window's HTTP cache. Never delete a directory or use clearStorageData.
// Run once, before recovering sessions or opening the first window.
async function startupCache(session,store) {
  try {
    if (busy(store.data)) return {deferred:true};
    if (!session.storagePath || !same(store.folder,session.storagePath)) return {protected:true};
    await inspect(store.folder);
    const cache=path.join(store.folder,'Cache');
    const check=async dir=>{
      await inspect(dir);
      for (const name of await fs.readdir(dir)) {
        const file=path.join(dir,name);
        const stat=await inspect(file);
        if (stat.isDirectory()) {
          if (!['Cache_Data','index-dir','No_Vary_Search'].includes(name)) throw Error();
          await check(file);
        } else {
          if (!/^(?:index|the-real-index|data_[0-3]|f_[a-f0-9]{6}|[a-f0-9]{16}_[01s]|snapshot\.baf|journal\.baj)$/i.test(name)) throw Error();
          const handle=await fs.open(file,'r');
          await handle.close();
        }
      }
    };
    const bytes=await session.getCacheSize();
    if (!Number.isSafeInteger(bytes) || bytes<0) return {protected:true};
    if (!bytes) return {released:0};
    await check(cache);
    if (busy(store.data)) return {deferred:true};
    await session.clearCache();
    return {released:Math.max(0,bytes-await session.getCacheSize())};
  } catch { return {protected:true}; }
}

const pair=['programa','perfil'];
const known=/^(?:(?:programa|perfil|atualizador)\.(?:zip|sha256)|restaurar\.txt|instalacao-\d+\.txt|ReversaShip Setup \d+\.\d+\.\d+\.exe)$/i;
const changed='A seleção mudou ou está protegida. Volte a conferir o espaço no PC.';
async function measure(folder,stat,limit) {
  if (stat.isFile()) return stat.size;
  let size=0;
  for (const name of await fs.readdir(folder)) {
    if (--limit.remaining<0) throw Error();
    const target=path.join(folder,name);
    const child=await fs.lstat(target);
    if (child.isSymbolicLink() || !child.isFile() && !child.isDirectory() || child.isFile() && child.nlink!==1) throw Error();
    size+=await measure(target,child,limit);
  }
  return size;
}

async function inventory(root) {
  const items=[];
  try {
    await inspect(root);
    for (const name of await fs.readdir(root)) {
      const folder=path.join(root,name);
      const item={name,bytes:null,at:null};
      items.push(item);
      try {
        const stat=await inspect(folder);
        item.at=stat.birthtimeMs || stat.mtimeMs;
        item.bytes=await measure(folder,stat,{remaining:10000});
        if (!stat.isDirectory()) continue;
        const files=await fs.readdir(folder);
        item.complete=pair.every(k=>files.includes(k+'.zip') && files.includes(k+'.sha256'));
        item.standard=item.complete && /^\d{8}-[\w.-]+$/.test(name) && files.every(n=>known.test(n));
      } catch { /* Unreadable, linked and oversized trees stay protected. */ }
    }
  } catch (error) { if (error.code!=='ENOENT') throw Error('Não foi possível conferir as cópias locais.'); }
  items.sort((a,b)=>b.at-a.at);
  const newest=items.find(item=>item.complete);
  for (const item of items) {
    item.reviewable=Boolean(item.standard && newest && item.at<newest.at && item.name.slice(0,8)<=newest.name.slice(0,8));
    item.latest=item===newest;
  }
  return items;
}

async function verify(folder,strict) {
  const record=[];
  const folderStat=await inspect(folder);
  const names=(await fs.readdir(folder)).sort();
  if (strict && !names.every(n=>known.test(n))) throw Error(changed);
  for (const name of names) {
    const st=await inspect(path.join(folder,name));
    if (!st.isFile()) throw Error(changed);
    record.push([name,st.ino,st.size,st.mtimeMs]);
  }
  for (const kind of pair) {
    const file=path.join(folder,kind);
    const checksum=file+'.sha256';
    if ((await inspect(checksum)).size>128) throw Error(changed);
    const expected=(await fs.readFile(checksum,'utf8')).trim().toLowerCase();
    const hash=createHash('sha256');
    const stream=await fs.open(file+'.zip','r');
    try {
      const length=(await stream.stat()).size;
      const first=Buffer.alloc(4),last=Buffer.alloc(Math.min(65557,length));
      if (length<22) throw Error(changed);
      await stream.read(first,0,4,0);
      await stream.read(last,0,last.length,length-last.length);
      const end=last.lastIndexOf(Buffer.from('504b0506','hex'));
      if (first.readUInt32LE()!==0x04034b50 || end<0 || end+22>last.length ||
          end+22+last.readUInt16LE(end+20)!==last.length || !last.readUInt16LE(end+10)) throw Error(changed);
      for await (const buffer of stream.createReadStream({autoClose:false})) hash.update(buffer);
    } finally { await stream.close(); }
    if (hash.digest('hex')!==expected) throw Error(changed);
  }
  return JSON.stringify([folderStat.ino,record]);
}

// Browser sends a selection only. Re-enumerate and recheck the replacement and selected
// archives after native confirmation. Never accept an absolute path from the renderer.
async function recycle(root,name,blocked,confirm,trash) {
  async function review() {
    if (blocked()) throw Error('Aguarde a conclusão das operações em todos os projetos.');
    const rows=await inventory(root);
    const old=rows.find(row=>row.name===name && row.reviewable);
    const keep=rows.find(row=>row.latest);
    if (!old || !keep) throw Error(changed);
    const signature=await verify(path.join(root,keep.name),false);
    const selected=path.join(root,old.name);
    return {selected,old,keep,signature,before:await verify(selected,true)};
  }
  const first=await review();
  if (!await confirm(first.old,first.keep)) return false;
  if (JSON.stringify(await review())!==JSON.stringify(first) || blocked()) throw Error(changed);
  await trash(first.selected);
  return true;
}

// Inventory only: this path never feeds the backup review or trash action.
async function buildInventory(root,installed) {
  const parse=value=>/^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$/.exec(value)?.slice(1).map(Number);
  const current=parse(installed);
  if (!current) return [];
  const ageOf=version=>version[0]*1000000+version[1]*1000+version[2];
  async function names(folder) {
    if (!(await inspect(folder)).isDirectory()) return [];
    const found=[];
    for await (const entry of await fs.opendir(folder)) {
      found.push(entry.name);
      if (found.length>=80) break;
    }
    return found;
  }
  const items=[];
  let checked=0;
  try {
    const labs=await names(root);
    for (const lab of labs.filter(name=>/^tour-sobreposto-\d{3}$/.test(name)).slice(0,8)) {
      const base=path.join(root,lab);
      const packages=await names(base).catch(()=>[]);
      for (const pack of packages.filter(name=>/^pacote-\d{3}$/.test(name))) {
        if (++checked>12) return items;
        const folder=path.join(base,pack);
        try {
          const rows=await names(folder);
          const installer=rows.find(name=>/^ReversaShip Setup \d{1,3}\.\d{1,3}\.\d{1,3}\.exe$/.test(name));
          if (!installer || !rows.includes('setup.sha256') || !rows.includes('win-unpacked')) continue;
          const version=installer.slice('ReversaShip Setup '.length,-4);
          const number=parse(version);
          if (!number || number[2]!==Number(pack.slice(7)) || ageOf(number)>=ageOf(current)) continue;
          const setup=await inspect(path.join(folder,installer));
          const checksum=await inspect(path.join(folder,'setup.sha256'));
          const unpacked=path.join(folder,'win-unpacked');
          const binary=await inspect(path.join(unpacked,'ReversaShip.exe'));
          const resources=await inspect(path.join(unpacked,'resources'));
          const stat=await inspect(unpacked);
          if (!setup.isFile() || !setup.size || !checksum.isFile() || !checksum.size || checksum.size>4096 ||
              !binary.isFile() || !binary.size || !resources.isDirectory() || !stat.isDirectory()) continue;
          const bytes=await measure(unpacked,stat,{remaining:12000});
          items.push({name:'ReversaShip '+version,version,bytes});
        } catch { /* Unrecognized or unreadable build artifacts stay out of the inventory. */ }
      }
    }
  } catch { /* This optional local catalog does not affect backups. */ }
  return items;
}

module.exports={busy,startupCache,inventory,recycle,buildInventory};
