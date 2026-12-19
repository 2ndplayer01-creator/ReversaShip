const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const { mock } = require('node:test');
const { createFolder, readPolicy, savePolicy } = require('../desktop/edit-policy.cjs');
const { installLocal } = require('../desktop/projects.cjs');

async function fixture(t) {
  const parent = await fs.mkdtemp(path.join(os.tmpdir(),'rs-edits-'));
  t.after(async () => {
    if (path.dirname(parent) === os.tmpdir() && path.basename(parent).startsWith('rs-edits-')) await fs.rm(parent,{recursive:true,force:true});
  });
  const folder=path.join(await fs.realpath(parent),'App');
  const dir=path.join(folder,'.reversa'), file=path.join(dir,'reversa-config.json');
  return {parent,folder,dir,file};
}

test('projeto novo usa a escolha da pessoa e o instalador original mantém as duas escolhas',async t=>{
  const {folder}=await fixture(t);
  for (const allowCode of [false,true]) {
    const target=folder+Number(allowCode);
    await createFolder(target,allowCode,async()=>{});
    const saved=await readPolicy(target);
    assert.equal(saved.mode,allowCode?'project':'blocked');
    await installLocal(target,'file');
    assert.deepEqual(await readPolicy(target),saved);
  }
});

test('pasta existente nunca é liberada pela criação, mesmo se dois cliques coincidirem',async t=>{
  const {folder}=await fixture(t);
  let creations=0;
  const create=()=>createFolder(folder,false,async()=>{creations++});
  const results=await Promise.allSettled([create(),create()]);
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
  await assert.rejects(createFolder(folder,true,async()=>{}),/já existe/);
  assert.equal(creations,1);
  assert.equal((await readPolicy(folder)).mode,'blocked');
});

test('a permissão preserva opções do usuário e rejeita alterações concorrentes ou caminhos fora da pasta',async t=>{
  const {folder,file,dir}=await fixture(t);
  await fs.mkdir(dir,{recursive:true});
  const original={version:1,outputFolder:'meus-docs',custom:{theme:'dark'},allowLegacyEdits:false,allowedPaths:['test/**']};
  await fs.writeFile(file,JSON.stringify(original));
  const first=await readPolicy(folder);
  for (const paths of [[],['..\\app.js'],['x/../app'],['C:/temp'],['/'],['*'],['**'],['']]) {
    await assert.rejects(savePolicy(folder,{revision:first.revision,mode:'limited',paths}));
  }
  const second=await savePolicy(folder,{revision:first.revision,mode:'limited',paths:['src\\**','src/**','test/**']});
  assert.deepEqual(JSON.parse(await fs.readFile(file)),{...original,allowLegacyEdits:true,allowedPaths:['src/**','test/**']});
  await assert.rejects(savePolicy(folder,{revision:first.revision,mode:'project'}),/mudou/);
  assert.deepEqual(await readPolicy(folder),second);
  const restricted=await savePolicy(folder,{revision:second.revision,mode:'blocked'});
  assert.deepEqual(restricted.paths,second.paths);
  assert.equal(restricted.mode,'blocked');
});

test('falha de gravação não perde a última versão nem grava por cima de configuração inválida',async t=>{
  const {folder,dir,file}=await fixture(t);
  await createFolder(folder,false,async()=>{});
  const snapshot=await readPolicy(folder);
  const rename=mock.method(fs,'rename',async()=>{throw Object.assign(Error('sem espaço'),{code:'ENOSPC'})});
  try { await assert.rejects(savePolicy(folder,{...snapshot,mode:'project'}),/sem espaço/); }
  finally {rename.mock.restore()}
  assert.deepEqual(await readPolicy(folder),snapshot);
  assert.deepEqual(await fs.readdir(dir),['reversa-config.json']);
  await fs.writeFile(file,'{');
  await assert.rejects(savePolicy(folder,{...snapshot,mode:'project'}),/inválida/);
  assert.equal(await fs.readFile(file,'utf8'),'{');
});

test('registro interrompido permite tentar novamente sem remover arquivos que chegaram na pasta',async t=>{
  const {folder}=await fixture(t);
  await assert.rejects(createFolder(folder,true,async()=>{throw Error('disco cheio')}),/disco cheio/);
  await assert.rejects(fs.stat(folder),{code:'ENOENT'});
  const other=path.join(folder,'outro.txt');
  await assert.rejects(createFolder(folder,true,async()=>{
    await fs.writeFile(other,'preservar');throw Error('disco cheio');
  }),/preservada/);
  assert.equal(await fs.readFile(other,'utf8'),'preservar');
});

test('a pasta de controle não pode apontar para outra pasta',async t=>{
  const {parent,folder,dir}=await fixture(t);
  const outside=path.join(parent,'Vizinho');
  await fs.mkdir(outside);await fs.mkdir(folder);
  await fs.symlink(outside,dir,'junction');
  await assert.rejects(savePolicy(folder,{revision:'missing',mode:'project'}),/inválida/);
  assert.deepEqual(await fs.readdir(outside),[]);
});

test('criação usa edição por padrão, respeita false e rejeita opção inválida', async t => {
  const {folder} = await fixture(t);
  for (const [i, choice] of [undefined, true, false].entries()) {
    const target = folder + i;
    await createFolder(target, choice, async () => {});
    assert.equal((await readPolicy(target)).mode, choice === false ? 'blocked' : 'project');
  }
  await assert.rejects(createFolder(folder, 'false', async () => {}));
  await assert.rejects(fs.stat(folder), {code:'ENOENT'});
});

const {openEditPolicy} = require('../desktop/edit-policy.cjs');

test('abertura migra somente ausência comprovada e respeita a decisão posterior', async t => {
  const {folder,file} = await fixture(t);
  await fs.mkdir(folder);
  assert.equal((await readPolicy(folder)).revision,'missing');
  const initial = await openEditPolicy(folder);
  assert.equal(initial.mode,'project');
  assert.deepEqual(await openEditPolicy(folder), initial);
  let current = initial;
  for (const mode of ['blocked','limited','blocked','project']) {
    current = await savePolicy(folder,{mode,revision:current.revision,paths:['src/**']});
    const before = await fs.readFile(file);
    assert.deepEqual(await openEditPolicy(folder),current);
    assert.deepEqual(await fs.readFile(file),before);
  }
});

test('bloqueio v1 sem prova de origem permanece intacto', async t => {
  const {folder,file} = await fixture(t);
  await createFolder(folder,false,async()=>{});
  const before = await fs.readFile(file);
  assert.equal((await openEditPolicy(folder)).mode,'blocked');
  assert.deepEqual(await fs.readFile(file),before);
});

test('abertura preserva JSON inválido e recusa links de pasta ou arquivo', async t => {
  const {parent,folder,dir,file} = await fixture(t);
  await fs.mkdir(dir,{recursive:true});
  await fs.writeFile(file,'{');
  await assert.rejects(openEditPolicy(folder),/inválida/);
  assert.equal(await fs.readFile(file,'utf8'),'{');
  await fs.link(file,path.join(parent,'outro'));
  await assert.rejects(openEditPolicy(folder),/inválida/);
  const alias=path.join(parent,'atalho');
  await fs.symlink(folder,alias,'junction');
  await assert.rejects(openEditPolicy(alias),/mudou|atalho/);
});

test('bloqueio gravado durante a abertura ganha da permissão padrão', async t => {
  const {folder,dir,file} = await fixture(t);
  await fs.mkdir(dir,{recursive:true});
  const link=fs.link;
  const blocked=JSON.stringify({allowLegacyEdits:false});
  t.mock.method(fs,'link',async (src,dst)=>{
    await fs.writeFile(file,blocked,{flag:'wx'});
    return link(src,dst);
  });
  await assert.rejects(openEditPolicy(folder));
  assert.equal(await fs.readFile(file,'utf8'),blocked);
});

const {git, cleanRevision} = require('../desktop/delivery.cjs');
const policyPath = '.reversa/reversa-config.json';
const rule = '/'+policyPath;
const missing = file => assert.rejects(fs.lstat(file),{code:'ENOENT'});

async function policyRepo(t) {
  const files = await fixture(t);
  const {folder} = files;
  await fs.mkdir(folder);
  const run = async (...args) => (await git({folder},args)).stdout.trimEnd();
  const commit = () => run('-c','user.name=Ensaio','-c','user.email=lab@example.invalid',
    '-c','commit.gpgSign=false','commit','-qm','Fixture');
  await run('init','-q');
  await run('config','--local','core.hooksPath',path.join(files.parent,'no-hooks'));
  await fs.writeFile(path.join(folder,'tracked.txt'),'ok');
  await run('add','tracked.txt');
  await commit();
  const exclude = path.join(folder,'.git','info','exclude');
  const status = () => run('status','--porcelain','--untracked-files=all');
  assert.equal(await status(),'');
  return {...files,run,commit,status,exclude};
}

test('Git limpo continua no mesmo commit e só a política nova fica excluída',async t=>{
  const {folder,dir,file,run,exclude,status}=await policyRepo(t);
  const head=await run('rev-parse','HEAD');
  const before=await fs.readFile(exclude);
  assert.equal((await readPolicy(folder)).revision,'missing');
  await missing(dir);
  assert.deepEqual(await fs.readFile(exclude),before);
  const opened=await openEditPolicy(folder);
  assert.equal(opened.mode,'project');
  assert.deepEqual(JSON.parse(await fs.readFile(file)),{version:1,allowLegacyEdits:true,allowedPaths:[]});
  assert.equal(await status(),'');
  await missing(path.join(folder,'.gitignore'));
  assert.equal(await cleanRevision({folder}),head);
  assert.equal(await run('check-ignore',policyPath),policyPath);
  const after=await fs.readFile(exclude);
  assert.deepEqual(after.subarray(0,before.length),before);
  assert.equal(after.subarray(before.length).toString().trim(),rule);
  assert.deepEqual(await openEditPolicy(folder),opened);
  assert.deepEqual(await fs.readFile(exclude),after);
  await fs.writeFile(path.join(dir,'vizinho.txt'),'visível');
  await fs.mkdir(path.join(folder,'sub','.reversa'),{recursive:true});
  await fs.writeFile(path.join(folder,'sub',policyPath),'visível');
  assert.equal(await status(),'?? .reversa/vizinho.txt\n?? sub/'+policyPath);
  assert.equal(await cleanRevision({folder}),null);
});

test('Git preserva os bytes de exclude, separa a última linha e não duplica regra anterior',async t=>{
  for(const prior of [null,Buffer.from([35,255,13,10,35,120]),Buffer.from(rule+'\r\n')]){
    const {folder,exclude,status}=await policyRepo(t);
    if(prior)await fs.writeFile(exclude,prior);
    else await fs.rm(exclude,{force:true});
    await openEditPolicy(folder);
    const bytes=await fs.readFile(exclude);
    assert.deepEqual(bytes.subarray(0,prior?.length||0),prior||Buffer.alloc(0));
    if(prior?.includes(rule))assert.deepEqual(bytes,prior);
    else assert.equal(bytes.subarray(prior?.length||0).toString().replaceAll('\r\n','\n'),(prior?'\n':'')+rule+'\n');
    assert.equal(await status(),'');
  }
});

test('Git não adota política anterior, nem mesmo os bytes do padrão da candidata',async t=>{
  const {folder,dir,file,exclude,status,run,commit}=await policyRepo(t);
  const before=await fs.readFile(exclude);
  await fs.mkdir(dir);
  for(const [mode,config] of [
    ['project',{version:1,allowLegacyEdits:true,allowedPaths:[]}],
    ['limited',{version:1,allowLegacyEdits:true,allowedPaths:['src/**'],extra:'preservar'}],
    ['blocked',{version:1,allowLegacyEdits:false,allowedPaths:[]}]
  ]){
    const bytes=JSON.stringify(config,null,2)+'\n';
    await fs.writeFile(file,bytes);
    assert.equal((await openEditPolicy(folder)).mode,mode);
    assert.equal(await fs.readFile(file,'utf8'),bytes);
    assert.deepEqual(await fs.readFile(exclude),before);
    assert.equal(await status(),'?? '+policyPath);
  }
  await run('add',policyPath);
  assert.equal((await openEditPolicy(folder)).mode,'blocked');
  assert.equal(await status(),'A  '+policyPath);
  await commit();
  assert.equal((await openEditPolicy(folder)).mode,'blocked');
  assert.equal(await status(),'');
  assert.deepEqual(await fs.readFile(exclude),before);
});

test('Git não repõe política ausente do disco se o índice ou HEAD a conhece',async t=>{
  for(const state of ['added','deleted','staged-delete']){
    const {folder,dir,file,run,commit,exclude,status}=await policyRepo(t);
    await fs.mkdir(dir);
    await fs.writeFile(file,'{"allowLegacyEdits":false}');
    await run('add',policyPath);
    if(state!=='added')await commit();
    if(state==='staged-delete')await run('rm','-q',policyPath);
    else await fs.unlink(file);
    const before=await fs.readFile(exclude), dirty=await status();
    assert.ok(dirty.includes(policyPath));
    await assert.rejects(openEditPolicy(folder));
    await missing(file);
    assert.equal(await status(),dirty);
    assert.deepEqual(await fs.readFile(exclude),before);
  }
});

test('Git recusa subpasta, worktree vinculada e principal compartilhada sem tocar nos checkouts',async t=>{
  const {parent,folder,run,exclude,status}=await policyRepo(t);
  const sub=path.join(folder,'sub'), linked=path.join(parent,'outra');
  await fs.mkdir(sub);
  const before=await fs.readFile(exclude);
  await assert.rejects(openEditPolicy(sub));
  await missing(path.join(sub,'.reversa'));
  await run('worktree','add','--detach',linked,'HEAD');
  for(const root of [folder,linked]){
    await assert.rejects(openEditPolicy(root));
    await missing(path.join(root,'.reversa'));
    assert.equal((await git({folder:root},['status','--porcelain'])).stdout,'');
  }
  assert.deepEqual(await fs.readFile(exclude),before);
  assert.equal(await status(),'');
});

test('Git preserva destino de junção em info e vínculo físico do exclude',async t=>{
  const {parent,folder,exclude,file}=await policyRepo(t);
  const outside=path.join(parent,'externo');
  const info=path.dirname(exclude);
  const before=await fs.readFile(exclude);
  await fs.link(exclude,outside);
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.deepEqual(await fs.readFile(outside),before);
  await fs.unlink(outside);
  await fs.rename(info,outside);
  await fs.symlink(outside,info,'junction');
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.deepEqual(await fs.readFile(path.join(outside,'exclude')),before);
});

test('Git indisponível para ler o índice ou exclude em uso não autoriza a criação',async t=>{
  const {folder,file,exclude}=await policyRepo(t);
  const before=await fs.readFile(exclude), lock=exclude+'.lock';
  await fs.writeFile(lock,'ocupado',{flag:'wx'});
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.equal(await fs.readFile(lock,'utf8'),'ocupado');
  assert.deepEqual(await fs.readFile(exclude),before);
  await fs.unlink(lock);
  await fs.writeFile(path.join(folder,'.git','index'),'índice ilegível');
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.deepEqual(await fs.readFile(exclude),before);
});

test('Git desfaz a regra própria se a publicação falha ou uma recusa vence a corrida',async t=>{
  const {folder,file,exclude,status}=await policyRepo(t);
  const before=await fs.readFile(exclude), link=fs.link;
  let attempts=0, protectedAtPublish=0;
  t.mock.method(fs,'link',async(src,dst)=>{
    if(dst===file){
      ++attempts;
      await missing(file);
      assert.equal((await fs.readFile(exclude,'utf8')).trimEnd().split(/\r?\n/).at(-1),rule);
      ++protectedAtPublish;
      if(attempts===1)throw Object.assign(Error('sem espaço'),{code:'ENOSPC'});
      await fs.writeFile(file,'{"allowLegacyEdits":false}',{flag:'wx'});
    }
    return link(src,dst);
  });
  await assert.rejects(openEditPolicy(folder));
  assert.equal(attempts,1);
  await missing(file);
  assert.deepEqual(await fs.readFile(exclude),before);
  await assert.rejects(openEditPolicy(folder));
  assert.equal(attempts,2);
  assert.equal(protectedAtPublish,2);
  assert.equal(await fs.readFile(file,'utf8'),'{"allowLegacyEdits":false}');
  assert.deepEqual(await fs.readFile(exclude),before);
  assert.equal(await status(),'?? '+policyPath);
});

test('Git não sobrescreve exclude alterado durante a publicação',async t=>{
  const {folder,file,exclude}=await policyRepo(t);
  const link=fs.link;
  t.mock.method(fs,'link',async(src,dst)=>{
    if(dst!==file)return link(src,dst);
    await fs.writeFile(exclude,'# decisão concorrente\n');
    throw Error('publicação interrompida');
  });
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.equal(await fs.readFile(exclude,'utf8'),'# decisão concorrente\n');
});

test('Git mantém a negação do projeto quando a regra local não tem efeito',async t=>{
  const {folder,file,exclude,run,commit,status}=await policyRepo(t);
  const before=await fs.readFile(exclude);
  await fs.writeFile(path.join(folder,'.gitignore'),'!'+rule+'\n',{flag:'wx'});
  await run('add','.gitignore');
  await commit();
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.deepEqual(await fs.readFile(exclude),before);
  assert.equal(await status(),'');
});

test('Git não grava através de .git redirecionado',async t=>{
  const {folder,parent,file,exclude}=await policyRepo(t);
  const before=await fs.readFile(exclude);
  const original=path.join(folder,'.git'), other=path.join(parent,'gitdir');
  await fs.rename(original,other);
  await fs.symlink(other,original,'junction');
  await assert.rejects(openEditPolicy(folder));
  await missing(file);
  assert.deepEqual(await fs.readFile(path.join(other,'info','exclude')),before);
});
