const test = require('node:test');
const assert = require('node:assert/strict');
const { driverFor, taskText } = require('../desktop/providers.cjs');
const { newerVersion, bundledCodexParts, codexBinary } = require('../desktop/codex-runtime.cjs');

test('seleciona o pacote Codex oficial do sistema e da arquitetura',async()=>{
  assert.deepEqual(bundledCodexParts('win32','x64'),{
    packageName:'@openai/codex-win32-x64',target:'x86_64-pc-windows-msvc',executable:'codex.exe',
  });
  assert.deepEqual(bundledCodexParts('linux','arm64'),{
    packageName:'@openai/codex-linux-arm64',target:'aarch64-unknown-linux-musl',executable:'codex',
  });
  assert.deepEqual(bundledCodexParts('linux','x64'),{
    packageName:'@openai/codex-linux-x64',target:'x86_64-unknown-linux-musl',executable:'codex',
  });
  assert.throws(()=>bundledCodexParts('linux','ia32'),/indisponível/);
  if (['win32','linux'].includes(process.platform) && ['x64','arm64'].includes(process.arch)) {
    const { execFileSync } = require('node:child_process');
    const binary=await codexBinary();
    assert.match(execFileSync(binary,['--version'],{encoding:'utf8',windowsHide:true,timeout:6000}),/^codex-cli /);
  }
});
const { TurnControl } = require('../desktop/turn-control.cjs');
const { Sessions } = require('../desktop/sessions.cjs');
const { resolveAssistant,saveAssistantModel } = require('../desktop/assistant-models.cjs');

function client(ask){
  const d=new driverFor.openai({folder:process.cwd()},{ask});
  d.requireAccount=async()=>{};
  return d;
}
const command='item/commandExecution/requestApproval';
const amendment={acceptWithExecpolicyAmendment:{execpolicy_amendment:['docker','--context','desktop-linux','version']}};
const network=action=>({applyNetworkPolicyAmendment:{network_policy_amendment:{host:'example.invalid',action}}});

test('pedido livre envia texto literal e mantém a regra de documentação única na abertura e na retomada',async()=>{
  const entry={type:'custom'},prompt='Revise a agenda.\nPreserve as regras atuais.';
  const text=taskText({entry,options:{prompt},questionMode:'chat'});
  assert.equal(text,prompt);
  assert.throws(()=>taskText({entry,options:{prompt:'  '}}));
  assert.throws(()=>taskText({entry:{...entry,skill:'reversa'},options:{prompt}}));
  const d=client(),calls=[];
  d.rpc={call:async(method,p)=>{
    if(method==='windowsSandbox/readiness')return {status:'ready'};
    calls.push(p);
    if(method==='turn/start'){
      d.event('turn/completed',{threadId:'s',turn:{id:'t',status:'completed'}});
      return {turn:{id:'t'}};
    }
    return {thread:{id:'s'}};
  }};
  const ctx={custom:true,outputFolder:'especificacoes',questionMode:'file'};
  await d.start({},null,ctx);await d.turn({entry,text,config:{}});
  await d.start({},'s',ctx);
  assert.deepEqual(calls[1].input,[{type:'text',text:prompt}]);
  for(const index of [0,2]){
    assert.match(calls[index].developerInstructions,/única documentação.*especificacoes/);
    assert.match(calls[index].developerInstructions,/pedido personalizado/);
    assert.match(calls[index].developerInstructions,/Preserve as aprovações/);
  }
});

test('a revisão usa a documentação atual e preserva o pedido e a sessão ao atingir a cota',{timeout:16000},async t=>{
  const fs=require('node:fs/promises'),path=require('node:path');
  const root=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'rs-reviewer-'));
  const folder=path.join(root,'agenda'),project={key:'app',folder};
  const store={data:{projects:{app:project},sessions:{}},folder:root,save:async()=>{}};
  const turns=[],events=[];
  let idle;
  const service=new Sessions(store,({event})=>{
    events.push(event);
    if(event?.type==='idle')idle.resolve();
  },async()=>({provider:'reviewTest'}));
  t.after(async()=>{service.close();delete driverFor.reviewTest;await fs.rm(root,{recursive:true,force:true})});
  driverFor.reviewTest=class {
    async connect(){}
    async start(config,previous,context){
      assert.equal(context.outputFolder,'minhas-specs');
      assert.equal(previous,turns.length?'thread':null);
      return 'thread';
    }
    async turn({text,entry,onDispatch}){
      await onDispatch();turns.push({text,entry});
      if(turns.length===1)throw Error('You’ve hit your usage limit.');
      return {kind:'completed',title:'Revisão feita',text:'Análise local.'};
    }
    close(){}
  };
  const req={project:'app',task:'t',session:require('node:crypto').randomUUID(),action:'start',
    entry:{skill:'reversa-reviewer',args:[]},options:{reviewTarget:{folder:'minhas-specs',level:'detalhado'}},
    models:{project:{acct:'teste',model:'teste'}}};
  async function send(r){
    idle=Promise.withResolvers();
    await service.dispatch(r);
    await idle.promise;
    return events.at(-2);
  }
  await fs.mkdir(path.join(folder,'.reversa'),{recursive:true});
  assert.equal((await send(req)).type,'failed');
  assert.equal(turns.length,0);
  await fs.mkdir(path.join(folder,'minhas-specs'));
  await fs.writeFile(path.join(folder,'minhas-specs','domain.md'),'# Regras');
  const state={doc_level:'detalhado',output_folder:'minhas-specs',answer_mode:'file',pending:[],completed:['reconhecimento','escavacao','interpretacao','geracao','revisao']};
  await fs.writeFile(path.join(folder,'.reversa','state.json'),JSON.stringify(state));
  const status=await service.status(project);
  assert.deepEqual(status.reviewTarget,req.options.reviewTarget);
  const resume={action:'resume',task:'t',project:req.project,session:req.session};
  assert.equal((await send(resume)).type,'blocked');
  assert.equal((await send(resume)).type,'completed');
  assert.equal(turns[0].entry.skill,'reversa-reviewer');
  assert.match(turns[0].text,/passo 0/);
  assert.equal(turns[1].entry,null);
  assert.equal(Object.keys(store.data.sessions).length,1);
  assert.equal((await service.status(project)).documents['minhas-specs/domain.md'],'# Regras');
});

test('cada opção de comando preserva ordem, escopo e objeto original, inclusive regras de rede',async()=>{
  const choices=['accept',amendment,network('deny'),network('allow'),'acceptForSession','decline','cancel'];
  for(const [at,choice] of choices.entries()){
    const d=client(async(title,detail,[f])=>{
      assert.equal(f.options.length,choices.length);
      assert.equal(f.approval,true);
      assert.match(f.descriptions[1],/docker --context desktop-linux version/);
      assert.match(f.descriptions[2],/example\.invalid/);
      assert.match(f.options[2].label,/Bloquear/);
      return {decision:f.options[at].value};
    });
    assert.deepEqual(await d.serverRequest(command,{availableDecisions:choices}),{decision:choice});
  }
});

test('um pedido restrito nunca aceita regras inventadas e pedidos antigos usam as propostas do servidor',async()=>{
  const d=client(async(title,detail,[f])=>{
    assert.deepEqual(f.options.map(x=>x.value),['accept','cancel']);
    return {decision:'rule-1'};
  });
  await assert.rejects(d.serverRequest(command,{availableDecisions:['accept','cancel'],proposedExecpolicyAmendment:['docker']}),/sem conceder/);
  await assert.rejects(d.serverRequest(command,{availableDecisions:[]}),/Nenhuma permissão/);
  const old=client(async(title,detail,[f])=>({decision:f.options.find(x=>x.label.includes('salvar regra')).value}));
  assert.deepEqual(await old.serverRequest(command,{proposedExecpolicyAmendment:['docker','--context','desktop-linux','version']}),{decision:amendment});
});

test('arquivos e permissões de rede e pasta preservam os escopos próprios',async()=>{
  const profile={network:{enabled:true},fileSystem:{read:['pasta'],write:null}};
  for(const [decision,scope] of [['turn','turn'],['session','session'],['decline','turn']]){
    const d=client(async(title,detail,[f])=>{
      assert.match(detail,/pasta/);assert.match(detail,/rede/);
      assert(!f.options.some(o=>o.label.includes('salvar regra')));
      return {decision};
    });
    assert.deepEqual(await d.serverRequest('item/permissions/requestApproval',{permissions:profile}),
      {permissions:decision==='decline'?{}:profile,scope});
  }
  const d=client(async(title,detail,[f])=>{
    assert.match(detail,/pasta/);assert.deepEqual(f.options.map(x=>x.value),['accept','acceptForSession','decline','cancel']);
    return {decision:'acceptForSession'};
  });
  assert.deepEqual(await d.serverRequest('item/fileChange/requestApproval',{grantRoot:'pasta'}),{decision:'acceptForSession'});
});

test('catálogo percorre páginas e aceita velocidades novas sem liberar modelos ocultos',async()=>{
  assert(newerVersion('codex-cli 0.180.0','0.177.4'));
  assert(!newerVersion('codex-cli 0.177.3','0.177.4'));
  assert(!newerVersion('codex-cli 0.177.4','0.177.4'));
  assert(!newerVersion('codex-cli 0.178.0-dev','0.177.4'));
  const d=client();
  d.rpc={call:async(m,params)=>params.cursor?{data:[{model:'b',additionalSpeedTiers:['fast']},{model:'c',serviceTiers:[],additionalSpeedTiers:['fast']}]}:
    {data:[{model:'a',serviceTiers:[{id:'priority',name:'Fast'},{id:'turbo',name:'Ultrafast'},{id:'future',name:'Nova'}]},{model:'x',hidden:true}],nextCursor:'next'}};
  const models=await d.catalog();
  assert.deepEqual(models.map(m=>m.id),['a','b','c']);
  assert.deepEqual(models[0].speeds.map(s=>s.label),['Padrão','Rápida','Ultrarrápida','Nova']);
  assert.deepEqual(models[1].speeds.map(s=>s.id),['default','priority']);
  assert.deepEqual(models[2].speeds.map(s=>s.id),['default']);
});

test('Codex pede modelo sem fallback no início e retoma a conversa com a revisão escolhida',async()=>{
  const d=client(),requests=[],methods=[];
  d.rpc={call:async(method,p)=>{
    if(method==='windowsSandbox/readiness')return {status:'ready'};
    methods.push(method);
    requests.push(p);
    if(method==='turn/start'){
      d.event('turn/completed',{threadId:'s',turn:{id:'t',status:'completed'}});
      return {turn:{id:'t'}};
    }
    return {thread:{id:'s'},serviceTier:p.serviceTier};
  }};
  const config={model:'modelo',serviceTier:'priority',reasoningEffort:'low'};
  await d.start(config);await d.turn({text:'teste',config});
  await d.start({...config,approvalsReviewer:'user'},'s');
  assert.deepEqual(methods,['thread/start','turn/start','thread/resume']);
  assert.equal(requests[0].model,config.model);
  assert.equal(requests[0].allowProviderModelFallback,false);
  assert.equal(requests[1].threadId,'s');
  assert.equal(requests[2].threadId,'s');
  assert.deepEqual(requests.map(r=>r.serviceTier),['priority','priority','priority']);
  assert.equal(requests[0].approvalsReviewer,'auto_review');
  assert.equal(requests[0].sandbox,'workspace-write');
  assert.equal(requests[1].effort,'low');
  assert.equal(requests[2].approvalsReviewer,'user');
  const sessions={store:{data:{},save:async()=>{}},accountAt:async id=>({provider:'openai',id})};
  const job={settings:{...config,acct:'x'}};
  assert.equal((await resolveAssistant(sessions,'answers',job)).serviceTier,'priority');
  await saveAssistantModel(sessions,{role:'interpreter',model:{...job.settings,serviceTier:'default'}});
  assert.equal((await resolveAssistant(sessions,'interpreter',job)).serviceTier,'default');
});

test('interromper espera o id do turno e o evento final, sem enviar duas vezes',async()=>{
  const d=client(),control=new TurnControl(1),calls=[];
  d.session='s';
  const start=Promise.withResolvers(),waiting=Promise.withResolvers();
  d.rpc={call:async(method,p)=>{
    calls.push([method,p]);
    if(method==='turn/start'){waiting.resolve();return start.promise}
    return {};
  }};
  const turn=d.turn({text:'teste',control});
  await waiting.promise;
  const stopping=control.request(1);
  assert.equal(stopping,control.request(1));assert.equal(calls.length,1);
  start.resolve({turn:{id:'t'}});
  await stopping;
  assert.deepEqual(calls[1],['turn/interrupt',{threadId:'s',turnId:'t'}]);
  assert(d.pending);
  d.event('turn/completed',{threadId:'s',turn:{id:'outro',status:'interrupted'}});
  assert(d.pending);
  d.event('turn/completed',{threadId:'s',turn:{id:'t',status:'interrupted'}});
  await assert.rejects(turn,{code:'TURN_INTERRUPTED'});
  assert.throws(()=>control.request(2),/terminou/);
  const before=new TurnControl(3);
  await before.request(3);
  await assert.rejects(d.turn({text:'teste',control:before}),{code:'BEFORE_DISPATCH'});
  assert.equal(calls.length,2);
});

test('um turno recém-criado admite interrupção mesmo se ainda não estiver ativo no executor',async()=>{
  const d=client(),control=new TurnControl(2),ids=[];
  d.session='s';
  const ready=Promise.withResolvers();
  d.rpc={call:async(method,p)=>{
    if(method==='turn/start'){ready.resolve();return {turn:{id:'recente'}}}
    ids.push(p.turnId);
    if(ids.length===1)throw Error('no active turn to interrupt');
    d.event('turn/completed',{threadId:'s',turn:{id:'recente',status:'interrupted'}});
    return {};
  }};
  const turn=assert.rejects(d.turn({text:'teste',control}),{code:'TURN_INTERRUPTED'});
  await ready.promise;await control.request(2);await turn;
  assert.deepEqual(ids,['recente','recente']);
});

test('a sessão interrompida encerra a aprovação e mantém a pasta ocupada até o Codex parar',{timeout:8000},async t=>{
  const fs=require('node:fs/promises');
  const folder=await fs.mkdtemp(require('node:path').join(require('node:os').tmpdir(),'rs-control-'));
  t.after(()=>fs.rmdir(folder));
  const project={key:'app',folder},token=require('node:crypto').randomUUID();
  const job={token,project:'app',task:'t',version:'1',skill:'reversa-brainstorm',sequence:0,providerSession:'s',
    settings:{acct:'test',model:'model'},events:[],dispatched:true,answers:[],messages:[]};
  const store={data:{projects:{app:project},sessions:{[token]:job}},save:async()=>{}};
  const question=Promise.withResolvers(),idle=Promise.withResolvers();
  const service=new Sessions(store,({event})=>{
    if(event?.type==='question')question.resolve(event);
    if(event?.type==='idle')idle.resolve();
  },async()=>({provider:'openai'}));
  const live=client(service.signals(job).ask);
  live.session='s';
  live.rpc={call:async method=>method==='turn/start'?{turn:{id:'1'}}:{},close(){}};
  service.live.set(token,live);
  const req={session:token,task:'t',project:'app'};
  const {turnStartsAt}=await service.dispatch({...req,action:'resume'});
  while(!live.pending)await new Promise(r=>setImmediate(r));
  const answer=live.serverRequest(command,{threadId:'s',turnId:'1',availableDecisions:['accept','cancel']});
  const rejected=assert.rejects(answer,/sem conceder/);
  const event=await question.promise;
  await assert.rejects(service.dispatch({...req,action:'answer',question:event.id,value:{decision:'rule-1'}}),/disponível/);
  await service.dispatch({...req,action:'interrupt',turn:turnStartsAt});
  assert.equal(job.running,true);
  await assert.rejects(service.dispatch({...req,action:'resume'}),/execução/);
  live.event('turn/completed',{threadId:'s',turn:{id:'1',status:'interrupted'}});
  await idle.promise;await rejected;
  assert.deepEqual(job.events.slice(-3).map(e=>e.type),['question_closed','paused','idle']);
  assert.equal(job.running,false);assert.equal(job.providerSession,'s');
  assert.equal(service.requests.size,0);
  assert.equal(job.answers.length,0);
  service.close();
});
