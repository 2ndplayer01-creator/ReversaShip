'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const fixture = require('./artifact-fixture.cjs');
const { create, recover } = require('../desktop/managed-artifacts.cjs');
const vacant = { busy:()=>false, probe:async()=>true };
const known = name => name === 'setup.exe';

async function lab(t) {
  const { root, output:project } = await fixture(t);
  const job = await create({ base:root, protectedPaths:[project] });
  const file = path.join(job.output,'setup.exe');
  await fs.writeFile(file,'conteúdo');
  return { root, job, file, project };
}

test('registro privado libera apenas o laboratório concluído',async t => {
  const { root,job,project } = await lab(t);
  assert.equal(await recover({ base:root,...vacant }),0);
  await job.seal(known);
  assert.equal(await job.release(vacant),true);
  assert.deepEqual(await fs.readdir(root),['registry.json']);
  assert.deepEqual(await fs.readdir(project),[]);
});

test('sonda nativa detecta arquivo aberto na fixture',async t=>{
  const { job,file } = await lab(t);
  const probe = require('../desktop/artifact-use.cjs');
  const dir = path.dirname(job.output);
  const entries = [{name:'',dir:true},{name:'output',dir:true},{name:path.relative(dir,file),dir:false}];
  const handle = await fs.open(file,'r');
  try { assert.equal(await probe(dir,entries),false); }
  finally { await handle.close(); }
  assert.equal(await probe(dir,entries),true);
});

test('recuperação em outra instância exige término, registro íntegro e nenhuma atividade',async t => {
  const { root,output } = await fixture(t);
  const code = [
    "const {create}=require('./desktop/managed-artifacts.cjs');",
    "const fs=require('node:fs/promises');",
    "(async()=>{const job=await create({base:process.argv[1]});",
    "await fs.writeFile(job.output+'/setup.exe','teste');",
    "await job.seal(name=>name==='setup.exe');",
    "process.stdout.write(job.output);})();"
  ].join('');
  const dir = execFileSync(process.execPath,['-e',code,root],{encoding:'utf8',windowsHide:true});
  const options = {base:root,...vacant};
  for (const name of ['backup','sessao','projeto','docker']) await fs.writeFile(path.join(output,name),name);
  await fs.mkdir(path.join(root,'laboratorio-desconhecido'));
  for (const guard of [{busy:()=>true},{probe:()=>false},{probe:()=>{throw Error('negado');}},
    {protectedPaths:[dir]},{busy:()=>undefined}]) assert.equal(await recover({...options,...guard}),0);
  assert.equal(await fs.readFile(path.join(dir,'setup.exe'),'utf8'),'teste');
  assert.equal(await recover(options),1);
  assert.equal(await recover(options),0);
  assert.deepEqual((await fs.readdir(root)).sort(),['laboratorio-desconhecido','registry.json']);
  for (const name of ['backup','sessao','projeto','docker']) assert.equal(await fs.readFile(path.join(output,name),'utf8'),name);
});

for (const kind of ['extra','junction','hardlink','owner','race','active','uncertain','pid','lock','changed']) {
  test('preservação integral — '+kind,async t => {
    const {root,job,file,project} = await lab(t);
    const opts = {...vacant};
    const extra = path.join(job.output,'outro');
    const labDir = path.dirname(job.output);
    const sentinel = path.join(project,'sentinela');
    await fs.writeFile(sentinel,'intacto');
    if (kind === 'extra') await fs.writeFile(extra,'pessoal');
    if (kind === 'junction') await fs.symlink(project,extra,process.platform === 'win32' ? 'junction' : 'dir');
    if (kind === 'hardlink') await fs.link(file,extra);
    if (kind === 'owner') await fs.writeFile(labDir+'.owner','{"id":"../release"}');
    if (kind === 'lock') await fs.writeFile(labDir+'.lock','outra tarefa');
    if (kind === 'race') opts.probe = async()=>{await fs.writeFile(extra,'novo');return true;};
    if (kind === 'changed') opts.probe = async()=>{await fs.writeFile(file,'novo');return true;};
    if (kind === 'active') opts.probe = ()=>false;
    if (kind === 'uncertain') opts.busy = ()=>undefined;
    if (kind === 'pid') opts.busy = ()=>true;
    await assert.rejects(async()=>{ await job.seal(known); await job.release(opts); });
    assert.equal(await recover({base:root,...vacant}),0);
    assert.equal(await fs.readFile(file,'utf8'),kind === 'changed' ? 'novo' : 'conteúdo');
    assert.equal(await fs.readFile(sentinel,'utf8'),'intacto');
  });
}

test('raiz redirecionada ou previamente ocupada não recebe registro',async t => {
  const {root,output} = await fixture(t);
  await assert.rejects(create({base:output}));
  await fs.symlink(output,root,process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(create({base:root}));
  assert.equal(await recover({base:root,...vacant}),0);
  assert.deepEqual(await fs.readdir(output),[]);
});

test('processo filho vivo impede o fechamento do manifesto',async t=>{
  const {job,file} = await lab(t);
  await assert.rejects(job.seal(known,[process.pid]));
  await assert.rejects(job.release(vacant));
  assert.equal(await fs.readFile(file,'utf8'),'conteúdo');
});

test('troca de diretório por junction com prefixo semelhante cancela a exclusão',async t=>{
  const {job,root} = await lab(t);
  await job.seal(known);
  const outside = root + '-vizinho';
  await fs.mkdir(outside);
  await fs.writeFile(path.join(outside,'setup.exe'),'externo');
  await assert.rejects(job.release({...vacant,probe:async()=>{
    await fs.rename(job.output,job.output+'-original');
    await fs.symlink(outside,job.output,process.platform==='win32'?'junction':'dir');
    return true;
  }}));
  assert.equal(await fs.readFile(path.join(outside,'setup.exe'),'utf8'),'externo');
  assert.equal(await fs.readFile(path.join(job.output+'-original','setup.exe'),'utf8'),'conteúdo');
});

test('registro alterado não pode autorizar exclusão de outro caminho',async t=>{
  const {job,file} = await lab(t);
  await job.seal(known);
  const receipt = path.dirname(job.output)+'.ready';
  const body = JSON.parse(await fs.readFile(receipt,'utf8'));
  body.entries[2].name = '../../release';
  await fs.writeFile(receipt,JSON.stringify(body));
  await assert.rejects(job.release(vacant));
  assert.equal(await fs.readFile(file,'utf8'),'conteúdo');
});
