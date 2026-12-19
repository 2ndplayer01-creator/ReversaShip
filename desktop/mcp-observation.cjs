'use strict';

const {randomUUID,createHmac,randomBytes}=require('node:crypto');
const {McpError,ErrorCode}=require('@modelcontextprotocol/sdk/types.js');
const {taskState}=require('./mcp-handoff.cjs');

const unavailable=()=>new McpError(-32002,'Recurso indisponível.');
const prefix='reversaship://tarefas/';
const limit=64;

// Catalog ids identify tasks. A resource additionally pins the original execution.
function resourcesFor(adapter,tasks) {
  // The catalog may contain more than 64 historical tasks. Only active
  // subscriptions retain jobs. Listing history must not exhaust future slots.
  let bindings=new WeakMap();
  function eligible(project) {
    const jobs=adapter.jobs();
    const counts=new Map();
    for(const job of jobs) {
      if(job.project===project.key&&!job.legacyRemote)
        counts.set(job.task,(counts.get(job.task)||0)+1);
    }
    const current=new Map();
    for(const [id,job] of tasks.list(project,jobs)) {
      if(counts.get(job.task)!==1 || !job.token || adapter.job(job.token)!==job ||
          !job.events?.some(e=>e.type==='busy' && Number.isSafeInteger(e.seq))){
        bindings.delete(job);
        continue;
      }
      current.set(id,job);
    }
    return current;
  }
  function list(project,cursor) {
    const current=[...eligible(project)];
    const start=cursor===undefined?0:current.findIndex(([id])=>id===cursor);
    if(start<0)throw unavailable();
    const resources=[];
    for(const [id,job] of current.slice(start,start+limit)) {
      let binding=bindings.get(job);
      if(!binding || binding.project!==project || binding.session!==job.token || binding.id!==id) {
        const uri=prefix+randomUUID();
        binding={uri,id,job,session:job.token,project,key:randomBytes(32)};
        bindings.set(job,binding);
      }
      resources.push({uri:binding.uri,name:'Estado da tarefa',mimeType:'application/json',
        _meta:{'reversaship/tarefa':id}});
    }
    return {resources,nextCursor:current[start+limit]?.[0]};
  }
  function resolve(project,uri) {
    if(typeof uri!=='string'||!uri.startsWith(prefix)||uri.length!==prefix.length+36)
      throw new McpError(ErrorCode.InvalidParams,'URI inválida.');
    for(const [id,job] of eligible(project)){
      const b=bindings.get(job);
      if(b?.uri===uri && b.id===id && b.project===project && b.session===job.token)return b;
    }
    throw unavailable();
  }
  return {list,resolve,clear:()=>{bindings=new WeakMap()}};
}

function terminal(event) {
  return event.scope==='work' && (event.type==='failed'||event.type==='completed');
}

// Only the first terminal report of a turn represents a new outcome.
function outcome(job,event) {
  if(!terminal(event))return event;
  for(let i=job.events.lastIndexOf(event)-1;i>=0;i--){
    const previous=job.events[i];
    if(previous.type==='busy'||previous.type==='resumed')break;
    if(terminal(previous))event=previous;
  }
  return event;
}

function notice(binding,event) {
  if(!event || !Number.isSafeInteger(event.seq))return null;
  let category;
  if(event.type==='question' && typeof event.id==='string' && event.id)category='pergunta';
  if(event.scope==='work' && !event.recoveryOnly){
    if(event.type==='completed')category='concluida';
    if(event.type==='failed')category=event.interrupted?'interrompida':'falhou';
  }
  if(!category)return null;
  const version=createHmac('sha256',binding.key).update(String(event.seq)).digest('hex');
  return {uri:binding.uri,_meta:{'reversaship/evento':category,'reversaship/versao':version}};
}

// A repeated report of an open question is the same decision, even with a new seq.
function currentEvents(job) {
  const closed=new Set(job.answerReceipts?.map(r=>r.question));
  const questions=new Map();
  for(let i=job.events.length-1;i>=0;i--){
    const e=job.events[i];
    if(e.type==='busy')break;
    if(e.scope==='work' && ['completed','failed','blocked','paused'].includes(e.type)){
      if(!questions.size)return [outcome(job,e)];
      break;
    }
    if(e.type==='question_closed')closed.add(e.id);
    if(e.type==='question' && !closed.has(e.id))questions.set(e.id,e);
  }
  return [...questions.values()].sort((a,b)=>a.seq-b.seq);
}

function snapshot(binding) {
  const event=currentEvents(binding.job).at(-1);
  const message=notice(binding,event);
  return {contents:[{uri:binding.uri,mimeType:'application/json',text:JSON.stringify({
    tarefa:binding.id,status:event?.interrupted?'interrompida':
      event?.recoveryOnly?'conferir_no_app':taskState(binding.job).status,
    versao:message?._meta['reversaship/versao']??null
  })}]};
}

function createObservation(adapter,tasks,authorizedProject) {
  const index=resourcesFor(adapter,tasks);
  const observers=new Set();
  const detach=adapter.observe((job,event)=>{
    for(const observer of observers)observer.publish(job,event);
  });
  function invalidate() {
    index.clear();
    for(const observer of observers)observer.clear();
  }
  async function project() {
    const p=await authorizedProject().catch(()=>null);
    if(!p){invalidate();throw unavailable();}
    return p;
  }
  function attach(server) {
    const {ListResourcesRequestSchema,ReadResourceRequestSchema,SubscribeRequestSchema,
      UnsubscribeRequestSchema}=require('@modelcontextprotocol/sdk/types.js');
    const subscriptions=new Map();
    let channel=null,disposed=false;
    const active=sub=>!disposed&&subscriptions.get(sub.binding.uri)===sub;
    async function drain(sub) {
      if(sub.sending || !channel || !active(sub))return;
      sub.sending=true;
      try {
        while(channel && active(sub) && sub.queue.length) {
          const current=channel;
          const p=await project();
          const {binding}=sub;
          if(!active(sub)||current!==channel)continue;
          if(index.resolve(p,binding.uri)!==binding)throw unavailable();
          const event=sub.queue[0];
          if(event.type==='question' && (binding.job.answerReceipts?.some(r=>r.question===event.id) ||
              binding.job.events.some(e=>e.seq>event.seq && (e.type==='busy' ||
                e.type==='question_closed'&&e.id===event.id ||
                e.scope==='work'&&['paused','blocked','completed','failed'].includes(e.type))))) {
            sub.queue.shift();
            continue;
          }
          await server.sendResourceUpdated(notice(binding,event));
          if(current===channel && event===sub.queue[0])sub.queue.shift();
        }
      } catch {
        if(active(sub))subscriptions.delete(sub.binding.uri);
      } finally { sub.sending=false; }
    }
    function enqueue(sub,event) {
      if(!event || !Number.isSafeInteger(event.seq) || event.seq<=sub.last)return;
      if(terminal(event) && outcome(sub.binding.job,event)!==event)return;
      if(!notice(sub.binding,event))return;
      sub.last=event.seq;
      if(sub.queue.length>=limit)sub.queue.length=0;
      sub.queue.push({seq:event.seq,type:event.type,id:event.id,scope:event.scope,interrupted:event.interrupted});
      void drain(sub);
    }
    const observer={
      publish(job,event) {
        for(const sub of subscriptions.values()){
          if(sub.binding.job!==job)continue;
          if(event.type!=='question'){
            enqueue(sub,event);
            continue;
          }
          // Saves can finish out of order. Reconcile earlier open IDs before advancing last.
          for(const question of currentEvents(job)){
            if(question.type==='question' && question.seq<=event.seq)enqueue(sub,question);
          }
        }
      },
      clear:()=>subscriptions.clear(),
      opened(stream) {
        channel=stream;
        for(const sub of subscriptions.values()){
          for(const event of currentEvents(sub.binding.job))enqueue(sub,event);
          void drain(sub);
        }
      },
      disconnected(stream) {
        if(channel===stream)channel=null;
      },
      dispose() {
        disposed=true;
        subscriptions.clear();
        observers.delete(observer);
      }
    };
    observers.add(observer);
    server.registerCapabilities({resources:{subscribe:true}});
    server.setRequestHandler(ListResourcesRequestSchema,async({params})=>index.list(await project(),params?.cursor));
    server.setRequestHandler(ReadResourceRequestSchema,async({params})=>
      snapshot(index.resolve(await project(),params.uri)));
    server.setRequestHandler(SubscribeRequestSchema,async({params},{signal})=>{
      const binding=index.resolve(await project(),params.uri);
      if(disposed||signal.aborted)throw unavailable();
      if(!subscriptions.has(params.uri)){
        if(subscriptions.size>=limit)throw unavailable();
        subscriptions.set(params.uri,{binding,last:binding.job.events.at(-1)?.seq??0,queue:[]});
      }
      return {};
    });
    server.setRequestHandler(UnsubscribeRequestSchema,async({params})=>{
      subscriptions.delete(params.uri);
      return {};
    });
    return observer;
  }
  return {attach,invalidate,close(){detach();invalidate();for(const o of observers)o.dispose();}};
}

module.exports={createObservation};
