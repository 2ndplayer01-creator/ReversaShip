const test = require('node:test');
const assert = require('node:assert/strict');
const {AnswerHelp} = require('../desktop/answer-help.cjs');
const {saveAssistantModel} = require('../desktop/assistant-models.cjs');
const {Sessions} = require('../desktop/sessions.cjs');

const response = {orientacao:'Explicação para a pessoa.',sugestao:'Minha decisão.'};
function setup(t, generate = async()=>response) {
  const requests=[];
  const account = id=>({id,provider:'openai'});
  const event={type:'question',id:'pergunta-A',title:'Agenda',detail:'Qual horário?'};
  const job={project:'sandbox',token:'sessao',task:'A',skill:'reversa',events:[event],
    settings:{acct:'principal',model:'modelo-projeto',reasoningEffort:'high'}};
  const store={data:{projects:{sandbox:{key:'sandbox',folder:'teste'}},sessions:{sessao:job}},save:async()=>{}};
  const sessions=new Sessions(store,()=>{},account);
  t.after(()=>sessions.close());
  const request={project:'sandbox',session:'sessao',task:'A',question:'pergunta-A',
    id:'ajuda-1',caption:'Sua resposta',field:'answer',draft:'Só de manhã.'};
  const helper=new AnswerHelp(sessions,async call=>{requests.push(call);return generate(call)},async()=>'codex');
  return {job,request,requests,helper,sessions,store,event};
}

test('a redação de um pedido usa só o rascunho e a última sugestão antes de existir uma sessão',async t=>{
  const {requests,helper,store,job}=setup(t);
  store.data.view={projects:{sandbox:{engine:{defaultModel:job.settings}}}};
  store.data.sessions={};
  const req={id:'pedido',project:'sandbox',mode:'compose',draft:'Quero aprofundar a documentação',caption:'Seu pedido'};
  const initial=structuredClone(store.data);
  await helper.suggest(req);
  assert.equal(requests[0].model,'modelo-projeto');
  assert.deepEqual(requests[0].input,{rascunho:req.draft,sugestaoAnterior:''});
  assert.match(requests[0].instructions,/Não responda ao pedido nem o execute/);
  assert.deepEqual(store.data,initial);
  store.data.assistantModels={answers:{acct:'outro',model:'escrita',reasoningEffort:'low'}};
  await helper.suggest({...req,previous:'Preservar respostas'});
  assert.equal(requests[1].model,'escrita');
  assert.equal(requests[1].effort,'low');
  assert.equal(requests[1].input.sugestaoAnterior,'Preservar respostas');
  for (const invalid of [{project:'inexistente'},{draft:' '},{session:'sessao'},{task:'outra'}]) {
    await assert.rejects(helper.suggest({...req,...invalid}));
  }
  assert.equal(requests.length,2);
  delete store.data.assistantModels;
  await helper.suggest({...req,model:{acct:'nova',model:'selecionado-agora'}});
  assert.equal(requests[2].model,'selecionado-agora');
  assert.equal(requests[2].account.id,'nova');
  assert.deepEqual(Object.keys(requests[2].input),['rascunho','sugestaoAnterior']);
});

test('a ajuda contextual respeita a pausa atual e não retoma o trabalho',async t=>{
  const {job,request,helper,requests}=setup(t);
  const pause={type:'paused',scope:'work',detail:'Indique a área a analisar.',title:'Inventário em pausa'};
  job.events.push(pause,{type:'idle',scope:'session'});
  const input={...request,field:'resume',followup:pause.detail};
  const before=structuredClone(job);
  await helper.suggest(input);
  assert.equal(requests.length,1);
  assert.deepEqual(job,before);
  job.events.push({type:'busy',scope:'session'});
  await assert.rejects(helper.suggest(input),/mudou/);
});

test('a ajuda lê só o campo escolhido, usa o modelo da tarefa e não grava nem despacha respostas',async t=>{
  const {job,request,requests,helper,store}=setup(t);
  const snapshot=structuredClone(store.data);
  assert.deepEqual(await helper.suggest(request),{guidance:response.orientacao,suggestion:response.sugestao});
  const call=requests[0];
  assert.equal(call.account.id,job.settings.acct);
  assert.equal(call.model,job.settings.model);
  assert.equal(call.effort,'high');
  assert.deepEqual(call.input,{fluxo:'reversa',campo:'Sua resposta',contexto:'Agenda\nQual horário?',
    rascunho:request.draft,sugestaoAnterior:'',
    referenciaReversaSomenteLeitura:{origem:'reversa',papelDaOrigem:'Coordenação da análise e documentação de sistemas existentes.'}});
  await helper.suggest({...request,id:'nova',draft:'E aos sábados?',previous:response.sugestao});
  assert.equal(requests[1].input.sugestaoAnterior,response.sugestao);
  assert.equal(requests[1].input.rascunho,'E aos sábados?');
  assert.deepEqual(store.data,snapshot);
  assert.equal(helper.pending.size,0);
});

test('uma configuração por papel escolhe a conta, o modelo e o raciocínio sem mudar o motor do projeto',async t=>{
  const {job,request,requests,helper,sessions,store}=setup(t);
  const original=structuredClone(job.settings);
  await saveAssistantModel(sessions,{role:'answers',model:{acct:'segunda',model:'escritor',reasoningEffort:'medium'}});
  await saveAssistantModel(sessions,{role:'interpreter',model:{acct:'terceira',model:'leitor',reasoningEffort:'low'}});
  const before=structuredClone(store.data.assistantModels);
  await helper.suggest(request);
  assert.deepEqual([requests[0].account.id,requests[0].model,requests[0].effort],['segunda','escritor','medium']);
  let observer;
  sessions.offerSuggestion(job,{suggest:async(_,config)=>{observer=config}},'pergunta-A',{skill:'reversa',text:'Qual horário?'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual([observer.account.id,observer.model,observer.effort],['terceira','leitor','low']);
  assert.deepEqual(job.settings,original);
  store.save=async()=>{throw Error('Falha de gravação')};
  await assert.rejects(saveAssistantModel(sessions,{role:'answers',model:null}),/gravação/);
  assert.deepEqual(store.data.assistantModels,before);
  sessions.accountAt=async()=>null;
  await assert.rejects(helper.suggest(request),/Contas conectadas/);
  assert.equal(requests.length,1);
  assert.deepEqual(job.settings,original);
});

test('o pedido de ajuda expira quando muda a pergunta, inclusive durante a consulta',async t=>{
  let release;
  const pending=new Promise(resolve=>{release=resolve});
  const {job,helper,request,requests}=setup(t,async()=>pending);
  await assert.rejects(helper.suggest({...request,task:'outra'}),/mudou/);
  await assert.rejects(helper.suggest({...request,project:'outro'}),/mudou/);
  assert.equal(requests.length,0);
  const call=helper.suggest(request);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(requests.length,1);
  await assert.rejects(helper.suggest(request),/mudou/);
  job.events.push({type:'question',id:'pergunta-B',detail:'Qual dia?'});
  release(response);
  await assert.rejects(call,/mudou/);
  assert.equal(helper.pending.size,0);
});

test('uma aprovação, um comando ou uma decisão encerrada não dão acesso à ajuda de escrita',async t=>{
  const {job,sessions,helper,request,requests,event}=setup(t);
  for(const type of ['command','confirmation','attachment','queueDecision','actions']) {
    event.interaction={type};
    await assert.rejects(helper.suggest(request),/mudou/);
  }
  event.interaction=undefined;
  event.id=request.question='pedido-1';
  job.running=true;
  job.awaitingApproval=true;
  event.fields=[{id:'answer',label:'Enviar?',type:'select',options:[['y','Aprovar']]}];
  sessions.requests.set(event.id,{job,resolve:()=>{}});
  await assert.rejects(helper.suggest(request),/mudou/);
  assert.equal(requests.length,0);
  event.fields=[{id:'answer',label:'Qual dia?',type:'text'}];
  await helper.suggest(request);
  assert.equal(requests[0].input.campo,'Qual dia?');
  sessions.requests.clear();
  await assert.rejects(helper.suggest(request),/mudou/);
});

test('pergunta estruturada em mensagem usa apenas o retorno atual',async t=>{
  const {helper,request,event,requests}=setup(t);
  event.type='message';event.interaction={type:'fields'};
  await assert.rejects(helper.suggest({...request,followup:'Mensagem antiga'}),/mudou/);
  await helper.suggest({...request,followup:event.detail});
  assert.equal(requests[0].input.contexto,event.detail);
});

test('uma sugestão de escolha usa apenas as opções da pergunta ativa, inclusive em pedidos ao vivo',async t=>{
  let indices=[2];
  const {job,event,request,helper,requests,sessions}=setup(t,async()=>({orientacao:'Considere a segunda.',indices}));
  const options=[['a','Manhã'],['b','Tarde']];
  Object.assign(request,{mode:'choice',field:'choice0',selected:['a']});
  event.interaction={type:'choices',groups:[{label:'Quando?',options}],detail:{when:['a'],options}};
  const expected={guidance:'Considere a segunda.',suggestion:'Tarde',selection:['b']};
  assert.deepEqual(await helper.suggest(request),expected);
  assert.equal(requests[0].input.opcoes[0].marcada,true);
  assert.deepEqual(await helper.suggest({...request,field:'detail-a'}),expected);
  await assert.rejects(helper.suggest({...request,field:'choice8'}),/mudou/);
  for(indices of [[0],[3],[1,2],[1,1],['1'],['Aprovar']]) await assert.rejects(helper.suggest(request),/Tente de novo/);
  event.interaction={type:'multiple',options};
  request.field='selected';
  indices=[2,1];
  assert.deepEqual((await helper.suggest(request)).selection,['a','b']);
  indices=[];
  assert.deepEqual(await helper.suggest(request),{guidance:'Considere a segunda.'});
  indices=[2];
  request.question=event.id='pedido-teste';
  event.interaction=undefined;
  request.field='hora';
  event.fields=[{id:'hora',type:'select',label:'Horário',options,descriptions:['Antes do almoço','Depois do almoço']}];
  sessions.requests.set(event.id,{job});
  job.running=job.awaitingApproval=true;
  assert.deepEqual(await helper.suggest(request),expected);
  assert.equal(requests.at(-1).input.opcoes[1].descricao,'Depois do almoço');
  sessions.requests.clear();
  await assert.rejects(helper.suggest(request),/mudou/);
});

test('a ajuda sobre comandos, aprovações e envio não retorna ações nem repassa os dados da operação',async t=>{
  const {job,event,request,helper,requests,sessions}=setup(t);
  Object.assign(request,{mode:'explain',field:'decision'});
  for (const type of ['command','confirmation','actions','queueDecision','attachment','findings']) {
    event.interaction={type};
    assert.deepEqual(await helper.suggest(request),{guidance:response.orientacao});
  }
  event.interaction=undefined;
  event.fields=[{id:'decision',label:'Decisão',type:'select',options:[['accept','Aprovar'],['decline','Recusar']]}];
  event.detail='conteúdo privado da operação';
  for(const id of ['publicacao-123','pedido-123']){
    event.id=request.question=id;
    if(id.startsWith('pedido-')) { sessions.requests.set(id,{job});job.running=job.awaitingApproval=true; }
    assert.deepEqual(await helper.suggest(request),{guidance:response.orientacao});
    assert(!JSON.stringify(requests.at(-1).input).includes(event.detail));
    await assert.rejects(helper.suggest({...request,mode:'choice'}),/mudou/);
    await assert.rejects(helper.suggest({...request,mode:'text'}),/mudou/);
  }
  assert.equal(job.events.length,1);
  sessions.requests.clear();
});

test('cancelar uma sugestão não encerra a sessão nem interfere na próxima consulta',async t=>{
  const {helper,request,job}=setup(t,async({signal})=>new Promise(resolve=>{
    signal.addEventListener('abort',()=>resolve(response),{once:true});
  }));
  const before=structuredClone(job);
  const first=helper.suggest(request);
  await new Promise(resolve=>setImmediate(resolve));
  helper.cancel(request.id);
  await assert.rejects(first,/Tente de novo/);
  assert.deepEqual(job,before);
  assert.equal(helper.pending.size,0);
});

test('a consulta real limpa o temporario proprio apos sucesso, erro ou cancelamento',async t=>{
  const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
  const {EventEmitter}=require('node:events');
  const {isolatedTurn}=require('../desktop/interpreter/isolated-turn.cjs');
  const workspace=await fs.mkdtemp(path.join(os.tmpdir(),'rs-flow-suite-'));
  t.after(()=>fs.rm(workspace,{recursive:true,force:true}));
  const owned=path.join(workspace,'consultas-temporarias');
  const adjacent=path.join(workspace,'nao-tocar.txt');
  await fs.writeFile(adjacent,'preservar');
  for(const mode of ['success','error','cancel','unknown']){
    const control=new AbortController();let processEnded=false;
    class FakeRpc {
      constructor(_bin,_args,{cwd}){
        assert.equal(path.dirname(cwd),owned);
        this.cwd=cwd;this.child=new EventEmitter();
        this.child.pid=process.pid;
        this.child.kill=()=>{queueMicrotask(()=>{processEnded=true;this.child.emit('close');});};
      }
      close(){this.child.kill();}
      send(){}
      async call(method){
        if(method==='initialize'&&mode==='error')throw Error('fixture falhou');
        if(method==='account/read')return {account:{type:'chatgpt',email:'testing@example.invalid'}};
        if(method==='thread/start')return {thread:{id:'fixture'}};
        if(method==='turn/start'){
          if(mode==='cancel'){control.abort();return;}
          if(mode==='unknown')await fs.writeFile(path.join(this.cwd,'desconhecido.txt'),'proteger');
          queueMicrotask(()=>this.onEvent('turn/completed',{threadId:'fixture',turn:{
            status:'completed',items:[{type:'agentMessage',text:'{"sugestao":"fixture"}'}]}}));
        }
      }
    }
    const run=isolatedTurn({workspace,binary:'fake',account:{identity:'testing@example.invalid',
      profileId:'11111111-1111-1111-1111-111111111111'},input:{question:'local'},signal:control.signal},FakeRpc);
    if(mode==='error')await assert.rejects(run,/fixture falhou/);
    else assert.deepEqual(await run,mode==='cancel'?null:{sugestao:'fixture'});
    assert.equal(processEnded,true);
    const items=await fs.readdir(owned);
    if(mode==='unknown'){
      assert.equal(items.length,1);
      assert.equal(await fs.readFile(path.join(owned,items[0],'desconhecido.txt'),'utf8'),'proteger');
    }else assert.deepEqual(items,[]);
  }
  assert.equal(await fs.readFile(adjacent,'utf8'),'preservar');
});

test('recuperacao somente remove consulta marcada, antiga e com os dois processos inativos',async t=>{
  const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
  const {sweep,marker}=require('../desktop/interpreter/turn-temp.cjs');
  const workspace=await fs.mkdtemp(path.join(os.tmpdir(),'rs-flow-recovery-'));
  t.after(()=>fs.rm(workspace,{recursive:true,force:true}));
  const root=path.join(workspace,'consultas-temporarias');
  await fs.mkdir(root);
  const before=new Date(Date.now()-48*60*60*1000),fresh=new Date();
  async function prepare(parent,name,state='child',owner=7191,child=7192,when=before){
    const cwd=path.join(parent,name);
    await fs.mkdir(cwd);
    const proof=path.join(cwd,marker);
    await fs.writeFile(proof,JSON.stringify({version:1,key:name,state,owner,child,createdAt:when.getTime()}));
    await fs.utimes(proof,when,when);
    return cwd;
  }
  const deleted=await prepare(root,'consulta-123456');
  const alive=await prepare(root,'consulta-234567','child',7191,3);
  const launching=await prepare(root,'consulta-345678','starting',7191,null);
  const recent=await prepare(root,'consulta-456789','child',7191,7192,fresh);
  const unknown=await prepare(root,'consulta-567891');
  await fs.writeFile(path.join(unknown,'preserve.txt'),'yes');
  const outside=await prepare(workspace,'consulta-junct1');
  await fs.symlink(outside,path.join(root,'consulta-junct1'),process.platform==='win32'?'junction':'dir');
  await sweep(root,{inactive:pid=>pid!==3});
  await assert.rejects(fs.stat(deleted),{code:'ENOENT'});
  for(const dir of [alive,launching,recent,unknown,outside])assert.equal((await fs.stat(dir)).isDirectory(),true);
  assert.equal(await fs.readFile(path.join(unknown,'preserve.txt'),'utf8'),'yes');
});
