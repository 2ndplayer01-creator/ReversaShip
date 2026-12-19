'use strict';
const path=require('node:path');
const fs=require('node:fs/promises');
const {available,execute}=require('./process.cjs');
const {inspectLocal}=require('./github-local.cjs');

async function destination(input) {
  const invalid='Escolha uma pasta local nova ou vazia, com pasta pai existente e sem links.';
  if (typeof input!=='string' || !path.isAbsolute(input) || /[\r\n\0]/.test(input) ||
      (process.platform==='win32' && !/^[a-z]:[\\/]/i.test(input))) throw Error(invalid);
  const folder=path.resolve(input),parent=path.dirname(folder);
  const parts=folder.slice(path.parse(folder).root.length).split(path.sep);
  if (folder===parent || parts.some(part=>/^\.git$|[. ]$|[<>:"|?*]|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part))) throw Error(invalid);
  try {
    const base=await fs.stat(parent,{bigint:true});
    if (!base.isDirectory() || path.relative(parent,await fs.realpath(parent))) throw Error(invalid);
    const entry=await fs.lstat(folder,{bigint:true}).catch(e=>{
      if (e.code!=='ENOENT') throw e;
    });
    if (entry && (!entry.isDirectory() || entry.isSymbolicLink() || (await fs.readdir(folder)).length)) throw Error(invalid);
    return {folder,parentId:String(base.ino),id:entry?String(entry.ino):null};
  } catch { throw Error(invalid); }
}

async function cloneInto(github,account,url,cwd,signal,run=execute) {
  const env=account?github.env(account):Object.fromEntries(Object.entries(process.env).filter(([k])=>! /^(GIT_|GH_|GITHUB_)/i.test(k)));
  Object.assign(env,{GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',
    GIT_ALLOW_PROTOCOL:'https',GIT_TERMINAL_PROMPT:'0',GH_PROMPT_DISABLED:'1',GIT_LFS_SKIP_SMUDGE:'1'});
  const options=['-c','http.followRedirects=false','-c','credential.helper=','-c','credential.interactive=false'];
  if (account) {
    const binary=(await github.binary()).replaceAll('\\','/').replaceAll("'","'\\''");
    options.push('-c',"credential.helper=!'"+binary+"' auth git-credential");
  }
  await run(await available('git'),[...options,'clone','--template=','--no-recurse-submodules','--origin','origin','--',url,'.'],
    {cwd,env,windowsHide:true,signal,timeout:600000,maxBuffer:4*1024*1024});
}

// An existing empty directory may have its own ACLs. Publish only by exclusive
// creation there. Never replace it or recursively remove anything in it.
async function copyExclusive(from,to,signal) {
  for (const entry of await fs.readdir(from,{withFileTypes:true})) {
    signal.throwIfAborted();
    const src=path.join(from,entry.name),dest=path.join(to,entry.name);
    if (entry.isDirectory()) {
      await fs.mkdir(dest);
      await copyExclusive(src,dest,signal);
    } else if (entry.isSymbolicLink()) await fs.symlink(await fs.readlink(src),dest);
    else await fs.copyFile(src,dest,fs.constants.COPYFILE_EXCL);
  }
}

async function cloneProject(service,account,url,upstream,dest,signal) {
  const {folder}=dest;
  const check=async()=>{
    signal.throwIfAborted();
    const current=await destination(folder);
    if (current.id!==dest.id || current.parentId!==dest.parentId) throw Error('A pasta mudou. Confira o destino novamente.');
  };
  await check();
  const temp=await fs.mkdtemp(path.join(path.dirname(folder),'.rs-clone-'));
  let moved=false;
  try {
    await service.cloneInto(account,url,temp,signal);
    signal.throwIfAborted();
    // --template= excludes hooks and the usually bundled info/exclude.
    // Explicit project opening requires the Git info directory to exist.
    await fs.mkdir(path.join(temp,'.git','info'),{recursive:true});
    const project={folder:temp};
    if (upstream) await service.github.git(project,['remote','add','upstream',upstream]);
    const local=await inspectLocal(service.github,project);
    const remote=local.remotes.find(r=>r.name==='upstream');
    if (local.blocked || local.origin!==url || (upstream && (remote?.fetch!==upstream || remote.push!==upstream)))
      throw Error('Origem não confirmada.');
    await check();
    signal.throwIfAborted();
    if (dest.id===null) {
      await fs.rename(temp,folder);
      moved=true;
    } else await copyExclusive(temp,folder,signal);
    return {folder};
  } catch {
    throw Error(signal.aborted?'Clone cancelado.':'O clone não foi concluído. Confira o acesso e o conteúdo da pasta antes de tentar novamente.');
  } finally {
    if (!moved) await fs.rm(temp,{recursive:true,force:true,maxRetries:3}).catch(()=>{});
  }
}
module.exports={destination,cloneInto,cloneProject};
