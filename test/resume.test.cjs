const test = require('node:test');
const assert = require('node:assert/strict');
const {randomUUID} = require('node:crypto');
const {Sessions} = require('../desktop/sessions.cjs');
const {areaOptions} = require('../app/resume.js');

test('retoma só a área pendente, sem confundir os números com a política de testes',()=>{
  const run={kind:'optimize',path:'improve',hold:{type:'paused',
    detail:'Registrei require-characterization. O inventário começa quando você indicar a área ou o fluxo.'}};
  const previous={detail:'**Qual área você quer otimizar?**\n\n1. **Aplicação (app)** — Agenda\n2. **Fiscal** — Notas\n3. **Outro** — Informe o fluxo\n\n**Qual política de testes você quer usar?**\nA. Testes\nB. Sem comprovação'};
  assert.deepEqual(areaOptions(run,previous).map(a=>a.name),['Aplicação (app)','Fiscal']);
  for(const detail of ['',previous.detail.replace('3. **Outro**','5. **Outro**'),previous.detail.replace('Fiscal','Aplicação (app)')]){
    assert.deepEqual(areaOptions(run,{detail}),[]);
  }
  assert.deepEqual(areaOptions({...run,kind:'docs'},previous),[]);
  assert.deepEqual(areaOptions({...run,hold:{type:'paused',detail:'Aguardo o resultado dos testes.'}},previous),[]);
});

test('retomada com orientação usa o envio original e rejeita pausas antigas e decisões pendentes',async()=>{
  const session=randomUUID(), project='lab', task='tarefa';
  const paused={type:'paused',scope:'work',seq:1};
  const job={project,task,token:session,skill:'reversa-refactor',settings:{acct:'a',model:'m'},sequence:2,
    events:[paused,{type:'idle',scope:'session',seq:2}],answers:[],messages:[],turns:2,providerSession:'mesma'};
  const store={data:{projects:{lab:{key:project,folder:__dirname}},sessions:{[session]:job}},save:async()=>{}};
  const service=new Sessions(store,()=>{});
  const seen=[];
  service.run=async(p,j,r)=>{seen.push([j.token,j.providerSession,r.action,j.retryInput.text]);};
  const request={project,session,task,action:'resume',text:'Somente a agenda',messageId:randomUUID(),after:2};
  await assert.rejects(service.dispatch({...request,after:1}),/pausa mudou/);
  await assert.rejects(service.dispatch({...request,text:'   '}),/orientação/);
  await assert.rejects(service.dispatch({...request,task:'outra'}),/outro pedido/);
  for(const type of ['failed','question','blocked','completed','busy']){
    paused.type=type;
    await assert.rejects(service.dispatch(request),/pausa mudou/);
  }
  paused.type='paused';
  job.retryInput={text:'entrega anterior'};
  await assert.rejects(service.dispatch(request),/pausa mudou/);
  assert.equal(job.retryInput.text,'entrega anterior');
  delete job.retryInput;
  await service.dispatch(request);
  await service.dispatch(request);
  assert.deepEqual(seen,[[session,'mesma','resume',request.text]]);
});
