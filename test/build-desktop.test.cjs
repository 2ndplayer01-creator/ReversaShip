
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path'), os=require('node:os');
const { randomUUID }=require('node:crypto');
const { packageDesktop, pruneStale, floor }=require('../scripts/build-desktop.cjs');

async function sandbox(t) {
  const output=await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(),'rs-pack-test-')));
  t.after(()=>fs.rm(output,{recursive:true,force:true}));
  return output;
}

const filename='ReversaShip Setup 0.1.41.exe';
const options=output=>({output,version:'0.1.41',checkFree:async()=>floor,verify:async()=>{},note:()=>{}});
const build=async dir=>{
  await fs.mkdir(path.join(dir,'win-unpacked'));
  await fs.writeFile(path.join(dir,'win-unpacked','ReversaShip.exe'),'build descartável');
  await fs.writeFile(path.join(dir,filename),'instalador verificado');
  await fs.writeFile(path.join(dir,filename+'.blockmap'),'mapa');
};

test('publica só instalador, mapa e SHA após a conferência, preservando itens de fora',async t=>{
  const output=await sandbox(t);
  await fs.mkdir(path.join(output,'win-unpacked'));
  await fs.writeFile(path.join(output,'backup-existente.txt'),'preservar');
  const r=await packageDesktop({...options(output),build,verify:async({setup,version})=>{
    assert.equal(version,'0.1.41');
    assert.equal(await fs.readFile(setup,'utf8'),'instalador verificado');
  }});
  assert.equal(path.dirname(r.file),output);
  assert.equal((await fs.readFile(r.file+'.sha256','utf8')).trim(),r.hash);
  assert.deepEqual((await fs.readdir(output)).sort(),[filename,filename+'.blockmap',filename+'.sha256','backup-existente.txt','win-unpacked'].sort());
});

test('falha na verificação descarta apenas o próprio preparo, sem entregar executável incompleto',async t=>{
  const output=await sandbox(t);
  await fs.writeFile(path.join(output,'voltar-anterior.exe'),'ponto de volta');
  await assert.rejects(packageDesktop({...options(output),build,verify:async()=>{throw Error('pacote truncado');}}),/truncado/);
  assert.deepEqual(await fs.readdir(output),['voltar-anterior.exe']);
});

test('falta de espaço e versão já entregue bloqueiam antes de começar',async t=>{
  const output=await sandbox(t);
  const never=async()=>assert.fail('build começou');
  await assert.rejects(packageDesktop({...options(output),build:never,checkFree:async()=>floor-1}),/Espaço insuficiente/);
  assert.deepEqual(await fs.readdir(output),[]);
  await fs.writeFile(path.join(output,filename),'anterior');
  await assert.rejects(packageDesktop({...options(output),build:never}),/sobrescrito/);
  assert.equal(await fs.readFile(path.join(output,filename),'utf8'),'anterior');
});

test('preparo interrompido só sai com marca válida, processo encerrado e carência cumprida',async t=>{
  const output=await sandbox(t);
  const now=Date.now(), older=now-2*86400000;
  const mk=async(pid,at,scope)=>{
    const name='.reversaship-build-'+randomUUID(), folder=path.join(output,name);
    await fs.mkdir(folder);
    if(scope)await fs.writeFile(path.join(folder,'.reversaship-owner.json'),JSON.stringify({schema:1,scope,name,pid,at}));
    return name;
  };
  const dead=await mk(101,older,'reversaship-nsis'), live=await mk(102,older,'reversaship-nsis');
  const recent=await mk(103,now,'reversaship-nsis'), unknown=await mk(104,older,null);
  await pruneStale(output,now,pid=>pid===102,()=>{});
  assert.deepEqual((await fs.readdir(output)).sort(),[live,recent,unknown].sort());
  assert(!await fs.stat(path.join(output,dead)).then(()=>true,()=>false));
});

test('comprovante e checksum fazem parte da mesma entrega e nada alheio e sobrescrito',async t=>{
  const valid=await sandbox(t);
  const commit='a'.repeat(40);
  const r=await packageDesktop({...options(valid),build,provenance:({version,hash})=>({version,commit,sha256:hash})});
  assert.deepEqual(JSON.parse(await fs.readFile(r.file+'.proveniencia.json','utf8')),{version:'0.1.41',commit,sha256:r.hash});
  assert.equal((await fs.readFile(r.file+'.sha256','utf8')).trim(),r.hash);
  const changed=await sandbox(t);
  await assert.rejects(packageDesktop({...options(changed),build,provenance:()=>{throw Error('checkout mudou');}}),/checkout mudou/);
  assert.deepEqual(await fs.readdir(changed),[]);
  const racing=await sandbox(t);
  const receipt=path.join(racing,filename+'.proveniencia.json');
  await assert.rejects(packageDesktop({...options(racing),build,provenance:async({version,hash})=>{
    await fs.writeFile(receipt,'comprovante de outra entrega');
    return {version,commit,sha256:hash};
  }}),{code:'EEXIST'});
  assert.deepEqual(await fs.readdir(racing),[path.basename(receipt)]);
  assert.equal(await fs.readFile(receipt,'utf8'),'comprovante de outra entrega');
});
