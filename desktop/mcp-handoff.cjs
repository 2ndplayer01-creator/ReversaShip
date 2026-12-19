'use strict';

const { createHmac, randomBytes } = require('node:crypto');

const flows = new Map([
  ['reversa','documentacao'], ['reversa-autonomous','documentacao'], ['reversa-reviewer','revisao_documentacao'],
  ['reversa-docs','site_documentacao'], ['reversa-debugger','correcao'], ['reversa-debugger-fix','correcao'],
  ['reversa-forward','funcionalidade'], ['reversa-forward-autonomous','funcionalidade'],
  ['reversa-code-express','funcionalidade'], ['reversa-resume','funcionalidade'], ['reversa-requirements','funcionalidade'],
  ['reversa-clarify','funcionalidade'], ['reversa-plan','funcionalidade'], ['reversa-to-do','funcionalidade'],
  ['reversa-coding','funcionalidade'], ['reversa-sync','funcionalidade'],
  ['reversa-new','novo_projeto'], ['reversa-brainstorm','brainstorm']
]);
const pendingByType = Object.freeze({
  question:'decisao_solicitada',question_closed:'decisao_encerrada',
  busy:'turno_iniciado',idle:'turno_livre',paused:'pausada',blocked:'bloqueada',
  completed:'concluida',failed:'falhou',checkpoint:'etapa_salva',resumed:'retomada'
});
const localEvents = job => Array.isArray(job?.events) ? job.events : [];

function taskState(job) {
  if (job.awaitingApproval) return {status:'aguarda_aprovacao_no_app',pendencia:'aprovacao_no_app'};
  const closed = new Set(job.answerReceipts?.map(r=>r.question)), events = localEvents(job);
  for (let i=events.length-1; i>=0; i--) {
    const e=events[i];
    if (e.type==='question_closed') closed.add(e.id);
    else if (e.type==='question' && !closed.has(e.id)) {
      const approval = /^publicacao-/.test(e.id||'');
      return approval ? {status:'aguarda_aprovacao_no_app',pendencia:'aprovacao_no_app'} :
        {status:'aguarda_resposta_no_app',pendencia:'resposta_no_app'};
    } else if (e.type==='busy') break;
    else if (e.scope==='work' && ['paused','blocked','completed','failed'].includes(e.type)) {
      return {status:pendingByType[e.type],pendencia:e.type==='paused'?'continuacao_no_app':null};
    }
  }
  return {status:job.running?'em_andamento':'sem_resultado_confirmado',pendencia:null};
}

function taskHistory(job) {
  // Only fixed event categories and public sequencing: never project supplied strings or payloads.
  return localEvents(job).filter(event => Object.hasOwn(pendingByType,event.type) &&
      (!['paused','blocked','completed','failed','checkpoint','resumed'].includes(event.type) || event.scope==='work'))
    .slice(-12).map(e => ({evento:pendingByType[e.type],...(Number.isSafeInteger(e.seq) ? {ordem:e.seq} : {})}));
}

function createTaskCatalog(adapter) {
  const key = randomBytes(32);
  function idFor(project, job) {
    return createHmac('sha256',key).update(JSON.stringify([project.key,job.task])).digest('hex');
  }
  function list(project,jobs=adapter.jobs?.() || []) {
    const result = new Map();
    // The desktop store inserts a new native session before starting its executor.
    // Use the latest saved session per task, without exposing native session keys.
    for (let i=jobs.length-1;i>=0;i--) {
      const job=jobs[i];
      if (job.project!==project.key || job.legacyRemote || typeof job.task!=='string' || !job.task || !flows.has(job.skill)) continue;
      const id=idFor(project,job);
      if (!result.has(id)) result.set(id,job);
    }
    return result;
  }
  function summary(project,id,job,history) {
    return {id,fluxo:flows.get(job.skill),...taskState(job),
      ...(history ? {historico:taskHistory(job)} : {})};
  }
  return {list,summary};
}

// This opt-in MCP operation only requests help on ordinary text questions.
function answerHelpTarget(job) {
  if (!job || job.running || job.awaitingApproval || job.legacyRemote) return null;
  const events=localEvents(job), closed=new Set();
  let question;
  for(let i=events.length-1;i>=0;i--){
    const event=events[i];
    if(event.type==='question_closed')closed.add(event.id);
    else if(event.type==='question'&&!closed.has(event.id)){question=event;break;}
    else if(event.type==='busy'||event.scope==='work'&&['paused','completed','failed','blocked'].includes(event.type))return null;
  }
  if (!question || typeof question.id!=='string' || question.reviewFile || /^(publicacao|pedido|approval|permission|secret|auth)-/i.test(question.id)) return null;
  const sensitive=text=>/\b(senhas?|tokens?|credentials?|credenciais|segredos?|secrets?|chaves?\s+(privadas?|ssh|de\s+api)|autoriza(?:r|cao)|permiss(?:ao|oes)|approv(?:e|al)|aprova(?:r|cao)|confirm(?:ar|acao|ation)|comandos?|shell|powershell|terminal|git\s+push|deploy|pagamentos?|producao)\b/i.test(String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
  if(sensitive(question.title)||sensitive(question.detail))return null;
  const interaction=question.interaction || events.findLast(event=>event.type==='interaction'&&event.question===question.id)?.interaction;
  if(interaction&&(interaction.type!=='fields'||interaction.crossReview||interaction.shortcut||sensitive(interaction.guidance)))return null;
  const supplied=question.fields||[];
  if(supplied.some(f=>f.approval||f.options||f.type!=='text'||sensitive(f.label)||sensitive(f.header)))return null;
  const fields=interaction?interaction.fields?.map(([id,label])=>({id:'native-'+id,label})):
    supplied.length?supplied:[{id:'answer',label:'Sua resposta'}];
  if(!Array.isArray(fields)||!fields.length||fields.some(f=>sensitive(f.label)||/decision|password|token|credential|secret/i.test(f.id)))return null;
  const primary=fields.filter(f=>/^(native-)?(report|feature|goal|objective)$/i.test(f.id));
  const field=fields.length===1?fields[0]:primary.length===1?primary[0]:null;
  return field?{question:question.id,sequence:question.seq,field:field.id}:null;
}

module.exports = { createTaskCatalog, taskState, answerHelpTarget };
