'use strict';

// Staging only. No service, listener, DNS lookup, SSH session or network change.
const path = require('node:path');
const fs = require('node:fs/promises');
const {createReadStream} = require('node:fs');
const {createHash} = require('node:crypto');
const {load,JSON_SCHEMA} = require('js-yaml');
const {execute} = require('./process.cjs');
const {environmentSource,git,cleanRevision} = require('./delivery.cjs');
const {localProjectFile} = require('./projects.cjs');
const {digest} = require('./update-profile.cjs');
const site=require('./static-site.cjs');
const {hasPending} = require('./deploy.cjs');

const conflict='O preparo local mudou ou ficou incompleto. Confira a pasta de produção antes de prosseguir.';
const portNumber=value=>['string','number'].includes(typeof value)&&/^[1-9]\d{0,4}$/.test(String(value)) && Number(value)<=65535 ? Number(value) : null;
const overlaps=(parent,child)=>{
  const relative=path.relative(parent,child);
  return !path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep);
};

function publicHost(value) {
  if (value===undefined||value===null||value==='') return null;
  if (typeof value==='string') value=value.replace(/^https:\/\//i,'').replace(/\/$/,'');
  if (typeof value!=='string'||value.length>253||!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value) ||
      /\.(?:local|localhost|internal|lan|home|arpa)$/i.test(value)) {
    throw Error('Informe apenas o domínio do site, sem caminho, senha, porta ou endereço da rede local.');
  }
  return value.toLowerCase();
}

async function development(project) {
  const source=await environmentSource(project);
  if (!source) return {ports:[],unknown:true};
  const name=source==='legacy'?'.reversaship-local/compose.yaml':'.reversaship/compose.yaml';
  try {
    const file=await localProjectFile(project.folder,name);
    if ((await fs.stat(file)).size>131072) throw Error();
    const doc=load(await fs.readFile(file,'utf8'),{schema:JSON_SCHEMA});
    const ports=new Set();
    let unknown=!doc?.services?.app?.ports?.length;
    for (const service of Object.values(doc.services)) for (const mapping of service.ports||[]) {
      const raw=typeof mapping==='string'?mapping.match(/(?:^|:)(\d+):\d+(?:\/tcp)?$/)?.[1]:mapping.published;
      const port=portNumber(raw);
      if (port) ports.add(port);
      else unknown=true;
    }
    return {ports:[...ports],unknown};
  } catch {return {ports:[],unknown:true}}
}

async function occupied() {
  if (process.platform!=='win32') throw Error('Não foi possível conferir a porta neste computador.');
  const {stdout}=await execute(path.join(process.env.SystemRoot,'System32','netstat.exe'),['-an','-p','tcp'],
    {windowsHide:true,timeout:6000,maxBuffer:4*1024*1024});
  const entries=[...stdout.matchAll(/^\s*TCP\s+\S+:(\d+)\s+/gmi)];
  if (!entries.length) throw Error('Não foi possível conferir as portas TCP deste computador.');
  return new Set(entries.map(match=>Number(match[1])));
}

async function checksum(file) {
  const hash=createHash('sha256');
  for await(const chunk of createReadStream(file))hash.update(chunk);
  return hash.digest('hex');
}
async function location(base,project,relative='') {
  if (!path.isAbsolute(base)||path.relative(base,await fs.realpath(base))||
      path.relative(project.folder,await fs.realpath(project.folder))) throw Error(conflict);
  const target=await localProjectFile(base,'ReversaShip-Producao/'+digest([project.key,project.folder]).slice(0,20)+'/'+relative,true);
  if (overlaps(project.folder,target)||overlaps(target,project.folder)) throw Error('A produção precisa ficar fora da pasta de desenvolvimento.');
  return target;
}

async function inspect(base,project,includeFiles=false) {
  if (hasPending(project)) throw Error('Confira a operação pendente antes de preparar outra versão.');
  const root=await location(base,project);
  const dev=await development(project);
  const ssh=/^(?:[^@]+@)?(?:localhost|127\.0\.0\.1|\[::1\])$/i.test(project.production?.host||'');
  const state={root,dev,ssh};
  const commit=await cleanRevision(project);
  if (!commit || (await git(project,['rev-parse','--show-prefix'])).stdout.trim()) {
    return {...state,reason:'Abra a raiz do projeto e registre as alterações no Git para separar uma versão de produção.'};
  }
  const relative='versoes/'+commit;
  const release=await location(base,project,relative);
  const entry=await fs.lstat(release).catch(error=>{if(error.code!=='ENOENT')throw error});
  if (entry) {
    try {
      const read=async name=>{
        const file=await location(base,project,relative+'/'+name);
        const stat=await fs.lstat(file);
        if(!stat.isFile()||stat.nlink!==1||(name==='plano.json'&&stat.size>4096)||(name==='site.json'&&stat.size>site.maxEncoded))throw Error();
        return file;
      };
      const saved=JSON.parse(await fs.readFile(await read('plano.json'),'utf8'));
      const data=await fs.stat(await location(base,project,'dados'));
      if (!data.isDirectory()||saved.commit!==commit||saved.bind!=='127.0.0.1'||saved.port!==portNumber(saved.port)||saved.port<1024||
          saved.exposure!=='disabled')throw Error();
      const result={...state,commit,saved:{port:saved.port,host:publicHost(saved.host)}};
      if(saved.type==='static'){
        const {review,files}=site.unpack(await fs.readFile(await read('site.json')),commit,saved.archive);
        result.saved.site=review;
        if(includeFiles)result.files=files;
      }else if(saved.archive!==await checksum(await read('codigo.zip')))throw Error();
      return result;
    } catch {throw Error(conflict)}
  }
  return {...state,commit};
}

const stageMarker='.reversaship-preparo.json';
const stageFiles=new Set([stageMarker,'codigo.zip','site.json','plano.json']);
const staleAfter=24*60*60*1000;

async function discardStage(parent,stage) {
  if(path.dirname(stage)!==parent||!/^\.preparo-[A-Za-z0-9]{6}$/.test(path.basename(stage)))return;
  if(path.relative(stage,await fs.realpath(stage)))return;
  const files=await fs.readdir(stage);
  if(files.some(name=>!stageFiles.has(name)))return;
  for(const name of files){
    const entry=await fs.lstat(path.join(stage,name));
    if(!entry.isFile()||entry.nlink!==1)return;
  }
  for(const name of files.filter(name=>name!==stageMarker))await fs.unlink(path.join(stage,name));
  if(files.includes(stageMarker))await fs.unlink(path.join(stage,stageMarker));
  await fs.rmdir(stage);
}

async function discardStaleStages(parent) {
  const names=await fs.readdir(parent).catch(err=>{if(err.code==='ENOENT')return [];throw err});
  for(const name of names.filter(name=>/^\.preparo-[A-Za-z0-9]{6}$/.test(name)).slice(0,32)){
    const stage=path.join(parent,name);
    try{
      if(path.relative(stage,await fs.realpath(stage)))continue;
      const marker=path.join(stage,stageMarker);
      const stat=await fs.lstat(marker);
      if(!stat.isFile()||stat.nlink!==1||stat.size>128||Date.now()-stat.mtimeMs<staleAfter)continue;
      const record=JSON.parse(await fs.readFile(marker,'utf8'));
      if(record.version!==1||!Number.isInteger(record.pid)||record.pid<1||record.pid>2147483647)continue;
      try{process.kill(record.pid,0);continue}catch(err){if(err.code!=='ESRCH')continue}
      await discardStage(parent,stage);
    }catch{/* Unknown, locked or changed artifacts are left alone. */}
  }
}

async function prepare(base,project,input,ports=occupied,activePort=null) {
  const state=await inspect(base,project);
  if (!state.commit || input.commit!==state.commit || state.saved) throw Error(conflict);
  const host=publicHost(input.host);
  const port=portNumber(input.port);
  const preview=state.dev.unknown?portNumber(input.preview):null;
  if (state.dev.unknown&&!preview) throw Error('Confirme a porta privada usada no desenvolvimento.');
  if (!port || port<1024 || port===preview || state.dev.ports.includes(port)) throw Error('Escolha uma porta entre 1024 e 65535 diferente do desenvolvimento.');
  if(activePort!==null&&activePort!==port)throw Error('Use a porta da versão em uso ou desligue o site antes de mudar a porta.');
  if (port!==activePort&&(await ports()).has(port)) throw Error('A porta já está em uso neste PC. Escolha outra.');
  const commit=state.commit;
  const content=input.site===undefined?null:await site.compile(project,commit,input.site);
  let bytes=content?.length||0;
  if(!content){
    const listing=await git(project,['--no-replace-objects','ls-tree','-rlz',commit],{maxBuffer:8*1024*1024});
    for (const row of listing.stdout.split('\0').filter(Boolean)) {
      const item=row.match(/^100[0-7]{3} blob \w+\s+(\d+)\t(.+)$/);
      if(!item || /(?:^|\/)(?:\.env(?:\..*)?|\.ssh|\.git|credentials|id_rsa|.*\.(?:sqlite3?|db|sql|dump|pem|pfx|key))(?:$|\/)/i.test(item[2]))
        throw Error('A revisão inclui links, dependências externas ou arquivos sensíveis. Separe uma versão de código sem esses itens.');
      bytes+=Number(item[1]);
    }
  }
  const parent=await location(base,project,'versoes');
  await discardStaleStages(parent);
  const stats=await fs.statfs(base);
  if(stats.bavail*stats.bsize<bytes*1.1+64*1024**2)throw Error('Não há espaço suficiente para separar esta versão.');
  const folder=path.join(parent,commit);
  await fs.mkdir(await location(base,project,'dados'),{recursive:true});
  await fs.mkdir(parent,{recursive:true});
  const stage=await fs.mkdtemp(path.join(parent,'.preparo-'));
  try {
  await fs.writeFile(path.join(stage,stageMarker),JSON.stringify({version:1,pid:process.pid}),{flag:'wx',mode:0o600});
  const plan={commit,bind:'127.0.0.1',port,host,exposure:'disabled'};
  if(content){
    await fs.writeFile(path.join(stage,'site.json'),content,{flag:'wx',mode:0o600});
    plan.type='static';
    plan.archive=site.sha(content);
  }else{
    const archive=path.join(stage,'codigo.zip');
    await git(project,['--no-replace-objects','archive','--format=zip','--output='+archive,commit]);
    plan.archive=await checksum(archive);
  }
  if(commit!==await cleanRevision(project))throw Error(conflict);
  await fs.writeFile(path.join(stage,'plano.json'),JSON.stringify(plan,null,2)+'\n',{flag:'wx',mode:0o600});
  if (await fs.lstat(folder).then(()=>true,err=>{if(err.code!=='ENOENT')throw err;return false})) throw Error(conflict);
  await fs.rename(stage,folder);
  await fs.unlink(path.join(folder,stageMarker)).catch(()=>{});
  } finally {
    await discardStage(parent,stage).catch(()=>{});
  }
  return inspect(base,project);
}

module.exports={inspect,prepare};
