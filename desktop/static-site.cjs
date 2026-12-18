'use strict';

// A small single-page site, built before delivery. Nothing in the working tree is served.
const {createHash}=require('node:crypto');
const {git}=require('./delivery.cjs');

const limit=12*1024*1024;
const maxFiles=128;
const mime=new Map(Object.entries({
  html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8',
  mjs:'text/javascript; charset=utf-8', png:'image/png', gif:'image/gif', jpg:'image/jpeg', jpeg:'image/jpeg',
  webp:'image/webp', ico:'image/x-icon', svg:'image/svg+xml', woff:'font/woff', woff2:'font/woff2'
}));
const missing='Indique uma pasta pública versionada com index.html. A raiz do projeto e aplicativos que precisam de um backend não são aceitos.';
const invalid='A saída contém itens fora do site estático permitido. Separe só index.html, estilos, scripts, imagens e fontes públicos.';
const tooLarge='O site local aceita até 128 arquivos e 12 MiB no total.';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');

function validateFolder(folder){
  if(typeof folder!=='string'||!/^(?:public|dist|site|out|www|wwwroot|build)$/.test(folder))throw Error(missing);
}
function typeOf(name){
  if(typeof name!=='string'||name.length>220)throw Error(invalid);
  if(name==='index.html')return mime.get('html');
  const parts=name.split('/'), file=parts.pop();
  if(parts.some(dir=>!/^(?:assets|styles|scripts|js|css|fonts|images|img|icons|static|media)$/i.test(dir))||
     !/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/i.test(file)||
     /(?:^|[_.-])(?:config|configuration|env|admin|internal|private|secret|credentials?|server|backend|settings?|token|sw|service-worker|docs?|tests?|spec)(?:[_.-]|$)/i.test(file))throw Error(invalid);
  const ext=file.split('.').pop().toLowerCase();
  if(!file.includes('.')||ext==='html'||!mime.has(ext))throw Error(invalid);
  return mime.get(ext);
}

async function compile(project,commit,folder){
  validateFolder(folder);
  const opts=['--no-lazy-fetch','--no-replace-objects'];
  const {stdout}=await git(project,[...opts,'ls-tree','-rlz',commit,'--',folder+'/'],{maxBuffer:1024*1024});
  const rows=stdout.split('\0').filter(Boolean);
  if(rows.length>maxFiles)throw Error(tooLarge);
  let total=0;
  const entries=rows.map(row=>{
    const match=row.match(/^100(?:644|755) blob ([a-f0-9]{40}(?:[a-f0-9]{24})?)\s+(\d+)\t(.+)$/);
    if(!match||!match[3].startsWith(folder+'/'))throw Error(invalid);
    const name=match[3].slice(folder.length+1);
    typeOf(name);
    const size=Number(match[2]);
    total+=size;
    return {oid:match[1],name,size};
  });
  if(!entries.some(e=>e.name==='index.html'&&e.size>0))throw Error(missing);
  if(total>limit)throw Error(tooLarge);
  const assets=[];
  for(const {name,oid,size} of entries){
    const {stdout:bytes}=await git(project,[...opts,'cat-file','blob',oid],{encoding:'buffer',maxBuffer:limit});
    if(bytes.length!==size)throw Error(invalid);
    assets.push([name,bytes.toString('base64')]);
  }
  return Buffer.from(JSON.stringify({commit,folder,assets}));
}

function unpack(bytes,commit,expected){
  if(sha(bytes)!==expected)throw Error(invalid);
  const saved=JSON.parse(bytes.toString('utf8'));
  if(saved.commit!==commit||!Array.isArray(saved.assets)||saved.assets.length>maxFiles)throw Error(invalid);
  validateFolder(saved.folder);
  const files=new Map();
  let total=0;
  for(const [name,encoded] of saved.assets){
    const type=typeOf(name);
    if(typeof encoded!=='string'||files.has(name))throw Error(invalid);
    const data=Buffer.from(encoded,'base64');
    if((total+=data.length)>limit)throw Error(tooLarge);
    files.set(name,{type,data});
  }
  if(!files.get('index.html')?.data.length)throw Error(missing);
  return {files,review:{folder:saved.folder,files:[...files.keys()],total,hash:expected}};
}

module.exports={compile,unpack,sha,maxEncoded:Math.ceil(limit*4/3)+65536};
