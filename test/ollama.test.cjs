const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {Sessions}=require('../desktop/sessions.cjs');
const {TurnControl}=require('../desktop/turn-control.cjs');
const ollama=require('../desktop/ollama.cjs');
const {driverFor}=require('../desktop/providers.cjs');
const {resolveAssistant,saveAssistantModel}=require('../desktop/assistant-models.cjs');
const {isolatedTurn}=require('../desktop/interpreter/isolated-turn.cjs');
const model='lab:1b';
const config={acct:ollama.local.id,model};

test('seleção explícita no projeto e nas consultas sem conta vinculada',async t=>{
  simulate(t);
  const source=await fs.readFile(path.join(__dirname,'../app/workspace.js'),'utf8');
  const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
  const nodes=[];
  function h(type,textContent) {
    const el={type,textContent,value:'',options:[],classList:{add(){}},append(){},focus(){},
      querySelectorAll(){return [];},showModal(){this.open=true;},setAttribute(){},
      add(item){this.options.push(item);},replaceChildren(...items){this.options=items;this.value=items[0]?.value||'';}};
    nodes.push(el);
    return el;
  }
  const picker=require('node:vm').runInNewContext(
    section('const antigravityAccount=','function storedProvider')+
    section('function accountLabel(','function actualAgent(')+
    section('function modelPicker(','function finishConnection(')+'\nmodelPicker',{
      h,desktop:{},s:{accounts:[]},root:h('root'),Option:class {constructor(label,value){this.value=value;}},
      btn:(parent,label,onclick)=>Object.assign(h('button',label),{onclick})
    });
  for(const auxiliary of [false,true]){
    nodes.length=0;
    let saved;
    picker(h('dialog'),null,req=>{
      assert.equal(req.auxiliary,auxiliary);
      return ollama.catalog(!req.auxiliary);
    },{inherit:auxiliary?'Herdar':'',commit:v=>{saved=v;}});
    const [acct,field]=nodes.filter(n=>n.type==='select');
    assert.ok(acct.options.some(o=>o.value===config.acct));
    acct.value=config.acct;
    acct.onchange();
    await new Promise(setImmediate);
    assert.equal(field.value,'');
    assert.equal(field.options[1].value,model);
    field.value=model;
    await field.onchange();
    await nodes.find(n=>n.textContent==='Salvar').onclick();
    assert.equal(saved.model,model);
    assert.equal(saved.acct,config.acct);
    assert.equal(saved.approvalsReviewer,auxiliary?undefined:'user');
  }
});

function simulate(t) {
  const state={models:[{name:model}],calls:[],caps:['completion','tools']};
  t.mock.method(global,'fetch',async(url,options)=>{
    assert.equal(options.redirect,'error');
    assert.ok(url.startsWith('http://127.0.0.1:11434/api/'));
    const body=options.body&&JSON.parse(options.body);
    const route=url.split('/').at(-1);
    state.calls.push({route,body});
    if (state.off) throw Error('offline');
    if (route==='tags') return Response.json({models:state.models});
    if (route==='show') return Response.json({capabilities:state.caps,model_info:{'lab.context_length':65536},
      ...(body.model==='alias:1b'||state.remote?{remote_host:'cloud'}:{})});
    assert.equal(route,'chat');
    return Response.json({model,done:true,done_reason:'stop',message:{content:'{"ok":true}'},...state.reply});
  });
  return state;
}

test('catálogo local, capacidades, alias remoto, escolha forjada e serviço parado',async t=>{
  const f=simulate(t);
  f.models.push({name:'alias:1b'},{name:'x:cloud'},{name:'x:1b-cloud'},{name:'y:1b',remote_model:'y'},{name:'https://example.org/x:1'});
  assert.deepEqual((await ollama.catalog(true)).map(row=>row.id),[model]);
  for(const {name} of f.models.slice(1)) await assert.rejects(ollama.check(name,true),/remoto/);
  await assert.rejects(ollama.check('missing:1b',true),/ausente/);
  f.caps=['completion'];
  await assert.rejects(ollama.check(model,true),/ferramentas/);
  f.off=true;
  await assert.rejects(ollama.catalog(true),/indisponível/);
});

test('preferência auxiliar local usa schema sem ferramentas nem conta externa',async t=>{
  const f=simulate(t);
  f.caps=['completion'];
  const sessions={store:{data:{},save:async()=>{}}};
  await saveAssistantModel(sessions,{role:'answers',model:config});
  const choice=await resolveAssistant(sessions,'answers',{settings:config});
  const schema={type:'object',properties:{ok:{type:'boolean'}}};
  assert.deepEqual(await isolatedTurn({...choice,schema,input:{a:1},instructions:'teste'}),{ok:true});
  const {body}=f.calls.at(-1);
  assert.deepEqual(body.format,schema);
  assert.equal(body.tools,undefined);
  f.remote=true;
  await assert.rejects(isolatedTurn({...choice,schema,input:{}}),/remoto/);
});

test('resultado auxiliar exige o modelo pedido e resposta completa',async t=>{
  const f=simulate(t);
  const options={model,input:{texto:'teste'},instructions:'teste',schema:{
    required:['ok'],properties:{ok:{type:'boolean'}}
  }};
  for(f.reply of [{model:'other:1b'},{model:null},{done_reason:'length'},{remote_model:model},
    {message:{content:'{"ok":true}',tool_calls:[{}]}},{message:{content:'{"ok":"true"}'}}]){
    await assert.rejects(ollama.chat(options),/estruturado/);
  }
});

test('identificador Ollama não aceita provedor ou conta conflitante',async t=>{
  const f=simulate(t);
  const app=new Sessions({data:{accounts:{}}},()=>{},()=>assert.fail('conta externa'));
  for(const settings of [{...config,provider:'openai'},{acct:'outra',model,provider:'ollama'}]){
    assert.throws(()=>app.checkExecutor(settings),/Ollama/);
    await assert.rejects(resolveAssistant(app,'answers',{settings}),/Ollama/);
    await assert.rejects(saveAssistantModel(app,{role:'answers',model:settings}),/Ollama/);
  }
  assert.equal(f.calls.length,0);
});

test('tarefa de referência com App Server simulado preserva etapas, decisões e retomada',{timeout:5000},async t=>{
  simulate(t);
  const uuid=require('node:crypto').randomUUID;
  const session=uuid(), project={key:'lab',folder:__dirname};
  const base={session,project:project.key,task:'teste'};
  const job={...base,token:session,entry:{type:'custom'},options:{prompt:'Teste local'},
    version:'fixture',settings:{...config,approvalsReviewer:'user'},events:[],sequence:0,workRefs:[]};
  const store={data:{projects:{lab:project},sessions:{[session]:job}},save:async()=>{}};
  const app=new Sessions(store,()=>{},()=>assert.fail('conta externa'));
  t.after(()=>app.close());
  const calls=[];
  let driver,turn=0;
  t.mock.method(driverFor.ollama.prototype,'connect',async function(){
    driver=this;
    this.rpc={close(){this.closed=true;},async call(method,params){
      if(method==='windowsSandbox/readiness') return null;
      calls.push({method,params,account:driver.account.id});
      if(method.startsWith('thread/')) return {thread:{id:'one'},modelProvider:ollama.provider,model};
      if(method==='turn/start') return {turn:{id:String(++turn)}};
      assert.equal(method,'turn/interrupt');
      driver.event('turn/completed',{threadId:'one',turn:{id:params.turnId,status:'interrupted'}});
    }};
  });
  async function start(action){
    const control=new TurnControl(job.sequence+1);
    app.controls.set(session,control);
    job.running=true;
    const done=app.run(project,job,{action},project.folder,control);
    for(let i=0;i<200 && job.running && !driver?.pending;i++) await new Promise(resolve=>setTimeout(resolve,5));
    assert.ok(driver?.pending,job.events.at(-2)?.detail);
    await driver.pending.ready;
    return {done,turn:control.sequence};
  }
  const first=await start('start');
  const request=(method,data)=>driver.serverRequest(method,{threadId:'one',turnId:'1',...data});
  const stage=state=>request('item/tool/call',{tool:'reversaship_etapa',
    arguments:{agent:'reversa-scout',title:'Inventário',state}});
  await stage('start');
  async function respond(method,data,value){
    const pending=request(method,data);
    await new Promise(setImmediate);
    const question=job.events.at(-1);
    assert.equal(question.type,'question');
    assert.equal(job.awaitingApproval,true);
    const answer={...base,action:'answer',question:question.id,answerId:uuid(),value};
    if(question.fields[0].approval)
      await assert.rejects(app.dispatch({...answer,value:{decision:'inventada'}}),/opção/);
    await app.dispatch(answer);
    return pending;
  }
  assert.deepEqual(await respond('item/commandExecution/requestApproval',{command:'teste'},{decision:'decline'}),
    {decision:'decline'});
  assert.deepEqual(await respond('item/fileChange/requestApproval',{}, {decision:'accept'}),{decision:'accept'});
  assert.deepEqual(await respond('item/tool/requestUserInput',{questions:[{id:'nome',question:'Nome?'}]},
    {nome:'lab'}),{answers:{nome:{answers:['lab']}}});
  await stage('done');
  assert.deepEqual(job.events.map(e=>e.type),['busy','step','question','question','question','activity']);
  assert.equal(job.events[1].id,job.events.at(-1).id);
  await app.dispatch({...base,action:'interrupt',turn:first.turn});
  await first.done;
  assert.equal(job.events.at(-2).type,'paused');
  driver.close();
  const second=await start('resume');
  await app.dispatch({...base,action:'interrupt',turn:second.turn});
  await second.done;
  assert.deepEqual(calls.map(c=>c.method),['thread/start','turn/start','turn/interrupt','thread/resume','turn/start','turn/interrupt']);
  assert.equal(calls[3].params.threadId,'one');
  for(const {params,account} of [calls[0],calls[3]]){
    assert.equal(account,config.acct);
    assert.equal(params.modelProvider,ollama.provider);
    assert.equal(params.model,model);
    assert.equal(params.allowProviderModelFallback,false);
  }
  assert.deepEqual(calls.at(-1).params,{threadId:'one',turnId:'2'});
});

test('Codex local mantém pasta, aprovação, retomada, progresso e interrupção vinculada ao turno',async t=>{
  const f=simulate(t);
  const driver=new driverFor.ollama({folder:os.tmpdir()},{},ollama.local);
  const calls=[];
  driver.rpc={async call(method,params){
    calls.push({method,params});
    if(method.startsWith('thread/')) return {thread:{id:'one'},model,modelProvider:ollama.provider};
    if(method==='turn/start') return {turn:{id:'two'}};
    if(method==='turn/interrupt') driver.event('turn/completed',{threadId:'one',turn:{id:'two',status:'interrupted'}});
  }};
  await driver.start(config);
  const start=calls.find(c=>c.method==='thread/start').params;
  assert.equal(start.cwd,os.tmpdir());
  assert.equal(start.approvalPolicy,'on-request');
  assert.equal(start.approvalsReviewer,'user');
  assert.equal(start.allowProviderModelFallback,false);
  assert.match(start.developerInstructions,/"required":\["kind","title","text"\]/);
  assert.ok(start.dynamicTools.some(tool=>tool.name==='reversaship_arquivos'));
  await driver.start(config,'one');
  assert.equal(calls.at(-1).params.threadId,'one');
  let progress;
  const result=driver.turn({text:'lab',config,onProgress:m=>{progress=m;}});
  await new Promise(setImmediate);
  driver.event('item/started',{threadId:'one',turnId:'two'});
  assert.equal(Object.hasOwn(calls.at(-1).params,'outputSchema'),false);
  driver.event('item/completed',{threadId:'one',turnId:'two',item:{type:'agentMessage',text:'{"kind":"completed","title":"Teste","text":"ok"}'}});
  driver.event('turn/completed',{threadId:'one',turn:{id:'two',status:'completed'}});
  assert.equal((await result).text,'ok');
  assert.equal(progress,'item/started');
  for(const text of ['ok','{"kind":"completed","text":"ok"}','{"kind":"completed","title":0,"text":"ok"}',
    '{"kind":"completed","title":"Teste","text":"ok","extra":true}','{"kind":"other","title":"Teste","text":"ok"}']){
    const rejected=assert.rejects(driver.turn({text:'lab',config}),/estruturado/);
    await new Promise(setImmediate);
    driver.event('turn/completed',{threadId:'one',turn:{id:'two',status:'completed',items:[{type:'agentMessage',text}]}});
    await rejected;
  }
  const control=new TurnControl(1);
  const stopped=assert.rejects(driver.turn({text:'lab',config,control}),{code:'TURN_INTERRUPTED'});
  await new Promise(setImmediate);
  await control.request(1);
  await stopped;
  assert.deepEqual(calls.at(-1).params,{threadId:'one',turnId:'two'});
  f.remote=true;
  await assert.rejects(driver.turn({text:'lab',config}),/remoto/);
});

test('verificador local só no turno selecionado, sem parâmetros ou aprovação reutilizável',async t=>{
  const local=simulate(t);
  const {execFileSync}=require('node:child_process');
  const folder=await fs.mkdtemp(path.join(os.tmpdir(),'rs-ollama-test-'));
  t.after(()=>fs.rm(folder,{recursive:true,force:true,maxRetries:5}));
  const git=(...args)=>execFileSync('git',args,{cwd:folder,encoding:'utf8',windowsHide:true}).trim();
  git('init','-q');
  const commit=()=>{
    git('add','-f','.reversaship/test.cjs');
    git('-c','user.name=Teste','-c','user.email=t@example.invalid','-c','commit.gpgsign=false','commit','-qm','Teste');
    return git('rev-parse','HEAD');
  };
  const suite=path.join(folder,'.reversaship','test.cjs');
  const marker=path.join(folder,'.git','executions');
  const code="require('node:test')('agenda',()=>require('node:fs').appendFileSync('.git/executions','1'));\n";
  await fs.mkdir(path.dirname(suite));
  await fs.writeFile(suite,code);
  await fs.mkdir(path.join(folder,'.reversa'));
  await fs.appendFile(path.join(folder,'.git','info','exclude'),'\n.reversa/\n');
  commit();
  const project={key:'p',folder};
  const settings={...config,approvalsReviewer:'user'};
  const job={project:'p',task:'agenda',token:'t',settings,providerSession:'thread',running:true};
  const store={data:{sessions:{t:job},projects:{p:project},accounts:{}}};
  const sessions=new Sessions(store,()=>{});
  const signals=sessions.signals(job),control=new TurnControl(1);
  sessions.controls.set(job.token,control);
  sessions.running.set(sessions.reservedFolder(project),job.token);
  const driver=new driverFor.ollama(project,signals,ollama.local);
  sessions.live.set(job.token,driver);
  let tools,decide,requests=0;
  signals.ask=async(title,detail,fields)=>{
    requests++;
    assert.ok(detail.includes('node --test --test-reporter=tap .reversaship/test.cjs'));
    assert.ok(detail.includes(git('rev-parse','HEAD')));
    assert.deepEqual(fields[0].options.map(o=>o.value),['accept','decline','cancel']);
    return {decision:await decide()};
  };
  driver.rpc={call:async(method,params)=>{
    if(method==='thread/start'){
      tools=params.dynamicTools;
      return {thread:{id:'thread'},modelProvider:ollama.provider,model};
    }
    if(method==='turn/start')return {turn:{id:'turn'}};
  }};
  const name='reversaship_teste';
  await driver.start({...settings,approvalsReviewer:'auto_review'});
  assert.equal(tools.some(t=>t.name===name),false);
  await driver.start(settings);
  assert.deepEqual(tools.find(t=>t.name===name).inputSchema,
    {type:'object',properties:{},required:[],additionalProperties:false});
  let seq=0;
  const run=(override={})=>driver.serverRequest('item/tool/call',{
    threadId:'thread',turnId:'turn',callId:'c'+(++seq),tool:name,arguments:{},...override
  });
  const denied=async()=>assert.equal((await run()).success,false);
  await assert.rejects(run(),/fora/);
  const result=driver.turn({text:'agenda',config:settings,control});
  await new Promise(setImmediate);
  for(const invalid of [{threadId:''},{threadId:'other'},{turnId:'other'},{turnId:''},{callId:''},
    ...[null,[],undefined,'',...['command','args','file','path','method','cwd','__proto__'].map(k=>({[k]:'x'}))]
      .map(args=>({arguments:args}))]) await assert.rejects(run(invalid));
  await denied(); // no documentation
  await fs.writeFile(path.join(folder,'.reversa','state.json'),JSON.stringify({
    pending:[],completed:['reconhecimento','escavacao','interpretacao','geracao','revisao']
  }));
  for(const [obj,key,bad] of [[settings,'acct','B'],[settings,'model','other:1b'],[settings,'provider','openai'],
    [settings,'approvalsReviewer','auto_review'],[job,'awaitingApproval',true],[job,'providerSession','other'],
    [job,'running',false],[control,'update',{}],[local,'remote',true],[local,'off',true]]){
    const original=obj[key];
    obj[key]=bad;
    await denied();
    obj[key]=original;
  }
  sessions.live.delete('t');
  await denied();
  sessions.live.set('t',driver);
  await fs.appendFile(suite,'// alteração\n');
  await denied();
  await fs.writeFile(suite,code);
  git('rm','--cached','-q','.reversaship/test.cjs');
  git('-c','user.name=Teste','-c','user.email=t@example.invalid','-c','commit.gpgsign=false','commit','-qm','Retirar teste');
  await fs.appendFile(path.join(folder,'.git','info','exclude'),'.reversaship/\n');
  assert.equal(git('status','--porcelain'),'');
  await denied(); // clean but untracked
  commit();
  assert.equal(requests,0);
  for(const decision of ['decline','acceptForSession',undefined]){
    decide=()=>decision;
    await denied();
  }
  decide=()=>{settings.model='other:1b';return 'accept';};
  await denied();
  settings.model=model;
  decide=()=>{local.remote=true;return 'accept';};
  await denied();
  local.remote=false;
  decide=async()=>{await fs.appendFile(suite,'// nova revisão\n');commit();return 'accept';};
  await denied();
  assert.equal(requests,6);
  await assert.rejects(fs.access(marker),{code:'ENOENT'});
  const ready=Promise.withResolvers(),answer=Promise.withResolvers();
  decide=()=>{ready.resolve();return answer.promise;};
  const pending=run({callId:'single'});
  await ready.promise;
  await assert.rejects(run(),/andamento/);
  await assert.rejects(fs.access(marker),{code:'ENOENT'});
  answer.resolve('accept');
  const receipt=await pending;
  assert.equal(receipt.success,true);
  const proof=JSON.parse(receipt.contentItems[0].text);
  assert.equal(proof.commit,git('rev-parse','HEAD'));
  assert.match(proof.report,/^[a-f0-9]{64}$/);
  assert.deepEqual(Object.keys(proof).sort(),['at','commit','report']);
  await assert.rejects(run({callId:'single'}),/repetido/);
  decide=()=> 'decline';
  await denied();
  assert.equal(requests,8);
  assert.equal(await fs.readFile(marker,'utf8'),'1');
  const waiting=Promise.withResolvers();
  decide=()=>{waiting.resolve();return new Promise(()=>{});};
  const stopped=run();
  await waiting.promise;
  await control.request(1);
  assert.equal((await stopped).success,false);
  driver.event('turn/completed',{threadId:'thread',turn:{id:'turn',status:'interrupted'}});
  await assert.rejects(result,{code:'TURN_INTERRUPTED'});
  await assert.rejects(run(),/fora/);
  const next=new TurnControl(2);
  sessions.controls.set(job.token,next);
  const second=driver.turn({text:'retomar',config:settings,control:next});
  await new Promise(setImmediate);
  decide=()=> 'cancel';
  await denied();
  assert.ok(next.stopping);
  driver.event('turn/completed',{threadId:'thread',turn:{id:'turn',status:'interrupted'}});
  await assert.rejects(second,{code:'TURN_INTERRUPTED'});
  assert.equal(await fs.readFile(marker,'utf8'),'1');
});

test('Ollama real em projeto descartável até o evento da aplicação', {skip:!process.env.RS_OLLAMA_SMOKE,timeout:180000},async t=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'rs-local-'));
  const project={key:'lab',folder:path.join(root,'project')};
  await fs.mkdir(project.folder);
  const job={project:project.key,task:'teste',token:'lab',entry:{type:'custom'},options:{
    prompt:'Sem ferramentas, responda apenas com este JSON exato {"kind":"completed","title":"Teste","text":"LOCAL_OK"}'
  },settings:{acct:ollama.local.id,model:process.env.RS_OLLAMA_SMOKE,approvalsReviewer:'user'},
    version:'fixture',sequence:0,events:[],workRefs:[]};
  const app=new Sessions({folder:root,data:{sessions:{lab:job}},save:async()=>{}},({event})=>{
    if(event) t.diagnostic(JSON.stringify(event));
  });
  t.after(async()=>{app.close();await fs.rm(root,{recursive:true,force:true,maxRetries:5});});
  await app.run(project,job,{action:'start',entry:job.entry},project.folder,new TurnControl(1));
  assert.equal(job.events.find(e=>e.type==='completed')?.detail,'LOCAL_OK');
  const reply=await ollama.chat({model:job.settings.model,input:{text:'LOCAL_OK'},instructions:'Copy text into result.',
    schema:{type:'object',properties:{result:{type:'string'}},required:['result'],additionalProperties:false}});
  assert.equal(reply.result,'LOCAL_OK');
});
