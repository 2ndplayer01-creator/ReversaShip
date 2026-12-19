const {randomUUID} = require('node:crypto');

const provider = 'openrouter';
const {nativeVault}=require('./api-vault.cjs');
const disconnected = () => Error('Confira a conta OpenRouter em Contas conectadas.');
const missing = () => Error('Modelo OpenRouter indisponível. Confira a seleção em Contas conectadas.');
const vaultError = () => Error('O cofre nativo do OpenRouter está indisponível. Confira a proteção do sistema.');
const linuxBackends = new Set(['gnome_libsecret','kwallet','kwallet5','kwallet6']);

function concreteModel(model) {
  return typeof model==='string' && /^[a-z0-9._-]+\/[a-z0-9._-]+(?::free)?$/i.test(model) &&
    !/^(?:openrouter|~|router)\//i.test(model);
}

function check({acct,model,provider:selected},account) {
  if (selected!==provider || !account?.secret || !account || account.id!==acct || account.type!=='ai' || account.provider!==provider || account.disconnected)
    throw disconnected();
  if (!concreteModel(model)) throw missing();
}

function publicAccount({id,name}) {
  return {id,name,provider,type:'ai'};
}

function createOpenRouter(store,storage,transport=globalThis.fetch,platform=process.platform) {
  // On Linux the backend selector describes the synchronous API. Do not use
  // the asynchronous fallback provider if native protection is uncertain.
  const linux=platform==='linux';
  async function protect(id,{key,secret}) {
    try {
      if (linux) {
        if (!storage.isEncryptionAvailable() || !linuxBackends.has(storage.getSelectedStorageBackend())) throw vaultError();
      } else if (!['win32','darwin'].includes(platform) || !await storage.isAsyncEncryptionAvailable()) {
        throw vaultError();
      }
      if (key) {
        const plain=JSON.stringify({id,key});
        const bytes=linux?storage.encryptString(plain):await storage.encryptStringAsync(plain);
        if (!Buffer.isBuffer(bytes) || !bytes.length) throw vaultError();
        return bytes.toString('base64');
      }
      const bytes=Buffer.from(secret,'base64');
      const plain=linux?storage.decryptString(bytes):(await storage.decryptStringAsync(bytes)).result;
      const data=JSON.parse(plain);
      if (data.id!==id || typeof data.key!=='string' || !data.key) throw vaultError();
      return data.key;
    } catch { throw vaultError(); }
  }

  function account(id) {
    const item=typeof id==='string' && Object.hasOwn(store.data.accounts,id) && store.data.accounts[id];
    if (!item || item.id!==id || item.provider!==provider || item.type!=='ai' || item.disconnected) throw disconnected();
    return item;
  }

  async function request(route,key,signal,body) {
    let response;
    try {
      signal.throwIfAborted();
      response=await transport('https://openrouter.ai/api/v1/'+route,{
        method:body?'POST':'GET',redirect:'error',signal,
        headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},
        ...(body?{body:JSON.stringify(body)}:{})
      });
      if (response.ok) {
        const data=await response.json();
        signal.throwIfAborted();
        if (data && !data.error && !JSON.stringify(data).includes(key)) return data;
      }
    } catch { /* Never propagate a transport exception or response body. */ }
    if (signal.aborted) throw Error(signal.reason?.name==='TimeoutError'?'OpenRouter excedeu o prazo.':'Consulta OpenRouter cancelada.');
    const reason={401:'Confira a credencial da conta.',402:'Saldo insuficiente.',403:'Acesso recusado.',
      404:'O modelo ou recurso não está disponível.',429:'Limite de uso atingido.'};
    throw Error('OpenRouter · '+(reason[response?.status]||'Não foi possível concluir a consulta.'));
  }

  async function register({name,key},signal) {
    if (typeof key!=='string'|| !/^[!-~]{8,512}$/.test(key)) throw Error('Confira a chave do OpenRouter.');
    name=typeof name==='string'?name.trim():'';
    if (!name || name.length>120 || name.includes(key) || /sk-or-|[\r\n\0]/i.test(name)) throw Error('Confira o nome da conta OpenRouter.');
    const id=randomUUID();
    const secret=await protect(id,{key});
    const deadline=AbortSignal.timeout(15000);
    const result=await request('key',key,signal?AbortSignal.any([signal,deadline]):deadline);
    if (!result.data || typeof result.data!=='object' || Array.isArray(result.data)) throw disconnected();
    if (signal?.aborted) throw Error('Cadastro OpenRouter cancelado.');
    const item=publicAccount({id,name});
    let duplicate=false;
    try {
      await store.save(data=>{
        if (Object.values(data.accounts).some(a=>a.provider===provider && !a.disconnected &&
            a.name.toLowerCase()===name.toLowerCase())) {
          duplicate=true;
          throw disconnected();
        }
        data.accounts[id]={...item,secret};
      });
    } catch {
      throw Error(duplicate?'Escolha outro nome para a conta OpenRouter.':'Não foi possível salvar a conta OpenRouter.');
    }
    return item;
  }

  async function disconnect(id) {
    account(id);
    await store.save(data=>{
      const item=data.accounts[id];
      item.disconnected=true;
      delete item.secret;
    });
  }

  async function catalog(id,signal,task=false) {
    const item=account(id);
    const key=await protect(id,{secret:item.secret});
    account(id);
    const deadline=AbortSignal.timeout(15000);
    const {data}=await request('models',key,signal?AbortSignal.any([signal,deadline]):deadline);
    account(id);
    if (!Array.isArray(data)) throw missing();
    return data.filter(m=>concreteModel(m?.id) &&
      Array.isArray(m.supported_parameters) && m.supported_parameters.includes('structured_outputs') && (!task||m.supported_parameters.includes('tools'))
    ).map(({id})=>({id,label:id,efforts:[]}));
  }

  async function verify(settings,signal) {
    const {acct,model}=settings;
    if (settings.provider!==provider) throw disconnected();
    if (!(await catalog(acct,signal)).some(row=>row.id===model)) throw missing();
    return {provider,acct,model};
  }

  function selection(settings) {
    const {acct,model}=settings;
    if (settings.provider!==provider || !model) throw disconnected();
    const item=account(acct);
    return {model,account:{...publicAccount(item),consult:options=>chat({provider,acct,model},options)}};
  }

  async function chat(settings,{input,instructions,schema,signal,timeout}) {
    const deadline=AbortSignal.timeout(timeout||60000);
    const stop=signal?AbortSignal.any([signal,deadline]):deadline;
    const {acct,model}=await verify(settings,stop);
    const item=account(acct);
    const key=await protect(acct,{secret:item.secret});
    account(acct);
    const response=await request('chat/completions',key,stop,{
      model,provider:{allow_fallbacks:false,require_parameters:true},
      messages:[{role:'system',content:instructions},{role:'user',content:JSON.stringify(input)}],
      response_format:{type:'json_schema',json_schema:{name:'reversaship',strict:true,schema}}
    });
    account(acct);
    if (response.model!==model) throw missing();
    try {
      const choice=response.choices[0];
      if (choice.finish_reason!=='stop' || choice.message.tool_calls?.length || choice.message.function_call) throw Error();
      const value=JSON.parse(choice.message.content);
      if (JSON.stringify(value).includes(key)) throw Error();
      if (!value || Array.isArray(value) || typeof value!=='object' ||
          schema.required.some(k=>!Object.hasOwn(value,k))) throw Error();
      for (const [k,v] of Object.entries(value)) {
        const field=schema.properties[k];
        if (!Object.hasOwn(schema.properties,k) || !validField(field,v)) throw Error();
      }
      return value;
    } catch { throw Error('Resposta estruturada inválida do modelo OpenRouter.'); }
  }
  async function verifyTask(settings,signal) {
    const {acct,model}=settings;
    check(settings,account(acct));
    if(!(await catalog(acct,signal,true)).some(m=>m.id===model))throw missing();
    return {provider,acct,model};
  }

  async function step(settings,{system,history,tools,signal}) {
    const {acct,model}=settings;
    const item=account(acct);
    check(settings,item);
    const secret=item.secret, key=await protect(acct,{secret});
    if(account(acct).secret!==secret)throw disconnected();
    const stop=AbortSignal.any([signal,AbortSignal.timeout(120000)]);
    const response=await request('chat/completions',key,stop,{
      model,provider:{allow_fallbacks:false,require_parameters:true},
      messages:[{role:'system',content:system},...history],
      tools:tools.map(({name,description,inputSchema})=>({type:'function',function:{name,description,parameters:inputSchema}}))
    });
    if(account(acct).secret!==secret)throw disconnected();
    if(response.model!==model)throw missing();
    try{
      const {message,finish_reason}=response.choices[0];
      const text=message.content??'';
      if(typeof text!=='string'||message.function_call)throw Error();
      const assistant={role:'assistant',content:text};
      if(finish_reason==='stop'&&!message.tool_calls?.length){
        if(JSON.stringify(JSON.parse(text)).includes(key))throw Error();
        return {text,assistant};
      }
      if(finish_reason!=='tool_calls'||message.tool_calls?.length!==1)throw Error();
      const tool=message.tool_calls[0];
      if(tool.type!=='function'||typeof tool.id!=='string')throw Error();
      const input=JSON.parse(tool.function.arguments);
      if(JSON.stringify(input).includes(key))throw Error();
      assistant.tool_calls=[tool];
      const call={id:tool.id,name:tool.function.name,input};
      return {text,assistant,call,reply:content=>({role:'tool',tool_call_id:tool.id,content})};
    }catch{throw Error('Resposta de tarefa incompatível com OpenRouter.');}
  }
  return {register,disconnect,catalog,selection,verify,verifyTask,step,vault:nativeVault(storage,platform)};
}

function validField(field,value) {
  if (field.type==='array') return Array.isArray(value) && value.every(v=>validField(field.items,v));
  if (field.type==='integer') return Number.isInteger(value);
  return typeof value===field.type && (!field.enum || field.enum.includes(value));
}

module.exports={createOpenRouter,publicAccount,check};
