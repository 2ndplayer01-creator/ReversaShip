const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { JsonRpc } = require('./process.cjs');
const { codexBinary } = require('./codex-runtime.cjs');
const { cleanEnvironment, profileEnvironment, loginNeeded, valid } = require('./codex-profile.cjs');
const { TurnMessages } = require('./interpreter/turn-messages.cjs');

const digest = text => createHash('sha256').update(text).digest('hex');
const uncertain = () => Error('Não foi possível confirmar o último turno concluído. O envio está bloqueado para evitar duplicação.');
const changed = () => Error('A sessão ou o pedido mudou. Confira o histórico novamente.');
const conflict = id => 'thread ' + id + ' already has an active writer';

// Older installations persisted the exact rejection, followed by idle. A free-text
// message, an interrupted turn or simply being idle is never proof of rejection.
function rejection(job) {
  if (!valid(job?.providerSession) || !job.retryInput) return null;
  const log = job.events;
  let i = log.length - 1;
  while (log[i]?.type === 'idle') i--;
  let first;
  while (log[i]?.type === 'failed' && log[i].scope === 'work' &&
         (log[i].detail === conflict(job.providerSession) || log[i].writerRejected === job.providerSession) && log[i-1]?.type === 'busy') {
    first = log[i-1].at;
    i -= 2;
    while (log[i]?.type === 'idle') i--;
  }
  if (!Number.isSafeInteger(first) || !['completed','message','paused'].includes(log[i]?.type)) return null;
  const input = job.retryInput;
  if (Object.keys(input).length !== 1 || typeof input.text !== 'string' || !input.text.trim() ||
      !job.messages?.length || !job.dispatched || log[i].at > first) return null;
  return { first, hash:digest(input.text), source:job.providerSession, turn:job.turnLog?.at(-1)?.source?.turnId };
}

function anchor(job) {
  return {source:job.providerSession, turn:job.turnLog?.at(-1)?.source?.turnId || job.previousTurn};
}

function recoverable(job) {
  return job?.transfer || rejection(job);
}

// This short-lived client never subscribes, authenticates, resumes or starts a turn.
// Only legacy metadata uses the original home. New execution always uses a private home.
async function readHistory({ workspace, profileId, id, full }) {
  const env = profileId ? await profileEnvironment(workspace,{profileId}) : cleanEnvironment();
  const args = ['--disable','apps','--disable','plugins','-c','mcp_servers={}','-c','hooks={}',
    'app-server','--listen','stdio://'];
  const rpc = new JsonRpc(await codexBinary(),args,{cwd:workspace,env});
  try {
    await rpc.call('initialize',{clientInfo:{name:'reversaship_history',version:require('../package.json').version},
      capabilities:{experimentalApi:true}});
    rpc.send({method:'initialized'});
    const {thread} = await rpc.call('thread/read',{threadId:id,includeTurns:false});
    const page = await rpc.call('thread/turns/list',{threadId:id,sortDirection:'desc',limit:1,itemsView:full?'full':'notLoaded'});
    return {thread, last:page.data?.[0], more:!!page.nextCursor};
  } catch { throw uncertain(); }
  finally { if (!rpc.closed) rpc.child.stdin.end(); }
}

class Recovery {
  constructor(store, read = readHistory) {
    this.store = store;
    this.read = read;
    this.reviews = new Map();
  }

  async verify(job,project,point,receipt=false) {
    const id = job.providerSession;
    if (!valid(id) || job.profileId!=null && !valid(job.profileId) || !valid(point?.turn) || !valid(point?.source) || job.pendingPush || job.awaitingApproval ||
        job.activeApprovals?.length || (!receipt && id!==point.source)) throw uncertain();
    const {thread,last,more} = await this.read({workspace:this.store.folder,profileId:job.profileId,id,full:receipt});
    if (thread?.id!==id || thread.originator!=='reversaship_desktop' || !thread.cwd ||
        path.relative(project.folder,thread.cwd)!=='' || !['idle','notLoaded'].includes(thread.status?.type) ||
        last?.status!=='completed' || !valid(last.id) || !Number.isSafeInteger(last.completedAt) || last.completedAt<=0) throw uncertain();
    if (!receipt) {
      if (last.id!==point.turn || point.first && (last.completedAt+1)*1000>point.first) throw uncertain();
      return;
    }
    // A recovered thread is new. Only a single, completed turn with the exact
    // submitted input can be reconciled. A missing receipt never means "retry".
    const users = last.items?.filter(item=>item.type==='userMessage') || [];
    const content = users[0]?.content;
    if (more || id!==point.target || users.length!==1 || content?.length!==1 || content[0].type!=='text' ||
        typeof content[0].text!=='string' || digest(content[0].text)!==point.sent) throw uncertain();
    const result = new TurnMessages().finish(last);
    if (!result.text.trim() || result.kind==='github_push') throw uncertain();
    return result;
  }

  preview(job,account,after) {
    const point=recoverable(job);
    if (!point || point.sent || job.running || job.legacyRemote || job.pendingPush || job.awaitingApproval ||
        job.activeApprovals?.length || after!==job.sequence || point.hash!==digest(job.retryInput?.text || '') ||
        !job.retryInput?.text?.trim() || point.source!==job.providerSession) throw changed();
    if (!account || account.provider!=='openai' || account.id!==job.settings.acct) throw Error('Confira a conta desta tarefa em Contas conectadas.');
    return {text:job.retryInput.text,hash:point.hash,accountId:account.id,name:account.name};
  }

  async review(job,project,account,after,approval) {
    const point = recoverable(job);
    const receipt = !!point?.sent;
    if (!point || job.running || after!==job.sequence || job.legacyRemote || !receipt && point.hash!==digest(job.retryInput?.text || '')) throw changed();
    if (approval) {
      const preview=this.preview(job,account,after);
      if (!this.connect || approval.hash!==preview.hash || approval.accountId!==preview.accountId) throw changed();
    } else if (!valid(account?.profileId) || account.provider!=='openai' || account.id!==job.settings.acct) throw Error(loginNeeded);
    if (job.profileId && job.profileId!==account.profileId) throw changed();
    const result = await this.verify(job,project,point,receipt);
    if (job.running || job.sequence!==after || this.store.data.sessions[job.token]!==job) throw changed();
    if (approval) {
      const connected=await this.connect(account);
      if (connected?.id!==account.id || !valid(connected.profileId) || account.profileId && account.profileId!==connected.profileId ||
          job.running || job.sequence!==after || this.store.data.sessions[job.token]!==job ||
          this.preview(job,connected,after).hash!==approval.hash) throw changed();
      account=connected;
    }
    const ticket = randomUUID();
    this.reviews.set(job.token,{ticket,point,after,profileId:account.profileId,turn:result?.source.turnId,answer:result && digest(result.text)});
    return {ticket,receipt,text:receipt?result.text:job.retryInput.text};
  }

  take(job,request) {
    const review = this.reviews.get(job.token);
    if (!review || !job || review.ticket!==request.ticket || review.after!==job.sequence || request.after!==job.sequence ||
        request.action!=='resume' || request.text!==undefined || request.messageId || request.answerId ||
        !review.point.sent && digest(job.retryInput?.text || '')!==review.point.hash) throw changed();
    this.reviews.delete(job.token);
    return review;
  }
}

function handoff(point,skill) {
  const name = /^reversa(?:-[a-z0-9-]+)?$/.test(skill) ? ' Use a skill '+skill+'.' : '';
  return '\nContinuação local da tarefa. Referência histórica '+point.source+', último turno concluído '+point.turn+'.'+name+
    ' Confira o estado do projeto e os checkpoints locais antes de agir. Não abra a sessão anterior nem repita etapas concluídas.'+
    ' Nenhuma permissão ou aprovação anterior se aplica. Se faltar contexto, pergunte antes de executar.\n';
}

module.exports = {digest,Recovery,recoverable,conflict,anchor,handoff,changed,uncertain,readHistory};
