'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');

const namePattern=/^consulta-[A-Za-z0-9]{6}$/;
const marker='.reversaship-consulta.json';
const cooling=24*60*60*1000;
const seen=new Set();
const pid=value=>Number.isSafeInteger(value)&&value>0&&value<=2147483647;
const canon=async file=>path.relative(file,await fs.realpath(file))==='';
const ours=stat=>typeof process.getuid!=='function'||stat.uid===process.getuid();
function dead(value){
  try { process.kill(value,0);return false; }
  catch(error){return error.code==='ESRCH';}
}
async function safeRoot(workspace){
  if(!path.isAbsolute(workspace)||!await canon(workspace))throw Error('Perfil da consulta indisponivel.');
  const root=path.join(workspace,'consultas-temporarias');
  await fs.mkdir(root,{mode:0o700}).catch(e=>{if(e.code!=='EEXIST')throw e;});
  const info=await fs.lstat(root);
  if(!ours(info)||!info.isDirectory()||!await canon(root))throw Error('Pasta da consulta nao confirmada.');
  return root;
}
async function read(root,cwd,onlyMarker=true){
  const key=path.basename(cwd);
  if(path.dirname(cwd)!==root||!namePattern.test(key)||!await canon(root)||!await canon(cwd))return null;
  const dir=await fs.lstat(cwd);
  if(!dir.isDirectory()||!ours(dir))return null;
  if(onlyMarker){
    const names=await fs.readdir(cwd);
    if(names.length!==1||names[0]!==marker)return null;
  }
  const file=path.join(cwd,marker),info=await fs.lstat(file);
  if(!info.isFile()||info.nlink!==1||!ours(info)||info.size>512)return null;
  const saved=JSON.parse(await fs.readFile(file,'utf8'));
  if(saved.version!==1||saved.key!==key||!pid(saved.owner)||!Number.isSafeInteger(saved.createdAt)||
      !['starting','child','not-started'].includes(saved.state)||
      (saved.state==='child'?!pid(saved.child):saved.child!==null))return null;
  return {saved,file,at:info.mtimeMs,ino:dir.ino,markerIno:info.ino};
}
async function discard(root,cwd,allowed){
  try{
    const current=await read(root,cwd);
    if(!current||!allowed(current))return false;
    const again=await read(root,cwd);
    if(!again||JSON.stringify(again)!==JSON.stringify(current)||!allowed(again))return false;
    await fs.unlink(current.file);
    await fs.rmdir(cwd);
    return true;
  }catch{return false;}
}
async function sweep(root,{now=Date.now(),inactive=dead}={}){
  let count=0;
  try{
    if(!await canon(root))return;
    for await(const entry of await fs.opendir(root)){
      if(++count>96)break;
      if(!entry.isDirectory()||!namePattern.test(entry.name))continue;
      await discard(root,path.join(root,entry.name),({saved,at})=>saved.state!=='starting'&&
        now-saved.createdAt>=cooling&&now-at>=cooling&&inactive(saved.owner)&&
        (saved.state==='not-started'||inactive(saved.child)));
    }
  }catch{ /* Optional recovery never blocks a new consultation. */ }
}
async function open(workspace){
  const root=await safeRoot(workspace);
  if(!seen.has(root)){seen.add(root);await sweep(root);}
  const cwd=await fs.mkdtemp(path.join(root,'consulta-'));
  const record={version:1,key:path.basename(cwd),owner:process.pid,createdAt:Date.now(),state:'not-started',child:null};
  const file=path.join(cwd,marker);
  try{await fs.writeFile(file,JSON.stringify(record),{flag:'wx',mode:0o600});}
  catch(error){await fs.rmdir(cwd).catch(()=>{});throw error;}
  const mark=async(state,child)=>{
    const current=await read(root,cwd,false);
    if(!current||JSON.stringify(current.saved)!==JSON.stringify(record))throw Error('Consulta temporaria alterada.');
    const next={...record,state,child};
    const handle=await fs.open(file,'r+');
    try{
      const opened=await handle.stat();
      if(!opened.isFile()||opened.nlink!==1||opened.ino!==current.markerIno||!ours(opened))throw Error('Consulta temporaria alterada.');
      const body=Buffer.from(JSON.stringify(next));
      await handle.write(body,0,body.length,0);
      await handle.truncate(body.length);
      Object.assign(record,next);
    }finally{await handle.close();}
  };
  return {cwd,starting:()=>mark('starting',null),bound:child=>pid(child)?mark('child',child):Promise.resolve(),
    clean:()=>discard(root,cwd,({saved})=>saved.owner===process.pid&&saved.createdAt===record.createdAt)};
}
module.exports={open,sweep,marker};
