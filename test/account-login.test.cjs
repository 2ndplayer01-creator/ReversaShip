const test = require('node:test');
const assert = require('node:assert/strict');
const {login,singleLogin,identityOf} = require('../desktop/account-login.cjs');

function endpoint() {
  const current={type:'chatgpt',email:'local@example.invalid'};
  const calls=[];
  const driver={account:{identity:current.email},accountInfo:async()=>driver.loggedIn?current:null};
  driver.rpc={
    onEvent(){},onClose(){},
    async call(method,params){
      calls.push({method,params});
      if(method==='account/login/start')return {loginId:'lab',authUrl:'https://auth.openai.com/ensaio'};
      if(method==='account/login/cancel')return {};
      throw Error('Fora do ensaio.');
    }
  };
  return {driver,current,calls};
}

test('a confirmação da identidade ativa não inicia uma nova autenticação',async()=>{
  const {driver,current,calls}=endpoint();driver.loggedIn=true;
  assert.equal(await login(driver,()=>assert.fail()),current);
  assert.equal(calls.length,0);
  assert.throws(()=>identityOf({...current,type:'apiKey'}));
  assert.throws(()=>identityOf(current,'outra@example.invalid'));
});

test('a espera expira e cancela somente a tentativa iniciada, sem expor detalhes do provedor',async()=>{
  const {driver,calls}=endpoint();
  const listener=driver.rpc.onEvent,closed=driver.rpc.onClose;
  await assert.rejects(login(driver,async()=>{driver.rpc.onEvent('account/login/completed',{loginId:'outro',success:true})},30),/tempo/);
  assert.deepEqual(calls.at(-1),{method:'account/login/cancel',params:{loginId:'lab'}});
  assert.equal(driver.rpc.onEvent,listener);assert.equal(driver.rpc.onClose,closed);
  driver.rpc.call=async()=>{throw Error('detalhe da tentativa')};
  await assert.rejects(login(driver,()=>assert.fail()),e=>!/detalhe/.test(e.message)&&/iniciar o login/.test(e.message));
});

test('o callback bem-sucedido exige a mesma identidade antes de liberar',async()=>{
  const {driver}=endpoint();
  const finish=()=>driver.rpc.onEvent('account/login/completed',{loginId:'lab',success:true});
  await assert.rejects(login(driver,async()=>finish()),/não confirmou/);
  await assert.rejects(login(driver,async()=>{
    driver.accountInfo=async()=>({type:'chatgpt',email:'outra@example.invalid'});finish();
  }),/diferente/);
});

test('uma segunda tentativa de login não compete pelo retorno do navegador',async()=>{
  const first=Promise.withResolvers();
  const connect=singleLogin(async request=>request===1?first.promise:request);
  const active=connect(1);
  await assert.rejects(connect(2),/em andamento/);
  first.reject(Error('cancelado'));await assert.rejects(active,/cancelado/);
  assert.equal(await connect(3),3);
});

test('cancelar A aguarda a liberação do retorno, B funciona e eventos de A não afetam B',async()=>{
  const a=endpoint(),b=endpoint(),openedA=Promise.withResolvers(),openedB=Promise.withResolvers();
  const startedCancel=Promise.withResolvers(),released=Promise.withResolvers();
  const acall=a.driver.rpc.call.bind(a.driver.rpc);
  a.driver.rpc.call=async(method,params)=>{
    if(method==='account/login/cancel'){startedCancel.resolve(params);await released.promise}
    return acall(method,params);
  };
  const bcall=b.driver.rpc.call.bind(b.driver.rpc);
  b.driver.rpc.call=async (method,params)=>{
    const val=await bcall(method,params);
    return method==='account/login/start'?{...val,loginId:'lab-b'}:val;
  };
  const connect=singleLogin(({attempt},signal)=>attempt==='A'?login(a.driver,async()=>openedA.resolve(),1000,signal):login(b.driver,async()=>openedB.resolve(),1000,signal));
  const first=connect({attempt:'A'}), firstRejected=assert.rejects(first,/cancelado/);
  await openedA.promise;
  const cancel=connect.cancel('A');
  const repeat=connect.cancel('A');
  assert.deepEqual(await startedCancel.promise,{loginId:'lab'});
  await assert.rejects(connect({attempt:'B'}),/em andamento/);
  released.resolve();
  assert.equal(await cancel,true);assert.equal(await repeat,true);await firstRejected;
  const second=connect({attempt:'B'});await openedB.promise;
  assert.equal(await connect.cancel('A'),false);
  b.driver.rpc.onEvent('account/login/completed',{loginId:'lab',success:true});
  b.driver.loggedIn=true;
  b.driver.rpc.onEvent('account/login/completed',{loginId:'lab-b',success:true});
  assert.equal(await second,b.current);
  assert.equal(a.calls.filter(x=>x.method==='account/login/cancel').length,1);
  assert.equal(b.calls.filter(x=>x.method==='account/login/cancel').length,0);
});
test('se a autorização terminou durante o cancelamento, preserva a conta confirmada',async()=>{
  const {driver,current,calls}=endpoint(),opened=Promise.withResolvers();
  const controller=new AbortController();
  const finished=login(driver,async()=>opened.resolve(),1000,controller.signal);
  await opened.promise;
  driver.loggedIn=true;
  controller.abort();
  assert.equal(await finished,current);
  assert.equal(calls.at(-1).method,'account/login/cancel');
});

test('reconexao mantem o vinculo e usa o perfil verificado para o proximo acesso',async t=>{
  const fs=require('node:fs/promises');
  const path=require('node:path');
  const os=require('node:os');
  const {profileEnvironment}=require('../desktop/codex-profile.cjs');
  const {linkVerifiedProfile}=require('../desktop/account-link.cjs');
  const folder=await fs.mkdtemp(path.join(os.tmpdir(),'rs-relink-'));
  t.after(()=>fs.rm(folder,{recursive:true,force:true}));
  const previous={id:'vinculo',profileId:'11111111-1111-1111-1111-111111111111',name:'Conta',
    identity:'local@example.invalid',provider:'openai',type:'ai',disconnected:true};
  const {driver}=endpoint();
  driver.loggedIn=true;
  const verified={...previous,id:'novo-id',profileId:'22222222-2222-2222-2222-222222222222',
    identity:(await login(driver,()=>assert.fail())).email};
  delete verified.disconnected;
  const linked=linkVerifiedProfile(verified,previous);
  const reopened=JSON.parse(JSON.stringify({[linked.id]:linked}));
  assert.equal(reopened.vinculo.disconnected,undefined);
  assert.equal(reopened['novo-id'],undefined);
  assert.equal(path.basename((await profileEnvironment(folder,reopened.vinculo)).CODEX_HOME),verified.profileId);
  assert.equal(previous.disconnected,true);
  assert.throws(()=>linkVerifiedProfile(verified,{...previous,disconnected:false}),/vinculada/);
});
