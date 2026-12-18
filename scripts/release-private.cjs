
'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {createReadStream}=require('node:fs');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const digest=/^[0-9a-f]{64}$/;
const oid=/^[0-9a-f]{40}$/;

function privateTarget(repo, slug, login) {
  if(repo?.private!==true || repo.permissions?.push!==true ||
     repo.full_name?.toLowerCase()!==slug.toLowerCase() || repo.owner?.login?.toLowerCase()!==login.toLowerCase()) {
    throw Error('Destino privado ou conta proprietária não confirmados. Não publiquei.');
  }
}
const shape=(tag,value,commit)=>value?.ref==='refs/tags/'+tag && value.object?.type==='commit'&&value.object.sha===commit;
const cleanName=name=>name.replace(/[ .-]+/g,'.').toLowerCase();

async function publishStable({slug,version,commit,files,login,api,create,approved=false}) {
  if(!/^[a-z0-9-]+\/reversaship$/i.test(slug)||!/^\d+\.\d+\.\d+$/.test(version)||!oid.test(commit))throw Error('Destino, versão ou commit inválidos.');
  if(!Array.isArray(files)||files.length!==2||
     files[0].name!=='ReversaShip Setup '+version+'.exe'||files[1].name!==files[0].name+'.sha256'||
     files.some(f=>!digest.test(f.sha)||!Number.isSafeInteger(f.bytes)||f.bytes<1||f.bytes>=2*1024**3))
    throw Error('Instalador ou checksum não conferidos.');
  const root='repos/'+slug,tag='v'+version,ref=root+'/git/ref/tags/'+tag;
  const safeRepo=async()=>{
    const repo=await api(root);privateTarget(repo,slug,login);
    const branch=await api(root+'/branches/'+encodeURIComponent(repo.default_branch));
    if(branch?.commit?.sha!==commit)throw Error('O commit do instalador não é a ponta da branch principal remota.');
    return repo;
  };
  const optional=async endpoint=>{try{return await api(endpoint)}catch(e){if(e.status===404)return null;throw e;}};
  const repo=await safeRepo();
  let current=await optional(ref);
  if(current&&!shape(tag,current,commit))throw Error('A tag já pertence a outro commit. Não sobrescrevi.');
  const releasePath=root+'/releases/tags/'+tag;
  const bad='O GitHub não confirmou os dois arquivos com os hashes esperados. Confira a Release antes de repetir.';
  const verify=(release)=>{
    if(!release||release.draft!==false||release.prerelease!==false||release.tag_name!==tag||!Array.isArray(release.assets)||
       !files.every(f=>release.assets.some(a=>cleanName(a.name)===cleanName(f.name)&&a.size===f.bytes&&a.state==='uploaded'&&a.digest==='sha256:'+f.sha)))throw Error(bad);
    return {tag,url:'https://github.com/'+repo.full_name+'/releases/tag/'+tag};
  };
  const existing=await optional(releasePath);
  if(existing){
    if(!shape(tag,current,commit))throw Error('Release sem origem confirmada.');
    return {...verify(existing),state:'existente'};
  }
  if(!approved)return {tag,commit,repository:repo.full_name,state:'prévia'};
  if(!current){
    try{await api(root+'/git/refs',{ref:'refs/tags/'+tag,sha:commit});}
    catch { /* Consulta abaixo distingue resposta perdida de tag não criada. */ }
    current=await optional(ref);
    if(!shape(tag,current,commit))throw Error('A tag não foi confirmada. Não enviei o instalador.');
  }
  await safeRepo();
  if(!shape(tag,await api(ref),commit))throw Error('A tag mudou. Não enviei o instalador.');
  try{await create({slug,tag,commit,files});}catch{ /* Nunca repetir upload sem consultar o destino. */ }
  return {...verify(await optional(releasePath)),state:'publicada'};
}

async function fileEvidence(file){
 const stat=await fs.lstat(file);
 if(!stat.isFile()||stat.nlink!==1)throw Error('Anexo não é um arquivo local comum.');
 const h=createHash('sha256');for await(const part of createReadStream(file))h.update(part);
 return {file,name:path.basename(file),bytes:stat.size,sha:h.digest('hex')};
}

async function main(){
 const [slug,flag,...rest]=process.argv.slice(2);
 if(!slug||rest.length||(flag!==undefined&&flag!=='--confirmar'))throw Error('Uso: npm run release:privada -- DONO/ReversaShip [--confirmar]');
 const root=path.resolve(__dirname,'..');
 const git=args=>execFileSync('git',args,{cwd:root,windowsHide:true,encoding:'utf8',timeout:15000}).trim();
 if(path.relative(root,git(['rev-parse','--show-toplevel']))||git(['status','--porcelain']))throw Error('Use a raiz do repositório Git, com a versão registrada e sem mudanças locais.');
 const commit=git(['rev-parse','HEAD']);
 if(!/^[a-z0-9-]+\/reversaship$/i.test(slug)||!['https://github.com/'+slug,'https://github.com/'+slug+'.git'].some(u=>u.toLowerCase()===git(['remote','get-url','origin']).toLowerCase()))throw Error('O origin local difere do destino indicado.');
 const {version}=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
 if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Versão inválida.');
 const dir=path.join(root,'release');
 const setup=path.join(dir,'ReversaShip Setup '+version+'.exe');
 const files=[await fileEvidence(setup),await fileEvidence(setup+'.sha256')];
 const proof=JSON.parse(await fs.readFile(setup+'.proveniencia.json','utf8'));
 if(proof.version!==version||proof.commit!==commit||proof.sha256!==files[0].sha||
    (await fs.readFile(files[1].file,'utf8')).trim()!==files[0].sha)throw Error('Este instalador não foi comprovado neste commit.');
 const ghExe=path.join(root,'desktop','bin','gh.exe');
 const env={...process.env,GH_HOST:'github.com',GH_PROMPT_DISABLED:'1'};
 const gh=(args,timeout=25000)=>{
   try{return execFileSync(ghExe,args,{cwd:root,env,windowsHide:true,encoding:'utf8',timeout,stdio:['ignore','pipe','pipe']}).trim();}
   catch(e){const code=Number(String(e.stderr||'').match(/\bHTTP (\d{3})\b/)?.[1]);throw Object.assign(Error('O GitHub não confirmou a operação.'),{status:code});}
 };
 const api=async(e,body)=>JSON.parse(gh(['api','--hostname','github.com',e,...(body?['--method','POST',...Object.entries(body).flatMap(([k,v])=>['-f',k+'='+v])]:[])]));
 const {login}=await api('user');
 if(!login)throw Error('Conta GitHub não confirmada.');
 const create=async({slug,tag,commit,files})=>gh(['release','create',tag,...files.map(f=>f.file),'--repo','github.com/'+slug,'--verify-tag','--title','ReversaShip '+version,'--notes','Commit verificado: '+commit+'. O instalador e seu checksum estão anexados.'],300000);
 console.log(JSON.stringify(await publishStable({slug,version,commit,files,login,api,create,approved:flag==='--confirmar'}),null,2));
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={publishStable};
