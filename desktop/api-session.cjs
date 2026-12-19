const {randomUUID}=require('node:crypto');
const path=require('node:path');
const {projectFiles,legacyEditInstructions}=require('./projects.cjs');
const {askApproval}=require('./codex-approvals.cjs');
const {reviewNodeTest}=require('./update-profile.cjs');
const {testEnvironment}=require('./delivery.cjs');
const {TurnMessages}=require('./interpreter/turn-messages.cjs');

const testTool={
  name:'reversaship_teste',
  description:'Solicite aprovação única para o teste Node versionado em .reversaship/test.cjs. Exige revisão Git limpa. Se houver edições, peça à pessoa para revisar e registrar o commit local antes de testar.',
  inputSchema:{type:'object',properties:{},required:[],additionalProperties:false}
};

const invalid=()=>Error('Não foi possível confirmar a identidade da sessão de API.');
const interrupted=()=>Object.assign(Error('Execução interrompida.'),{code:'TURN_INTERRUPTED'});
const skill=/^(?:reversa(?:-[a-z0-9-]+)?|impeccable)$/;
function matches(schema,input){
  return input&&typeof input==='object'&&!Array.isArray(input)&&
    schema.required.every(k=>Object.hasOwn(input,k))&&Object.entries(input).every(([key,value])=>{
      const field=schema.properties[key];
      return Object.hasOwn(schema.properties,key)&&typeof value===field.type&&(!field.enum||field.enum.includes(value));
    });
}

// The session owner closes pending approvals. An authorized write, once started,
// must finish before the project can be released to a different task.
async function waitForDecision(pending,signal){
  const cancel=Promise.withResolvers();
  const stop=()=>cancel.reject(interrupted());
  signal.addEventListener('abort',stop,{once:true});
  try{
    if(signal.aborted)stop();
    return await Promise.race([pending,cancel.promise]);
  }finally{signal.removeEventListener('abort',stop);}
}

function testFailure(error){
  return error.code==='NODE_TEST_FAILED'?error.message:
    'Teste sem resultado confirmado. Confira a autorização, a revisão limpa e o teste versionado. Não repita.';
}

// Both transports must review, ask once and run the same fixed project test.
async function runRevision(driver,signal,checkIdentity){
  const {project,settings,signals}=driver;
  const current=await signals.testGuard(project,settings,driver);
  const commit=await reviewNodeTest(project);
  const check=()=>{
    signal.throwIfAborted();
    current();
    checkIdentity();
  };
  check();
  const {decision}=await waitForDecision(askApproval(signals.ask,'item/commandExecution/requestApproval',{
    reason:'Executar código local da revisão '+commit+'? Confira o teste e suas dependências.',
    cwd:project.folder,command:'node --test --test-reporter=tap .reversaship/test.cjs',
    availableDecisions:['accept','decline','cancel']
  }),signal);
  if(decision==='cancel')throw interrupted();
  if(decision!=='accept')throw Error('Teste recusado.');
  check();
  await signals.testGuard(project,settings,driver);
  if(await reviewNodeTest(project)!==commit)throw invalid();
  const result=await testEnvironment(project,'node',undefined,{commit,check,signal})
    .catch(error=>{
      if(error.code==='NODE_TEST_FAILED')return null;
      throw error;
    });
  if(await reviewNodeTest(project)!==commit)throw invalid();
  check();
  if(!result)throw Object.assign(Error('Teste Node falhou na revisão '+commit+'.'),{code:'NODE_TEST_FAILED'});
  if(result.commit!==commit)throw invalid();
  return JSON.stringify({commit,report:result.report,at:result.at});
}

// Only this host interprets tool calls. The transport owns authentication and wire format.
class ApiSession {
  constructor(project,signals,account,workspace,{api,store,task}){
    Object.assign(this,{project,signals,account,workspace,api,store,task});
  }
  async connect(){
    if(!this.api||!this.account?.id)throw invalid();
  }
  async start(config,previous,context={}){
    const {acct,provider,model}=config;
    if(acct!==this.account.id||provider!==this.account.provider)throw invalid();
    this.settings={acct,provider,model};
    if(previous!=null&&(typeof previous!=='string'||!/^[a-f0-9-]{36}$/i.test(previous)))throw invalid();
    this.session=previous??randomUUID();
    this.binding=this.identity();
    this.snapshot=this.store.data.apiHistory?.[this.session];
    if(previous){
      if(!this.snapshot)throw invalid();
      this.history=await this.api.vault.open(this.binding,this.snapshot);
      if(!Array.isArray(this.history))throw invalid();
    }else{
      if(this.snapshot)throw invalid();
      this.history=[];
      await this.save([]);
    }
    const {stageTool,filesTool,updateTool,reporting,documentationPolicy,questionPolicy}=require('./providers.cjs');
    this.tools=[stageTool,{...filesTool,description:'Liste, leia ou grave texto na pasta do projeto. Caminho relativo, "." para a raiz. Use text vazio para consulta.'}];
    if(this.signals.testGuard)this.tools.push(testTool);
    if(this.project.production&&this.signals.update)this.tools.push(updateTool);
    this.system=[reporting,documentationPolicy(context.outputFolder),questionPolicy(context.questionMode),
      context.custom?'Pedido personalizado. Leia as skills originais adequadas antes de agir. Não inicie uma extração por padrão. Para corrigir ou implementar, exija documentação completa.':'',
      'Leia AGENTS.md e as skills necessárias em .agents/skills. Use reversaship_etapa no início e fim de cada especialista real.',
      'Use somente as ferramentas fornecidas, sem terminal. Respeite recusas, aprovações pendentes e decisões obrigatórias. Antes de repetir qualquer operação confira seu estado.',
      'Para atualização de servidor use exclusivamente reversaship_atualizacao. Se faltar uma ferramenta necessária, explique e pare.',
      'Ao precisar de uma resposta ou autorização de uma skill, termine o turno com kind question e as opções reais. Ao final devolva somente JSON com kind, title e text.',
      await legacyEditInstructions()].join('\n');
    return this.session;
  }
  identity(){
    const {provider,acct,model}=this.settings;
    return JSON.stringify([this.session,this.project.key,this.project.folder,this.task,provider,acct,model]);
  }
  async save(history,onDispatch){
    const next=await this.api.vault.seal(this.binding,history);
    const previous=this.snapshot;
    const change=data=>{
      const records=data.apiHistory??={};
      if(records[this.session]!==previous)throw invalid();
      records[this.session]=next;
    };
    // The receipt and the encrypted input must survive (or fail) together.
    if(onDispatch)await onDispatch(change);
    else await this.store.save(change);
    this.snapshot=next;
    this.history=history;
  }
  suggest(...args){
    return require('./providers.cjs').suggest.call(this,...args);
  }
  async execute(call,signal){
    const tool=this.tools.find(t=>t.name===call.name);
    const arg=call.input;
    if(!tool||!call.id||!matches(tool.inputSchema,arg))throw Error('Ferramenta ou argumentos indisponíveis.');
    signal.throwIfAborted();
    if(call.name===testTool.name)return runRevision(this,signal,()=>{
      if(this.closed||this.identity()!==this.binding||this.snapshot!==this.store.data.apiHistory?.[this.session])throw invalid();
    });
    if(call.name==='reversaship_etapa'){
      if(!skill.test(arg.agent))throw Error('Especialista inválido.');
      this.signals.stage(arg);
      return 'Etapa registrada.';
    }
    if(call.name==='reversaship_atualizacao')return waitForDecision(this.signals.update(arg),signal);
    if(call.name!=='reversaship_arquivos')throw Error('Ferramenta indisponível.');
    if(arg.operation==='write'){
      const file=path.posix.normalize(arg.file.replaceAll('\\','/')).replace(/[. ]+(?=\/|$)/g,'');
      if(/^\.reversa\/reversa-config\.json[. ]*$/i.test(file))throw Error('Configuração exclusiva da pessoa.');
      if(/[\0\r\n:]/.test(arg.file)||arg.file.split(/[\\/]/).includes('..')||file.startsWith('/'))throw Error('Caminho inválido.');
      const {decision}=await waitForDecision(askApproval(this.signals.ask,'item/fileChange/requestApproval',{
        reason:'Gravar no projeto',fileChanges:{[arg.file]:{}},availableDecisions:['accept','decline','cancel']
      }),signal);
      signal.throwIfAborted();
      if(this.identity()!==this.binding)throw invalid();
      if(decision==='cancel')throw interrupted();
      if(decision!=='accept')throw Error('Gravação recusada. Não repita.');
    }
    return projectFiles(this.project,arg);
  }
  async turn({text,entry,config,images,control,onDispatch}){
    if(this.closed||this.controller||this.identity()!==this.binding||this.snapshot!==this.store.data.apiHistory?.[this.session]||
      Object.entries(this.settings).some(([k,v])=>config[k]!==v))throw invalid();
    if(images?.length)throw Error('Anexos de imagem indisponíveis neste executor. Nenhum envio realizado.');
    control?.check();
    const controller=this.controller=new AbortController(),{signal}=controller;
    control?.attach(()=>controller.abort());
    try{
      await this.api.verifyTask(config,signal);
      if(entry?.skill){
        if(!skill.test(entry.skill))throw Error('Especialista inválido.');
        text+='\n'+await projectFiles(this.project,{operation:'read',file:'.agents/skills/'+entry.skill+'/SKILL.md'});
      }
      signal.throwIfAborted();
      await this.save([...this.history,{role:'user',content:text}],onDispatch);
      for(let n=0;n<100;n++){
        signal.throwIfAborted();
        const {assistant,call,reply,text:answer}=await this.api.step(this.settings,{
          system:this.system,tools:this.tools,history:this.history,signal
        });
        signal.throwIfAborted();
        if(this.identity()!==this.binding)throw invalid();
        if(!call){
          const output=new TurnMessages();
          output.add({type:'agentMessage',phase:'final_answer',text:answer});
          const result=output.finish({id:randomUUID()});
          if(!['json','fenced'].includes(result.source.format))throw Error('Resposta final da API inválida.');
          await this.save([...this.history,assistant]);
          return result;
        }
        if(answer)this.signals.message(answer);
        // A crash or interruption must never replay an outstanding operation.
        const before=this.history;
        await this.save([...before,assistant,reply('Operação sem confirmação. Confira o estado e não repita.',true)]);
        let response;
        try{
          const content=await this.execute(call,signal);
          response=reply(String(content),false);
        }catch(error){
          if(error.code==='TURN_INTERRUPTED'||signal.aborted)throw interrupted();
          let message='Operação recusada ou indisponível. Não repita.';
          if(call.name===testTool.name)message=testFailure(error);
          response=reply(message,true);
        }
        await this.save([...before,assistant,response]);
      }
      throw Error('Limite de operações do turno atingido. Confira o histórico antes de retomar.');
    }catch(error){
      if(signal.aborted)throw interrupted();
      throw error;
    }finally{this.controller=null;}
  }
  close(){this.closed=true;this.controller?.abort();}
}
module.exports={ApiSession,testTool,runRevision,testFailure,matches};
