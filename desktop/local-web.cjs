'use strict';

const http=require('node:http');
const {randomUUID}=require('node:crypto');
const {digest}=require('./update-profile.cjs');
const production=require('./local-production.cjs');
const site=require('./static-site.cjs');
const host='127.0.0.1';
const changed='A versão ou o estado do site mudou. Confira novamente antes de continuar.';
const identity=project=>digest([project.key,project.folder]);

// Do not resolve URLs against any filesystem. Only the reviewed bytes of one release exist here.
function respond(slot,request,response){
  const version=slot.current;
  response.setHeader('Cache-Control','no-store');
  response.setHeader('X-Content-Type-Options','nosniff');
  response.setHeader('Cross-Origin-Resource-Policy','same-origin');
  if(request.headers.host!==host+':'+slot.port&&(!slot.proof||request.headers.host!==slot.proof.alias))return response.writeHead(400).end();
  if(!['GET','HEAD'].includes(request.method))return response.writeHead(405).end();
  const url=request.url.split('?')[0];
  if (slot.proof?.path===url){
    response.writeHead(200,{'X-ReversaShip-Revision':version.commit,'Content-Type':'text/plain'});
    return response.end(request.method==='HEAD'?undefined:slot.proof.token);
  }
  const item=version.files.get(url==='/'?'index.html':url.startsWith('/')?url.slice(1):'');
  if(!item)return response.writeHead(404).end();
  response.writeHead(200,{
    'Content-Type':item.type,'Content-Length':item.data.length,'X-ReversaShip-Revision':version.commit,
    'Content-Security-Policy':item.type==='image/svg+xml'?"default-src 'none'; sandbox":
      "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
  });
  response.end(request.method==='HEAD'?undefined:item.data);
}

function verify(slot){
  const version=slot.current;
  return new Promise(resolve=>{
    const check=http.get({host,port:slot.port,path:'/',agent:false,timeout:2500},response=>{
      const bytes=version.files.get('index.html').data;
      let offset=0;
      response.on('error',()=>resolve(false));
      response.on('data',chunk=>{
        if(!bytes.subarray(offset,offset+chunk.length).equals(chunk)){resolve(false);response.destroy();return}
        offset+=chunk.length;
      });
      response.on('end',()=>resolve(slot.current===version&&response.statusCode===200&&
        response.headers['x-reversaship-revision']===version.commit&&offset===bytes.length));
    });
    check.on('timeout',()=>check.destroy());
    check.on('error',()=>resolve(false));
  });
}

function close(slot){
  return new Promise(resolve=>{
    slot.server.close(resolve);
    slot.server.closeAllConnections();
  });
}

class LocalWeb {
  constructor(base){
    this.base=base;
    this.sites=new Map();
  }

  async review(project){
    const slot=this.sites.get(identity(project));
    let state;
    try{state=await production.inspect(this.base,project)}
    catch(error){
      // A pending or damaged preparation must never hide the controls of a running release.
      state={reason:error.message};
    }
    if(slot)state.running={id:slot.id,commit:slot.current.commit,previous:slot.previous?.commit,
      port:slot.port,url:'http://'+host+':'+slot.port+'/',verified:await verify(slot)};
    return state;
  }

  publicProof(project,scope){
    const slot=this.sites.get(identity(project));
    if(!slot||slot.proof||slot.current.commit!==scope.commit||slot.id!==scope.binding||scope.endpoint!=='http://'+host+':'+slot.port||
       scope.service!=='public-web')throw Error(changed);
    const proof={path:'/.well-known/reversaship-'+randomUUID(),token:randomUUID(),alias:'rs-'+randomUUID()+'.invalid'};
    slot.proof=proof;
    return {...proof,revoke:()=>{if(slot.proof===proof)delete slot.proof;}};
  }

  async prepare(project,input){
    const slot=this.sites.get(identity(project));
    if(typeof input.site!=='string'||!input.site)throw Error('Indique uma pasta pública versionada com index.html. Sem essa saída, a produção local não pode iniciar.');
    return production.prepare(this.base,project,input,undefined,slot?.port??null);
  }

  // The caller serializes changes per project with Sessions.exclusive.
  async change(project,input){
    const key=identity(project);
    const slot=this.sites.get(key);
    if(slot?.proof)throw Error('Desligue o túnel antes de mudar a versão ou desligar o site.');
    if(input.confirmed!==true||input.current!==(slot?.id??null))throw Error(changed);
    if(input.action==='stop'&&slot){
      await close(slot);
      this.sites.delete(key);
      return;
    }
    let version;
    if(input.action==='rollback'&&slot?.previous&&input.commit===slot.previous.commit){
      version=slot.previous;
    }else{
      if(input.action!==(slot?'activate':'start'))throw Error(changed);
      const {saved,commit,dev,files}=await production.inspect(this.base,project,true);
      if(!saved?.site||input.commit!==commit||input.hash!==saved.site.hash||input.port!==saved.port||
         dev.ports.includes(saved.port)||slot&&(slot.port!==saved.port||slot.current.commit===commit))throw Error(changed);
      // Recheck against the committed Git blobs, even if the private artifact and its plan both changed.
      if(site.sha(await site.compile(project,commit,saved.site.folder))!==input.hash)throw Error(changed);
      version={files,commit};
    }
    if(slot){
      const previous=slot.current;
      slot.current=version;
      if(!await verify(slot)){
        slot.current=previous;
        throw Error('A verificação HTTP falhou. A versão anterior foi mantida. Confira o estado do site.');
      }
      slot.previous=previous;
      slot.id=randomUUID();
      return;
    }
    const first={current:version,port:input.port,id:randomUUID()};
    const server=http.createServer({requestTimeout:10000,headersTimeout:5000},(req,res)=>respond(first,req,res));
    first.server=server;
    await new Promise((resolve,reject)=>{
      server.on('error',()=>reject(Error('Não foi possível abrir esta porta local. Confira se ela está livre.')));
      server.listen({host,port:first.port,exclusive:true},resolve);
    });
    if(!await verify(first)){
      await close(first);
      throw Error('A verificação HTTP do site falhou. O serviço foi desligado.');
    }
    this.sites.set(key,first);
  }

  shutdown(){
    for(const slot of this.sites.values())void close(slot);
    this.sites.clear();
  }
}
module.exports={LocalWeb};
