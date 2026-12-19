'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {GitHub}=require('../desktop/github.cjs');
const {Store}=require('../desktop/store.cjs');
const {fixture,simulate,account,git,url,own}=require('./github-lab.cjs');

async function setup(t){
  const lab=await fixture(t);
  const store=await new Store(lab.data).open();
  const project={key:'local',folder:lab.source};
  store.data.accounts.lab=account;
  store.data.projects.local=project;
  const gh=new GitHub(store,()=>{}),service=gh.repositories;
  const mock=simulate(gh,service,lab.source);
  const preview=(mode='clone',change={})=>service.preview({mode,url,account:'lab',folder:lab.folder,...change},mode==='link'?project:null);
  const confirm=p=>service.confirm(p.ticket,p.action,p.action==='link'?project:null);
  return {...lab,store,project,gh,service,mock,preview,confirm};
}

test('subpasta identifica raiz e branch, vínculo só na raiz e sem alterações de histórico',async t=>{
  const {source,project,gh,preview,confirm,head}=await setup(t);
  project.folder=path.join(source,'src');
  await fs.mkdir(project.folder);
  const {local}=await gh.inspect(project);
  assert.equal(path.relative(source,local.root),'');
  assert.equal(local.branch,'main');
  assert.deepEqual(local.remotes,[]);
  await assert.rejects(preview('link'),/raiz/);
  project.folder=source;
  const p=await preview('link');
  assert.match(p.history,/difer|diverg/i);
  assert.equal(await git(source,'remote'),'');
  await confirm(p);
  assert.equal(await git(source,'remote','get-url','origin'),url);
  assert.equal(await git(source,'rev-parse','HEAD'),head);
  assert.equal(project.github,'lab');
  await assert.rejects(confirm(p));
});
test('URLs ambíguas, credenciais e push diferente não autorizam vínculo',async t=>{
  const {source,project,gh,preview,confirm}=await setup(t);
  for(const value of ['https://u:SECRET@github.com/team/sample','https://github.com.evil/team/sample',
      url+'?SECRET',url+'#x','file:///tmp/x','https://github.com/a/../team/sample',url+'/tree/main']){
    await assert.rejects(preview('clone',{url:value}),e=>!e.message.includes('SECRET'));
  }
  const p=await preview('link');
  await git(source,'remote','add','origin','https://u:SECRET@github.com/team/sample.git');
  await git(source,'remote','set-url','--push','origin',own);
  const before=await fs.readFile(path.join(source,'.git','config'));
  assert.doesNotMatch(JSON.stringify(await gh.inspect(project)),/SECRET/);
  await assert.rejects(confirm(p));
  await assert.rejects(preview('link'));
  assert.deepEqual(await fs.readFile(path.join(source,'.git','config')),before);
  await git(source,'remote','set-url','origin',url);
  await assert.rejects(preview('link'));
  await git(source,'remote','set-url','--push','origin',url);
  await git(source,'remote','set-url','--add','origin',own);
  await assert.rejects(preview('link'));
});
test('preserva SSH e HTTPS equivalentes, bloqueia desconhecido e reescritas',async t=>{
  const {source,preview,confirm}=await setup(t);
  await git(source,'remote','add','other','file:///unknown');
  await assert.rejects(preview('link'));
  await git(source,'remote','remove','other');
  await git(source,'config','url.https://example.invalid/.insteadOf','https://github.com/');
  await assert.rejects(preview('link'));
  await git(source,'config','--unset','url.https://example.invalid/.insteadOf');
  await git(source,'remote','add','origin','git@github.com:team/sample.git');
  await git(source,'remote','set-url','--push','origin',url);
  const config=path.join(source,'.git','config'),before=await fs.readFile(config);
  await confirm(await preview('link'));
  assert.deepEqual(await fs.readFile(config),before);
});
test('próprios privados, acesso negado, login alterado e permissão insuficiente',async t=>{
  const {service,preview,confirm,mock,folder}=await setup(t);
  const list=await service.list('lab',1);
  assert.deepEqual(list.items.map(x=>x.url),[own]);
  mock.denied=true;
  await assert.rejects(preview());
  mock.denied=false;
  mock.repo.permissions.push=false;
  await assert.rejects(preview('link'));
  mock.existing={...mock.fork,private:true,visibility:'private'};
  await assert.rejects(preview('clone',{url:own,account:null}));
  const p=await preview('clone',{url:own});
  assert.equal(p.visibility,'private');
  mock.user={login:'bob',id:33};
  await assert.rejects(confirm(p));
  mock.user=null;
  await confirm(await preview('clone',{url:own}));
  assert.equal(await git(folder,'remote','get-url','origin'),own);
});
test('clone público anônimo preserva branch e commit, recusa arquivos ocultos inclusive após prévia',async t=>{
  const {folder,head,preview,confirm,mock}=await setup(t);
  await fs.mkdir(folder);
  const p=await preview('clone',{account:null});
  const file=path.join(folder,'.keep');
  await fs.writeFile(file,'meu');
  await assert.rejects(confirm(p));
  await assert.rejects(preview());
  assert.equal(await fs.readFile(file,'utf8'),'meu');
  assert.equal(mock.clones,0);
  await fs.unlink(file);
  await confirm(await preview('clone',{account:null}));
  assert.equal(await git(folder,'branch','--show-current'),'main');
  assert.equal(await git(folder,'rev-parse','HEAD'),head);
  assert.equal(await git(folder,'remote','get-url','origin'),url);
});
test('cancelamento durante clone não abre nem apaga pasta existente',async t=>{
  const {folder,preview,confirm,service,mock}=await setup(t);
  await fs.mkdir(folder);
  mock.block=true;
  const p=await preview(), running=confirm(p);
  for(let i=0;i<100&&!mock.clones;i++)await new Promise(r=>setTimeout(r,20));
  assert.equal(mock.clones,1);
  await fs.writeFile(path.join(folder,'mine'),'safe');
  service.cancel(p.ticket);
  await assert.rejects(running);
  assert.deepEqual(await fs.readdir(folder),['mine']);
});
test('fork lento confirmado uma vez, com origin próprio e upstream original',async t=>{
  const {folder,preview,confirm,mock}=await setup(t);
  mock.delay=1;
  const p=await preview('fork');
  assert.equal(p.action,'create');
  assert.equal(mock.posts,0);
  assert.equal(p.destination,own);
  await confirm(p);
  await assert.rejects(confirm(p));
  assert.equal(mock.posts,1);
  assert.equal(await git(folder,'remote','get-url','origin'),own);
  assert.equal(await git(folder,'remote','get-url','upstream'),url);
});
test('fork homônimo recusado, existente exige reutilização explícita',async t=>{
  const {preview,confirm,mock}=await setup(t);
  mock.existing={...mock.fork,parent:{...mock.repo,id:77}};
  await assert.rejects(preview('fork'));
  mock.existing=mock.fork;
  const p=await preview('fork');
  assert.equal(p.action,'reuse');
  assert.equal(mock.clones,0);
  await confirm(p);
  assert.equal(mock.posts,0);
});
test('resposta perdida não repete POST nem aceita troca entre prévia e criação',async t=>{
  const {preview,confirm,mock}=await setup(t);
  const p=await preview('fork');
  mock.existing=mock.fork;
  await assert.rejects(confirm(p));
  assert.equal(mock.posts,0);
  mock.existing=null;
  mock.lost=true;
  await assert.rejects(confirm(await preview('fork')));
  await assert.rejects(preview('fork'));
  assert.equal(mock.posts,1);
  assert.equal(mock.clones,0);
});

test('sem Git é distinto de raiz local, inclusive sem commit',async t=>{
  const {folder,root,gh}=await setup(t);
  const {execute}=require('../desktop/process.cjs');
  const {gitEnv}=require('./github-lab.cjs');
  await fs.mkdir(folder);
  gh.git=({folder:cwd},args)=>execute('git',args,{cwd,env:{...gitEnv(),GIT_CEILING_DIRECTORIES:root,LC_ALL:'C'},windowsHide:true});
  const plain=(await gh.inspect({folder})).local;
  assert.equal(plain.root,null);
  assert.match(plain.blocked,/Sem Git/);
  await git(folder,'init','--template=','-b','nova');
  const empty=(await gh.inspect({folder})).local;
  assert.equal(path.relative(empty.root,folder),'');
  assert.equal(empty.branch,'nova');
  assert.equal(empty.commit,null);
  assert.equal(empty.blocked,null);
});
test('prévia expira com a revisão local, a identidade remota ou o primeiro envio reservado',async t=>{
  const {preview,confirm,source,project,mock,head}=await setup(t);
  mock.head=head;
  const p=await preview('link');
  assert.match(p.history,/Mesmo commit/);
  await git(source,'-c','user.name=Lab','-c','user.email=lab@example.invalid','commit','--allow-empty','-m','outra revisão');
  await assert.rejects(confirm(p));
  project.githubFirstCommit=head;
  await assert.rejects(preview('link'),/primeiro envio/);
  assert.equal(await git(source,'remote'),'');
  const q=await preview('clone');
  mock.repo.id++;
  await assert.rejects(confirm(q));
  assert.equal(mock.clones,0);
});
test('fork só de público alheio, confirmado para a ação correta e sem concorrência duplicada',async t=>{
  const {preview,confirm,mock,service,root}=await setup(t);
  await assert.rejects(preview('fork',{account:null}));
  mock.repo.private=true;mock.repo.visibility='private';
  await assert.rejects(preview('fork'));
  mock.repo.private=false;mock.repo.visibility='public';
  mock.existing=mock.fork;
  await assert.rejects(preview('fork',{url:own}));
  mock.existing=null;
  const wrong=await preview('fork');
  await assert.rejects(service.confirm(wrong.ticket,'clone',null));
  assert.equal(mock.posts,0);
  mock.empty=1;
  const p=await preview('fork'),q=await preview('fork',{folder:path.join(root,'other')});
  const results=await Promise.allSettled([confirm(p),confirm(q)]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(mock.posts,1);
  assert.equal(mock.clones,1);
});
test('reserva sobrevive a reinício após timeout e só libera reutilização do fork verificado',async t=>{
  const {preview,confirm,mock,data,source,folder}=await setup(t);
  mock.lost=true;
  await assert.rejects(confirm(await preview('fork')));
  const gh=new GitHub(await new Store(data).open(),()=>{});
  const retry=simulate(gh,gh.repositories,source);
  const request={mode:'fork',url,account:'lab',folder};
  await assert.rejects(gh.repositories.preview(request,null),/não confirmada/);
  retry.existing=retry.fork;
  assert.equal((await gh.repositories.preview(request,null)).action,'reuse');
  assert.equal(retry.posts,0);
});
test('erro de clone não vaza segredos e origin inesperado não é publicado na pasta',async t=>{
  const {preview,confirm,service,folder}=await setup(t);
  const clone=service.cloneInto;
  service.cloneInto=async()=>{throw Error('https://user:SECRET@github.com/team/sample')};
  await assert.rejects(confirm(await preview()),e=>!e.message.includes('SECRET'));
  service.cloneInto=async(...args)=>{
    await clone(...args);
    await git(args[2],'remote','set-url','origin',own);
  };
  await assert.rejects(confirm(await preview()));
  await assert.rejects(fs.stat(folder),{code:'ENOENT'});
});

test('clone isola Git, usa apenas o helper da conta escolhida e nunca passa senha na URL',async t=>{
  const {gh,source}=await setup(t);
  const {cloneInto}=require('../desktop/github-clone.cjs');
  gh.binary=async()=>path.join(source,'mock gh.exe');
  t.mock.method(gh,'transport',()=>assert.fail('envio inesperado'));
  const signal=new AbortController().signal;
  for(const actor of [null,account]){
    await cloneInto(gh,actor,url,source,signal,async (_,args,{env})=>{
      assert.deepEqual(args.slice(args.indexOf('clone')),['clone','--template=','--no-recurse-submodules','--origin','origin','--',url,'.']);
      assert.ok(args.includes('http.followRedirects=false') && args.includes('credential.helper='));
      assert.equal(args.some(a=>a.endsWith(' auth git-credential')),!!actor);
      assert.equal(env.GIT_TERMINAL_PROMPT,'0');
      assert.equal(env.GIT_ALLOW_PROTOCOL,'https');
      assert.equal(env.GIT_CONFIG_NOSYSTEM,'1');
      assert.equal(env.GH_CONFIG_DIR,actor?path.join(gh.store.folder,'github',actor.id):undefined);
      assert.equal(env.GH_TOKEN,undefined);
      assert.equal(env.GITHUB_TOKEN,undefined);
    });
  }
});

test('consulta anônima limita host, rejeita redirecionamento e não envia autorização',async t=>{
  const {service,preview,mock}=await setup(t);
  delete service.publicRepo;
  t.mock.method(globalThis,'fetch',async(endpoint,options)=>{
    assert.equal(endpoint,'https://api.github.com/repos/team/sample');
    assert.equal(options.redirect,'error');
    assert.equal(new Headers(options.headers).has('authorization'),false);
    return Response.json(mock.repo);
  });
  const p=await preview('clone',{account:null});
  assert.equal(p.visibility,'public');
  assert.equal(mock.calls.length,0);
});
