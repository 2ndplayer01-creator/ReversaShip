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
