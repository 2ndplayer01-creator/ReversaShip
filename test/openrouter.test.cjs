const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { Sessions } = require('../desktop/sessions.cjs');
const { AnswerHelp } = require('../desktop/answer-help.cjs');
const { driverFor } = require('../desktop/providers.cjs');
const { saveAssistantModel, resolveAssistant } = require('../desktop/assistant-models.cjs');
const { createOpenRouter } = require('../desktop/openrouter.cjs');
const models = ['lab/first:free','lab/second'];
const unavailable = () => assert.fail('Desvio para outro transporte');
const draft = {id:'demo',mode:'compose',caption:'Pedido',project:'p',draft:'Analisar'};
const reply = {orientacao:'Uma dica',sugestao:'Meu pedido'};

function fixture(t,platform='linux') {
  t.mock.method(global,'fetch',unavailable);
  for (const method of ['spawn','execFile','exec']) t.mock.method(require('node:child_process'),method,unavailable);
  const project={key:'p',folder:__dirname};
  const store={data:{accounts:{},projects:{p:project},sessions:{}},async save(change){change?.(this.data);}};
  const sessions=new Sessions(store,()=>{},unavailable);
  t.after(()=>sessions.close());
  const vault=new Map();
  const f={store,sessions,project,calls:[],keys:[randomUUID(),randomUUID()],models:[...models,'openrouter/auto','openrouter/free'],
    backend:'gnome_libsecret',available:true,reply};
  const safeStorage={
    getSelectedStorageBackend:()=>f.backend,
    isEncryptionAvailable:()=>f.available,
    encryptString:plain=>{const id=randomUUID();vault.set(id,plain);return Buffer.from(id);},
    decryptString:buf=>vault.get(buf.toString()),
    isAsyncEncryptionAvailable:async()=>f.available,
    encryptStringAsync:async plain=>{const id=randomUUID();vault.set(id,plain);return Buffer.from(id);},
    decryptStringAsync:async buf=>({result:vault.get(buf.toString())})
  };
  const transport=async(url,options)=>{
    const route=url.replace('https://openrouter.ai/api/v1/','');
    const key=f.keys.findIndex(k=>options.headers.Authorization==='Bearer '+k);
    const body=options.body && JSON.parse(options.body);
    f.calls.push({route,key,body,redirect:options.redirect});
    if (f.throwNetwork) throw Error(f.keys[key]);
    if (key<0 || f.fail===key) return Response.json({error:{message:f.keys[0]}},{status:401});
    if (route==='key') return Response.json({data:{label:'private'}});
    if (route==='models') return Response.json({data:f.models.map(id=>({id,supported_parameters:f.parameters||['structured_outputs','tools']}))});
    if (route!=='chat/completions') return unavailable();
    if (f.wait) return new Promise((_,reject)=>{
      options.signal.addEventListener('abort',()=>reject(Error(f.keys[key])),{once:true});
      f.wait();
    });
    if(body.tools)return Response.json({model:f.actual||body.model,choices:[f.steps.shift()]});
    const data=body.response_format.json_schema.schema.properties.kind?{kind:'questions',quotes:['Qual o nome?']}:f.reply;
    return Response.json({model:f.actual||body.model,choices:[{finish_reason:'stop',message:{content:JSON.stringify(data)}}]});
  };
  f.api=sessions.openrouter=createOpenRouter(store,safeStorage,transport,platform);
  f.vault=safeStorage;
  f.add=i=>f.api.register({name:'Conta '+i,key:f.keys[i]});
  f.choice=(account,i)=>({provider:'openrouter',acct:account.id,model:models[i]});
  f.save=(role,model)=>saveAssistantModel(sessions,{role,model});
  f.help=new AnswerHelp(sessions,undefined,unavailable);
  return f;
}

test('Windows exige criptografia assíncrona e oculta erros do cofre',async t=>{
  const f=fixture(t,'win32');
  f.available=false;
  await assert.rejects(f.add(0),/cofre/);
  f.available=true;
  const a=await f.add(0);
  await f.api.catalog(a.id);
  f.vault.decryptStringAsync=async()=>{throw Error(f.keys[0]);};
  await assert.rejects(f.api.catalog(a.id),e=>/cofre/.test(e.message)&&!e.message.includes(f.keys[0]));
  assert.deepEqual(f.calls.map(c=>c.route),['key','models']);
});

for(const provider of ['openrouter','anthropic'])test(provider+' · cadastro da janela usa somente o canal dedicado e a senha nunca entra no estado',async t=>{
  const f=fixture(t);
  const anthropic=require('../desktop/anthropic.cjs');
  const claude=provider==='anthropic';
  if(claude){
    f.keys[0]='sk-ant-'+randomUUID();
    f.sessions.anthropic=anthropic.createAnthropic(f.store,f.vault,async(url,options)=>{
      assert.equal(url,'https://api.anthropic.com/v1/models');
      assert.equal(options.headers['x-api-key'],f.keys[0]);
      return Response.json({data:[{id:'claude-test'}]});
    },'linux');
  }
  const vm=require('node:vm');
  const source=fs.readFileSync(require.resolve('../app/workspace.js'),'utf8');
  const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
  const main=fs.readFileSync(require.resolve('../desktop/main.cjs'),'utf8');
  const handlers={},calls=[],nodes=[],s={accounts:[],addAccount:true,provider,page:'Conexões',formDrafts:{}};
  const sectionMain=(a,b)=>main.slice(main.indexOf(a),main.indexOf(b,main.indexOf(a)));
  vm.runInNewContext(sectionMain('function publicAccount','async function authorize')+
    sectionMain("  handle('boot'","  handle('assistant-model'")+
    sectionMain('  const registerRouter=',"  handle('connect-account'"),{
      handle:(name,fn)=>{handlers[name]=fn;},store:f.store,sessions:f.sessions,rootFolder:'',firstUse:false,
      anthropic,openrouter:require('../desktop/openrouter.cjs'),singleLogin:require('../desktop/account-login.cjs').singleLogin
    });
  let capture,desktop;
  const electron={contextBridge:{exposeInMainWorld:(_,v)=>{desktop=v;}},ipcRenderer:{
    invoke:async(channel,payload)=>{
      calls.push(channel);
      return {value:await handlers[channel.split(':')[1]](payload)};
    }
  }};
  const document={addEventListener:(_,fn)=>{capture=fn;},getElementById:id=>nodes.find(n=>n.id===id)};
  vm.runInNewContext(fs.readFileSync(require.resolve('../desktop/preload.cjs'),'utf8'),{require:()=>electron,document,setTimeout});
  function h(type,textContent){
    const node={type,textContent,dataset:{},isConnected:true,value:'',children:[],append(...items){this.children.push(...items);},
      setAttribute(k,v){this[k]=v;},matches(){return this.type==='text';}};
    nodes.push(node);
    return node;
  }
  const ui=vm.runInNewContext(section('const antigravityAccount=','function storedProvider')+
    section('function field(','function select(')+source.slice(source.indexOf('function select(')).split('\n')[0]+
    section('let formLogin=null','async function openGithubLogin')+section('function draftable(','function restoreDraft(')+
    '\n({connections,rememberDraft})',{
      s,desktop,h,content:h('div'),pageHead(){},info(text){h('info',text);},assistantPreferences(){},githubProfiles:[],githubAuth:null,
      crypto:{randomUUID},btn:(_,label,onclick)=>Object.assign(h('button',label),{onclick}),finishConnection(){},
      draftLocation:()=>[s.formDrafts,s.page],save(){}
    });
  ui.connections();
  const register=claude?desktop.registerAnthropic:desktop.registerOpenRouter;
  const warning='Usa a cota da API da Anthropic e pode gerar cobrança. Não usa a assinatura Claude.';
  assert.equal(nodes.filter(n=>n.textContent===warning).length,claude?1:0);
  const field=document.getElementById('rs-'+provider+'-key');
  const target=document.getElementById('rs-register-'+provider);
  const alias=nodes.find(n=>n['aria-label']==='Nome para identificar a conta');
  assert.equal(field.type,'password');
  assert.ok(nodes.some(n=>n.textContent==='Vincular conta GitHub'));
  assert.deepEqual(nodes.filter(n=>n.type==='option').map(n=>n.textContent),['OpenAI','OpenRouter','Claude']);
  field.value=alias.value=f.keys[0];
  for(const node of [field,alias]) ui.rememberDraft({target:node});
  assert.deepEqual(s.formDrafts,{});
  alias.value='Pessoal';
  capture({target,isTrusted:false});
  await assert.rejects(register({name:'X'}));
  capture({target,isTrusted:true});
  await target.onclick({currentTarget:target});
  assert.equal(field.value,'');
  await assert.rejects(register({name:'X'}));
  const boot=await desktop.boot();
  assert.deepEqual(calls,['reversaship:register-'+provider,'reversaship:boot']);
  assert.equal(boot.accounts[0].name,'Pessoal');
  assert.equal(s.accounts[0].id,boot.accounts[0].id);
  const state=JSON.stringify([s,boot]);
  assert.ok(!state.includes(f.keys[0])&&!state.includes(f.store.data.accounts[s.accounts[0].id].secret));
});

test('exceções, respostas e registros de diagnóstico nunca devolvem o segredo',async t=>{
  const f=fixture(t);
  const messages=[];
  for (const level of ['log','error','warn','debug','info']) t.mock.method(console,level,(...args)=>messages.push(args));
  const a=await f.add(0);
  await f.save('answers',f.choice(a,0));
  const original=JSON.stringify(f.store.data);
  f.throwNetwork=true;
  await assert.rejects(f.help.suggest(draft),e=>!e.message.includes(f.keys[0])&&/OpenRouter/.test(e.message));
  f.throwNetwork=false;
  f.reply={...reply,sugestao:f.keys[0]};
  await assert.rejects(f.help.suggest(draft),e=>!e.message.includes(f.keys[0]));
  assert.equal(JSON.stringify(f.store.data),original);
  assert.equal(messages.length,0);
  assert.ok(!JSON.stringify(f.calls).includes(f.keys[0]));
});

test('cofre nativo obrigatório no cadastro e uso, sem registro parcial',async t=>{
  const f=fixture(t);
  for (f.backend of ['basic_text','unknown','outro']) await assert.rejects(f.add(0),/cofre/i);
  f.backend='gnome_libsecret';
  f.available=false;
  await assert.rejects(f.add(0),/cofre/i);
  assert.equal(f.calls.length,0);
  f.available=true;
  const a=await f.add(0), b=await f.add(1);
  assert.notEqual(a.id,b.id);
  await assert.rejects(f.add(0),/nome/i);
  f.available=false;
  await assert.rejects(f.api.catalog(a.id),/cofre/i);
  f.available=true;
  f.store.data.accounts[a.id].secret=f.store.data.accounts[b.id].secret;
  await assert.rejects(f.api.catalog(a.id),/cofre/i);
  f.store.save=async()=>{throw Error(f.keys[0]);};
  await assert.rejects(f.api.register({name:'Teste',key:f.keys[0]}),/salvar/i);
  assert.equal(Object.keys(f.store.data.accounts).length,2);
});

test('registro, estado público, falha e desconexão não expõem credenciais',async t=>{
  const f=fixture(t), a=await f.add(0);
  assert.deepEqual(Object.keys(a).sort(),['id','name','provider','type']);
  await assert.rejects(f.api.register({name:f.keys[0],key:f.keys[0]}));
  f.fail=1;
  await assert.rejects(f.add(1),error=>!error.message.includes(f.keys[0]));
  await f.save('answers',f.choice(a,0));
  const record=f.store.data.accounts[a.id];
  assert.ok(record.secret);
  for (const key of f.keys) assert.ok(!JSON.stringify([a,f.store.data,f.calls]).includes(key));
  await f.api.disconnect(a.id);
  assert.ok(!f.store.data.accounts[a.id]?.secret);
  assert.notEqual((await f.add(0)).id,a.id);
  await assert.rejects(f.help.suggest(draft),/conta/i);
  assert.ok(f.calls.every(c=>c.redirect==='error'&&c.key>=0));
});

test('duas funções concorrentes preservam conta, modelo, esquema e instruções',async t=>{
  const f=fixture(t), accounts=[await f.add(0),await f.add(1)];
  for(const i of [0,1]){
    const answers=f.choice(accounts[i],1-i), interpreter=f.choice(accounts[1-i],i);
    await f.save('answers',answers);
    await f.save('interpreter',interpreter);
    f.store.data=JSON.parse(JSON.stringify(f.store.data));
    assert.deepEqual(f.store.data.assistantModels,{answers,interpreter});
    const config=await resolveAssistant(f.sessions,'interpreter',{});
    const driver=new driverFor.openai(f.project,{},null,__dirname);
    f.calls.length=0;
    const [help,observation]=await Promise.all([f.help.suggest(draft),
      driver.suggest({skill:'reversa',text:'Qual o nome?'},config,new AbortController().signal)]);
    assert.deepEqual(help,{guidance:reply.orientacao,suggestion:reply.sugestao});
    assert.equal(observation.type,'fields');
    const posts=f.calls.filter(c=>c.body);
    assert.equal(posts.length,2);
    for(const {body,key,route} of posts){
      assert.equal(route,'chat/completions');
      const format=body.response_format.json_schema;
      assert.equal(format.strict,true);
      const observer=!!format.schema.properties.kind;
      assert.equal(key,observer?1-i:i);
      assert.equal(body.model,observer?interpreter.model:answers.model);
      assert.match(body.messages[0].content,observer?/Classifique/:/redigir/);
      assert.deepEqual(body.provider,{allow_fallbacks:false,require_parameters:true});
      assert.ok(!body.models&&!body.tools&&!body.plugins);
    }
  }
});

test('conta recusada, modelo ausente, resposta inválida e cancelamento não disparam nova tentativa',async t=>{
  const f=fixture(t), a=await f.add(0);
  await f.add(1);
  assert.deepEqual((await f.api.catalog(a.id)).map(m=>m.id),models);
  await f.save('answers',f.choice(a,0));
  f.calls.length=0;
  f.fail=0;
  await assert.rejects(f.help.suggest(draft),/OpenRouter/);
  assert.equal(f.calls.length,1);
  f.fail=null;
  f.models.shift();
  await assert.rejects(f.help.suggest(draft),/modelo/i);
  assert.ok(!f.calls.some(c=>c.body));
  f.models.unshift(models[0]);
  f.actual=models[1];
  await assert.rejects(f.help.suggest(draft),/modelo/i);
  f.actual=null;
  f.reply={...reply,extra:true};
  await assert.rejects(f.help.suggest(draft),/estruturada/);
  const ready=new Promise(resolve=>{f.wait=resolve;});
  const pending=assert.rejects(f.help.suggest(draft));
  await ready;
  f.help.cancel(draft.id);
  await pending;
  const config=await resolveAssistant(f.sessions,'answers',{});
  const timer=setTimeout(()=>{},1000);
  try {
    await assert.rejects(require('../desktop/interpreter/isolated-turn.cjs').isolatedTurn({
      ...config,input:{},schema:{properties:{}},timeout:20,instructions:'teste'
    }),/prazo/i);
  } finally { clearTimeout(timer); }
  assert.equal(f.calls.filter(c=>c.body).length,4);
  assert.ok(f.calls.every(c=>c.key===0));
});

test('somente preferência ausente herda e restrições locais prevalecem',async t=>{
  const f=fixture(t), a=await f.add(0);
  const settings=f.choice(a,1);
  assert.equal((await resolveAssistant(f.sessions,'answers',{settings})).model,models[1]);
  await f.save('answers',settings);
  for (const acct of ['ollama-local','antigravity-personal'])
    await assert.rejects(resolveAssistant(f.sessions,'answers',{settings:{acct}}));
  for (const change of [{provider:'openai'},{acct:'ollama-local'},{model:'openrouter/auto'},{model:'openrouter/free'}])
    await assert.rejects(f.save('answers',{...settings,...change}));
  f.store.data.assistantModels.answers={...settings,acct:'ausente'};
  await assert.rejects(resolveAssistant(f.sessions,'answers',{settings}),/conta/i);
});

test('retomada mantém a escolha anterior mesmo com B disponível e A desconectada',async t=>{
  const f=fixture(t),a=await f.add(0),b=await f.add(1);
  const selected=f.choice(a,0),other=f.choice(b,1);
  const previousSession=randomUUID(),session=randomUUID();
  const req={session,project:'p',task:'x',action:'resume',previousSession,models:{project:other}};
  const prior=f.store.data.sessions[previousSession]={project:'p',task:'x',settings:selected,providerSession:'old',events:[]};
  await f.api.disconnect(a.id);
  assert.ok(f.store.data.accounts[b.id].secret);
  f.calls.length=0;
  const lookup=t.mock.fn(unavailable);
  f.sessions.accountAt=lookup;
  await assert.rejects(f.sessions.dispatch(req),/conta OpenRouter/i);
  assert.deepEqual(prior.settings,f.choice(a,0));
  prior.settings=null;
  await assert.rejects(f.sessions.dispatch(req),/seleção anterior/i);
  assert.equal(f.store.data.sessions[session],undefined);
  for(const model of ['auto','openrouter/auto','openrouter/free','lab/first,lab/second','']){
    await assert.rejects(f.sessions.dispatch({...req,action:'start',previousSession:null,
      models:{project:{...other,model}}}),/modelo OpenRouter/i);
  }
  assert.equal(lookup.mock.callCount(),0);
  assert.deepEqual(f.calls,[]);
});

test('início e retomada OpenRouter com identidade inválida falham antes do driver',async t=>{
  const f=fixture(t),a=await f.add(0);
  for (const settings of [{acct:a.id,model:models[0]},{provider:'openrouter',acct:'other',model:models[1]}]){
    const req={session:randomUUID(),project:'p',task:'x',models:{project:settings}};
    await assert.rejects(f.sessions.dispatch({...req,action:'start'}),/OpenRouter/);
    assert.equal(f.store.data.sessions[req.session],undefined);
    f.store.data.sessions[req.session]={project:'p',task:'x',settings,providerSession:'old',events:[]};
    await assert.rejects(f.sessions.dispatch({...req,action:'resume'}),/OpenRouter/);
  }
  assert.notEqual(driverFor.openrouter,driverFor.openai);
  assert.ok(f.calls.every(c=>c.route==='key'));
});

for(const provider of ['openrouter','anthropic'])test(provider+' · seletores mantêm escolha explícita e ignoram catálogo atrasado',async t=>{
  const f=fixture(t);
  const expected=provider==='anthropic'?['claude-first','claude-second']:models;
  if(provider==='anthropic'){
    f.keys=f.keys.map(k=>'sk-ant-'+k);
    f.api=require('../desktop/anthropic.cjs').createAnthropic(f.store,f.vault,async()=>
      Response.json({data:expected.map(id=>({id}))}),'linux');
  }
  const a=await f.add(0),b=await f.add(1);
  const source=fs.readFileSync(require.resolve('../app/workspace.js'),'utf8');
  const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
  const connections=section('function connections()','async function openGithubLogin');
  for(const marker of ['assistantPreferences();','Vincular conta GitHub','mountAccount','openrouter'])
    assert.ok(connections.includes(marker));
  assert.equal(source.match(/function connections\(\)/g).length,1);
  const nodes=[];
  function h(type,textContent){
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
      h,desktop:{},s:{accounts:[a,b]},root:h('root'),Option:class {constructor(label,value){this.value=value;}},
      btn:(parent,label,onclick)=>Object.assign(h('button',label),{onclick})
    });
  for(const role of ['project','answers','interpreter']){
    nodes.length=0;
    let saved,late;
    const previous=provider==='anthropic'?{provider,acct:'claude-native',profile:'old',model:expected[0]}:null;
    picker(h('dialog'),previous,req=>{
      assert.equal(req.provider,provider);
      assert.equal(req.auxiliary,role!=='project');
      if(req.account===a.id) return new Promise(resolve=>{late=resolve;});
      return f.api.catalog(req.account);
    },{inherit:role==='project'?'':'Herdar',commit:v=>{saved=v;}});
    const [acct,field]=nodes.filter(n=>n.type==='select');
    const save=nodes.find(n=>n.textContent==='Salvar');
    if(previous){
      assert.equal(acct.value,'missing-claude');
      assert.ok(save.disabled);
      assert.equal(late,undefined);
    }
    acct.value=a.id;
    acct.onchange();
    assert.ok(save.disabled);
    assert.equal(typeof late,'function');
    acct.value=b.id;
    acct.onchange();
    await new Promise(setImmediate);
    late([{id:'atrasado'}]);
    await new Promise(setImmediate);
    assert.equal(field.value,'');
    assert.ok(save.disabled);
    assert.deepEqual(field.options.map(o=>o.value),['',...expected]);
    field.value=expected[role==='answers'?0:1];
    await field.onchange();
    await save.onclick();
    assert.equal(saved.provider,provider);
    assert.equal(saved.approvalsReviewer,role==='project'?'user':undefined);
    assert.equal(saved.acct,b.id);
    assert.equal(saved.model,field.value);
  }
});

test('tarefa OpenRouter recusa ferramenta de outro modelo sem repetir ou trocar conta',async t=>{
  const f=fixture(t),a=await f.add(0);
  await f.add(1);
  const settings=f.choice(a,0);
  const options={system:'Laboratório',history:[],signal:new AbortController().signal,
    tools:[{name:'consultar',description:'Consultar',inputSchema:{type:'object'}}]};
  const reply=()=>({finish_reason:'tool_calls',message:{tool_calls:[
    {id:randomUUID(),type:'function',function:{name:'consultar',arguments:'{}'}}
  ]}});
  f.steps=[reply(),reply()];
  f.calls.length=0;
  f.actual=models[1];
  await assert.rejects(f.api.step(settings,options),/modelo/i);
  assert.equal(f.calls.length,1);
  const {key,body}=f.calls[0];
  assert.equal(key,0);
  assert.equal(body.model,settings.model);
  assert.equal(body.provider.allow_fallbacks,false);
  assert.ok(!('models' in body));
  // The same tool response must be usable when its model matches.
  f.actual=settings.model;
  assert.equal((await f.api.step(settings,options)).call.name,'consultar');
});

test('OpenRouter usa ferramentas locais, responde, retoma e interrompe sem repassar a chave',async t=>{
  const f=fixture(t,'win32'),a=await f.add(0),b=await f.add(1);
  const job={token:randomUUID(),project:'p',task:'x',settings:f.choice(a,0),events:[],answers:[],messages:[],
    sequence:0,version:'fixture',checkpoints:[],entry:{type:'custom'},options:{prompt:'Teste'}};
  const send=(action,extra={})=>f.sessions.dispatch({session:job.token,task:'x',project:'p',action,...extra});
  f.store.data.sessions[job.token]=job;
  f.parameters=['structured_outputs'];
  await assert.rejects(f.api.verifyTask(job.settings),/modelo/i);
  f.parameters=null;
  f.sessions.accountAt=async id=>id===a.id?a:b;
  const call=(name,args)=>({finish_reason:'tool_calls',message:{tool_calls:[
    {id:randomUUID(),type:'function',function:{name,arguments:JSON.stringify(args)}}
  ]}});
  const final=kind=>({finish_reason:'stop',message:{content:JSON.stringify({kind,title:'Teste',text:'Resultado'})}});
  const until=async predicate=>{
    for(let i=0;i<300;i++){if(predicate())return;await new Promise(r=>setTimeout(r,5));}
    assert.fail('Prazo excedido');
  };
  f.calls.length=0;
  f.steps=[call('reversaship_etapa',{agent:'reversa-scout',state:'start',title:'Teste',detail:'Teste'}),
    call('reversaship_arquivos',{operation:'write',file:'recusado.txt',text:'teste'}),final('question'),final('paused'),final('completed')];
  await send('resume');
  await until(()=>job.awaitingApproval||!job.running);
  assert.ok(job.events.some(e=>e.type==='step'),JSON.stringify(job.events));
  const approval=job.events.find(e=>e.type==='question');
  assert.ok(approval.fields[0].approval);
  await send('answer',{question:approval.id,answerId:randomUUID(),value:{decision:'decline'}});
  await until(()=>!job.running);
  const id=job.providerSession;
  const question=job.events.find(e=>e.id?.startsWith('pergunta-'));
  await send('answer',{question:question.id,answerId:randomUUID(),value:{reply:'Resposta'}});
  await until(()=>!job.running);
  assert.ok(job.events.some(e=>e.type==='paused'));
  f.sessions.live.get(job.token).close();
  await send('resume',{models:{project:f.choice(b,1)}});
  await until(()=>!job.running);
  assert.equal(job.providerSession,id);
  assert.ok(job.events.some(e=>e.type==='completed'));
  assert.match(JSON.stringify(f.calls.at(-1).body.messages),/Resposta/);
  const ready=new Promise(resolve=>{f.wait=resolve;});
  const {turnStartsAt}=await send('resume');
  await ready;
  await send('interrupt',{turn:turnStartsAt});
  await until(()=>!job.running);
  assert.equal(job.events.at(-2).type,'paused');
  assert.ok(f.calls.every(c=>c.key===0&&(!c.body||c.body.model===models[0]&&
    !c.body.models&&c.body.provider.allow_fallbacks===false&&c.body.provider.require_parameters===true)));
  assert.ok(!JSON.stringify([f.store.data,f.calls,process.argv,process.env]).includes(f.keys[0]));
});
