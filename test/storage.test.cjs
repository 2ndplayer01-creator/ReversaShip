const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {createHash}=require('node:crypto');
const {busy,startupCache,inventory,recycle}=require('../desktop/storage.cjs');

const zip=Buffer.from('504b03041400000000006a4b915dbbfedf9210000000100000000b000000616d6f737472612e74787450726f6a65746f206465207465737465504b010214001400000000006a4b915dbbfedf9210000000100000000b0000000000000000000000800100000000616d6f737472612e747874504b0506000000000100010039000000390000000000','hex');
const checksum=createHash('sha256').update(zip).digest('hex');
const old='20260101-anterior',latest='20260202-novo';
async function lab(t) {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'rs-scope-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  const profile=path.join(dir,'perfil'),root=path.join(dir,'backups'),cache=path.join(profile,'Cache','Cache_Data');
  const store={folder:profile,data:{projects:{a:{},b:{}},sessions:{}}};
  await fs.mkdir(cache,{recursive:true});
  const spare=path.join(cache,'f_000001');
  await fs.writeFile(spare,'cache');
  const session={storagePath:profile,getCacheSize:()=>fs.stat(spare).then(stat=>stat.size,()=>0),clearCache:()=>fs.unlink(spare)};
  return {dir,profile,root,store,cache,spare,session};
}
async function archives(t) {
  const {root}=await lab(t);
  for(const name of [old,latest]){
    const dir=path.join(root,name);
    await fs.mkdir(dir,{recursive:true});
    for(const type of ['programa','perfil']){
      await fs.writeFile(path.join(dir,type+'.zip'),zip);
      await fs.writeFile(path.join(dir,type+'.sha256'),checksum);
    }
    await new Promise(resolve=>setTimeout(resolve,40));
  }
  return root;
}

test('dois projetos, Git, ambiente, sessão, credenciais, bancos e recibos permanecem inalterados',async t=>{
  const {store,dir,session,spare}=await lab(t);
  const files=['a/.git/HEAD','a/.env','b/anexos/docs','b/banco.db','b/alterado.py','a/.reversaship-local/compose.yaml',
    'perfil/workspace.json','perfil/recibo','perfil/Local Storage/chave','backups/programa.zip','b/pacote.rsop'];
  for(const name of files) {
    const file=path.join(dir,name);
    await fs.mkdir(path.dirname(file),{recursive:true});
    await fs.writeFile(file,name);
  }
  assert.deepEqual(await startupCache(session,store),{released:5});
  await assert.rejects(fs.stat(spare),{code:'ENOENT'});
  for(const name of files)assert.equal(await fs.readFile(path.join(dir,name),'utf8'),name);
});
test('bloqueio por qualquer projeto em execução ou com resultado incerto',async t=>{
  const {store,session}=await lab(t);
  for(const record of [{running:true},{awaitingApproval:true},{transfer:{sent:true}},{pendingPush:{}},{retryInput:{}},{events:[{type:'busy'}]}]){
    store.data.sessions.b=record;
    assert.deepEqual(await startupCache(session,store),{deferred:true});
  }
  store.data.sessions={};
  for(const run of [{pending:'backup'},{registration:{state:'pending'}},{fault:{step:'stage'}},{completed:{activate:{}}},{completed:{rollback:{}}}]){
    store.data.projects.b.updateRuns={v:run};
    assert.equal(busy(store.data),true);
  }
  store.data.projects.b.updateRuns={v:{completed:{activate:{},verify:{}}}};
  assert.equal(busy(store.data),false);
  store.data.view={projects:{a:{journey:{idle:true,pendingMessage:{}}}}};
  assert.deepEqual(await startupCache(session,store),{deferred:true});
  assert.equal(await session.getCacheSize(),5);
});
test('perfil divergente, conteúdo desconhecido, hardlink e junção não recebem limpeza',async t=>{
  const {store,dir,session,spare,cache,root}=await lab(t);
  assert.deepEqual(await startupCache({...session,storagePath:dir},store),{protected:true});
  const unexpected=path.join(cache,'banco.sqlite');
  await fs.writeFile(unexpected,'banco');
  assert.deepEqual(await startupCache(session,store),{protected:true});
  await fs.rename(unexpected,path.join(dir,'banco.sqlite'));
  const dup=path.join(dir,'copia');
  await fs.link(spare,dup);
  assert.deepEqual(await startupCache(session,store),{protected:true});
  await fs.unlink(dup);
  await fs.mkdir(root);
  await fs.symlink(root,path.join(cache,'index-dir'),'junction');
  assert.deepEqual(await startupCache(session,store),{protected:true});
  assert.equal(await session.getCacheSize(),5);
});
test('inventário mede arquivos e protege o último conjunto e as origens incertas',async t=>{
  const root=await archives(t);
  await fs.writeFile(path.join(root,'antigo.tmp'),'abc');
  await fs.symlink(path.join(root,old),path.join(root,'atalho'),'junction');
  const items=await inventory(root);
  assert.deepEqual(items.filter(x=>x.reviewable).map(x=>x.name),[old]);
  assert.equal(items.find(x=>x.latest).name,latest);
  assert.equal(items.find(x=>x.name==='antigo.tmp').bytes,3);
  assert.equal(items.find(x=>x.name==='atalho').bytes,null);
  for(const name of [latest,'../'+old,'atalho','antigo.tmp',path.join(root,old)]) {
    await assert.rejects(recycle(root,name,()=>false,()=>true,()=>assert.fail('escrita')),/seleção/);
  }
});
test('cancelamento, troca e atividade após confirmação bloqueiam o envio à Lixeira',async t=>{
  const root=await archives(t);
  const log=[],trash=file=>log.push(file);
  let active=false;
  assert.equal(await recycle(root,old,()=>active,()=>false,trash),false);
  await assert.rejects(recycle(root,old,()=>active,()=>{active=true;return true},trash));
  active=false;
  await assert.rejects(recycle(root,old,()=>active,async()=>{
    await fs.writeFile(path.join(root,old,'recibo.json'),'{}');return true;
  },trash));
  assert.deepEqual(log,[]);
});
test('cópia mais recente corrompida nunca libera a anterior',async t=>{
  const root=await archives(t);
  await fs.appendFile(path.join(root,latest,'perfil.zip'),'x');
  await assert.rejects(recycle(root,old,()=>false,()=>true,()=>assert.fail()),/seleção/);
});
test('a decisão explícita só encaminha o conjunto escolhido ao adaptador simulado',async t=>{
  const root=await archives(t);
  const calls=[];
  assert.equal(await recycle(root,old,()=>false,(selected,keep)=>selected.name===old&&keep.name===latest,p=>calls.push(p)),true);
  assert.deepEqual(calls,[path.join(root,old)]);
  assert.deepEqual((await fs.readdir(root)).sort(),[old,latest]);
});

test('inventario separa copias de compilacao antigas sem tocar em projetos ou backups',async t=>{
  const {buildInventory}=require('../desktop/storage.cjs');
  const root=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'rs-build-inventory-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  async function fixture(lab,version,{paired=true,checksum=true,hardlink=false}={}) {
    const folder=path.join(root,lab,'pacote-'+String(version).padStart(3,'0'));
    const resources=path.join(folder,'win-unpacked','resources');
    await fs.mkdir(resources,{recursive:true});
    await fs.writeFile(path.join(folder,'win-unpacked','ReversaShip.exe'),'abc');
    await fs.writeFile(path.join(resources,'app.asar'),'12345');
    if (paired) await fs.writeFile(path.join(folder,'ReversaShip Setup 0.1.'+version+'.exe'),'installed');
    if (checksum) await fs.writeFile(path.join(folder,'setup.sha256'),'checksum-lab');
    if (hardlink) await fs.link(path.join(resources,'app.asar'),path.join(resources,'alias'));
    return folder;
  }
  const recognized=await fixture('tour-sobreposto-038',38);
  await fixture('tour-sobreposto-038',39,{hardlink:true});
  await fixture('tour-sobreposto-038',40,{paired:false});
  await fixture('tour-sobreposto-038',37,{checksum:false});
  await fixture('tour-sobreposto-038',41);
  await fixture('tour-sobreposto-038',42);
  await fixture('meus-projetos',36);
  await fixture('ReversaShip-Backups',36);
  assert.deepEqual(await buildInventory(root,'0.1.41'),[{name:'ReversaShip 0.1.38',version:'0.1.38',bytes:8}]);
  assert.deepEqual(await buildInventory(root,'0.1.38'),[]);
  assert.equal(await fs.readFile(path.join(recognized,'win-unpacked','ReversaShip.exe'),'utf8'),'abc');
});
