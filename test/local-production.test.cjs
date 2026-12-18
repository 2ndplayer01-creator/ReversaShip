'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const os=require('node:os'),fs=require('node:fs/promises'),path=require('node:path');
const {git}=require('../desktop/delivery.cjs');
const local=require('../desktop/local-production.cjs');
const {LocalAccess}=require('../desktop/local-access.cjs');
const {AnswerHelp}=require('../desktop/answer-help.cjs');

async function fixture(t) {
  const base=await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(),'rs-pc-')));
  t.after(async()=>{
    if(path.dirname(base)===await fs.realpath(os.tmpdir())&&path.basename(base).startsWith('rs-pc-'))
      await fs.rm(base,{recursive:true,force:true});
  });
  const folder=path.join(base,'desenvolvimento'), project={key:'calculadora',folder};
  await fs.mkdir(path.join(folder,'.reversaship'),{recursive:true});
  const docker=path.join(folder,'.reversaship','compose.yaml');
  await fs.writeFile(docker,'services:\n  app:\n    ports: ["127.0.0.1:4020:8080"]\n');
  await fs.writeFile(path.join(folder,'index.html'),'<main>versão 1</main>');
  await git(project,['init','-q']);
  await git(project,['add','.']);
  await git(project,['-c','user.name=Teste','-c','user.email=teste@lab.invalid','commit','-qm','Exemplo local']);
  const {commit,root,dev}=await local.inspect(base,project);
  const input={commit,port:'54105',host:'site.invalid'};
  const prepare=(extra={})=>local.prepare(base,project,{...input,...extra},async()=>new Set([4300]));
  return {base,project,input,root,dev,prepare};
}

test('produção privada separa a versão, a configuração e os dados do desenvolvimento, sem executar a revisão',async t=>{
  const {base,project,input,root,dev,prepare}=await fixture(t);
  assert.deepEqual(dev,{ports:[4020],unknown:false});
  await assert.rejects(prepare({port:4020}),/diferente/);
  await assert.rejects(prepare({port:4300}),/em uso/);
  for(const host of ['localhost','127.0.0.1','https://site.invalid/admin','postgres://site.invalid','a:b@host.invalid']){
    await assert.rejects(prepare({host}),/domínio/);
  }
  await assert.rejects(fs.stat(root),{code:'ENOENT'});
  const state=await prepare();
  const release=path.join(root,'versoes',input.commit);
  assert.equal(state.saved.host,'site.invalid');
  assert.equal(JSON.parse(await fs.readFile(path.join(release,'plano.json'))).exposure,'disabled');
  assert.deepEqual(await fs.readdir(path.join(root,'dados')),[]);
  await fs.writeFile(path.join(root,'dados','registro'),'protegido');
  await assert.rejects(prepare(),/mudou/);
  const before=await fs.readFile(path.join(release,'codigo.zip'));
  await fs.writeFile(path.join(project.folder,'index.html'),'<main>versão 2</main>');
  assert.match((await local.inspect(base,project)).reason,/Git/);
  assert.deepEqual(await fs.readFile(path.join(release,'codigo.zip')),before);
  assert.equal(await fs.readFile(path.join(root,'dados','registro'),'utf8'),'protegido');
  assert(!(await fs.readdir(project.folder)).includes('dados'));
  assert.notEqual((await local.inspect(base,{...project,key:'outro'})).root,root);
});

test('texto livre nunca vira comando e só um endpoint de produção comprovado recebe autorização específica',async t=>{
  const {base,project,input,prepare}=await fixture(t);
  await prepare();
  const choice='escolha fictícia';
  assert.deepEqual(await new LocalAccess(base).check(project,choice),{state:'unavailable'});
  const calls=[];
  const web={service:'public-web',state:'off',commit:input.commit,endpoint:'http://127.0.0.1:54105',
    origin:'https://site.invalid',isolated:true,healthy:true};
  const client=new LocalAccess(base,{id:choice,status:async project=>({...web,project}),
    start:async(_project,options)=>{calls.push('start');assert.equal(options.endpoint,web.endpoint);web.state='on'},
    stop:async()=>{calls.push('stop');web.state='off'}});
  for(const [key,bad] of Object.entries({service:'admin',endpoint:'http://127.0.0.1:4020',origin:'https://site.invalid/admin',isolated:false,healthy:false,commit:'outra'})){
    const before=web[key];web[key]=bad;
    await assert.rejects(client.check(project,choice),/verificar/);
    web[key]=before;
  }
  const start={choice,action:'start',ticket:(await client.check(project,choice)).ticket};
  await assert.rejects(client.change(project,start));
  start.confirmed=true;
  await assert.rejects(client.change(project,start));
  assert.deepEqual(calls,[]);
  start.ticket=(await client.check(project,choice)).ticket;
  assert.equal((await client.change(project,start)).state,'on');
  assert.equal((await client.check(project,choice)).state,'on');
  await assert.rejects(client.change(project,start));
  assert.equal((await client.change(project,{action:'stop',choice})).state,'stopped');
  assert.equal((await client.check(project,choice)).state,'off');
  assert.deepEqual(calls,['start','stop']);
});

test('a ajuda de túnel só recebe a pergunta e o rascunho, inclusive vazio, sem tarefa ou credenciais do projeto',async()=>{
  const project={key:'calc',folder:'local',production:{host:'privado.invalid',identityFile:'privado'}};
  const data={projects:{calc:project},sessions:{},assistantModels:{answers:{acct:'lab',model:'fixture'}}};
  const sessions={store:{folder:'isolado',data},accountAt:async()=>({provider:'openai'})};
  const calls=[];
  const help=new AnswerHelp(sessions,async call=>{calls.push(call);return {orientacao:'Opções',sugestao:'Meu texto'}},async()=>'fixture');
  const req={mode:'tunnel',caption:'Sua resposta',draft:'',project:'calc',id:'primeira'};
  assert.equal((await help.suggest(req)).suggestion,'Meu texto');
  assert.equal((await help.suggest({...req,draft:'Por um dia'})).suggestion,'Meu texto');
  assert.match(calls[0].instructions,/HTTPS/);
  assert.match(calls[0].input.campo,/túnel/);
  assert.equal(calls[1].input.rascunho,'Por um dia');
  assert.doesNotMatch(JSON.stringify(calls[0].input),/privado/);
  await assert.rejects(help.suggest({...req,session:'alheia'}));
  assert.deepEqual(data.sessions,{});
  assert.equal(calls.length,2);
});

const {LocalWeb}=require('../desktop/local-web.cjs');
const {compile,sha}=require('../desktop/static-site.cjs');
const http=require('node:http');

async function release(project,changes){
  for(const [file,text] of Object.entries(changes)){
    const dest=path.join(project.folder,file);
    await fs.mkdir(path.dirname(dest),{recursive:true});
    await fs.writeFile(dest,text);
  }
  await git(project,['add','.']);
  await git(project,['-c','user.name=Teste','-c','user.email=teste@lab.invalid','commit','-qm','Site estático']);
  return (await git(project,['rev-parse','HEAD'])).stdout.trim();
}

async function reserve(){
  const server=http.createServer();
  await new Promise((done,fail)=>server.on('error',fail).listen(0,'127.0.0.1',done));
  return server;
}
const free=server=>new Promise(done=>server.close(done));

test('saída explícita sem raiz, configuração, administração ou documentação interna',async t=>{
  const {base,project,input,root}=await fixture(t);
  const runner=new LocalWeb(base);
  await assert.rejects(runner.prepare(project,input),/pasta pública/);
  const commit=await release(project,{
    'public/index.html':'ok','public/credentials.js':'privado',
    'dist/index.html':'ok','dist/admin/index.html':'restrito',
    'out/index.html':'ok','out/_reversa_sdd/arquivo.md':'interno',
    'build/index.html':'ok','build/env.json':'configuração',
    'www/index.html':'ok','www/assets/estilo.css':'main{}'
  });
  for(const folder of ['', '.', 'docs', 'public', 'dist', 'build', 'out', 'site']){
    await assert.rejects(compile(project,commit,folder),/pasta pública|itens fora/);
  }
  const content=await compile(project,commit,'www');
  assert.deepEqual(JSON.parse(content).assets.map(x=>x[0]),['assets/estilo.css','index.html']);
  await assert.rejects(fs.stat(root),{code:'ENOENT'});
});

test('a aprovação confere hash e revisão mesmo se o plano e a saída forem alterados juntos',async t=>{
  const {base,project,root}=await fixture(t);
  const runner=new LocalWeb(base);
  const commit=await release(project,{'public/index.html':'A'});
  const held=await reserve();
  const port=held.address().port;
  await free(held);
  await runner.prepare(project,{site:'public',port,commit});
  const state=await runner.review(project);
  const action={current:null,action:'start',commit,port,hash:state.saved.site.hash};
  await assert.rejects(runner.change(project,action),/estado/);
  action.confirmed=true;
  await assert.rejects(runner.change(project,{...action,port:port+1}),/estado/);
  const folder=path.join(root,'versoes',commit);
  const file=path.join(folder,'site.json'), plan=path.join(folder,'plano.json');
  const altered=JSON.parse(await fs.readFile(file,'utf8'));
  altered.assets[0][1]=Buffer.from('B').toString('base64');
  const bytes=JSON.stringify(altered);
  await fs.writeFile(file,bytes);
  await assert.rejects(runner.change(project,action),/incompleto/);
  const changed={...JSON.parse(await fs.readFile(plan,'utf8')),archive:sha(bytes)};
  await fs.writeFile(plan,JSON.stringify(changed));
  await assert.rejects(runner.change(project,action),/estado/);
  await assert.rejects(runner.change(project,{...action,hash:changed.archive}),/estado/);
  assert.equal(runner.sites.size,0);
});

test('porta ocupada, revisão antiga e desligamento de outra sessão não trocam a versão ativa',async t=>{
  const {base,project,root}=await fixture(t);
  const runner=new LocalWeb(base);
  t.after(()=>runner.shutdown());
  const commit=await release(project,{'public/index.html':'página A'});
  const other=await reserve();
  const port=other.address().port;
  try{
    const prepared=await local.prepare(base,project,{site:'public',port,commit},async()=>new Set());
    const start={current:null,action:'start',confirmed:true,commit,port,hash:prepared.saved.site.hash};
    await assert.rejects(runner.change(project,start),/porta local/);
    assert.equal(runner.sites.size,0);
    await free(other);
    await runner.change(project,start);
    const {running}=await runner.review(project);
    assert.equal(running.verified,true);
    await assert.rejects(runner.change(project,start),/estado/);
    const stop={action:'stop',confirmed:true,current:running.id};
    await assert.rejects(runner.change({...project,key:'outro'},stop),/estado/);
    await fs.writeFile(path.join(root,'versoes',commit,'site.json'),'incompleto');
    const review=await runner.review(project);
    assert.match(review.reason,/incompleto/);
    assert.equal(review.running.verified,true);
    await runner.change(project,stop);
    assert.equal(runner.sites.size,0);
    await assert.rejects(runner.change(project,stop),/estado/);
  }finally{if(other.listening)await free(other)}
});

test('recovers only marked stale preparations belonging to this project',async t=>{
  const {base,project,root,input,prepare}=await fixture(t);
  const other=(await local.inspect(base,{...project,key:'other-project'})).root;
  const version=path.join(root,'versoes');
  const distant=2147483647;
  const old=new Date(Date.now()-48*60*60*1000);
  async function partial(parent,name,pid,when,unknown=false) {
    const dir=path.join(parent,name);
    await fs.mkdir(dir,{recursive:true});
    await fs.writeFile(path.join(dir,'codigo.zip'),'partial');
    if(pid!==null){
      const file=path.join(dir,'.reversaship-preparo.json');
      await fs.writeFile(file,JSON.stringify({version:1,pid}));
      await fs.utimes(file,when,when);
    }
    if(unknown)await fs.writeFile(path.join(dir,'manual'),'preserve');
    return dir;
  }
  const stale=await partial(version,'.preparo-stale0',distant,old);
  const keep=[
    await partial(version,'.preparo-active',process.pid,old),
    await partial(version,'.preparo-fresh0',distant,new Date()),
    await partial(version,'.preparo-legacy',null,old),
    await partial(version,'.preparo-custom',distant,old,true),
    await partial(path.join(other,'versoes'),'.preparo-stale0',distant,old)
  ];
  await prepare();
  await assert.rejects(fs.stat(stale),{code:'ENOENT'});
  for(const dir of keep)assert.equal(await fs.readFile(path.join(dir,'codigo.zip'),'utf8'),'partial');
  assert.deepEqual((await fs.readdir(path.join(version,input.commit))).sort(),['codigo.zip','plano.json']);
});

test('Cloudflare escolhido explicitamente fixa a origem autorizada e exige prova HTTPS',async t=>{
  const {CloudflareLocal}=require('../desktop/cloudflare-local.cjs');
  const {EventEmitter}=require('node:events');
  const {base,project}=await fixture(t);
  const web=new LocalWeb(base);
  t.after(()=>web.shutdown());
  const commit=await release(project,{'public/index.html':'pagina A'});
  const probePort=await reserve();
  const port=probePort.address().port;
  await free(probePort);
  const prepared=await local.prepare(base,project,{site:'public',host:'demo.example.com',port,commit},async()=>new Set());
  const start={current:null,action:'start',confirmed:true,commit,port,hash:prepared.saved.site.hash};
  await web.change(project,start);
  const profile=await fs.mkdtemp(path.join(base,'tunnel-test-'));
  const fake='00000000-0000-0000-0000-000000000099';
  const credential=path.join(profile,'demo.example.com.json');
  await fs.writeFile(credential,JSON.stringify({AccountTag:'2'.repeat(32),TunnelID:fake,TunnelSecret:'a'.repeat(40)}));
  let allow=false,hang=false,killed=0,calls=0,config,child,binaryStamp='first';
  const connector=new CloudflareLocal(profile,web,{
    binary:async()=>({file:'/cloudflared-test',stamp:binaryStamp}),
    spawn:(_binary,args,options)=>{
      calls++;
      assert.deepEqual(args,['tunnel','--config',args[2],'--no-autoupdate','run',fake]);
      assert.equal(options.stdio,'ignore');
      config=JSON.parse(require('node:fs').readFileSync(args[2]));
      child=new EventEmitter();
      child.kill=()=>{killed++;if(!hang)queueMicrotask(()=>child.emit('close'));};
      return child;
    },
    proof:async(origin,challenge,expected)=>{
      assert.equal(origin,'https://demo.example.com');
      assert.equal(expected,commit);
      const response=await fetch('http://127.0.0.1:'+port+challenge.path);
      assert.equal(await response.text(),challenge.token);
      assert.equal(response.headers.get('x-reversaship-revision'),commit);
      return allow;
    },
    delay:async()=>{},attempts:1,exitWait:20
  });
  t.after(()=>connector.shutdown());
  const access=new LocalAccess(base,connector);
  assert.deepEqual(await access.check(project,'usar cloudflare qualquer'),{state:'unavailable'});
  const args={choice:'Cloudflare Tunnel',action:'start',confirmed:true};
  await assert.rejects(access.change(project,args),/verificar/);
  assert.equal(calls,0);
  const first=await access.check(project,args.choice);
  assert.equal(first.inputs,undefined);
  args.ticket=first.ticket;
  binaryStamp='replaced';
  await assert.rejects(access.change(project,args),/verificar/);
  assert.equal(calls,0);
  args.ticket=(await access.check(project,args.choice)).ticket;
  await fs.writeFile(credential,JSON.stringify({AccountTag:'2'.repeat(32),TunnelID:fake,TunnelSecret:'b'.repeat(40)}));
  await assert.rejects(access.change(project,args),/verificar/);
  assert.equal(calls,0);
  args.ticket=(await access.check(project,args.choice)).ticket;
  await assert.rejects(access.change(project,args),/HTTPS/);
  assert.equal(calls,1);assert.equal(killed,1);assert.equal(connector.locked(),false);
  allow=true;
  args.ticket=(await access.check(project,args.choice)).ticket;
  assert.equal((await access.change(project,args)).state,'on');
  assert.deepEqual(config.ingress,[
    {hostname:'demo.example.com',service:'http://127.0.0.1:'+port,originRequest:{httpHostHeader:config.ingress[0].originRequest.httpHostHeader}},
    {service:'http_status:404'}
  ]);
  const hostAlias=config.ingress[0].originRequest.httpHostHeader;
  assert.match(hostAlias,/^rs-[a-f0-9-]+\.invalid$/);
  const originStatus=host=>new Promise((resolve,reject)=>{
    const req=require('node:http').get({host:'127.0.0.1',port,headers:{host}},response=>{response.resume();resolve(response.statusCode);});
    req.on('error',reject);
  });
  assert.equal(await originStatus(hostAlias),200);
  assert.equal(config['credentials-file'],credential);
  assert.doesNotMatch(JSON.stringify(config),/[ab]{20}/);
  const stop={action:'stop',current:(await web.review(project)).running.id,confirmed:true};
  await assert.rejects(web.change(project,stop),/Desligue/);
  allow=false;
  assert.equal((await access.check(project,args.choice)).state,'unverified');
  hang=true;
  await assert.rejects(access.change(project,{choice:args.choice,action:'stop'}),/revogado/);
  assert.equal(connector.locked(),true);
  assert.equal(await originStatus(hostAlias),400);
  assert.equal(await originStatus('127.0.0.1:'+port),200);
  hang=false;
  assert.equal((await access.change(project,{choice:args.choice,action:'stop'})).state,'stopped');
  assert.equal(connector.locked(),false);
  await web.change(project,stop);
  assert.deepEqual(await fs.readdir(profile),['demo.example.com.json']);
});

test('fechar o app durante a verificacao impede registrar o tunel como ativo',async t=>{
  const {CloudflareLocal}=require('../desktop/cloudflare-local.cjs');
  const {EventEmitter}=require('node:events');
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'rs-close-tunnel-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const child=new EventEmitter();
  let revoked=false,starts=0,markProbe,finishProbe;
  const begun=new Promise(resolve=>{markProbe=resolve;});
  const finishing=new Promise(resolve=>{finishProbe=resolve;});
  child.kill=()=>{queueMicrotask(()=>child.emit('close'));};
  const adapter=new CloudflareLocal(root,{publicProof:()=>({path:'/probe',token:'fake',alias:'random.invalid',
    revoke:()=>{revoked=true;}})},
  {credential:async()=>({file:path.join(root,'fake.json'),id:'fake-tunnel',stamp:'secret-fixture'}),binary:async()=>({file:'/fake.exe',stamp:'binary-fixture'}),
    spawn:()=>{starts++;return child;},proof:()=>{markProbe();return finishing;},attempts:1,delay:async()=>{}});
  const starting=adapter.start('project',{origin:'https://demo.example.com',endpoint:'http://127.0.0.1:55121',commit:'a'.repeat(40),inputs:require('node:crypto').createHash('sha256').update(JSON.stringify(['secret-fixture','binary-fixture'])).digest('hex')});
  const rejected=assert.rejects(starting,/HTTPS/);
  await begun;
  adapter.shutdown();
  assert.equal(revoked,true);
  finishProbe(true);
  await rejected;
  assert.equal(adapter.locked(),false);
  assert.equal(starts,1);
  assert.deepEqual(await fs.readdir(root),[]);
});
