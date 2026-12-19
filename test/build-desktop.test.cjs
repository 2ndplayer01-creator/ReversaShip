
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const fixture=require('./artifact-fixture.cjs');
const { randomUUID }=require('node:crypto');
const { packageDesktop, floor, desktopTarget }=require('../scripts/build-desktop.cjs');

async function sandbox(t) {
  return (await fixture(t)).output;
}

const filename='ReversaShip Setup 0.1.41.exe';
const options=output=>({output,base:path.join(path.dirname(output),'managed'),probe:async()=>true,version:'0.1.41',checkFree:async()=>floor,verify:async()=>{},note:()=>{}});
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
  assert.deepEqual(await fs.readdir(options(output).base),['registry.json']);
  assert.equal((await fs.readFile(r.file+'.sha256','utf8')).trim(),r.hash);
  assert.deepEqual((await fs.readdir(output)).sort(),[filename,filename+'.blockmap',filename+'.sha256','backup-existente.txt','win-unpacked'].sort());
});

test('falha na verificação preserva o preparo incerto, sem entregar executável incompleto',async t=>{
  const output=await sandbox(t);
  await fs.writeFile(path.join(output,'voltar-anterior.exe'),'ponto de volta');
  await assert.rejects(packageDesktop({...options(output),build,verify:async()=>{throw Error('pacote truncado');}}),/truncado/);
  assert.deepEqual(await fs.readdir(output),['voltar-anterior.exe']);
  assert.ok((await fs.readdir(options(output).base)).some(n=>n.endsWith('.owner')));
});

test('segundo destino sem espaço não cria release nem laboratório',async t=>{
  const {base,root}=await fixture(t);
  const output=path.join(base,'nova-release');
  await fs.mkdir(root);
  let started=false;
  await assert.rejects(packageDesktop({...options(output),build:()=>{started=true;},
    checkFree:async p=>p===root?floor-1:floor}),/falta 1 byte/);
  assert.equal(started,false);
  assert.deepEqual(await fs.readdir(root),[]);
  await assert.rejects(fs.stat(output),{code:'ENOENT'});
});

test('um item desconhecido impede todo o descarte, mesmo com entrega válida',async t=>{
  const output=await sandbox(t);
  let source;
  await packageDesktop({...options(output),build:async dir=>{
    source=dir;
    await build(dir);
    await fs.writeFile(path.join(dir,'win-unpacked','nota.txt'),'pessoal');
  }});
  assert.equal(await fs.readFile(path.join(source,'win-unpacked','nota.txt'),'utf8'),'pessoal');
  assert.equal(await fs.readFile(path.join(source,filename),'utf8'),'instalador verificado');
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

test('marcadores legados no projeto nunca autorizam limpeza',async t=>{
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
  await assert.rejects(packageDesktop({...options(output),checkFree:async()=>0}),/Espaço insuficiente/);
  assert.deepEqual((await fs.readdir(output)).sort(),[dead,live,recent,unknown].sort());
  assert.equal((await fs.stat(path.join(output,dead))).isDirectory(),true);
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

test('mesmo empacotador escolhe NSIS ou AppImage com nomes e arquiteturas distintos',async t=>{
  const output=await sandbox(t);
  assert.deepEqual(desktopTarget('0.1.41','win32','arm64').flags,['--win','nsis','--x64','--publish','never']);
  assert.equal(desktopTarget('0.1.41','linux','arm64').unpacked,'linux-arm64-unpacked');
  assert.throws(()=>desktopTarget('0.1.41','linux','ia32'),/Windows ou Linux/);
  await packageDesktop({...options(output),build});
  const linux='ReversaShip-0.1.41-linux-x64.AppImage';
  const r=await packageDesktop({...options(output),platform:'linux',arch:'x64',async build(dir,target){
    assert.equal(target.filename,linux);
    assert.deepEqual(target.flags.slice(0,5),['--linux','AppImage','--x64','--publish','never']);
    await fs.writeFile(path.join(dir,target.filename),'AppImage de teste');
  },async verify({setup,app}){
    assert.equal(path.basename(setup),linux);
    assert.equal(path.relative(path.dirname(setup),app),path.join('linux-unpacked','resources','app'));
  }});
  assert.equal(path.basename(r.file),linux);
  assert.equal((await fs.readFile(r.file+'.sha256','utf8')).trim(),r.hash);
  if(process.platform==='linux') assert.equal((await fs.stat(r.file)).mode & 0o777,0o755);
  assert.deepEqual((await fs.readdir(output)).sort(),[filename,filename+'.blockmap',filename+'.sha256',linux,linux+'.sha256'].sort());
});

test('limpeza de AppImage não segue links e preserva preparo com link externo', {skip:process.platform!=='linux'},async t=>{
  const output=await sandbox(t), inside = '.reversaship-build-'+randomUUID(), outside = '.reversaship-build-'+randomUUID();
  const now=Date.now();
  for(const name of [inside,outside]){
    const dir=path.join(output,name); await fs.mkdir(dir);
    await fs.writeFile(path.join(dir,'real'),'protegido');
    await fs.writeFile(path.join(dir,'.reversaship-owner.json'),JSON.stringify({schema:1,scope:'reversaship-appimage',name,pid:101,at:now-2*86400000}));
    await fs.symlink(name===inside?'real':'../exterior',path.join(dir,'link'));
  }
  await fs.writeFile(path.join(output,'exterior'),'manter');
  await assert.rejects(packageDesktop({...options(output),checkFree:async()=>0}),/Espaço insuficiente/);
  assert.deepEqual((await fs.readdir(output)).sort(),[inside,outside,'exterior'].sort());
  assert.equal(await fs.readFile(path.join(output,'exterior'),'utf8'),'manter');
});
