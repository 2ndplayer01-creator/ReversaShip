const test=require('node:test');
const assert=require('node:assert/strict');
const {recordedDelivery}=require('../desktop/delivery-receipt.cjs');
function fixture() {
  const f={project:{},slot:'receipt',identity:{commit:'a',destination:'example.invalid'},writes:0,
    send:async()=>{f.writes++;return {ref:'ref'};}, readback:async()=>null};
  f.save=async()=>{f.disk=JSON.parse(JSON.stringify(f.project));};
  return f;
}
test('comprovante remoto confirmado ainda tem sucesso se a gravacao final falha',async()=>{
  const f=fixture(),save=f.save;
  f.save=async value=>{if(value)throw Error('disco');await save();};
  const receipt=await recordedDelivery(f);
  assert.equal(receipt.ref,'ref');assert.match(receipt.warning,/confirmado/i);
  assert.deepEqual(await recordedDelivery(f),receipt);
  f.project=f.disk;f.readback=async()=>({ref:'ref'});
  assert.equal((await recordedDelivery(f)).ref,'ref');assert.equal(f.writes,1);
});
test('sem salvar a intencao nao despacha; envio incerto nunca repete sem comprovante',async()=>{
  const f=fixture(),save=f.save;
  f.save=async()=>{throw Error('disco');};
  await assert.rejects(recordedDelivery(f),/disco/);assert.equal(f.writes,0);
  f.save=save;f.send=async()=>{f.writes++;throw Error('resposta perdida');};
  await assert.rejects(recordedDelivery(f),/confirmou/);
  f.project=f.disk;
  await assert.rejects(recordedDelivery(f),/confirmou/);
  await assert.rejects(recordedDelivery({...f,identity:{...f.identity,commit:'b'}}),/confirmou/);
  assert.equal(f.writes,1);
});

test('Trabalho preserva envio confirmado mesmo sem gravar o recibo da tarefa',async()=>{
  const {Sessions}=require('../desktop/sessions.cjs');
  const job={pendingPush:{id:'questao'},retryInput:{value:{decision:'approve'}},events:[],sequence:0};
  const stored=[], notices=[];let pushes=0;
  const session={store:{save:async()=>{
    if(stored.length)throw Error('disco');
    stored.push(structuredClone(job));
  }},github:{push:async()=>{
    pushes++;return {account:'tester',branch:'main',output:'ref confirmada'};
  }},record:Sessions.prototype.record,publish:Sessions.prototype.publish,notify:n=>notices.push(n)};
  const result=await Sessions.prototype.answerPush.call(session,{},job,{decision:'approve'});
  assert.match(result,/Envio aprovado e conclu/);
  assert.match(result,/n.o repita/);
  assert.equal(pushes,1);
  assert.match(notices[0].event.text,/O envio foi confirmado/);
  assert.equal(stored[0].pendingPush,undefined);
  assert.match(stored[0].retryInput.text,/N.o publique nem repita/);
});

test('falha no vinculo nao vaza para gravacao de tela enfileirada',async t=>{
  const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
  const {Store}=require('../desktop/store.cjs');
  const base=await fs.mkdtemp(path.join(os.tmpdir(),'rs-link-store-'));
  t.after(()=>fs.rm(base,{recursive:true,force:true}));
  const store=await new Store(base).open();
  const project={key:'fake',github:'old'};
  store.data.projects.fake=project;
  await store.save();
  const rename=fs.rename;let failures=1;
  fs.rename=async (...args)=>{
    if(args[1]===store.file && failures-->0) throw Object.assign(Error('disco'),{code:'EIO'});
    return rename(...args);
  };
  t.after(()=>{fs.rename=rename;});
  const failure=assert.rejects(store.save(data=>{data.projects.fake.github='new';}),/disco/);
  store.data.view={tab:'contas'};
  await store.save();
  await failure;
  const reopened=await new Store(base).open();
  assert.equal(project.github,'old');assert.equal(reopened.data.projects.fake.github,'old');
  assert.equal(reopened.data.view.tab,'contas');
  await store.save(data=>{data.projects.fake.github='new';});
  assert.equal(store.data.projects.fake,project);assert.equal(project.github,'new');
});
