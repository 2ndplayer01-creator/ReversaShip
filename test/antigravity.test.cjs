const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const {discover,antigravity} = require('../desktop/antigravity-cli.cjs');
const {driverFor} = require('../desktop/providers.cjs');
const {TurnControl} = require('../desktop/turn-control.cjs');
const {resolveAssistant} = require('../desktop/assistant-models.cjs');
const projectFiles = require('../desktop/projects.cjs');

const config = {acct:antigravity.id,provider:'google',model:'chosen',approvalsReviewer:'user'};
const select = (id,currentValue,values)=>({id,name:id,type:'select',currentValue,
  options:values.map(value=>({value,name:value}))});
function options(model='other') {
  return [
    select('mode','auto',['default','auto']),
    {...select('model',model,[]),category:'model',options:[{group:'available',name:'Available',options:[
      {value:'other',name:'Other'},{value:'chosen',name:'Chosen'}]}]},
    select('thought_level','low',['low','high'])
  ];
}
const methods = f=>f.calls.filter(c=>c.method).map(c=>c.method);
const prompts = f=>f.calls.filter(c=>c.method==='session/prompt');
async function fixture(t) {
  const home = await fs.mkdtemp(path.join(os.tmpdir(),'rs-test-agy-'));
  t.after(()=>fs.rm(home,{recursive:true,force:true}));
  const folder=path.join(home,'project');
  const settings=path.join(home,'.gemini','antigravity-cli','settings.json');
  await fs.mkdir(folder);
  await fs.mkdir(path.dirname(settings),{recursive:true});
  t.mock.method(projectFiles,'legacyEditInstructions',async()=>'Regras de edição simuladas');
  const calls=[], progress=[];
  const f={home,folder,settings,calls,progress,help:'--sandbox',load:true,configOptions:options()};
  class Fake {
    constructor(bin,args,options) { f.spawn={bin,args,options}; f.rpc=this; }
    close() { this.closed=true; }
    send(msg) { calls.push(msg); f.finish?.({stopReason:'cancelled'}); }
    async call(method,params) {
      calls.push({method,params});
      if (f.failureAt===method) throw Object.assign(Error('private'),{remote:f.error});
      switch(method){
        case 'initialize': return {protocolVersion:1,agentCapabilities:{loadSession:f.load},
          authMethods:[{id:'oauth-personal'},{id:'gemini-api-key'}]};
        case 'session/load':
        case 'session/new':
          return f.setup || {sessionId:'one',configOptions:structuredClone(f.configOptions),
            get _meta(){throw Error('Não consultar dados de conta');}};
        case 'session/set_config_option': {
          assert.equal(params.sessionId,'one');
          const item=f.configOptions.find(o=>o.id===params.configId);
          assert.ok(item.options.flatMap(o=>o.options||[o]).some(o=>o.value===params.value));
          item.currentValue=params.value;
          const result={configOptions:structuredClone(f.configOptions)};
          return f.reply?.(params,result) ?? result;
        }
        case 'session/prompt':
          assert.equal(params.sessionId,'one');
          assert.equal(f.configOptions[1].currentValue,'chosen');
          assert.equal(f.configOptions[0].currentValue,'default');
          if (f.hold) return new Promise(resolve=>{f.finish=resolve;f.hold();});
          this.onEvent('session/update',{sessionId:'one',update:{sessionUpdate:'tool_call',title:'Lendo'}});
          for(const text of ['{"kind":"'+(f.kind||'completed')+'",','"title":"Teste","text":"OK"}']) {
            this.onEvent('session/update',{sessionId:'one',update:{sessionUpdate:'agent_message_chunk',content:{type:'text',text}}});
          }
          return {stopReason:'end_turn'};
        default: throw Error(method);
      }
    }
  }
  f.options={home,Rpc:Fake,find:async()=>path.join(home,'agy'),source:{HOME:home,PATH:'bin',
    get GEMINI_API_KEY(){throw Error('Não consultar chave');},
    GOOGLE_API_KEY:'secret',GOOGLE_CLOUD_PROJECT:'secret',AGY_ADC_AUTH:'secret',GOOGLE_APPLICATION_CREDENTIALS:'secret',
    OPENAI_API_KEY:'secret',GITHUB_TOKEN:'secret',CODEX_HOME:'secret',NODE_OPTIONS:'secret'},
    run:async(bin,args,opt)=>{
      assert.ok(!JSON.stringify(opt).includes('secret'));
      calls.push({args});
      assert.deepEqual(args,['acp','--help']);
      return {stdout:f.help,stderr:f.helpError};
    }};
  f.driver=new driverFor.google({folder},{message:m=>progress.push(m),ask:async()=>({decision:'once'})},
    antigravity,null,()=>discover(f.options));
  f.start=async previous=>{await f.driver.connect();await f.driver.start(config,previous);};
  return f;
}

test('cliente ausente ou sem sandbox não abre a sessão',async t=>{
  const f=await fixture(t);
  await assert.rejects(discover({...f.options,find:async()=>{throw Error();}}),/ausente/);
  f.help=''; await assert.rejects(f.driver.connect(),/incompatível/);
  assert.equal(f.spawn,undefined);
});

test('ACP aceita declarações em stdout, stderr ou ambos somente com sucesso',async t=>{
  const f=await fixture(t);
  const help='  --login    Sign in\r\n  --sandbox    Run safely\r\n  --disable-telemetry';
  for(const [out,err] of [[help,''],['',help],['--sandbox','--login\n--disable-telemetry']]){
    f.help=out; f.helpError=err;
    (await discover(f.options)).open();
    assert.deepEqual(f.spawn.args,['acp','--sandbox','--disable-telemetry']);
  }
  f.calls.length=0;
  f.help='';
  for(const bad of ['','--login','--sandbox-only','--login\n--sandbox-off','warning: use --login and --sandbox']){
    f.helpError=bad;
    await assert.rejects(discover(f.options),/incompatível/);
  }
  assert.ok(f.calls.every(c=>c.args[0]==='acp'));
  await assert.rejects(discover({...f.options,run:async()=>({stderr:help,code:2})}),/incompatível/);
});

test('processo inválido, saída não zero e timeout não autorizam ACP nem revelam a saída',async t=>{
  const f=await fixture(t);
  const {execute}=require('../desktop/process.cjs');
  const say='console.error("--login\\n--sandbox\\nprivate")';
  for(const [bin,args,timeout,expected] of [
    [path.join(f.home,'missing'),[],1000,'ENOENT'],
    [process.execPath,['-e',say+';process.exitCode=1'],5000,1],
    [process.execPath,['-e',say+';setTimeout(()=>{},30000)'],1000,'timeout']
  ]){
    let failure;
    await assert.rejects(discover({...f.options,run:async(_bin,_args,opt)=>{
      try{return await execute(bin,args,{...opt,timeout});}
      catch(e){failure=e.killed?'timeout':e.code;throw e;}
    }}),e=>/incompatível/.test(e.message)&&!e.message.includes('private'));
    assert.equal(failure,expected);
  }
  assert.equal(f.spawn,undefined);
});

test('CLI gerencia login, conta e consumo. Só repassa ambiente de sistema e opções de execução',async t=>{
  const f=await fixture(t);
  f.help+=' --settings string';
  const original=JSON.stringify({useG1Credits:true,gcp:{},modelProvider:'gemini',enterprise:true});
  await fs.writeFile(f.settings,original);
  await f.start();
  await f.driver.turn({text:'pedido'});
  assert.deepEqual(f.calls.filter(c=>c.args),[{args:['acp','--help']}]);
  assert.deepEqual(f.spawn.args,['acp','--sandbox']);
  assert.deepEqual(f.spawn.options.env,{HOME:f.home,PATH:'bin'});
  assert.equal(await fs.readFile(f.settings,'utf8'),original);
  assert.doesNotMatch(JSON.stringify(f.calls),/auth|usage|credits|quota|secret/i);
});

test('não herda autorização automática da CLI e não executa hooks de projeto',async t=>{
  const f=await fixture(t);
  for (const rule of [{toolPermission:'proceed-in-sandbox'},{allowNonWorkspaceAccess:true},
    {permissions:{allow:['command(*)']}},{agentMode:'auto'}]) {
    await fs.writeFile(f.settings,JSON.stringify(rule));
    await assert.rejects(f.driver.connect(),/permissões automáticas/);
  }
  await fs.writeFile(f.settings,'{"useG1Credits":false}');
  await fs.mkdir(path.join(f.folder,'.agents'));
  await fs.writeFile(path.join(f.folder,'.agents','hooks.json'),'{}');
  await assert.rejects(f.driver.connect(),/hooks/);
  assert.equal(f.spawn,undefined);
});

test('retomada exige capacidade e mesma conversa, sem sessão substituta',async t=>{
  const f=await fixture(t);
  await assert.rejects(f.start('other'),/conversa do Antigravity mudou/);
  assert.deepEqual(methods(f),['initialize','session/load']);
  assert.equal(f.driver.id,undefined);
  f.load=false;
  await assert.rejects(f.start('one'),/retomar/);
  assert.equal(methods(f).at(-1),'initialize');
});

test('catálogo em pasta vazia, ID anunciado, modelo, esforço e progresso sem sondagem de uso',async t=>{
  const f=await fixture(t);
  f.configOptions[1].id='model-picker';
  await f.driver.connect();
  assert.deepEqual(await f.driver.catalog(),[{id:'other',label:'Other'},{id:'chosen',label:'Chosen'}]);
  assert.deepEqual((await f.driver.catalog('chosen'))[1].efforts,[{id:'low',label:'low'},{id:'high',label:'high'}]);
  assert.ok(f.calls.filter(c=>c.method==='session/new').every(c=>c.params.cwd!==f.folder));
  f.configOptions=options();
  f.configOptions[1].id='model-picker';
  const selection={...config,reasoningEffort:'high'};
  assert.equal(await f.driver.start(selection), 'one');
  let sent=0;
  const result=await f.driver.turn({text:'pedido',config:selection,onDispatch:async()=>sent++});
  assert.equal(result.kind,'completed'); assert.equal(result.text,'OK'); assert.equal(sent,1);
  assert.deepEqual(f.progress,['Antigravity · Lendo']);
  assert.deepEqual(methods(f).slice(-5),['session/new','session/set_config_option','session/set_config_option',
    'session/set_config_option','session/prompt']);
  assert.deepEqual(f.calls.slice(-4,-1).map(c=>[c.params.configId,c.params.value]),
    [['mode','default'],['model-picker','chosen'],['thought_level','high']]);
  assert.match(f.calls.at(-1).params.prompt[0].text,/pedido$/);
  assert.doesNotMatch(JSON.stringify(f.calls),/usage|quota|secret/);
});

test('erro oficial no catálogo, início, seleção, retomada e prompt mantém código e diagnóstico, sem reenvio',async t=>{
  for(const [method,code,message] of [
    ['session/new',-32000,'Authentication required'],['session/load',-32002,'Session not found'],
    ['session/set_config_option',-32602,'Model not available'],['session/prompt',429,'RESOURCE_EXHAUSTED'],
    ['session/prompt',503,'Service unavailable']]){
    const f=await fixture(t);
    f.failureAt=method; f.error={code,message,data:{message:'Detalhe do Google',private:'secret'}};
    const expected=e=>e.code===code && e.message.includes(message) && e.message.includes('Detalhe do Google') &&
      !/secret|private/.test(e.message);
    await f.driver.connect();
    if(method==='session/new') await assert.rejects(f.driver.catalog(),expected);
    if(method==='session/prompt'){
      await f.driver.start(config);
      await assert.rejects(f.driver.turn({text:'teste'}),expected);
      assert.equal(prompts(f).length,1);
    }else{
      await assert.rejects(f.driver.start(config,method==='session/load'?'one':null),expected);
      assert.equal(prompts(f).length,0);
    }
    assert.equal(methods(f).at(-1),method);
    assert.equal(methods(f).filter(m=>m==='session/new').length,method==='session/load'?0:method==='session/new'?2:1);
  }
  await assert.rejects(resolveAssistant({store:{data:{assistantModels:{answers:{acct:'other'}}}}},'answers',{settings:config}),/Antigravity/);
});

test('sem opção anunciada ou ID exato não há setter presumido nem prompt',async t=>{
  const f=await fixture(t);
  await f.driver.connect();
  f.setup={sessionId:'one',models:{currentModelId:'other',availableModels:[{modelId:'chosen'}]}};
  await assert.rejects(f.driver.start(config),/não anunciou/);
  f.setup=null;
  for(const model of ['Chosen','chosen ','absent']) await assert.rejects(f.driver.start({...config,model}),/indisponível/);
  await assert.rejects(f.driver.turn({text:'privado'}),/sem modelo confirmado/);
  assert.ok(methods(f).every(m=>['initialize','session/new'].includes(m)));
});

test('resposta vazia, ambígua, divergente ou incompleta após modelo ou raciocínio impede despacho',async t=>{
  const f=await fixture(t);
  await f.driver.connect();
  for (const previous of [undefined,'one']) {
    for(const bad of [()=>({}),()=>({configOptions:[]}),()=>({configOptions:options()}),
      ()=>({configOptions:[...options(),select('model','chosen',['chosen'])]}),
      ()=>({configOptions:[select('mode','default',['default']),{...options('chosen')[1],currentValue:undefined}]})]){
      f.configOptions=options();
      f.reply=(params,result)=>params.configId==='model'?bad():result;
      await assert.rejects(f.driver.start(config,previous),/não confirmou o modelo/);
      await assert.rejects(f.driver.turn({text:'privado'}),/sem modelo confirmado/);
    }
  }
  f.configOptions=options();
  f.reply=({configId},result)=>{
    if(configId==='thought_level')result.configOptions[1].currentValue='other';
    return result;
  };
  await assert.rejects(f.driver.start({...config,reasoningEffort:'high'}),/não confirmou o modelo/);
  assert.equal(prompts(f).length,0);
});

test('sessão aberta reconfirma a seleção original e recusa alteração antes do despacho',async t=>{
  const f=await fixture(t); await f.start();
  let sent=0;
  const input={text:'pedido',config,onDispatch:()=>sent++};
  await f.driver.turn(input);
  await assert.rejects(f.driver.turn({...input,config:{...config,model:'other'}}),/seleção mudou/);
  f.reply=()=>({});
  await assert.rejects(f.driver.turn(input),/não confirmou o modelo/);
  assert.equal(sent,1);
  assert.equal(prompts(f).length,1);
  assert.deepEqual(f.calls.at(-1).params,{sessionId:'one',configId:'model',value:'chosen'});
});

test('mudança entre despacho e prompt impede envio, notificações de outra sessão são ignoradas',async t=>{
  const f=await fixture(t); await f.start();
  const update=sessionId=>f.rpc.onEvent('session/update',{sessionId,
    update:{sessionUpdate:'config_option_update',configOptions:options()}});
  update('two');
  let dispatch=false;
  await assert.rejects(f.driver.turn({text:'privado',onDispatch(){dispatch=true;update('one');}}),/não confirmou o modelo/);
  assert.equal(dispatch,true);
  assert.equal(prompts(f).length,0);
});

test('modo e nível escolhido precisam continuar confirmados após a aplicação do modelo',async t=>{
  const f=await fixture(t);
  await f.driver.connect();
  f.reply=({configId},result)=>{
    if(configId==='model')result.configOptions[0].currentValue='auto';
    return result;
  };
  await assert.rejects(f.driver.start(config),/modo de aprovação/);
  f.reply=null;
  await assert.rejects(f.driver.start({...config,reasoningEffort:'unavailable'}),/raciocínio indisponível/);
  await f.driver.start({...config,reasoningEffort:'high'});
  const updated=structuredClone(f.configOptions);
  updated[2].currentValue='low';
  f.rpc.onEvent('session/update',{sessionId:'one',update:{sessionUpdate:'config_option_update',configOptions:updated}});
  await assert.rejects(f.driver.turn({text:'privado'}),/nível de raciocínio/);
  assert.equal(prompts(f).length,0);
});

test('permissão automática local após abertura continua impedindo envio',async t=>{
  const f=await fixture(t); await f.start();
  await fs.writeFile(f.settings,'{"allowNonWorkspaceAccess":true}');
  await assert.rejects(f.driver.turn({text:'privado'}),/permissões automáticas/);
  assert.equal(prompts(f).length,0);
});

test('troca de modelo durante o turno interrompe a sessão correta',async t=>{
  const f=await fixture(t); await f.start();
  const waiting=new Promise(resolve=>{f.hold=resolve;});
  const pending=f.driver.turn({text:'teste'});
  await Promise.race([pending,waiting]);
  f.rpc.onEvent('session/update',{sessionId:'one',update:{sessionUpdate:'config_option_update',configOptions:options()}});
  await assert.rejects(pending,/chosen.*other/);
  assert.equal(f.calls.at(-1).method,'session/cancel');
  await assert.rejects(f.driver.turn({text:'teste'}),/chosen.*other/);
  assert.equal(prompts(f).length,1);
});

test('IPC do catálogo usa a CLI gerida sem consultar perfis locais e fecha o cliente após erro',async t=>{
  const f=await fixture(t);
  const source=await fs.readFile(path.join(__dirname,'../desktop/main.cjs'),'utf8');
  const section=source.slice(source.indexOf("  handle('catalog',"),source.indexOf("  handle('disconnect-account',"));
  const Google=driverFor.google;
  let catalog;
  vm.runInNewContext(section,{
    handle:(_,fn)=>{catalog=fn;},store:{folder:f.folder,data:{accounts:{}}},antigravity,
    accountAt:()=>assert.fail('Consulta de perfil local'),authSignals:()=>({}),
    require:name=>{assert.equal(name,'./ollama.cjs');return require('../desktop/ollama.cjs');},
    driverFor:{google:class extends Google {
      constructor(...args) {super(...args); this.client=()=>discover(f.options);}
    }}
  });
  const request={provider:'google',account:antigravity.id};
  assert.deepEqual(await catalog(request),[{id:'other',label:'Other'},{id:'chosen',label:'Chosen'}]);
  assert.equal(f.rpc.closed,true);
  f.failureAt='session/new'; f.error={code:-32000,message:'Authentication required'};
  await assert.rejects(catalog(request),/Authentication required/);
  assert.equal(f.rpc.closed,true);
  assert.equal(prompts(f).length,0);
});

test('notificação contraditória durante a confirmação bloqueia o início mesmo com resposta positiva',async t=>{
  const f=await fixture(t);
  f.reply=({configId},result)=>{
    if(configId==='model')f.rpc.onEvent('session/update',{sessionId:'one',
      update:{sessionUpdate:'config_option_update',configOptions:options()}});
    return result;
  };
  await assert.rejects(f.start(),/não confirmou o modelo/);
  await assert.rejects(f.driver.turn({text:'privado'}),/não confirmou o modelo/);
  assert.equal(prompts(f).length,0);
});

test('ACP v1 por stdio real com servidor simulado carrega a conversa e ignora o histórico reproduzido',async t=>{
  const {JsonRpc}=require('../desktop/process.cjs');
  const f=await fixture(t);
  // Simulate the ACP server in a subprocess with no network, CLI credentials or model.
  function server(configOptions) {
    setTimeout(()=>process.exit(1),10000).unref();
    const send=body=>console.log(JSON.stringify({jsonrpc:'2.0',...body}));
    const update=(sessionId,update)=>send({method:'session/update',params:{sessionId,update}});
    const message=text=>update('one',{sessionUpdate:'agent_message_chunk',content:{type:'text',text}});
    const expected=['initialize','session/load','session/set_config_option','session/set_config_option','session/prompt'];
    require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
      const {jsonrpc,id,method,params}=JSON.parse(line);
      const reject=()=>send({id,error:{code:-32602,message:'Sequência ou parâmetros ACP inválidos'}});
      if(jsonrpc!=='2.0'||method!==expected.shift()||method!=='initialize'&&params.sessionId!=='one')return reject();
      if(method==='initialize')return send({id,result:{protocolVersion:1,agentCapabilities:{loadSession:true}}});
      if(method==='session/load'){
        message('Histórico anterior');
        return send({id,result:{configOptions}});
      }
      if(method==='session/set_config_option'){
        const item=configOptions.find(o=>o.id===params.configId);
        if(!item||!['default','chosen'].includes(params.value))return reject();
        item.currentValue=params.value;
        update('one',{sessionUpdate:'config_option_update',configOptions});
        return send({id,result:{configOptions}});
      }
      if(configOptions[0].currentValue!=='default'||configOptions[1].currentValue!=='chosen'||
          !params.prompt[0].text.endsWith('retomar'))return reject();
      message(JSON.stringify({kind:'completed',title:'Teste',text:'Retomada confirmada'}));
      send({id,result:{stopReason:'end_turn'}});
    });
  }
  f.options.Rpc=class extends JsonRpc {
    constructor(bin,args,options) {
      super(process.execPath,['-e','('+server.toString()+')('+JSON.stringify(f.configOptions)+')'],options);
    }
  };
  try {
    await f.start('one');
    const result=await f.driver.turn({text:'retomar',config});
    assert.equal(result.kind,'completed');
    assert.equal(result.text,'Retomada confirmada');
  } finally {
    if (f.driver.rpc && !f.driver.rpc.closed) {
      const closed=require('node:events').once(f.driver.rpc.child,'close');
      f.driver.close();
      await closed;
    }
  }
});

test('Sessions preserva modelo e conversa ao pausar, trocar a preferência do projeto e retomar em novo processo',async t=>{
  const {Sessions}=require('../desktop/sessions.cjs');
  const {randomUUID}=require('node:crypto');
  const f=await fixture(t);
  const Google=driverFor.google;
  // Only substitute CLI discovery/transport. Exercise the real task, dispatch and driver gates.
  driverFor.google=class extends Google {
    constructor(...args) {super(...args); this.client=()=>discover(f.options);}
  };
  t.after(()=>{driverFor.google=Google;});
  const job={token:randomUUID(),project:'p',task:'demo',settings:{...config},version:'1',entry:{type:'custom'},
    events:[],sequence:0,answers:[],messages:[],checkpoints:[],options:{prompt:'Teste ACP'}};
  const store={data:{projects:{p:{key:'p',folder:f.folder}},accounts:{},sessions:{[job.token]:job}},async save(){}};
  const service=new Sessions(store,()=>{},async()=>assert.fail('Não procurar perfil Google'));
  t.after(()=>service.close());
  const run=async(action,models)=>{
    await service.dispatch({project:'p',session:job.token,task:'demo',action,models});
    for(let i=0;i<500 && job.running;i++)await new Promise(resolve=>setTimeout(resolve,5));
    assert.equal(job.running,false);
    return job.events.findLast(e=>e.scope==='work');
  };
  service.checkExecutor({acct:config.acct,model:'chosen'});
  assert.throws(()=>service.checkExecutor({...config,provider:'openai'}));
  f.kind='paused';
  assert.equal((await run('start')).type,'paused',JSON.stringify(job.events));
  assert.equal(job.providerSession,'one');
  const changed={project:{...config,model:'other'}};
  assert.equal((await run('resume',changed)).type,'paused',JSON.stringify(job.events));
  f.rpc.close();
  f.configOptions=options();
  f.kind='completed';
  assert.equal((await run('resume',changed)).type,'completed',JSON.stringify(job.events));
  assert.deepEqual(job.settings,config);
  assert.equal(job.providerSession,'one');
  assert.equal(methods(f).filter(m=>m==='session/new').length,1);
  assert.deepEqual(f.calls.filter(c=>c.method==='session/load').map(c=>c.params.sessionId),['one']);
  assert.deepEqual(f.calls.filter(c=>c.params?.configId==='model').map(c=>c.params.value),['chosen','chosen','chosen']);
  assert.equal(prompts(f).length,3);
  f.rpc.close();
  f.configOptions=options();
  f.configOptions[1].options[0].options.pop();
  const failed=await run('resume',changed);
  assert.equal(failed.type,'failed');
  assert.match(failed.detail,/Modelo indisponível/);
  assert.equal(prompts(f).length,3);
  assert.equal(methods(f).at(-1),'session/load');
  job.providerSession=null;
  const before=f.calls.length;
  assert.match((await run('resume',changed)).detail,/conversa original/);
  assert.equal(f.calls.length,before);
});

test('aprovação única, confinamento ao projeto e cancelamento do turno exato',async t=>{
  const f=await fixture(t); await f.start();
  const waiting=new Promise(resolve=>{f.hold=resolve;});
  const control=new TurnControl(7);
  const pending=f.driver.turn({text:'teste',control});
  await Promise.race([pending,waiting]);
  const permission=(kind,file)=>f.rpc.onRequest('session/request_permission',{sessionId:'one',toolCall:{kind,locations:[{path:file}]},
    options:[{kind:'allow_always',optionId:'always'},{kind:'allow_once',optionId:'once'}]});
  await fs.writeFile(path.join(f.folder,'ok.txt'),'test');
  assert.equal((await permission('read','ok.txt')).outcome.optionId,'once');
  for (const [kind,file] of [['edit','../outside'],['execute','ok.txt'],['edit','.reversa/reversa-config.json']])
    assert.equal((await permission(kind,file)).outcome.outcome,'cancelled');
  assert.throws(()=>control.request(8),/terminou/);
  await control.request(7);
  await assert.rejects(pending,{code:'TURN_INTERRUPTED'});
  assert.deepEqual(f.calls.at(-1),{method:'session/cancel',params:{sessionId:'one'}});
});

test('seletor Google mostra conta gerida, exige modelo e preserva a escolha das outras contas',async()=>{
  const src=await fs.readFile(path.join(__dirname,'../app/workspace.js'),'utf8');
  const nodes=[], calls=[];
  function h(type,textContent){
    const el={type,textContent,options:[],value:'',classList:{add(){}},append(){},focus(){},
      showModal(){this.open=true;},querySelectorAll(){return [];},
      setAttribute(k,v){this[k]=v;},add(o){this.options.push(o);},
      replaceChildren(...items){this.options=items;this.value=items[0]?.value||'';}};
    nodes.push(el);
    return el;
  }
  const ui={desktop:{},s:{accounts:['A','B'].map(name=>({name,id:'openai-'+name,provider:'openai'}))},h,root:h('root'),
    btn(parent,title,onclick){return Object.assign(h('button',title),{onclick});},
    Option:class {constructor(label,value){Object.assign(this,{label,value});}}};
  const picker=vm.runInNewContext(src.slice(src.indexOf('const antigravityAccount='),src.indexOf('function storedProvider'))+
    src.slice(src.indexOf('function accountLabel('),src.indexOf('function actualAgent('))+
    src.slice(src.indexOf('function modelPicker('),src.indexOf('function finishConnection('))+'\nmodelPicker',ui);
  let saved, unavailable=false;
  picker(h('dialog'),null,async req=>{
    calls.push(req);
    if(unavailable&&req.model)throw Error('Antigravity ACP (503) · Unavailable');
    return [{id:'chosen',label:'Chosen',...(req.model?{efforts:[]}:{})}];
  },{commit:choice=>{saved=choice;}});
  const [account,model]=nodes.filter(n=>n.type==='select');
  const save=nodes.find(n=>n.textContent==='Salvar');
  assert.equal(account.options[3].value,antigravity.id);
  assert.match(account.options[3].label,/Conta gerida pelo Antigravity/);
  assert.ok(!nodes.some(n=>n.type==='checkbox'));
  account.value=antigravity.id; account.onchange(); await new Promise(setImmediate);
  assert.equal(calls.length,1);
  assert.equal(calls[0].provider,'google');
  assert.ok(!('personalLogin' in calls[0]));
  assert.equal(model.options[1].label,'Chosen · chosen');
  assert.equal(model.value,''); assert.equal(save.disabled,true);
  unavailable=true;
  model.value='chosen'; await model.onchange();
  assert.equal(save.disabled,true);
  assert.ok(nodes.some(n=>/503.*Unavailable/.test(n.textContent)));
  unavailable=false;
  await model.onchange();
  await save.onclick();
  assert.equal(saved.acct,antigravity.id); assert.equal(saved.model,'chosen');
  assert.equal(saved.provider,'google'); assert.ok(!('personalLogin' in saved));
  assert.equal(saved.approvalsReviewer,'user');
  account.value='openai-B'; account.onchange(); await new Promise(setImmediate);
  assert.equal(calls.at(-1).account,'openai-B');
  assert.equal(calls.at(-1).provider,'openai');
});
