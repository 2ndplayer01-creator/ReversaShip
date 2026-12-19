const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs/promises');
const {randomUUID} = require('node:crypto');
const {setTimeout:delay} = require('node:timers/promises');
const {Sessions} = require('../desktop/sessions.cjs');
const {Store} = require('../desktop/store.cjs');
const {driverFor} = require('../desktop/providers.cjs');
const {profileEnvironment} = require('../desktop/codex-profile.cjs');
const {conflict} = require('../desktop/session-recovery.cjs');

async function fixture(t) {
  const root=await fs.realpath(os.tmpdir());
  const folder=await fs.mkdtemp(path.join(root,'rs-local-session-'));
  const data=path.join(folder,'test-profile');
  const project={key:'lab',folder};
  const account={id:randomUUID(),profileId:randomUUID(),provider:'openai'};
  const old=randomUUID(), turn=randomUUID(), token=randomUUID(), fresh=randomUUID();
  const request={project:project.key,session:token,task:'ensaio'};
  const text='Somente conferir os dados de teste.';
  const calls=[], inputs=[], errors=[];
  let store,service,reads=0;
  const controls={};
  const previous=driverFor.openai;
  driverFor.openai=class {
    async connect(){}
    async start(config,prior,context){calls.push({prior,config,context});return prior || fresh;}
    async turn(input){
      await input.onDispatch();inputs.push(input.text);
      if(controls.lost)throw Error('Retorno perdido');
      return {kind:'message',text:'Teste recebido',source:{turnId:randomUUID()}};
    }
    close(){this.closed=true;}
  };
  t.after(async()=>{
    driverFor.openai=previous;
    service?.close();await store?.writes;
    if(path.dirname(folder)===root && path.basename(folder).startsWith('rs-local-session-') && await fs.realpath(folder)===folder)
      await fs.rm(folder,{recursive:true});
  });
  const history={thread:{id:old,cwd:folder,status:{type:'notLoaded'},originator:'reversaship_desktop'},
    last:{id:turn,completedAt:100,status:'completed'}};
  const job=()=>store.data.sessions[token];
  async function open(){
    if(service){service.close();await store.writes;}
    store=await new Store(data).open();
    service=new Sessions(store,({kind,message})=>{if(kind==='service-error')errors.push(message)},async()=>account);
    service.recovery.read=async({id,profileId,full})=>{
      reads++;
      if(controls.changeAt===reads)history.last.id=randomUUID();
      assert.equal(id,full?fresh:old);
      assert.equal(profileId,full?account.profileId:undefined);
      return history;
    };
  }
  await open();
  store.data.projects.lab=project;
  const events=[{type:'completed',scope:'work',at:100100},{type:'idle'}];
  for(let i=0;i<2;i++)events.push({type:'busy',at:200000+i},{type:'failed',scope:'work',detail:conflict(old)},{type:'idle'});
  store.data.sessions[token]={token,project:'lab',task:request.task,version:'1.3.7',providerSession:old,entry:{type:'custom'},
    settings:{acct:account.id,model:'simulado',approvalsReviewer:'auto_review'},answers:['decisao-anterior'],messages:[randomUUID()],
    dispatched:true,sequence:events.length,turns:30,events:events.map((e,i)=>({...e,seq:i+1})),checkpoints:[],
    turnLog:[{number:30,original:{kind:'completed'},source:{turnId:turn}}],retryInput:{text}};
  await store.save();
  const call=(action,extra={})=>service.dispatch({...request,action,after:job().sequence,...extra});
  const review=()=>call('check-recovery');
  async function idle(){
    for(let i=0;i<500 && (job().running||job().events.at(-1).type!=='idle');i++)await delay(10);
    await store.writes;
    assert.deepEqual(errors,[]);assert.equal(job().running,false);assert.equal(job().events.at(-1).type,'idle');
  }
  return {job,call,review,open,idle,folder,data,history,account,old,turn,fresh,inputs,calls,controls,text};
}

test('cada conta usa uma raiz local distinta e não herda sessão, banco ou API do Desktop',async t=>{
  const f=await fixture(t);
  const before=process.env.CODEX_HOME;
  const env=await profileEnvironment(f.data,f.account);
  const other=await profileEnvironment(f.data,{profileId:randomUUID()});
  assert.notEqual(env.CODEX_HOME,other.CODEX_HOME);
  assert.equal(env.CODEX_HOME,path.join(f.data,'codex',f.account.profileId));
  assert.equal(before,process.env.CODEX_HOME);
  for(const key of ['OPENAI_API_KEY','CODEX_API_KEY','CODEX_THREAD_ID','CODEX_SQLITE_HOME','CODEX_ACCESS_TOKEN'])assert.equal(env[key],undefined);
  await assert.rejects(profileEnvironment(f.data,{}),/perfil local/);
  await assert.rejects(profileEnvironment(f.data,{profileId:'../Desktop'}),/perfil local/);
  delete f.account.profileId;
  await assert.rejects(f.review(),/perfil local/);
  assert.equal(f.inputs.length,0);
});

test('duas recusas antes do envio permitem conferir e enviar uma só vez, com nova permissão e histórico preservado',async t=>{
  const f=await fixture(t);
  await assert.rejects(f.call('resume'),/Confira/);
  await assert.rejects(f.call('message',{text:'outra',messageId:randomUUID()}),/Confira/);
  const {ticket,text}=await f.review();
  assert.equal(text,f.text);assert.equal(f.calls.length,0);
  await assert.rejects(f.call('resume',{ticket,text:'substituição'}),/mudou/);
  await f.call('resume',{ticket});
  await assert.rejects(f.call('resume',{ticket}));
  await f.idle();
  await f.open();
  assert.equal(f.job().providerSession,f.fresh);
  assert.equal(f.job().profileId,f.account.profileId);
  assert.equal(f.job().sessionHistory[0].source,f.old);
  assert.equal(f.job().turnLog[0].source.turnId,f.turn);
  assert.equal(f.calls[0].prior,null);
  assert.equal(f.calls[0].config.approvalsReviewer,'user');
  assert.equal(f.job().settings.approvalsReviewer,'user');
  assert(!f.calls[0].context.handoff.includes('decisao-anterior'));
  assert.deepEqual(f.inputs,[f.text]);
  await assert.rejects(f.call('resume',{ticket}),/mudou/);
  await f.call('message',{messageId:randomUUID(),text:'Segundo pedido'});await f.idle();
  assert.equal(f.calls[1].prior,f.fresh);
  assert.deepEqual(f.inputs,[f.text,'Segundo pedido']);
});

test('turno em andamento, outro projeto, outro pedido, histórico incompleto e aprovação pendente bloqueiam a recuperação',async t=>{
  const f=await fixture(t), history=f.history;
  for(const status of ['active','systemError']){
    history.thread.status.type=status;await assert.rejects(f.review());
  }
  history.thread.status.type='notLoaded';
  for(const delta of [{status:'interrupted',completedAt:null},{id:randomUUID()},{status:'inProgress'},{completedAt:220},{completedAt:null}]){
    const prev=history.last;history.last={...prev,...delta};await assert.rejects(f.review());history.last=prev;
  }
  history.thread.cwd=f.data;await assert.rejects(f.review());history.thread.cwd=f.folder;
  f.job().activeApprovals=['decisão'];await assert.rejects(f.review());f.job().activeApprovals=[];
  f.job().retryInput={value:{decision:'accept'}};await assert.rejects(f.review());
  f.job().retryInput={text:f.text};f.job().events.at(-2).detail='Sem confirmação';await assert.rejects(f.review());
  assert.deepEqual(f.inputs,[]);
});

test('a última verificação impede uma corrida mesmo depois da abertura da nova sessão',async t=>{
  const f=await fixture(t);const {ticket}=await f.review();f.controls.changeAt=3;
  await f.call('resume',{ticket});await f.idle();
  assert.equal(f.calls.length,1);assert.deepEqual(f.inputs,[]);
  assert.equal(f.job().providerSession,f.old);assert.equal(f.job().retryInput.text,f.text);
  assert.equal(f.job().events.at(-2).recovery,'review');
});

test('conferência expira quando muda o texto ou quando o app reinicia',async t=>{
  const f=await fixture(t), first=await f.review();
  f.job().retryInput.text='Outro conteúdo';
  await assert.rejects(f.call('resume',{ticket:first.ticket}),/mudou/);
  await f.open();
  await assert.rejects(f.call('resume',{ticket:first.ticket}),/mudou/);
  assert.deepEqual(f.inputs,[]);
});

test('continuação normal de uma pausa antiga usa o checkpoint e preserva a tarefa na raiz nova',async t=>{
  const f=await fixture(t), job=f.job();
  job.events=job.events.slice(0,2);
  job.events[0].type='paused';job.sequence=2;delete job.retryInput;
  await f.call('resume');await f.idle();
  assert.equal(f.calls[0].prior,null);assert(f.calls[0].context.handoff.includes(f.turn));
  assert.equal(f.job().providerSession,f.fresh);assert.equal(f.job().sessionHistory[0].source,f.old);
  assert.equal(f.job().task,'ensaio');assert.equal(f.inputs.length,1);
});

test('recusa atravessar o histórico por meio de outro registro da tarefa',async t=>{
  const f=await fixture(t);
  await assert.rejects(f.call('resume',{session:randomUUID(),previousSession:f.job().token}),/mudou/);
  const {ticket}=await f.review();
  await assert.rejects(f.call('resume',{ticket,after:f.job().sequence-1}),/mudou/);
  await assert.rejects(f.call('resume',{ticket,task:'outra'}),/outro pedido/);
  assert.equal(f.inputs.length,0);
});

test('queda na confirmação permite somente reconciliar a resposta comprovada, inclusive após reabrir',async t=>{
  const f=await fixture(t);f.controls.lost=true;
  await f.call('resume',{ticket:(await f.review()).ticket});await f.idle();await f.open();
  assert.equal(f.job().events.at(-2).recovery,'receipt');
  await assert.rejects(f.call('resume'));
  await assert.rejects(f.review());
  f.history.thread.id=f.fresh;
  f.history.last={id:randomUUID(),status:'completed',completedAt:900,items:[
    {type:'userMessage',content:[{type:'text',text:'texto divergente'}]},
    {type:'agentMessage',phase:'final_answer',text:'Resultado confirmado'}]};
  await assert.rejects(f.review());
  f.history.last.items[0].content[0].text=f.text;
  f.history.more=true;await assert.rejects(f.review());f.history.more=false;
  const review=await f.review();
  assert(review.receipt);assert.equal(review.text,'Resultado confirmado');
  await f.call('resume',{ticket:review.ticket});await f.idle();
  assert.deepEqual(f.inputs,[f.text]);assert.equal(f.calls.length,1);
  assert.equal(f.job().turnLog.at(-1).original.text,'Resultado confirmado');
  assert.equal(f.job().transfer,undefined);
});

test('MCP 013 · recuperação distingue perda de execução de decisão, pausa e resultado salvo',async()=>{
  const cases=[
    [{type:'step',title:'Conferência'},true],
    [{type:'question',id:'texto'},false],
    [{type:'question',id:'pedido'},false],
    [{type:'paused',scope:'work'},false],
    [{type:'completed',scope:'work'},false],
    [{type:'failed',scope:'work'},false]
  ];
  const sessions=cases.map(([event],i)=>({token:randomUUID(),task:'case'+i,running:true,
    awaitingApproval:i===2,activeApprovals:i===2?['pedido']:[],sequence:2,
    events:[{type:'busy',seq:1},{...event,seq:2}]}));
  const service=new Sessions({data:{sessions},save:async()=>{}},()=>{});
  await service.recoverInterrupted();
  await service.recoverInterrupted();
  for(const [i,job] of sessions.entries()){
    assert.equal(job.events.filter(e=>e.interrupted===true).length,Number(cases[i][1]));
    assert.equal(job.events.filter(e=>e.type==='failed'&&!e.recoveryOnly).length,
      Number(i===0||i===5));
    assert.equal(job.running,false);
  }
});
