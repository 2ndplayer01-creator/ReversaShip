const path = require('node:path');
const { JsonRpc, desktopDockerHost, prepareWindowsPython } = require('./process.cjs');
const { login, identityOf } = require('./account-login.cjs');
const { profileEnvironment, loginNeeded } = require('./codex-profile.cjs');
const { codexBinary } = require('./codex-runtime.cjs');
const { isApproval, askApproval } = require('./codex-approvals.cjs');
const { projectFiles, legacyEditInstructions, readProject } = require('./projects.cjs');
const { lookup } = require('./reversa-guidance.cjs');
const { observe, observerInput } = require('./interpreter/semantic.cjs');
const { outcome, TurnMessages } = require('./interpreter/turn-messages.cjs');
const { version } = require('../package.json');
const ollama = require('./ollama.cjs');

const effortLabels = { none: 'Sem raciocínio extra', minimal: 'Mínimo', low: 'Baixo', medium: 'Médio', high: 'Alto', xhigh: 'Extra alto', max: 'Máximo' };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const skillName = /^(?:reversa(?:-[a-z0-9-]+)?|impeccable)$/;

const resultSchema = {
  type: 'object', additionalProperties: false, properties: {
    kind: { type: 'string', enum: ['question', 'paused', 'completed', 'message', 'github_push'] },
    title: { type: 'string' }, text: { type: 'string' }
  }, required: ['kind', 'title', 'text']
};
const reporting = 'O ReversaShip exibe a execução sem assumir o fluxo. Siga as skills originais do Reversa. ' +
  'Ao precisar da pessoa, apresente as opções reais naquele momento. Continue a usar os arquivos nativos do Reversa. ' +
  'Use kind question quando aguardar resposta; paused depois de guardar um trabalho solicitado; completed quando a entrega inteira deste pedido estiver concluída; message nos demais casos. ' +
  'Se precisar publicar commits no remoto GitHub do projeto, use kind github_push e descreva a finalidade em text. O ReversaShip pede autorização e usa a conta selecionada. Não execute git push diretamente.';
// Session preference only. No extra conversation turn or change to Reversa's skills.
function documentationPolicy(folder) {
  return ' Ao documentar o projeto, mantenha uma única documentação na pasta de saída do Reversa' +
    (folder ? ' (' + JSON.stringify(folder) + ')' : '') +
    '. Ao revisar ou aprofundar, atualize no mesmo lugar, preserve respostas e decisões e guarde a anterior apenas em backup. ' +
    'Não crie uma extração paralela. Antes de concluir, valide o nível, os arquivos e os pontos de retomada dessa documentação.';
}
const structuredInstruction = '\nUse as ferramentas necessárias antes de responder. A resposta final deve conter apenas um objeto JSON válido, sem Markdown ou texto ao redor. Escreva toda a mensagem destinada à pessoa no campo text. Siga este esquema na resposta final.\n' + JSON.stringify(resultSchema);
function validLocalResult(value) {
  return Object.keys(value).length===resultSchema.required.length &&
    resultSchema.required.every(key=>Object.hasOwn(value,key) && typeof value[key]==='string') &&
    resultSchema.properties.kind.enum.includes(value.kind);
}
const { updateTool } = require('./work-update.cjs');
const stageTool = {
  name: 'reversaship_etapa', description: 'Informe uma etapa real do Reversa em início ou fim. Use antes de começar um especialista e ao entregar a etapa.',
  inputSchema: {
    type: 'object', additionalProperties: false, properties: {
      agent: { type: 'string' }, title: { type: 'string' }, detail: { type: 'string' }, state: { type: 'string', enum: ['start', 'done'] }
    }, required: ['agent', 'title', 'detail', 'state']
  }
};
const filesTool = {
  name: 'reversaship_arquivos',
  description: 'Alternativa para listar, ler e gravar texto quando o executor local do Codex estiver indisponível por falha técnica. Use caminho relativo, "." para listar a raiz e text vazio para leitura. As gravações seguem a política do Reversa. Respeite recusas e aprovações pendentes.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    operation: { type: 'string', enum: ['list', 'read', 'write'] }, file: { type: 'string' }, text: { type: 'string' }
  }, required: ['operation', 'file', 'text'] }
};


function taskText(request) {
  const entry = request.entry;
  if (entry?.type==='custom') {
    const prompt=request.options?.prompt;
    if (entry.skill || typeof prompt!=='string' || !prompt.trim()) throw Error('Escreva um pedido antes de enviar.');
    return prompt;
  }
  if (!skillName.test(entry?.skill || '')) throw Error('Comando Reversa inválido.');
  if (entry.skill==='reversa-reviewer') return 'reversa-reviewer\nRevise a documentação atual seguindo a skill original, incluindo a verificação de disponibilidade e consentimento do passo 0.\n' + questionPolicy(request.questionMode);
  const invocation = [entry.skill, ...(entry.args || [])].join(' ');
  const options = Object.fromEntries(Object.entries(request.options || {}).filter(([, value]) => value !== '' && value != null));
  return invocation + '\n' +
    (Object.keys(options).length ? 'Opções fornecidas pela pessoa na interface: ' + JSON.stringify(options) + '.\n' : '') +
    questionPolicy(request.questionMode);
}

function questionPolicy(mode) {
  return mode === 'file'
    ? 'Reúna perguntas para o final quando a skill permitir, preservando aprovações obrigatórias.'
    : 'Faça as perguntas previstas pela skill no momento em que surgirem.';
}

function speedOptions(model) {
  const tiers = model.serviceTiers ?? (model.additionalSpeedTiers || []).map(name=>({id:name==='fast'?'priority':name,name}));
  const choices = new Map([['default',{id:'default',label:'Padrão'}]]);
  for (const {id,name,description} of tiers) {
    if (typeof id!=='string' || !id.trim() || choices.has(id)) continue;
    const label = ({fast:'Rápida',ultrafast:'Ultrarrápida',priority:'Rápida'})[String(name||id).toLowerCase()] || name || id;
    choices.set(id,{id,label,description});
  }
  return [...choices.values()];
}

class Codex {
  constructor(project, signals, account, workspace) {
    Object.assign(this, { project, signals, account, workspace });
  }

  get closed() { return this.rpc?.closed === true; }

  async connect() {
    const env = await profileEnvironment(this.workspace, this.account);
    for (const key of Object.keys(env)) {
      if (desktopDockerHost && ['DOCKER_CONTEXT', 'DOCKER_HOST'].includes(key.toUpperCase())) delete env[key];
    }
    if (desktopDockerHost) env.DOCKER_HOST = desktopDockerHost;
    await prepareWindowsPython(env);
    const sandboxPreference = process.platform === 'win32' ? ['-c', 'features.prefer_mxc=true'] : [];
    if (this.local) {
      for (const key of Object.keys(env)) if (/^(?:OPENAI_|OLLAMA_|HTTP_PROXY$|HTTPS_PROXY$|ALL_PROXY$)/i.test(key)) delete env[key];
      env.NO_PROXY='127.0.0.1,localhost';
      sandboxPreference.push(...ollama.providerArgs);
    }
    this.rpc = new JsonRpc(await codexBinary(), [...sandboxPreference, 'app-server', '--listen', 'stdio://'], {
      cwd: this.project.folder, env
    });
    this.rpc.onEvent = (method, message) => this.event(method, message);
    this.rpc.onRequest = (method, message) => this.serverRequest(method, message);
    this.rpc.onClose = error => { if (this.pending) this.finish(error); };
    await this.rpc.call('initialize', { clientInfo: { name: 'reversaship_desktop', version },
      capabilities: { experimentalApi: true } });
    this.rpc.send({ method: 'initialized' });
  }

  async accountInfo() {
    return (await this.rpc.call('account/read', { refreshToken: false }))?.account;
  }

  login(open,signal) { return login(this,open,undefined,signal); }

  async requireAccount() {
    if (!identityOf(await this.accountInfo(),this.account?.identity)) throw Error(loginNeeded);
  }

  async catalog() {
    await this.requireAccount();
    const models = [];
    const seen = new Set();
    let cursor;
    do {
      const result = await this.rpc.call('model/list', { limit: 50, ...(cursor ? { cursor } : {}) });
      models.push(...(result?.data || []));
      cursor = result?.nextCursor;
      if (cursor && seen.has(cursor)) throw Error('O Codex repetiu uma página do catálogo. Recarregue os modelos.');
      if (cursor) seen.add(cursor);
    } while (cursor);
    return models.filter(model => !model.hidden).map(model => ({ id: model.model || model.id, label: model.displayName,
      speeds:speedOptions(model), defaultServiceTier:model.defaultServiceTier,
      efforts: (model.supportedReasoningEfforts || []).map(option => ({ id: option.reasoningEffort, label: effortLabels[option.reasoningEffort] || option.reasoningEffort })) }));
  }

  async start(config, previous, context = {}) {
    await this.requireAccount();
    const readiness = process.platform === 'win32'
      ? await this.rpc.call('windowsSandbox/readiness', null, 3000).catch(() => null)
      : null;
    const fileTools = this.local ? ' Use reversaship_arquivos para operações de arquivos. Não execute comandos.' : readiness?.status === 'updateRequired'
      ? ' O Codex informou que o sandbox do Windows precisa de atualização. Use reversaship_arquivos para ler e gravar neste trabalho. Informe a indisponibilidade se alguma etapa exigir executar comandos.'
      : ' Use as ferramentas nativas do Codex para listar, ler, editar e testar enquanto o executor local estiver disponível.' +
        ' Se o executor local falhar por indisponibilidade técnica, use reversaship_arquivos para as leituras e gravações do restante desse trabalho. Isso inclui documentação e arquivos de retomada. Evite repetir a tentativa nativa enquanto a falha persistir.';
    const developerInstructions = reporting + (context.handoff || '') + documentationPolicy(context.outputFolder) +
      (context.custom ? ' Este é um pedido personalizado. Use as skills originais do Reversa adequadas ao pedido neste projeto. Leia as instruções delas antes de agir. Se precisar esclarecer o objetivo, pergunte à pessoa. Não inicie uma extração por padrão. ' +
        questionPolicy(context.questionMode) +
        ' Para corrigir código ou implementar uma função, confira antes se a documentação está completa. Se faltar documentação, explique o pré-requisito e aguarde.' : '') +
      ' Use reversaship_etapa para informar início e fim de cada especialista real. Informe o nome exato da skill, como reversa-scout. Só reporte uma etapa que esteja executando.' +
      fileTools +
      ' Respeite recusas de acesso e aprovações pendentes. Confira o estado do arquivo antes de repetir uma gravação que possa ter sido executada.' +
      ' Desenvolva e teste no workspace local. Use .reversaship/compose.yaml quando disponível. Projetos mais antigos podem usar .reversaship-local/compose.yaml. Se a pessoa pedir uma atualização de servidor, use exclusivamente reversaship_atualizacao. O ReversaShip executa o procedimento cadastrado e recolhe cada autorização. Não acesse SSH diretamente, não invente comprovantes nem altere a receita para liberar a operação. Se a ferramenta não estiver disponível ou o app bloquear, explique o motivo e pare.' +
      '\n\nSiga a política nativa do Reversa também ao usar as ferramentas do Codex. Preserve as aprovações que a skill em execução exige.\n\n' +
      await legacyEditInstructions() + (this.local ? structuredInstruction : '');
    const result = await this.rpc.call(previous ? 'thread/resume' : 'thread/start', {
      ...(previous ? {threadId:previous} : {
        cwd:this.project.folder, sandbox:'workspace-write', approvalPolicy:'on-request',
        ...(config?.model ? {model:config.model,allowProviderModelFallback:false} : {}),
        dynamicTools:[stageTool,filesTool,...(this.local && this.settings ? [testTool] : []),
          ...(this.project.production && this.signals.update ? [updateTool] : [])]
      }),
      ...(!previous || config?.approvalsReviewer ? {approvalsReviewer:config?.approvalsReviewer==='user'?'user':'auto_review'} : {}),
      ...(config?.serviceTier ? {serviceTier:config.serviceTier} : {}), developerInstructions,
      ...(this.local ? {modelProvider:ollama.provider,model:config.model,allowProviderModelFallback:false,
        cwd:this.project.folder,sandbox:'workspace-write',approvalPolicy:'on-request',approvalsReviewer:'user'} : {})
    });
    if (this.local && (result.modelProvider!==ollama.provider || result.model!==config.model ||
        previous && result.thread.id!==previous)) throw Error('O Codex não confirmou o modelo ou a sessão do Ollama local.');
    if (config?.serviceTier && result.serviceTier !== undefined && (result.serviceTier || 'default') !== config.serviceTier) {
      throw Error('O Codex não confirmou a velocidade escolhida. Recarregue os modelos na Casa de máquinas.');
    }
    this.session = result.thread.id;
    return this.session;
  }

  suggest(input,config,signal) { return suggest.call(this,input,config,signal); }

  async turn({ text, entry, config, onDispatch, onProgress, control, images = [] }) {
    await this.requireAccount();
    const params = { threadId: this.session, input: [{ type: 'text', text }] };
    // Ollama applies the grammar to tool calls too. Validate the final object
    // locally, before TurnMessages can normalize missing or extra fields.
    if (!this.local) params.outputSchema=resultSchema;
    for (const image of images) params.input.push({ type: 'localImage', path: image });
    if (config?.reasoningEffort) params.effort = config.reasoningEffort;
    if (config?.serviceTier) params.serviceTier = config.serviceTier;
    if (entry?.skill) params.input.push({ type: 'skill', name: entry.skill,
      path: path.join(this.project.folder, '.agents', 'skills', entry.skill, 'SKILL.md') });
    control?.check();
    if (onDispatch) await onDispatch();
    return new Promise((resolve, reject) => {
      const messages=new TurnMessages(this.signals.message,this.local ? validLocalResult : undefined);
      const pending = this.pending = { resolve, reject, onProgress, messages, control, early:[] };
      pending.ready = this.rpc.call('turn/start', params).then(reply => {
        if (this.pending !== pending) return;
        pending.id = reply?.turn?.id;
        const queued = pending.early;
        delete pending.early;
        for (const [method,data] of queued) this.event(method,data);
      }).catch(error => { if (this.pending===pending) this.finish(error); });
      control?.attach(async () => {
        pending.test?.abort();
        await pending.ready;
        if (this.pending!==pending) return;
        if (!pending.id) throw Error('O Codex ainda não identificou o turno. Tente interromper novamente.');
        // App Server can acknowledge turn/start before the turn is interruptible.
        // Retry only that race, always with the exact original turn and thread.
        const target={threadId:this.session,turnId:pending.id};
        for (const wait of [0,100,250,500,1000,1500,2000]) {
          if (wait) await sleep(wait);
          if (this.pending!==pending) return;
          try { return await this.rpc.call('turn/interrupt',target); }
          catch (error) {
            if (this.pending!==pending) return;
            if (!/no active turn to interrupt/i.test(error.message)) throw error;
          }
        }
        throw Error('O Codex ainda não confirmou o início do turno. Tente interromper novamente.');
      });
    });
  }

  finish(error,turn) {
    const pending = this.pending;
    if (!pending) return;
    if (pending.test) {
      pending.test.abort();
      error ??= Error('Turno encerrado durante a verificação.');
    }
    this.pending = null;
    try {
      const result=pending.messages.finish(turn,!!error,pending.id);
      if (error) pending.reject(error);
      else pending.resolve(result);
    } catch (e) { pending.reject(error || e); }
  }

  event(method, data) {
    const pending=this.pending;
    if (!pending || (data.threadId && data.threadId!==this.session)) return;
    const review = method==='item/autoApprovalReview/completed' || method==='guardianWarning';
    const final = method==='turn/completed' || method==='item/completed' && data.item?.type==='agentMessage';
    if (!final && !review && (!pending.onProgress || !['turn/plan/updated','item/started','item/completed'].includes(method))) return;
    // Notifications can arrive before the response to turn/start, even on a resumed thread.
    if (pending.early) { pending.early.push([method,data]); return; }
    if (pending.id && [data.turnId,data.turn?.id].some(id=>id && id!==pending.id)) return;
    if (review) {
      if (method==='guardianWarning') {
        if (data.message && !data.message.startsWith('Automatic approval review ')) this.signals.message?.(data.message,'commentary');
        return;
      }
      const label = {approved:'Operação autorizada',denied:'Operação recusada',timedOut:'Tempo de revisão esgotado',aborted:'Revisão interrompida'}[data.review?.status];
      if (label) this.signals.message?.(label+' pela revisão automática do Codex.' +
        (data.review.status==='denied' && data.review.rationale ? '\n'+data.review.rationale : ''),'commentary');
      return;
    }
    if (!final) {
      if (pending.id && data.turnId===pending.id) {
        // Optional observations must never interrupt delivery of the actual result.
        try { pending.onProgress(method,data); } catch {}
      }
      return;
    }
    if (method==='item/completed') pending.messages.add(data.item);
    else if (data.turn?.status==='interrupted') this.finish(Object.assign(Error('A execução foi interrompida pelo Codex.'),{code:'TURN_INTERRUPTED'}),data.turn);
    else this.finish(data.turn?.status==='completed' ? null :
      Error(data.turn?.error?.message || 'A execução do Codex foi interrompida.'),data.turn);
  }

  async serverRequest(method, data) {
    if ((data.threadId || data.conversationId) && (data.threadId || data.conversationId) !== this.session) throw Error('A solicitação pertence a outra sessão.');
    if (data.turnId) {
      const current=this.pending;
      if (current?.ready) await current.ready;
      if (!current || current!==this.pending || current.id && current.id!==data.turnId) {
        throw Error('A solicitação pertence a outro turno.');
      }
    }
    if (method === 'item/tool/call' && data.tool === updateTool.name) {
      if (!this.project.production || !this.signals.update || !this.session || data.threadId!==this.session ||
          !this.pending?.id || data.turnId!==this.pending.id || !data.callId) throw Error('Pedido fora da tarefa atual.');
      try {
        const text = await this.signals.update(data.arguments);
        return {success:true,contentItems:[{type:'inputText',text}]};
      } catch {
        return {success:false,contentItems:[{type:'inputText',text:'Confira o estado da atualização no ReversaShip. Não repita a operação.'}]};
      }
    }
    if (method === 'item/tool/call' && data.tool === stageTool.name) {
      const stage = data.arguments || {};
      if (!skillName.test(stage.agent || '')) throw Error('Especialista desconhecido.');
      this.signals.stage(stage);
      return { success: true, contentItems: [{ type: 'inputText', text: 'Etapa exibida no ReversaShip.' }] };
    }
    if (method === 'item/tool/call' && data.tool === filesTool.name) {
      try {
        const text = await projectFiles(this.project, data.arguments || {});
        return { success: true, contentItems: [{ type: 'inputText', text }] };
      } catch (error) {
        return { success: false, contentItems: [{ type: 'inputText', text: error.message }] };
      }
    }
    if (method === 'item/tool/requestUserInput') {
      const fields = data.questions.map(item => {
        const label=item.question || item.header;
        const field={id:item.id,label,type:'text'};
        if (item.header && item.header!==label) field.header=item.header;
        if (item.options?.length) {
          field.type='choice';
          field.options=item.options.map(({label})=>({value:label,label}));
          if (item.options.some(option=>option.description)) {
            field.descriptions=item.options.map(option=>typeof option.description==='string'?option.description:'');
          }
        }
        return field;
      });
      const answer = await this.signals.ask('O Reversa precisa de uma resposta', '', fields);
      const answers=fields.filter(f=>Object.hasOwn(answer,f.id)).map(({id})=>[id,{answers:[].concat(answer[id])}]);
      return {answers:Object.fromEntries(answers)};
    }
    if (isApproval(method)) return askApproval(this.signals.ask,method,data);
    throw Error('O Codex fez um pedido ainda indisponível nesta integração.');
  }

  close() { this.pending?.test?.abort(); this.rpc?.close(); }
}

class Ollama extends Codex {
  get local() { return true; }
  async requireAccount() {
    if (this.account!==ollama.local) throw Error('Selecione Ollama local no projeto.');
  }
  async start(config,previous,context) {
    ollama.checkSelection(config);
    if (config.acct!==ollama.local.id) throw Error('Selecione Ollama local no projeto.');
    await ollama.check(config.model,true);
    this.model=config.model;
    this.settings=this.signals.testGuard && this.signals.ask && config.approvalsReviewer==='user'
      ? Object.freeze({acct:config.acct,provider:config.provider,model:config.model}) : null;
    return super.start({...config,serviceTier:null,approvalsReviewer:'user'},previous,context);
  }
  async serverRequest(method,data) {
    const pending=this.pending;
    if (pending?.test) throw Error('Já existe uma verificação em andamento.');
    if (method!=='item/tool/call' || data.tool!==testTool.name) {
      if (!pending) return super.serverRequest(method,data);
      pending.requests=(pending.requests||0)+1;
      try { return await super.serverRequest(method,data); }
      finally { pending.requests--; }
    }
    if (pending?.ready) await pending.ready;
    const check=()=>{
      if (!this.settings || this.closed || this.account!==ollama.local ||
          !this.session || this.session!==data.threadId || !pending?.id || pending!==this.pending ||
          pending.id!==data.turnId || pending.requests || typeof data.callId!=='string' || !data.callId)
        throw Error('Pedido fora da tarefa atual.');
    };
    check();
    if (!matches(testTool.inputSchema,data.arguments) || pending.test || pending.testCalls?.has(data.callId))
      throw Error('Pedido de teste inválido ou repetido.');
    (pending.testCalls ??= new Set()).add(data.callId);
    const controller=pending.test=new AbortController();
    try {
      const text=await runRevision(this,controller.signal,check);
      return {success:true,contentItems:[{type:'inputText',text}]};
    } catch (error) {
      if (error.code==='TURN_INTERRUPTED' && !controller.signal.aborted && pending===this.pending) {
        const control=pending.control;
        if (control) await control.request(control.sequence);
      }
      return {success:false,contentItems:[{type:'inputText',text:testFailure(error)}]};
    } finally { delete pending.test; }
  }
  async turn(options) {
    ollama.checkSelection(options.config);
    if(options.config.acct!==ollama.local.id)throw Error('Confira a conta do Ollama local.');
    const caps=await ollama.check(this.model,true);
    if (options.config.model!==this.model) throw Error('O modelo local mudou. Inicie outra tarefa.');
    if (options.images?.length && !caps.includes('vision')) throw Error('Este modelo Ollama não suporta imagens.');
    const result=await super.turn({...options,config:{model:this.model}}).catch(error=>{
      if (error.code) throw error;
      throw Error('Falha do Codex com Ollama local. Confira o serviço e o suporte a Responses e ferramentas. '+error.message);
    });
    if (!['json','fenced'].includes(result.source.format)) throw Error('O modelo Ollama não devolveu um resultado estruturado para a tarefa.');
    return result;
  }
}
async function suggest(input, config, signal) {
    if (!skillName.test(input.skill) || signal.aborted) return null;
    const source = await readProject(this.project, '.agents/skills/' + input.skill + '/SKILL.md');
    const data = observerInput(input.text, input.skill, source || '');
    if (data) Object.assign(data, lookup(input.metadata ?? { origin:input.skill }));
    return observe({ workspace:this.workspace, binary: ['anthropic','openrouter'].includes(config.account.provider)?undefined:await codexBinary(), account: config.account, model: config.model, effort: config.effort, serviceTier:config.serviceTier,
      input: data, signal });
  }

const {ApiSession,testTool,runRevision,testFailure,matches}=require('./api-session.cjs');
const driverFor = { anthropic:ApiSession, openrouter:ApiSession, openai: Codex, ollama: Ollama, google: require('./antigravity.cjs').Antigravity };
module.exports = { stageTool,filesTool,updateTool,reporting,documentationPolicy,suggest,driverFor, codexBinary, taskText, outcome, questionPolicy };
