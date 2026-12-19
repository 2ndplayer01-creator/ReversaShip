'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash, randomUUID, timingSafeEqual } = require('node:crypto');
const { version } = require('../package.json');
const { createTaskCatalog, taskState, answerHelpTarget } = require('./mcp-handoff.cjs');
const {routeFor,availableFlows,flowIds,depthOptions,layoutOptions} = require('./mcp-flows.cjs');

const LOOPBACK = '127.0.0.1';
const MAX_BODY = 16 * 1024;
const MAX_RUNS = 64;
const safeCall = (value, isError = false) => ({
  structuredContent: value,
  content: [{type:'text',text:JSON.stringify(value)}],
  ...(isError ? {isError:true} : {})
});
const errorResult = message => safeCall({message}, true);
const secretDigest = value => createHash('sha256').update(value).digest();
const canonical = value => process.platform === 'win32' ? value.toLowerCase() : value;

function mcpConfiguration(env) {
  const token = env.REVERSASHIP_MCP_TOKEN;
  // Do not pass the bearer credential to any engine or subprocess started by the app.
  delete env.REVERSASHIP_MCP_TOKEN;
  if (env.REVERSASHIP_MCP !== '1') return null;
  const portText = env.REVERSASHIP_MCP_PORT || '38760';
  const project = env.REVERSASHIP_MCP_PROJECT;
  if (!/^[a-zA-Z0-9_-]{43,128}$/.test(token || '') || !/^\d{1,5}$/.test(portText) ||
      Number(portText) < 1024 || Number(portText) > 65535 || !project || !path.isAbsolute(project)) {
    throw Error('Confira a porta, o token e o caminho absoluto do projeto na configuração do MCP.');
  }
  return { token, port:Number(portText), project };
}

async function allowedProject(projects, allowedFolder) {
  if (!allowedFolder || !Array.isArray(projects)) return null;
  const candidate = (await Promise.all(projects.filter(p => !!p.folder).map(async p => {
    const real = await fs.realpath(p.folder).catch(() => null);
    return real && canonical(real) === canonical(allowedFolder) ? p : null;
  }))).filter(Boolean);
  // Refuse ambiguous bindings rather than taking a similarly labelled project.
  return candidate.length === 1 ? candidate[0] : null;
}

function documentationStatus(job) {
  if (!job) return 'indisponivel';
  if (job.awaitingApproval) return 'aguarda_aprovacao_no_app';
  const closed = new Set(job.answerReceipts?.map(r=>r.question));
  for (let i = job.events.length - 1; i >= 0; i--) {
    const event = job.events[i];
    if (event.type === 'question_closed') closed.add(event.id);
    else if (event.type === 'question' && !closed.has(event.id)) return 'aguarda_resposta_no_app';
    else if (event.type === 'busy') return job.running ? 'em_andamento' : 'sem_resultado_confirmado';
    else if (event.scope === 'work' && ['paused', 'failed', 'blocked', 'completed'].includes(event.type)) {
      return ({paused:'pausado_no_app',failed:'falhou',blocked:'bloqueado',completed:event.documented === true ? 'documentado' : 'sem_resultado_confirmado'})[event.type];
    }
  }
  return job.running ? 'em_andamento' : 'sem_resultado_confirmado';
}

async function startMcp(config, adapter) {
  const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
  const { StreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/streamableHttp.js');
  const { z } = require('zod');
  const allowedFolder = await fs.realpath(config.project);
  if (!(await fs.stat(allowedFolder)).isDirectory()) throw Error('A pasta do projeto MCP é inválida.');
  const runs = new Map();
  const expected = secretDigest('Bearer ' + config.token);
  let pending = false;
  let stopped = false;
  const project = () => allowedProject(adapter.projects(), allowedFolder);
  const readOnly = { readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:false };
  const writes = {readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:true};
  const tasks = createTaskCatalog(adapter);
  const helpTickets = new Map();
  const sameQuestion=(a,b)=>a?.question===b?.question&&a?.sequence===b?.sequence&&a?.field===b?.field;
  function scopedRequest(project,id) {
    const request=adapter.draftStatus?.(id)||runs.get(id);
    return request?.key===project?.key?request:null;
  }
  function currentHelp(request,job){
    if(!adapter.askAnswerHelp||!request?.session)return null;
    const target=answerHelpTarget(job);
    if(!target)return null;
    const key=JSON.stringify([request.session,target.question,target.sequence]);
    if(!helpTickets.has(key)){
      if(helpTickets.size>=256)return null;
      helpTickets.set(key,{target,ticket:randomUUID(),status:'pode_solicitar'});
    }
    const help=helpTickets.get(key);
    return sameQuestion(help.target,target)?help:null;
  }
  const helpStatus=help=>help?{pergunta:help.ticket,status:help.status}:undefined;

  async function dispatch(cancel, route) {
    if (pending) return errorResult('Já há um pedido aguardando no ReversaShip.');
    pending = true;
    try {
      const p = await project();
      if (!p) return errorResult('Abra no ReversaShip a pasta exata configurada para o MCP.');
      if (stopped || cancel.aborted) return errorResult('A conexão MCP foi encerrada.');
      const stillHolds = async () => await authorized().catch(()=>false) && (await project()) === p && !cancel.aborted && !stopped;
      const outcome = route ? await adapter.dispatch(p,route,cancel,stillHolds) :
        await adapter.requestDocumentation(p,cancel,stillHolds);
      if (outcome?.status==='draft') {
        return safeCall({...(outcome.id?{id:outcome.id}:{}),fluxo:route.fluxo,status:'rascunho_aberto',projeto:p.name,
          mensagem:'O fluxo foi aberto na preparação do app. Nenhum executor foi iniciado. Revise e envie no ReversaShip.'});
      }
      if (outcome?.status !== 'started') {
        const reason = {
          declined:'O pedido não foi autorizado no ReversaShip.',
          unavailable:'Abra o projeto autorizado no ReversaShip. Confira se há um trabalho ou rascunho aberto e, para documentar, se há modelo configurado.',
          canceled:'A conexão com o cliente MCP foi encerrada antes de encaminhar.'
        }[outcome?.status];
        return errorResult(reason || 'O ReversaShip não confirmou o encaminhamento. Confira Trabalho no aplicativo.');
      }
      const id = randomUUID();
      runs.set(id,{session:outcome.session,key:p.key});
      if (runs.size > MAX_RUNS) runs.delete(runs.keys().next().value);
      return safeCall({id,status:route ? 'iniciado_no_app' : 'solicitado_no_app',projeto:p.name,
        ...(route ? {fluxo:route.fluxo} : {}),
        mensagem:'O ReversaShip recebeu a documentação. Consulte o status e responda as decisões no aplicativo.'});
    } catch { return errorResult('O ReversaShip não confirmou o encaminhamento. Confira Trabalho no aplicativo.'); }
    finally { pending = false; }
  }

  function protocol() {
    const cancellation=extra=>AbortSignal.any([extra.signal,extra.authInfo.signal]);
    const mcp = new McpServer({name:'reversaship', version});
    mcp.registerTool('reversaship_projeto', {
      description:'Mostra o nome do único projeto que o proprietário autorizou para esta conexão local. Não retorna caminhos ou arquivos.',
      inputSchema:z.strictObject({}), annotations:readOnly
    }, async () => {
      const p = await project();
      return p ? safeCall({projeto:p.name}) : errorResult('Abra no ReversaShip a pasta exata configurada para o MCP.');
    });
    mcp.registerTool('reversaship_fluxos', {
      description:'Descobre as rotas nativas permitidas e as opções estruturadas. Iniciar e preparar rascunho são operações diferentes.',
      inputSchema:z.strictObject({}),annotations:readOnly
    }, async () => safeCall({fluxos:availableFlows()}));
    mcp.registerTool('reversaship_encaminhar', {
      description:'Encaminha opções ao fluxo nativo escolhido, após confirmação no app. Documentação pode iniciar; as demais rotas só abrem o rascunho. O contexto de correção ou de função é um rascunho local, enviado ao executor somente se o proprietário revisar e responder no app.',
      inputSchema:z.strictObject({fluxo:z.enum(flowIds),profundidade:z.enum(depthOptions).optional(),
        organizacao:z.enum(layoutOptions).optional(),contexto:z.string().trim().min(1).max(600).optional()}),annotations:writes
    }, async (input,extra) => {
      const cancel=cancellation(extra);
      const route=routeFor({...input,...(input.contexto ? {contexto:input.contexto.replace(/\r\n/g,'\n')} : {})});
      return route ? dispatch(cancel,route) : errorResult('Confira os campos permitidos nesta rota. Profundidade e organização são da documentação; contexto é só de correção ou função.');
    });
    mcp.registerTool('reversaship_documentar', {
      description:'Atalho para pedir o fluxo Documentar projeto no modo assistido. Requer confirmação no ReversaShip.',
      inputSchema:z.strictObject({}),annotations:writes
    }, (_,extra) => dispatch(cancellation(extra)));
    const taskId=z.string().regex(/^[0-9a-f]{64}$/);
    mcp.registerTool('reversaship_tarefas', {
      description:'Lista as tarefas nativas reconhecidas no projeto autorizado, com estado e tipo de pendência. Não retorna títulos livres, arquivos, histórico de conversa ou logs.',
      inputSchema:z.strictObject({inicio:z.int().min(0).max(100000).optional()}),annotations:readOnly
    }, async ({inicio=0}) => {
      const p=await project();
      if (!p) return errorResult('Abra no ReversaShip a pasta exata configurada para o MCP.');
      const listed=[...tasks.list(p)];
      const page=listed.slice(inicio,inicio+25);
      return safeCall({tarefas:page.map(([id,job])=>tasks.summary(p,id,job,false)),
        proximo_inicio:inicio+page.length<listed.length ? inicio+page.length : null});
    });
    mcp.registerTool('reversaship_tarefa', {
      description:'Consulta o estado e os últimos eventos estruturados da tarefa no projeto autorizado. As decisões continuam no aplicativo.',
      inputSchema:z.strictObject({id:taskId}),annotations:readOnly
    }, async ({id}) => {
      const p=await project();
      const job=p && tasks.list(p).get(id);
      return job ? safeCall(tasks.summary(p,id,job,true)) : errorResult('Tarefa não encontrada neste projeto autorizado.');
    });
    mcp.registerTool('reversaship_status', {
      description:'Mostra o estado do pedido desta execução do servidor MCP, sem ler arquivos, texto da sessão ou outras tarefas.',
      inputSchema:z.strictObject({id:z.uuid()}), annotations:readOnly
    }, async ({id}) => {
      const p = await project();
      const draft = p && adapter.draftStatus?.(id);
      if (draft && draft.key === p.key) {
        const job = draft.session && adapter.job(draft.session);
        if (job && job.project !== p.key) return errorResult('Pedido MCP não encontrado nesta execução.');
        const ajuda=helpStatus(currentHelp(draft,job));
        return safeCall({id,status:job ? taskState(job).status : draft.status,...(ajuda?{ajuda}:{})});
      }
      const run = runs.get(id);
      if (!run || !p || run.key !== p.key) return errorResult('Pedido MCP não encontrado nesta execução.');
      const job = adapter.job(run.session);
      if (job && job.project !== p.key) return errorResult('Pedido MCP não encontrado nesta execução.');
      const ajuda=helpStatus(currentHelp(run,job));
      return safeCall({id,status:job ? documentationStatus(job) : 'sem_inicio_confirmado',...(ajuda?{ajuda}:{})});
    });
    mcp.registerTool('reversaship_ajuda_resposta', {
      description:'Pede “Me ajude a responder” na pergunta de texto atual, só diante de dúvida real. Não use para fatos conhecidos, decisões claras ou ao consultar status. Use o id do pedido e a pergunta opaca retornada por reversaship_status. Só mostra a sugestão na interface; não lê o rascunho, não responde nem aprova. Uma consulta por pergunta.',
      inputSchema:z.strictObject({id:z.uuid(),pergunta:z.uuid()}),annotations:writes
    }, async ({id,pergunta},extra) => {
      const cancel=cancellation(extra);
      const p=await project(), request=p && scopedRequest(p,id);
      const job=request?.session && adapter.job(request.session);
      const help=job?.project===p?.key && currentHelp(request,job);
      if (cancel.aborted || !help || help.ticket!==pergunta) return errorResult('A pergunta mudou ou não admite ajuda pelo MCP. Confira Trabalho no aplicativo.');
      if(help.status==='pode_solicitar'){
        help.status='solicitada_no_app';
        const report=state=>{
          if(['solicitada_no_app','disponivel_no_app','indisponivel_no_app','consulta_ja_aberta_no_app','cancelada_no_app'].includes(state))
            help.status=state;
        };
        if(!adapter.askAnswerHelp(p,request.session,help.target,report))report('indisponivel_no_app');
      }
      return safeCall({id,ajuda:helpStatus(help)});
    });
    return mcp;
  }

  const sessions=new Map();
  const authorized=async()=>!stopped && (!adapter.authorized || await adapter.authorized());
  const observation=adapter.observe && require('./mcp-observation.cjs').createObservation(
    adapter,tasks,async()=>{
      const p=await project();
      return p && await authorized() && adapter.projects().includes(p)?p:null;
    });

  function closeSession(entry) {
    if(entry.closed)return;
    entry.closed=true;
    sessions.delete(entry.id);
    clearTimeout(entry.timer);
    entry.observer.dispose();
    void entry.mcp.close().catch(()=>{});
  }
  function expire(entry) {
    clearTimeout(entry.timer);
    if(!entry.closed && !entry.stream && !entry.pending)
      entry.timer=setTimeout(()=>closeSession(entry),60000).unref();
  }
  async function createSession() {
    const id=randomUUID();
    const mcp=protocol();
    const entry={id,mcp,pending:0,observer:observation.attach(mcp.server),
      transport:new StreamableHTTPServerTransport({sessionIdGenerator:()=>id,enableJsonResponse:true})};
    sessions.set(id,entry);
    try { await mcp.connect(entry.transport); }
    catch(error){closeSession(entry);throw error;}
    return entry;
  }

  function openStream(entry,res) {
    entry.stream=res;
    // handleRequest stays pending for the lifetime of GET. Only a successful
    // header write means the SDK has installed its standalone SSE stream.
    const writeHead=res.writeHead;
    res.writeHead=function(status,...args){
      const result=writeHead.call(this,status,...args);
      if(status===200 && entry.stream===res){
        this.flushHeaders();
        entry.observer.opened(res);
      }
      return result;
    };
    res.once('close',()=>{
      if(entry.stream!==res)return;
      entry.stream=null;
      entry.observer.disconnected(res);
      expire(entry);
    });
  }

  const server = http.createServer({requestTimeout:35000,headersTimeout:5000,keepAliveTimeout:2000}, async (req,res) => {
    const send = status => { if (!res.destroyed) {res.setHeader('Connection','close');res.statusCode=status;res.end();} };
    const host = server.address();
    if (!host || req.headers.host !== LOOPBACK + ':' + host.port || req.headers.origin !== undefined) return send(403);
    if (req.url !== '/mcp') return send(404);
    const auth = req.headers.authorization;
    if (typeof auth !== 'string' || !timingSafeEqual(expected, secretDigest(auth))) {
      res.setHeader('WWW-Authenticate','Bearer');
      return send(401);
    }
    const sid=req.headers['mcp-session-id'];
    if(!['POST','GET','DELETE'].includes(req.method)){
      res.setHeader('Allow',observation?'POST, GET, DELETE':'POST');
      return send(405);
    }
    if(!await authorized().catch(()=>false)){
      observation?.invalidate();
      for(const entry of sessions.values())closeSession(entry);
      return send(401);
    }
    if(req.method!=='POST'){
      if(!observation||sid===undefined)return send(405);
      const entry=sessions.get(sid);
      if(!entry)return send(404);
      if(req.method==='GET'){
        if(entry.stream)return send(409);
        if([...sessions.values()].filter(s=>s.stream).length>=8)return send(503);
        clearTimeout(entry.timer);
        openStream(entry,res);
      }
      try {
        await entry.transport.handleRequest(req,res);
        if(req.method==='DELETE' && res.statusCode===200)closeSession(entry);
      } catch { if(!res.headersSent)send(500);else res.end(); }
      return;
    }
    if (Number(req.headers['content-length']) > MAX_BODY) return send(413);
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return send(415);
    const chunks = [];
    let total = 0;
    let body;
    try {
      // Avoid waiting on or buffering unbounded chunked requests.
      for await (const chunk of req.iterator({destroyOnReturn:false})) {
        total += chunk.length;
        if (total > MAX_BODY) {
          res.setHeader('Connection','close');
          return send(413);
        }
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch { return send(400); }
    if (Array.isArray(body)) return send(400);
    if(typeof body?.method==='string' && body.method.startsWith('resources/') && body.params) {
      const param=body.method==='resources/list'?'cursor':'uri';
      if(Object.keys(body.params).some(k=>k!==param && k!=='_meta'))return send(400);
    }
    const abort=new AbortController();
    req.auth={signal:abort.signal};
    const initialize=body?.method==='initialize' && !!observation;
    let entry;
    if(sid!==undefined) {
      if(initialize)return send(400);
      entry=sessions.get(sid);
      if(!entry)return send(404);
    } else if(initialize) {
      if(sessions.size>=32)return send(503);
      try { entry=await createSession(); } catch {return send(500);}
    }
    const transport=entry?.transport ?? new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
    const mcp=entry?.mcp ?? protocol();
    if(entry){entry.pending++;clearTimeout(entry.timer);}
    const finish=()=>{
      if(!res.writableFinished)abort.abort();
      if(!entry)void mcp.close().catch(()=>{});
      else {
        entry.pending--;
        if(initialize && (!res.writableFinished||res.statusCode!==200))closeSession(entry);
        else expire(entry);
      }
    };
    if(res.destroyed)return finish();
    res.once('close',finish);
    try {
      if(!entry)await mcp.connect(transport);
      if (!res.destroyed) await transport.handleRequest(req,res,body);
    } catch {
      if (!res.headersSent) send(500);
      else if (!res.writableEnded) res.end();
    }
  });
  server.maxConnections = 12;
  await new Promise((resolve,reject) => {
    server.once('error', reject);
    server.listen(config.port, LOOPBACK, () => {
      server.removeListener('error',reject);
      resolve();
    });
  }).catch(error=>{observation?.close();throw error;});
  return {
    port:server.address().port,
    stop:() => {
      stopped=true;
      for(const entry of sessions.values())closeSession(entry);
      observation?.close();
      return new Promise(resolve => {
        server.close(resolve);
        server.closeAllConnections();
      });
    }
  };
}

module.exports = { mcpConfiguration, startMcp, documentationStatus };
