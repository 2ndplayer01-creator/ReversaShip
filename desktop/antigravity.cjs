const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {discover,antigravity,incompatible} = require('./antigravity-cli.cjs');
const projectFiles = require('./projects.cjs');
const {outcome} = require('./interpreter/turn-messages.cjs');

function failure(error) {
  const remote = error.remote;
  if (!remote) return Error('Conexão ACP com o Antigravity indisponível. '+error.message);
  // Only surface the ACP diagnostic, never the RPC payload or process output.
  const code = Number.isInteger(remote.code) ? remote.code : undefined;
  const reason = remote.data?.code;
  const detail = [...new Set([remote.message,typeof reason==='number'?String(reason):reason,remote.data?.message].filter(m=>typeof m==='string' && m.trim()))]
    .join(' · ').replace(/Bearer\s+\S+|(?:api[_-]?key|access_token|refresh_token)\s*[:=]\s*\S+/gi,'[oculto]').slice(0,1000);
  const hint = code===-32000 ? ' Faça login no Antigravity e tente novamente.' :
    code===-32002 ? ' A conversa não foi encontrada. Nenhuma sessão substituta foi aberta.' : '';
  return Object.assign(Error('Antigravity ACP'+(code===undefined?'':' ('+code+')')+' · '+
    (detail || 'Operação indisponível.')+hint),{code});
}

function option(data,key) {
  if (!Array.isArray(data?.configOptions)) return;
  const matches = data.configOptions.filter(o=>o && (o.id===key || o.category===key));
  const [item] = matches;
  if (matches.length===1 && item.type==='select' && typeof item.id==='string' && item.id) return item;
}

function choices(item) {
  if (!Array.isArray(item?.options)) return [];
  return item.options.flatMap(o=>Array.isArray(o?.options)?o.options:[o])
    .filter(o=>typeof o?.value==='string' && o.value)
    .map(o=>({id:o.value,label:o.name || o.value}));
}

function models(data) {
  const config = option(data,'model');
  if (!config) throw Error('O Antigravity não anunciou uma opção ACP para confirmar o modelo nesta sessão.');
  return choices(config);
}

function confirmModel(data,id,configId) {
  const model = option(data,'model');
  if (!model || model.id!==configId || model.currentValue!==id || !models(data).some(m=>m.id===id)) {
    throw Error('O Antigravity não confirmou o modelo '+id+'. Valor informado: '+(model?.currentValue || 'ausente')+'.');
  }
}

function confirmSelection(data,selection) {
  confirmModel(data,selection.model,selection.configId);
  if (option(data,'mode')?.currentValue!=='default') throw Error('O Antigravity não confirmou o modo de aprovação padrão.');
  if (selection.effort && option(data,'thought_level')?.currentValue!==selection.effort)
    throw Error('O Antigravity não confirmou o nível de raciocínio selecionado.');
}

async function guard(home,folder) {
  for (const file of [path.join(home,'.gemini','config','hooks.json'),path.join(folder,'.agents','hooks.json')]) {
    try { await fs.lstat(file); }
    catch (err) { if (err.code==='ENOENT') continue; throw err; }
    throw Error('O Antigravity executaria hooks externos às aprovações desta tarefa. Confira os hooks da CLI.');
  }
}

class Antigravity {
  constructor(project,signals,account,workspace,client=discover) {
    Object.assign(this,{project,signals,account,client});
  }
  get closed() { return this.ended || this.rpc?.closed; }
  close() { this.ended=true; this.rpc?.close(); }
  async call(method,params,timeout) {
    try { return await this.rpc.call(method,params,timeout); }
    catch (error) {
      const diagnostic = failure(error);
      if (method==='session/prompt' && !error.remote && error.executorDisconnected===true)
        diagnostic.executorDisconnected = true;
      throw diagnostic;
    }
  }
  async connect() {
    if (this.account?.id!==antigravity.id || this.account.provider!=='google') throw Error('Escolha Google com a conta gerida pelo Antigravity.');
    this.cli = await this.client();
    await guard(this.cli.home,this.project.folder);
    this.rpc = this.cli.open();
    this.rpc.onRequest = (method,data)=>this.permission(method,data);
    this.rpc.onEvent = (method,data)=>this.update(method,data);
    const init = await this.call('initialize',{protocolVersion:1,clientCapabilities:{},clientInfo:{name:'reversaship',version:'1'}});
    if (init.protocolVersion!==1) throw Error(incompatible);
    this.load = init.agentCapabilities?.loadSession===true;
  }
  async session(cwd,previous) {
    if (previous!=null && (typeof previous!=='string' || !previous.trim())) throw Error('Conversa do Antigravity inválida.');
    if (previous && !this.load) throw Error('Esta versão do Antigravity não permite retomar a conversa.');
    const data = await this.call(previous?'session/load':'session/new',{cwd,mcpServers:[],...(previous?{sessionId:previous}:{})});
    if (previous && data?.sessionId!==undefined && data.sessionId!==previous) throw Error('A conversa do Antigravity mudou.');
    this.id = previous || data?.sessionId;
    if (typeof this.id!=='string' || !this.id) throw Error(incompatible);
    return data;
  }
  async catalog(selected) {
    const temp = await fs.mkdtemp(path.join(os.tmpdir(),'reversaship-agy-'));
    try {
      const data = await this.session(temp);
      const catalog = models(data);
      if (selected!=null) {
        const model = catalog.find(m=>m.id===selected);
        if (!model) throw Error('Modelo indisponível no Antigravity. Recarregue o catálogo.');
        const active = await this.choose(data,'model',selected);
        model.efforts = choices(option(active,'thought_level'));
      }
      return catalog;
    }
    finally { await fs.rmdir(temp).catch(()=>{}); }
  }
  async choose(data,key,value) {
    const config = option(data,key);
    const label = {model:'modelo',mode:'modo de aprovação',thought_level:'nível de raciocínio'}[key];
    if (!config || !choices(config).some(o=>o.id===value))
      throw Error('Opção de '+label+' indisponível no Antigravity ('+value+'). Confira a seleção.');
    if (key!=='model' && config.currentValue===value) return data;
    const result = await this.call('session/set_config_option',{sessionId:this.id,configId:config.id,value});
    if (result?.sessionId!==undefined && result.sessionId!==this.id) throw Error('A conversa do Antigravity mudou.');
    if (key==='model') confirmModel(result,value,config.id);
    else if (option(result,key)?.currentValue!==value) throw Error('O Antigravity não confirmou o '+label+'.');
    return result;
  }
  async applySelection(data,selection) {
    // The server can send session/update before the setter response arrives.
    this.applying = {...selection,effort:undefined};
    try {
      let active = await this.choose(data,'model',selection.model);
      if (this.changed) throw Error(this.changed);
      this.applying = selection;
      if (selection.effort) active = await this.choose(active,'thought_level',selection.effort);
      if (this.changed) throw Error(this.changed);
      confirmSelection(active,selection);
      this.options = active.configOptions;
      this.selection = selection;
    } finally {
      this.applying = null;
    }
  }
  async start(config,previous) {
    this.selection = null;
    if (config.acct!==antigravity.id || config.provider!=null && config.provider!=='google')
      throw Error('A seleção não corresponde ao Antigravity.');
    const data = await this.session(this.project.folder,previous);
    if (!models(data).some(m=>m.id===config.model))
      throw Error('Modelo indisponível no Antigravity ('+config.model+'). Confira a seleção.');
    const safe = await this.choose(data,'mode','default');
    const selection = {model:config.model,effort:config.reasoningEffort,sessionId:this.id,configId:option(safe,'model')?.id};
    await this.applySelection(safe,selection);
    this.fresh = true;
    return this.id;
  }
  checkSelection(config) {
    if (this.changed) throw Error(this.changed);
    const selected = this.selection;
    if (!selected || this.closed || selected.sessionId!==this.id) throw Error('Sessão sem modelo confirmado pelo Antigravity.');
    if (config && (config.acct!==antigravity.id || config.provider!=null && config.provider!=='google' ||
        config.model!==selected.model || config.reasoningEffort!==selected.effort))
      throw Error('A seleção mudou. Retome a conversa do Antigravity com o modelo e o nível originais.');
    confirmSelection({configOptions:this.options},selected);
  }
  async permission(method,data) {
    const denied = {outcome:{outcome:'cancelled'}};
    const turn = this.pending;
    if (method!=='session/request_permission' || !turn || data.sessionId!==this.id || turn.cancelled) return denied;
    const tool = data.toolCall || {};
    if (!['read','search','edit'].includes(tool.kind)) return denied;
    const allowed = data.options?.find(o=>o.kind==='allow_once');
    if (!allowed) return denied;
    const paths = [...new Set([...(tool.locations||[]).map(l=>l.path),
      ...(tool.content||[]).filter(c=>c.type==='diff').map(c=>c.path)])];
    if (!paths.length) return denied;
    const check = async()=>{
      for (const file of paths) {
        const relative = path.relative(this.project.folder,path.resolve(this.project.folder,file));
        if (!relative || /^\.reversa[\\/]reversa-config\.json$/i.test(relative) ||
            /^(\.agents[\\/]hooks\.json|\.gemini[\\/])/i.test(relative)) throw Error();
        const target = await projectFiles.localProjectFile(this.project.folder,relative,tool.kind==='edit');
        if (tool.kind==='edit') await projectFiles.checkReversaWrite(this.project.folder,target);
      }
    };
    try {
      await check();
      const answer = await this.signals.ask('Permitir esta operação do Antigravity?', [tool.title,...paths].join('\n'),
        [{id:'decision',label:'Decisão',type:'choice',approval:true,options:[
          {value:'deny',label:'Recusar'},{value:'once',label:'Permitir uma vez'}]}]);
      if (answer?.decision!=='once' || turn!==this.pending || turn.cancelled) return denied;
      await check();
      if (turn!==this.pending || turn.cancelled) return denied;
      return {outcome:{outcome:'selected',optionId:allowed.optionId}};
    } catch { return denied; }
  }
  cancel(turn) {
    if (this.pending!==turn || turn.cancelled) return;
    this.rpc.send({method:'session/cancel',params:{sessionId:this.id}});
    turn.cancelled=true;
    turn.timer=setTimeout(()=>this.close(),10000);
  }
  update(method,{sessionId,update:u}) {
    if (method!=='session/update' || sessionId!==this.id || !u) return;
    const turn = this.pending;
    const selected = this.applying || this.selection;
    if (selected && !this.changed && (u.sessionUpdate==='config_option_update' || u.sessionUpdate==='current_mode_update')) {
      try {
        if (u.sessionUpdate==='current_mode_update') {
          if (u.currentModeId!=='default') throw Error('O Antigravity mudou o modo de aprovação.');
        } else {
          confirmSelection(u,selected);
          this.options = u.configOptions;
        }
      } catch (error) {
        this.changed = error.message;
        this.signals.message?.(this.changed);
        if (turn) this.cancel(turn);
      }
    }
    if (!turn || turn.cancelled) return;
    if (u.sessionUpdate==='agent_message_chunk' && u.content?.type==='text') turn.text+=u.content.text;
    if (u.sessionUpdate==='tool_call' || u.sessionUpdate==='tool_call_update') {
      this.signals.message?.('Antigravity · '+(u.title || u.status || 'Operação em curso'));
    }
    if (u.sessionUpdate==='plan') {
      const step = u.entries?.find(e=>e.status==='in_progress');
      if (step) this.signals.message?.(step.content);
    }
  }
  async turn({text,images,control,onDispatch,entry,config}) {
    this.checkSelection(config);
    if (images?.length) throw Error('Este cliente ACP ainda não encaminha imagens. Envie apenas texto.');
    const instructions = ['Siga AGENTS.md e as aprovações do Reversa. Não execute push, SSH ou atualizações de servidor.',
      'Não acesse credenciais, não delegue a outros provedores nem altere configurações da CLI. Mantenha a documentação única em _reversa_sdd.',
      entry?.skill ? 'Leia .agents/skills/'+entry.skill+'/SKILL.md antes de iniciar.' : 'Use as skills originais pertinentes. Não inicie descoberta por padrão.',
      'Responda em JSON com kind (completed, question, paused ou message), title e text. Informe qualquer operação impedida.',
      await projectFiles.legacyEditInstructions()].join('\n');
    await this.cli.verify();
    await guard(this.cli.home,this.project.folder);
    control?.check();
    if (this.changed) throw Error(this.changed);
    // start already applied the selection on new/load. Reconfirm for a reused live session.
    if (!this.fresh) await this.applySelection({configOptions:this.options},this.selection);
    this.fresh = false;
    this.checkSelection(config);
    control?.check();
    await onDispatch?.();
    control?.check();
    this.checkSelection(config);
    const turn = this.pending = {text:''};
    control?.attach(()=>this.cancel(turn));
    try {
      const result = await this.call('session/prompt',{sessionId:this.id,prompt:[{type:'text',text:instructions+'\n\n'+text}]},3600000);
      if (this.changed) throw Error(this.changed);
      if (result.stopReason==='cancelled') throw Object.assign(Error('Interrompido pelo Antigravity.'),{code:'TURN_INTERRUPTED'});
      if (result.stopReason!=='end_turn' || !turn.text.trim()) throw Error('O Antigravity encerrou o turno sem uma resposta completa.');
      return outcome(turn.text);
    } finally {
      clearTimeout(turn.timer);
      this.pending=null;
    }
  }
}

module.exports = {Antigravity,models,failure};
