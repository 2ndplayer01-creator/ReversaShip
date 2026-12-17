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
