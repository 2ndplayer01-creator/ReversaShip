const {randomUUID}=require('node:crypto');
const {nativeVault}=require('./api-vault.cjs');
const provider='anthropic';
const missing=()=>Error('Modelo Claude indisponível. Confira o catálogo da conta.');
const disconnected=()=>Error('Conta Claude indisponível. Selecione explicitamente uma conta válida em Contas conectadas.');
const validModel=id=>typeof id==='string'&&/^claude-[a-z0-9._-]+$/.test(id);
const validKey=key=>typeof key==='string'&&/^sk-ant-[a-zA-Z0-9_-]{12,512}$/.test(key);
const publicAccount=({id,name})=>({id,name,provider,type:'ai'});
const available=item=>item?.provider===provider&&item.type==='ai'&&!item.disconnected&&
  item.id!=='claude-native'&&item.auth==='api'&&!!item.secret;
function check(settings,item){
  if(settings?.provider!==provider||settings.profile!=null||!available(item)||settings.acct!==item.id)throw disconnected();
  if(!validModel(settings.model))throw missing();
}
function deadline(signal,ms){
  const timer=AbortSignal.timeout(ms);
  return signal?AbortSignal.any([signal,timer]):timer;
}
function validField(field,value){
  if(!field)return false;
  if(field.type==='array')return Array.isArray(value)&&value.every(x=>validField(field.items,x));
  if(field.type==='integer')return Number.isInteger(value);
  return typeof value===field.type&&(!field.enum||field.enum.includes(value));
}

function createAnthropic(store,storage,transport=globalThis.fetch,platform=process.platform){
  const vault=nativeVault(storage,platform);
  function account(id){
    const item=typeof id==='string'&&Object.hasOwn(store.data.accounts,id)&&store.data.accounts[id];
    if(!available(item)||item.id!==id)throw disconnected();
    return item;
  }
  async function request(path,key,signal,body){
    if(!validKey(key))throw disconnected();
    let status;
    try{
      signal.throwIfAborted();
      const response=await transport('https://api.anthropic.com/v1/'+path,{
        method:body?'POST':'GET',redirect:'error',signal,
        headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json'},
        ...(body?{body:JSON.stringify(body)}:{})
      });
      status=response.status;
      if(response.ok){
        const data=await response.json();
        signal.throwIfAborted();
        if(data&&!data.error&&!JSON.stringify(data).includes(key))return data;
      }
    }catch{ /* Neither the exception nor the response is suitable for logs or IPC. */ }
    if(signal.aborted)throw Error(signal.reason?.name==='TimeoutError'?'Claude excedeu o prazo.':'Consulta Claude cancelada.');
    const reason={400:'Confira a solicitação e o limite de gastos.',401:'Chave inválida ou expirada.',
      402:'Saldo ou cota insuficiente.',403:'Acesso recusado.',404:'Modelo indisponível.',429:'Limite de uso atingido.'};
    throw Error('Claude · '+(reason[status]||'Falha na consulta à API da Anthropic.'));
  }
  async function list(key,signal){
    const ids=new Set(), cursors=new Set();
    let route='models';
    while(route){
      const page=await request(route,key,signal);
      if(!Array.isArray(page.data))throw missing();
      for(const m of page.data)if(validModel(m?.id))ids.add(m.id);
      if(!page.has_more)break;
      if(!page.last_id||cursors.has(page.last_id)||cursors.size>=100)throw missing();
      cursors.add(page.last_id);
      route='models?after_id='+encodeURIComponent(page.last_id);
    }
    return [...ids].map(id=>({id,label:id,efforts:[]}));
  }
  async function register({name,key},signal){
    if(!validKey(key))throw Error('Confira a chave da API da Anthropic.');
    name=typeof name==='string'?name.trim():'';
    if(!name||name.length>120||/sk-ant-|[\r\n\0]/i.test(name))throw Error('Confira o nome da conta Claude.');
    const id=randomUUID(),secret=await vault.seal(provider+':'+id,key);
    if(!(await list(key,deadline(signal,15000))).length)throw missing();
    const item=publicAccount({id,name});
    if(signal?.aborted)throw Error('Cadastro cancelado.');
    try{
      await store.save(data=>{
        if(Object.values(data.accounts).some(a=>available(a)&&a.name.toLowerCase()===name.toLowerCase()))throw disconnected();
        data.accounts[id]={...item,auth:'api',secret};
      });
    }catch{throw Error('Não foi possível salvar a conta Claude. Confira o nome da conta.');}
    return item;
  }
  async function disconnect(id){
    account(id);
    await store.save(data=>{
      data.accounts[id].disconnected=true;
      delete data.accounts[id].secret;
    });
  }
  async function withKey(id,fn){
    const {secret}=account(id);
    const key=await vault.open(provider+':'+id,secret);
    if(account(id).secret!==secret)throw disconnected();
    const data=await fn(key);
    if(account(id).secret!==secret)throw disconnected();
    return data;
  }
  const catalog=(id,signal)=>withKey(id,key=>list(key,deadline(signal,15000)));
  async function verify(settings,signal){
    const {acct,model}=settings;
    check(settings,account(acct));
    if(!(await catalog(acct,signal)).some(m=>m.id===model))throw missing();
    return {provider,acct,model};
  }
  async function messages(settings,body,signal){
    check(settings,account(settings.acct));
    return withKey(settings.acct,async key=>{
      const data=await request('messages',key,signal,{...body,model:settings.model});
      if(data.model!==settings.model)throw missing();
      // Inspect nested JSON too, including escaped text in a fenced final answer.
      for(const block of data.content||[]){
        if(block.type!=='text')continue;
        if(typeof block.text!=='string'||block.text.replace(/\\u([\da-f]{4})/gi,
          (_,hex)=>String.fromCharCode(parseInt(hex,16))).includes(key))throw Error('Resposta Claude inválida.');
      }
      return data;
    });
  }
  async function consult(settings,{input,signal,instructions,schema,timeout}){
    const stop=deadline(signal,timeout||60000);
    await verify(settings,stop);
    const data=await messages(settings,{system:instructions,max_tokens:4096,
      messages:[{role:'user',content:JSON.stringify(input)}],
      output_config:{format:{type:'json_schema',schema}}},stop);
    try{
      if(data.stop_reason!=='end_turn'||data.content.length!==1||data.content[0].type!=='text')throw Error();
      const value=JSON.parse(data.content[0].text);
      if(!value||typeof value!=='object'||Array.isArray(value)||schema.required.some(k=>!Object.hasOwn(value,k))||
        Object.entries(value).some(([k,v])=>!Object.hasOwn(schema.properties,k)||!validField(schema.properties[k],v)))throw Error();
      return value;
    }catch{throw Error('Resposta estruturada inválida do Claude.');}
  }
  function selection(settings){
    const item=account(settings.acct);
    check(settings,item);
    const exact={provider,acct:item.id,model:settings.model};
    return {model:exact.model,account:{...publicAccount(item),consult:options=>consult(exact,options)}};
  }
  async function step(settings,{system,history,tools,signal}){
    const data=await messages(settings,{system, messages:history,max_tokens:8192,
      tools:tools.map(({name,description,inputSchema})=>({name,description,input_schema:inputSchema})),
      tool_choice:{type:'auto',disable_parallel_tool_use:true}},deadline(signal,120000));
    const content=data.content;
    if(!Array.isArray(content)||content.some(b=>!['text','tool_use'].includes(b.type)))throw Error('Resposta Claude incompatível.');
    const calls=content.filter(b=>b.type==='tool_use');
    const text=content.filter(b=>b.type==='text').map(b=>b.text).join('\n');
    const assistant={role:'assistant',content};
    if(data.stop_reason==='end_turn'&&!calls.length)return {text,assistant};
    if(data.stop_reason!=='tool_use'||calls.length!==1)throw Error('O Claude interrompeu o turno sem uma resposta completa.');
    const call=calls[0];
    if(typeof call.id!=='string'||!call.id)throw Error('Identificador de ferramenta Claude inválido.');
    return {text,assistant,call,reply:(content,is_error)=>({role:'user',content:[
      {type:'tool_result',tool_use_id:call.id,content,is_error}
    ]})};
  }
  return {register,disconnect,catalog,selection,verify,verifyTask:verify,step,vault};
}
module.exports={createAnthropic,check,available,publicAccount};
