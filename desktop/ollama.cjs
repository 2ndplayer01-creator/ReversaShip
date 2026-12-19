const origin = 'http://127.0.0.1:11434';
const local = Object.freeze({id:'ollama-local', provider:'ollama', type:'ai', name:'Neste computador',
  profileId:'da1ea0f2-a109-418d-931a-afe140fd2b27'});
const provider = 'reversaship-local';
const providerArgs = ['-c', 'model_provider="'+provider+'"',
  '-c', 'model_providers.'+provider+'={name="Ollama",base_url="'+origin+'/v1",wire_api="responses",request_max_retries=0,stream_max_retries=0}',
  '--disable','shell_tool','--disable','apps','--disable','plugins','--disable','multi_agent',
  '-c','web_search="disabled"','-c','mcp_servers={}','-c','hooks={}'];

async function api(path, body, signal) {
  const deadline = AbortSignal.timeout(path==='chat'?120000:5000);
  try {
    const response = await fetch(origin+'/api/'+path, {
      redirect:'error',signal:signal?AbortSignal.any([signal,deadline]):deadline,
      ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
    });
    if (!response.ok) throw Object.assign(Error(),{status:response.status});
    return await response.json();
  } catch(error) {
    if (signal?.aborted) throw signal.reason;
    if (deadline.aborted) throw Error('O Ollama local demorou demais para responder.');
    if (error.status) throw Error('O Ollama local recusou /api/'+path+' (HTTP '+error.status+'). Confira o modelo e as capacidades instaladas.');
    throw Error('Ollama local indisponível. Inicie o serviço em '+origin+' e recarregue os modelos.');
  }
}

function installed(row) {
  const id=row?.name;
  return typeof id==='string' && /^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*:[\w-][\w.-]*$/.test(id) &&
    !/(?:^|[-:._/])(?:cloud|remote)(?:$|[-:._/])/i.test(id) &&
    (!row.model || row.model===id) && !remote(row);
}

function remote(info) {
  return !!(info.remote_host || info.remote_model || info.remoteHost || info.remoteModel ||
    info.remote || info.cloud || info.details?.remote_host || info.details?.remote_model);
}

async function tags(signal) {
  const data=await api('tags',null,signal);
  if (!Array.isArray(data?.models)) throw Error('Catálogo local inválido. Confira a versão do Ollama.');
  return data.models.filter(installed);
}

async function inspect(model, execution, signal) {
  const info=await api('show',{model},signal);
  if (!info || remote(info)) return 'Modelo remoto recusado pelo ReversaShip.';
  const caps=Array.isArray(info.capabilities)?info.capabilities:[];
  if (!caps.includes('completion')) return 'O modelo local não declara suporte a chat.';
  if (execution && !caps.includes('tools')) return 'O modelo local não suporta chamadas de ferramentas exigidas pelo Codex.';
  const architecture=info.model_info?.['general.architecture'];
  if (execution && !Object.entries(info.model_info||{}).some(([k,v])=>
    (architecture?k===architecture+'.context_length':k.endsWith('.context_length')) && v>=65536))
    return 'O modelo local não declara contexto de pelo menos 64K para o Codex.';
  return caps;
}

async function check(model, execution, signal) {
  if (!(await tags(signal)).some(row=>row.name===model))
    throw Error('Modelo ausente ou remoto. Escolha um modelo instalado no Ollama local.');
  const result=await inspect(model,execution,signal);
  if (typeof result==='string') throw Error(result);
  return result;
}

async function catalog(execution) {
  const models=[];
  let reason;
  for (const {name:id} of await tags()) {
    const result=await inspect(id,execution);
    if (typeof result==='string') { reason=result; continue; }
    models.push({id,label:id,efforts:[]});
  }
  if (!models.length) throw Error(reason || 'Nenhum modelo local instalado no Ollama. Modelos remotos não são aceitos.');
  return models;
}

function checkSelection(settings) {
  if(settings?.acct===local.id ? settings.provider!=null&&settings.provider!=='ollama' : settings?.provider==='ollama')
    throw Error('O provedor e a conta do Ollama local não correspondem.');
}

function matches(field,value) {
  if(field.type==='array')return Array.isArray(value)&&value.every(item=>matches(field.items,item));
  if(field.type==='integer')return Number.isInteger(value);
  return typeof value===field.type&&(!field.enum||field.enum.includes(value));
}

async function chat({model,signal,instructions,input,schema,timeout}) {
  if (timeout) signal=AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(timeout)]);
  await check(model,false,signal);
  const reply=await api('chat',{model,stream:false,format:schema,messages:[
    {role:'system',content:instructions},{role:'user',content:JSON.stringify(input)}
  ]},signal);
  try {
    if (reply.model!==model || reply.done!==true || reply.done_reason!=='stop' ||
        reply.message.tool_calls?.length || reply.message.function_call || remote(reply)) throw Error();
    const data=JSON.parse(reply.message.content);
    if (!data || typeof data!=='object' || Array.isArray(data)) throw Error();
    if (schema.required?.some(key=>!Object.hasOwn(data,key))) throw Error();
    for (const [key,value] of Object.entries(data)) {
      const field=schema.properties[key];
      if (!Object.hasOwn(schema.properties,key) || !matches(field,value)) throw Error();
    }
    return data;
  } catch { throw Error('O modelo Ollama não retornou o JSON estruturado da consulta auxiliar.'); }
}
module.exports={local,checkSelection,provider,providerArgs,check,catalog,chat};
