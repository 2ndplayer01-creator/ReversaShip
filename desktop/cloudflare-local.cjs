'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const https=require('node:https');
const {randomUUID,createHash}=require('node:crypto');
const fingerprint=value=>createHash('sha256').update(value).digest('hex');
const {setTimeout:delay}=require('node:timers/promises');
const {spawnTracked}=require('./process.cjs');
const refused='O t\u00fanel n\u00e3o confirmou esta vers\u00e3o por HTTPS. O conector foi desligado.';
const missing='Configure a credencial exclusiva deste t\u00fanel no perfil privado antes de continuar.';
async function credential(root,host){
  const file=path.join(root,host+'.json');
  try {
    if(path.relative(root,await fs.realpath(root))||path.relative(file,await fs.realpath(file)))throw Error();
    const stat=await fs.lstat(file);
    if(!stat.isFile()||stat.nlink!==1||stat.size>4096)throw Error();
    const raw=await fs.readFile(file,'utf8');
    const doc=JSON.parse(raw);
    if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(doc.TunnelID)||typeof doc.TunnelSecret!=='string'||doc.TunnelSecret.length<20||
        !/^[a-f0-9]{32}$/i.test(doc.AccountTag))throw Error();
    return {file,id:doc.TunnelID,stamp:fingerprint(raw)};
  }catch{throw Error(missing);}
}
async function trustedBinary(root){
  const candidate=path.join(root,'cloudflared.exe');
  try {
    if(!path.isAbsolute(candidate)||path.relative(candidate,await fs.realpath(candidate)))throw Error();
    const stat=await fs.lstat(candidate);
    if(!stat.isFile()||stat.nlink!==1||stat.size<1024)throw Error();
    const handle=await fs.open(candidate,'r');
    try {
      const header=Buffer.alloc(64), signature=Buffer.alloc(4);
      await handle.read(header,0,64,0);
      const offset=header.readUInt32LE(60);
      if(header.toString('ascii',0,2)!=='MZ'||offset<64||offset>Math.min(65536,stat.size-4))throw Error();
      await handle.read(signature,0,4,offset);
      if(signature.readUInt32LE()!==0x4550)throw Error();
    }finally{await handle.close();}
    return {file:candidate,stamp:fingerprint(JSON.stringify([candidate,stat.ino,stat.size,stat.ctimeMs,stat.mtimeMs]))};
  }catch{throw Error('Coloque o executável oficial cloudflared.exe na pasta privada do túnel.');}
}
function proof(origin,probe,commit){
  return new Promise(resolve=>{
    // Standard certificate validation; no redirects, cookies or credentials.
    const request=https.get(new URL(probe.path,origin),{timeout:2200,agent:false},response=>{
      if(response.statusCode!==200||response.headers['x-reversaship-revision']!==commit){response.destroy();return resolve(false);}
      let body='';
      response.on('error',()=>resolve(false));
      response.on('data',chunk=>{body+=chunk;if(body.length>128){response.destroy();resolve(false);}});
      response.on('end',()=>resolve(body===probe.token));
    });
    const deadline=setTimeout(()=>request.destroy(),2600);
    request.once('close',()=>clearTimeout(deadline));
    request.once('timeout',()=>request.destroy());
    request.once('error',()=>resolve(false));
  });
}
class CloudflareLocal {
  constructor(root,web,ops={}){
    this.id='Cloudflare Tunnel'; this.root=root; this.web=web; this.run=null;
    this.ops={credential,proof,binary:()=>trustedBinary(root),exitWait:3000,spawn:spawnTracked,delay,attempts:12,...ops};
  }
  matches(choice){return typeof choice==='string'&&choice.trim().toLowerCase()===this.id.toLowerCase();}
  locked(){return !!this.run;}
  canStop(identity){return this.run?.project===identity;}
  async status(identity,project){
    const run=this.run;
    if(run){
      if(run.project!==identity)throw Error('Desligue o outro t\u00fanel do ReversaShip antes de trocar de projeto.');
      const healthy=!run.stopping&&!!(await this.ops.proof(run.origin,run.probe,run.commit).catch(()=>false));
      if(this.run!==run)return {state:'off',project:identity};
      return {...run.scope,state:'on',project:identity,isolated:true,healthy:healthy&&!run.stopping};
    }
    if(!project)return {state:'off',project:identity};
    const web=await this.web.review(project);
    if(!web.saved?.site||!web.saved.host||!web.running?.verified||web.running.commit!==web.commit||web.running.port!==web.saved.port){
      throw Error('Prepare e inicie o site est\u00e1tico nesta porta, com o dom\u00ednio HTTPS do t\u00fanel.');
    }
    const {stamp:secret}=await this.ops.credential(this.root,web.saved.host);
    const {stamp:executable}=await this.ops.binary();
    return {state:'off',project:identity,commit:web.commit,origin:'https://'+web.saved.host,
      endpoint:'http://127.0.0.1:'+web.saved.port,binding:web.running.id,inputs:fingerprint(JSON.stringify([secret,executable])),service:'public-web',isolated:true,healthy:true};
  }
  async start(identity,scope,project){
    if(this.run)throw Error('H\u00e1 outro t\u00fanel ativo ou ligando.');
    const host=new URL(scope.origin).hostname;
    const run={project:identity,scope,origin:scope.origin,commit:scope.commit};
    this.run=run;
    try{
      const {file,id,stamp:secret}=await this.ops.credential(this.root,host);
      const {file:binary,stamp:executable}=await this.ops.binary();
      if(scope.inputs!==fingerprint(JSON.stringify([secret,executable])))throw Error(refused);
      if(this.run!==run||run.stopping)throw Error();
      run.probe=this.web.publicProof(project,scope);
      // Cloudflared accepts JSON (a subset of YAML) for its local config.
      const config=path.join(this.root,'.reversaship-'+randomUUID()+'.json');
      run.config=config;
      await fs.writeFile(config,JSON.stringify({
        tunnel:id,'credentials-file':file,ingress:[
          {hostname:host,service:scope.endpoint,originRequest:{httpHostHeader:run.probe.alias}},
          {service:'http_status:404'}
        ]
      }),{flag:'wx',mode:0o600});
      const lastCredential=await this.ops.credential(this.root,host);
      const lastBinary=await this.ops.binary();
      if(this.run!==run||run.stopping||lastCredential.file!==file||lastBinary.file!==binary||
         lastCredential.stamp!==secret||lastBinary.stamp!==executable)throw Error();
      const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>/^(PATH|SYSTEMROOT|WINDIR|TEMP|TMP)$/i.test(key)));
      run.child=this.ops.spawn(binary,['tunnel','--config',config,'--no-autoupdate','run',id],{cwd:this.root,env,stdio:'ignore',detached:false});
      run.exited=new Promise(resolve=>{
        const gone=()=>{run.ended=true;resolve();void this.release(run);};
        run.child.once('error',()=>{if(!run.child.pid)gone();});
        run.child.once('close',gone);
      });
      for(let i=0;i<this.ops.attempts&&this.run===run&&!run.stopping;i++){
        if(await this.ops.proof(run.origin,run.probe,run.commit).catch(()=>false)&&this.run===run&&!run.stopping)return;
        await this.ops.delay(750);
      }
      throw Error();
    }catch{
      await this.cleanup(run);
      throw Error(refused);
    }
  }
  async release(run){
    run.probe?.revoke();
    if (this.run===run) this.run=null;
    if (run.config)await fs.unlink(run.config).catch(()=>{});
  }
  async cleanup(run){
    run.stopping=true;
    run.probe?.revoke();
    if (!run.child || run.ended) return this.release(run);
    try { run.child.kill(); } catch {}
    let timer;
    try {
      await Promise.race([run.exited,new Promise((resolve,reject)=>{
        timer=setTimeout(()=>reject(Error('O acesso foi revogado. Aguarde o conector encerrar antes de continuar.')),this.ops.exitWait);
      })]);
    } finally {clearTimeout(timer);}
    return this.release(run);
  }
  async stop(identity){
    const run=this.run;
    if(run?.project===identity)await this.cleanup(run);
  }
  shutdown(){
    if(this.run)void this.cleanup(this.run).catch(()=>{});
  }
}
module.exports={CloudflareLocal,credential};

