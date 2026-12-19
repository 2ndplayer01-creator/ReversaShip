const { Recovery, recoverable, anchor, handoff, digest, changed, uncertain, conflict } = require('./session-recovery.cjs');
const { valid, loginNeeded } = require('./codex-profile.cjs');
const { randomUUID } = require('node:crypto');
const { FeatureReviews } = require('./feature-reviews.cjs');
const { TurnControl } = require('./turn-control.cjs');
const { Updates } = require('./updates.cjs');
const { requestUpdate } = require('./work-update.cjs');
const { resolveAssistant } = require('./assistant-models.cjs');
const fs = require('node:fs/promises');
const path = require('node:path');
const { driverFor, taskText, questionPolicy } = require('./providers.cjs');
const { antigravity } = require('./antigravity-cli.cjs');
const anthropic = require('./anthropic.cjs');
const usesApi=provider=>provider==='anthropic'||provider==='openrouter';
const { local,checkSelection,check:checkLocalModel } = require('./ollama.cjs');
const { projectFile, readProject, readState, outputFolder, collectDocuments, installLocal, projectFilesNamed, projectFiles } = require('./projects.cjs');
const { documentMetadata } = require('./document-metadata.cjs');
const { nativeTasks, forwardProgress } = require('./native-tasks.cjs');
const { attachOwners, bindings, validateStart } = require('./work-records.cjs');
const { readDocumentationReview, fillDocumentationAnswers } = require('./documentation-review.cjs');
const { planProgress, estimateProgress, observeExecutor, reviewCounts, snapshot } = require('./progress.cjs');
const { questionMetadata } = require('./reversa-guidance.cjs');
const { captureTurn, resolveTurn, interpret, allowedSuggestion, documentation, reviewRequest, lastDecision } = require('./interpreter/index.cjs');

const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const agentId = /^(?:reversa(?:-[a-z0-9-]+)?|impeccable)$/;
const documentationSkills = new Set(['reversa', 'reversa-autonomous']);
const documentationRequired = new Set(['reversa-debugger', 'reversa-debugger-fix', 'reversa-forward',
  'reversa-forward-autonomous', 'reversa-code-express', 'reversa-resume', 'reversa-requirements',
  'reversa-clarify', 'reversa-plan', 'reversa-to-do', 'reversa-coding', 'reversa-sync']);
const documentationAgents = {
  scout: 'reversa-scout', archaeologist: 'reversa-archaeologist', detective: 'reversa-detective',
  architect: 'reversa-architect', writer: 'reversa-writer', reviewer: 'reversa-reviewer',
  visor: 'reversa-visor', 'data-master': 'reversa-data-master', 'design-system': 'reversa-design-system'
};

function documentComplete(state) {
  return Array.isArray(state?.pending) && state.pending.length === 0 && Array.isArray(state.completed) &&
    ['reconhecimento', 'escavacao', 'interpretacao', 'geracao', 'revisao'].every(phase => state.completed.includes(phase));
}

async function projectDocumented(project, state) {
  if (documentComplete(state)) return true;
  if (state?.newproject_progress?.stage !== 'done') return false;
  const base = outputFolder(state);
  return Boolean(await readProject(project, base + '/prd.md')) &&
    (await projectFilesNamed(project, base + '/sdd', '*.md', 3)).length > 0;
}

// The review always uses the documentation in the project's own Reversa state.
function reviewTarget(state, hasFiles) {
  if (!state || !hasFiles) return null;
  return {folder:outputFolder(state),level:state.doc_level || null};
}

// Use only structured evidence from the current turn. Lost observers never enter here.
function turnEvidence(job) {
  const events = job.events;
  const start = events.findLastIndex(e => e.type === 'busy');
  const turn = events.slice(start + 1);
  const settled = turn.some(e => e.scope === 'work' && ['completed','paused','blocked','failed'].includes(e.type)
    || e.type === 'idle' || e.type === 'message' && e.phase === 'final');
  const open = new Set();
  for (const e of turn) {
    if (e.type === 'question') open.add(e.id);
    if (e.type === 'question_closed') open.delete(e.id);
  }
  for (const receipt of job.answerReceipts || []) open.delete(receipt.question);
  const waiting = !!(job.awaitingApproval || job.activeApprovals?.length || open.size);
  const stage = turn.findLast(e => ['step','checkpoint'].includes(e.type) && typeof e.title === 'string')?.title;
  return {stage, active: start >= 0 && job.running && !waiting && !settled};
}

class Sessions {
  constructor(store, notify, accountAt, github) {
    this.store = store;
    this.featureReviews = new FeatureReviews();
    this.notify = notify;
    this.accountAt = accountAt;
    this.github = github;
    this.updates = new Updates(store, undefined, notify);
    this.live = new Map();
    this.recovery = new Recovery(store);
    this.running = new Map();
    this.controls = new Map();
    this.requests = new Map();
    this.attachments = new Map();
    this.observers = new Map();
    this.workListeners = new Set();
  }

  async status(project) {
    if (!project.folder) return { documented: false, documents: {}, documentFolder: null, siteAvailable: false, tasks: [] };
    const state = await readState(project);
    const saved = await collectDocuments(project, outputFolder(state));
    const review = state?.answer_mode === 'file' && await readDocumentationReview(project, state);
    const owner = review && this.documentationOwner(project, state, review.publicData.questions);
    const pending = owner && lastDecision(owner);
    const reviewQuestion = owner && pending?.type === 'question' ? pending.id : null;
    return { reviewTarget:reviewTarget(state,Object.keys(saved.documents).length), documented: await projectDocumented(project, state),
      documentInfo:await documentMetadata(project,state,saved,documentComplete(state)),
      documents: saved.documents, documentFolder: saved.destination,
      siteAvailable: !!(await projectFile(project, '_reversa_docs/index.html')), tasks: attachOwners(await nativeTasks(project),
        Object.values(this.store.data.sessions).filter(job => job.project === project.key && !job.legacyRemote)),
      review: owner ? { ...review.publicData, session: owner.token, task: owner.task, sequence: owner.sequence,
        question: reviewQuestion, free: !owner.running && !owner.awaitingApproval && !this.running.has(this.reservedFolder(project)) } : null };
  }

  documentationOwner(project, state, questions) {
    if (state?.answer_mode !== 'file') return null;
    const owner = Object.values(this.store.data.sessions).findLast(job => job.project === project.key && !job.legacyRemote &&
      job.providerSession && documentation.has(job.skill));
    if (!owner) return null;
    const last = lastDecision(owner);
    if (reviewRequest(last, owner.skill, state, documentComplete(state), questions)) return owner;
    if (last?.type === 'question') return null;
    return documentComplete(state) && owner.events.some(event => event.type === 'completed' && event.scope === 'work') ? owner : null;
  }

  attachmentContext(request) {
    const job = this.store.data.sessions[request.session];
    const project = this.store.data.projects[request.project];
    if (!job || !project?.folder || job.project !== project.key || job.task !== request.task ||
        job.running || job.awaitingApproval || this.running.has(this.reservedFolder(project))) {
      throw Error('Aguarde o Reversa liberar esta solicitação de arquivos.');
    }
    const event = lastDecision(job);
    const interaction = event?.interaction || (!event?.fields?.length && !event?.phase &&
      ['message','question','completed'].includes(event?.type) &&
      interpret({kind:event.type,text:event.detail||event.text},{skill:job.skill}).interaction);
    if (interaction?.type !== 'attachment') throw Error('O trabalho não tem uma solicitação de arquivos aberta.');
    return { job, project, kind: interaction.kind, sequence: event.seq, answerQuestion: event.type === 'question' ? event.id : undefined };
  }

  async pickAttachments(request, pick) {
    const context = this.attachmentContext(request);
    const filters = context.kind === 'image' ? [{ name: 'Imagens', extensions: ['png', 'jpg', 'jpeg', 'webp'] }]
      : [{ name: 'Arquivo JSON', extensions: ['json'] }];
    const paths = await pick(filters, context.kind !== 'json');
    if (!paths.length) return null;
    if (this.attachmentContext(request).sequence !== context.sequence) throw Error('A solicitação de arquivos mudou. Confira o pedido atual.');
    const id = randomUUID();
    this.attachments.set(context.job.token, { id, paths, sequence: context.sequence });
    return { id, names: paths.map(file => path.basename(file)) };
  }

  async attachmentInput(request, { job, project, kind, sequence }) {
    const selection = this.attachments.get(job.token);
    if (!selection || selection.id !== request.selection || selection.sequence !== sequence) throw Error('Selecione os arquivos para este pedido novamente.');
    const files = await Promise.all(selection.paths.map(async file => {
      const real = await fs.realpath(file);
      const name = path.basename(file);
      const stat = await fs.stat(real);
      if (!stat.isFile()) throw Error('Escolha um arquivo do computador.');
      if (kind === 'image') {
        if (!/\.(?:png|jpe?g|webp)$/i.test(name) || stat.size > 20 * 1024 * 1024) throw Error('Escolha imagens PNG, JPEG ou WebP de até 20 MB cada.');
        return { name, image: real };
      }
      if (!/\.json$/i.test(name) || stat.size > 1024 * 1024) throw Error('Escolha um arquivo JSON de até 1 MB.');
      const text = await fs.readFile(real, 'utf8');
      let value;
      try { value = JSON.parse(text.replace(/^\uFEFF/, '')); }
      catch { throw Error(name + ' contém JSON inválido.'); }
      if (kind === 'n8n' && (!Array.isArray(value?.nodes) || !value?.connections || typeof value.connections !== 'object')) {
        throw Error(name + ' não parece ser uma exportação de workflow do n8n.');
      }
      return { name, text, value };
    }));
    if (kind === 'n8n') {
      if (new Set(files.map(file => file.name.toLowerCase())).size !== files.length) throw Error('Escolha exportações com nomes diferentes.');
      for (const file of files) {
        const target = '_reversa_n8n/workflows/' + file.name;
        const prior = await readProject(project, target);
        if (prior !== null && prior !== file.text) throw Error('Já existe uma exportação diferente com o nome ' + file.name + '.');
      }
      for (const file of files) await projectFiles(project, { operation: 'write', file: '_reversa_n8n/workflows/' + file.name, text: file.text }, null);
      return { text: 'reversa-n8n\nArquivos fornecidos: ' + files.map(file => '_reversa_n8n/workflows/' + file.name).join(', ') };
    }
    if (kind === 'image') return { text: 'Aqui estão as capturas de tela que você pediu.', images: files.map(file => file.image) };
    return { text: 'Aqui está o arquivo JSON solicitado, ' + files[0].name + ':\n' + JSON.stringify(files[0].value) };
  }

  reservedFolder(project) {
    return project.folder?.toLowerCase() || null;
  }

  async exclusive(project, perform) {
    const folder = this.reservedFolder(project);
    if (!folder) throw Error('Vincule a pasta do projeto neste computador.');
    if (this.running.has(folder)) throw Error('Já existe uma execução trabalhando nesta pasta.');
    this.running.set(folder, Symbol('operação local'));
    try { return await perform(); }
    finally { this.running.delete(folder); }
  }

  observeWork(listener) {
    this.workListeners.add(listener);
    return () => this.workListeners.delete(listener);
  }

  async publish(job, event) {
    const report = this.record(job, event);
    await this.store.save();
    for (const listener of this.workListeners) {
      void Promise.resolve().then(() => listener(job,report)).catch(() => {});
    }
    this.notify({ kind: 'session', project: job.project, session: job.token, event: report });
    return report;
  }

  record(job, event) {
    const report = { ...event, at: Date.now(), task: job.task, seq: ++job.sequence };
    job.events.push(report);
    return report;
  }

  async recoverInterrupted() {
    const interrupted = Object.values(this.store.data.sessions)
      .filter(job => job.running || job.awaitingApproval || job.activeApprovals?.length);
    if (!interrupted.length) return;
    for (const job of interrupted) {
      const turn = turnEvidence(job);
      const orphan = job.awaitingApproval || job.activeApprovals?.length;
      for (const id of job.activeApprovals || []) this.record(job, { type: 'question_closed', id });
      job.activeApprovals = [];
      job.awaitingApproval = false;
      job.running = false;
      // A saved result or ordinary open question can precede the final idle write.
      if (turn.active || orphan || job.transfer) {
        this.record(job, { type: 'failed', scope: 'work',
          ...(turn.active ? {interrupted:true, stage:turn.stage} : {recoveryOnly:true}),
          title:turn.active ? 'A conexão com a execução foi interrompida' : 'Confira a sessão recuperada',
          recovery:job.transfer ? job.transfer.sent ? 'receipt' : 'review' : undefined,
          detail: job.transfer ? 'Confira a entrega registrada antes de continuar. Nada será enviado automaticamente.' :
            orphan ? 'A aprovação anterior foi encerrada sem resposta. Confira o pedido antes de continuar.' :
            'O histórico foi recuperado. Retome para reconectar à sessão salva pelo executor.' });
      }
      this.record(job, { type: 'idle', scope: 'session' });
    }
    await this.store.save();
  }

  recordAnswer(job, request) {
    const receipt = { id: request.answerId, question: request.question, value: request.value };
    (job.answers ??= []).push(receipt.id);
    (job.answerReceipts ??= []).push(receipt);
    return receipt;
  }

  discardAnswer(job, receipt) {
    job.answers = job.answers.filter(id => id !== receipt.id);
    job.answerReceipts = job.answerReceipts.filter(item => item !== receipt);
  }

  checkExecutor(settings) {
    if (!settings) return;
    checkSelection(settings);
    const {acct,provider}=settings;
    const selected=this.store.data.accounts?.[acct];
    if (acct==='claude-native' || provider==='anthropic' || selected?.provider==='anthropic') {
      anthropic.check(settings,selected);
    }
    if (provider==='openrouter' || selected?.provider==='openrouter')
      require('./openrouter.cjs').check(settings,selected);
    if (provider==='google' && acct!==antigravity.id) throw Error('Escolha Google com a conta gerida pelo Antigravity.');
    const actual=acct===antigravity.id?'google':acct===local.id?'ollama':selected?.provider;
    if(provider!=null && actual && actual!==provider)throw Error('O provedor não corresponde à conta selecionada.');
    if(usesApi(provider)&&settings.approvalsReviewer&&settings.approvalsReviewer!=='user')
      throw Error('Confirme as aprovações no seletor da conta de API.');
  }

  async dispatch(request) {
    if (!uuid.test(request.session || '') || typeof request.task !== 'string') throw Error('Identificação da sessão inválida.');
    const project = this.store.data.projects[request.project];
    if (!project) throw Error('Abra a pasta do projeto antes de iniciar o Reversa.');
    const jobs = this.store.data.sessions;
    const existing = jobs[request.session];
    if (existing && (existing.project !== project.key || existing.task !== request.task)) throw Error('A sessão pertence a outro pedido.');
    if (request.action === 'interrupt') {
      const control = this.controls.get(request.session);
      if (!existing?.running || !control) throw Error('O turno já terminou. Confira o resultado em Trabalho.');
      await control.request(request.turn);
      return true;
    }
    if (request.action === 'reconnect') {
      if (!existing) throw Error('O registro desta sessão não está disponível.');
      for (const event of existing.events.filter(event => event.seq > request.after)) {
        this.notify({ kind: 'session', project: project.key, session: request.session, event });
      }
      const last = existing.events.at(-1);
      if (!existing.running && !existing.awaitingApproval && (!last || last.type !== 'idle' || last.seq <= request.after)) {
        await this.publish(existing, { type: 'idle', scope: 'session' });
      }
      return { answerReceipts: existing.answerReceipts || [], messageReceipts: existing.messages || [] };
    }
    this.checkExecutor(existing?.settings);
    if (usesApi(existing?.settings?.provider) && (request.ticket || ['preview-recovery','check-recovery'].includes(request.action)))
      throw changed();
    if (request.action === 'preview-recovery') {
      if (!existing) throw changed();
      return this.recovery.preview(existing,await this.accountAt(existing.settings.acct),request.after);
    }
    if (request.action === 'check-recovery') {
      if (!existing) throw changed();
      return this.exclusive(project, async () => this.recovery.review(existing, project,
        await this.accountAt(existing.settings.acct), request.after, request.approval));
    }
    if (!['start', 'resume', 'answer', 'message', 'review', 'attachments'].includes(request.action)) throw Error('Ação indisponível.');
    const folder = this.reservedFolder(project);
    if (!folder) throw Error('Vincule a pasta de desenvolvimento deste projeto no PC.');
    if (request.action === 'answer') {
      const approval = this.requests.get(request.question);
      if (approval?.job.token === request.session) {
        if (this.controls.get(request.session)?.stopping) throw Error('Aguarde a confirmação da interrupção.');
        if (approval.decisions && !approval.decisions.has(request.value?.decision)) throw Error('Escolha uma opção disponível neste pedido.');
        approval.receipt ??= this.acceptApproval(approval, request);
        return approval.receipt;
      }
    }
    if (existing?.answers?.includes(request.answerId) || existing?.messages?.includes(request.messageId)) return true;
    if (this.running.has(folder)) throw Error('Já existe uma execução trabalhando nesta pasta.');
    let recovery;
    if (request.ticket || existing && recoverable(existing)) {
      if (!existing || !request.ticket) throw Error('Confira o pedido salvo antes de continuar.');
      recovery = this.recovery.take(existing,request);
    }
    const guidedResume = request.action === 'resume' && request.text !== undefined;
    if (guidedResume) {
      if (!existing || lastDecision(existing)?.type !== 'paused' || existing.sequence !== request.after ||
          existing.running || existing.awaitingApproval || existing.retryInput || existing.pendingPush) {
        throw Error('A pausa mudou. Confira a situação atual antes de enviar a orientação.');
      }
      if (!uuid.test(request.messageId || '') || typeof request.text !== 'string' || !request.text.trim()) {
        throw Error('Confira a orientação antes de retomar.');
      }
    }
    if (!existing && !['start', 'resume'].includes(request.action)) throw Error('Abra este trabalho antes de responder.');
    if (request.action === 'answer' && /^(?:pergunta|pedido|publicacao)-/.test(request.question)) {
      const current = lastDecision(existing);
      if (current?.type !== 'question' || current.id !== request.question || request.question.startsWith('pedido-')) {
        throw Error('Este pedido mudou. Confira a pergunta atual.');
      }
    }
    const prior = request.previousSession ? jobs[request.previousSession] : null;
    if (prior && (prior.running || prior.awaitingApproval || prior.retryInput || prior.transfer || prior.pendingPush)) throw changed();
    if (prior && (prior.project !== project.key || prior.task !== request.task)) throw Error('A sessão anterior pertence a outra tarefa.');
    if (request.previousSession && !prior) throw Error('O registro da sessão anterior não está disponível.');
    if (existing?.legacyRemote || prior?.legacyRemote) {
      throw Error('Este histórico pertence ao ambiente remoto anterior. Inicie um trabalho na pasta local.');
    }
    if (!existing && !prior && request.entry?.type==='custom') taskText(request);
    const job = existing || {
      project: project.key, task: request.task, token: request.session, sequence: 0, events: [],
      profileId:prior?.profileId, previousTurn:prior?.turnLog?.at(-1)?.source?.turnId,
      settings: prior ? prior.settings : request.models?.project || null, providerSession: prior?.providerSession || null,
      answers: [], messages: [], running: false, checkpoints: prior?.checkpoints?.slice() || [],
      entry: prior?.entry || request.entry, options: prior?.options || request.options, skill: prior?.skill || request.entry?.skill,
      nativeTask: prior?.nativeTask || request.externalTask, version: prior?.version || null,
      workRefs: prior?.workRefs?.slice() || [],
      dispatched: prior?.dispatched ?? Boolean(prior?.providerSession), retryInput: prior?.retryInput, pendingPush: prior?.pendingPush
    };
    if ((prior || existing) && !job.settings) throw Error('A seleção anterior de conta e modelo não está disponível.');
    this.checkExecutor(job.settings);
    if (!existing && !prior && job.nativeTask && job.task.startsWith('arquivo/')) {
      if (job.task !== 'arquivo/' + job.nativeTask) throw Error('Esta tarefa pertence a outro registro.');
      await this.exclusive(project, () => validateStart(project, job.nativeTask, job.skill));
      if (this.running.has(folder)) throw Error('Já existe uma execução trabalhando nesta pasta.');
    }
    if (!job.settings?.acct || !job.settings?.model) throw Error('Escolha a conta e o modelo deste projeto na Casa de máquinas.');
    const selected = this.store.data.accounts?.[job.settings.acct];
    if (selected?.provider==='openai' && !selected.disconnected && !valid(selected.profileId)) throw Error(loginNeeded);
    if (!job.providerSession && !job.settings.approvalsReviewer) {
      job.settings = {...job.settings,approvalsReviewer:usesApi(job.settings.provider)?'user':'auto_review'};
    }
    let attachment;
    if (request.action === 'attachments') {
      const context = this.attachmentContext(request);
      attachment = { ...await this.exclusive(project, () => this.attachmentInput(request, context)), answerQuestion: context.answerQuestion };
      if (this.running.has(folder)) throw Error('O Reversa está usando esta pasta. Aguarde a sessão ficar livre.');
    }
    if (request.action === 'review') {
      if (!request.messageId || existing.running || existing.awaitingApproval || existing.retryInput) {
        throw Error('Aguarde a sessão ficar livre para salvar as respostas.');
      }
      const decision = lastDecision(existing);
      await this.exclusive(project, async () => {
        const state = await readState(project);
        const review = await readDocumentationReview(project, state);
        if (this.documentationOwner(project, state, review?.publicData.questions) !== existing) {
          if (decision?.type === 'question') throw Error('Responda à decisão que o Reversa está aguardando antes de revisar a documentação.');
          throw Error('Abra o trabalho de documentação que registrou essas perguntas.');
        }
        const text = fillDocumentationAnswers(review, request.revision, request.answers);
        if (text !== review.body) await projectFiles(project, { operation: 'write', file: review.publicData.file, text }, review.body);
        if (decision?.type === 'question') job.documentReviewQuestion = decision.id;
      });
      if (this.running.has(folder)) throw Error('O Reversa está usando a pasta. As respostas foram salvas e podem ser enviadas quando a sessão ficar livre.');
    }
    this.observers.get(job.token)?.abort();
    const previousInput = job.retryInput;
    const previousTransfer = job.transfer;
    if (recovery) job.transfer = recovery.point;
    if (request.action === 'answer') job.retryInput = { question: request.question, value: request.value };
    if (request.action === 'message' || guidedResume) job.retryInput = { text: request.text };
    if (request.action === 'review') job.retryInput = { text: 'respondi as perguntas', review: true };
    if (attachment) job.retryInput = attachment;
    const receipt = request.answerId ? this.recordAnswer(job, request) : null;
    if (request.messageId) job.messages.push(request.messageId);
    job.running = true;
    jobs[job.token] = job;
    this.running.set(folder, job.token);
    try { await this.store.save(); }
    catch (error) {
      job.running = false;
      job.retryInput = previousInput;
      job.transfer = previousTransfer;
      if (receipt) this.discardAnswer(job, receipt);
      if (request.messageId) job.messages.pop();
      if (!existing) delete jobs[job.token];
      this.running.delete(folder);
      throw error;
    }
    if (attachment) this.attachments.delete(job.token);
    const turnStartsAt = job.sequence + 1;
    const control = new TurnControl(turnStartsAt);
    this.controls.set(job.token,control);
    void this.run(project, job, request, folder, control, recovery).catch(error => {
      this.notify({ kind: 'service-error', project: project.key, message: error.message });
    });
    return { turnStartsAt };
  }

  async acceptApproval(approval, request) {
    const job = approval.job;
    const receipt = this.recordAnswer(job, request);
    job.activeApprovals = (job.activeApprovals || []).filter(id => id !== request.question);
    job.awaitingApproval = job.activeApprovals.length > 0;
    try { await this.store.save(); }
    catch (error) {
      this.discardAnswer(job, receipt);
      if (this.requests.get(request.question) === approval) {
        job.activeApprovals.push(request.question);
        job.awaitingApproval = true;
      }
      delete approval.receipt;
      throw error;
    }
    this.requests.delete(request.question);
    approval.resolve(request.value);
    return true;
  }

  signals(job) {
    const stages = new Map();
    let last;
    const checkTurn = (project,control) => {
      if (!project || !control || control !== this.controls.get(job.token) || !job.running ||
          project !== this.store.data.projects[job.project] || this.running.get(this.reservedFolder(project)) !== job.token ||
          job.awaitingApproval) throw Error('Aguarde a tarefa ou a decisão pendente.');
      control.check();
    };
    const signals = {
      testGuard: async (project,settings,driver) => {
        const control = this.controls.get(job.token);
        const localTest = settings.acct===local.id;
        const check = () => {
          checkTurn(project,control);
          if (control.update || job.settings.approvalsReviewer!=='user' ||
              Object.entries(settings).some(([k,v])=>job.settings[k]!==v)) throw changed();
          if (localTest) {
            // The picker identifies Ollama by its reserved account, even without a provider field.
            if (driver?.account!==local || driver!==this.live.get(job.token) || driver.project!==project ||
                !driver.session || driver.session!==job.providerSession || this.store.data.sessions[job.token]!==job ||
                !settings.model || driver.model!==settings.model || driver.closed) throw changed();
          } else if (!usesApi(job.settings.provider)) throw changed();
          this.checkExecutor(job.settings);
        };
        check();
        if (!await projectDocumented(project,await readState(project)) && !await this.featureReviews.verify(project,job))
          throw Error('A documentação completa deste projeto está pendente.');
        if (localTest) await checkLocalModel(settings.model,true);
        check();
        return check;
      },
      update: async args => {
        const control = this.controls.get(job.token);
        const project = this.store.data.projects[job.project];
        const check = () => checkTurn(project,control);
        check();
        if (control.update) throw Error('Já existe uma verificação em andamento.');
        control.update = requestUpdate(this.updates, project, args, signals.ask, check);
        try { return await control.update; }
        finally { delete control.update; }
      },
      message: (text,phase='commentary') => {
        if (typeof text==='string' && text.trim()) void this.publish(job, { type:'message', phase, text }).catch(() => {});
      },
      stage: step => {
        if (!agentId.test(step.agent) || !step.title) return;
        const existing = stages.get(step.agent);
        if (step.state === 'done') {
          if (existing) {
            stages.delete(step.agent);
            void this.publish(job, { type: 'activity', id: existing.id, agent: step.agent, state: 'done',
              title: step.title, detail: step.detail }).catch(() => {});
          }
          return;
        }
        if (existing && !job.events.some(event => event.id === existing.id && event.state === 'done')) return;
        const id = 'etapa-' + randomUUID();
        stages.set(step.agent, { id, title: step.title });
        void this.publish(job, { type: 'step', id, agent: step.agent, title: step.title, detail: step.detail,
          ...(last ? { from: [last] } : {}), model: job.settings.model, reasoningEffort: job.settings.reasoningEffort, speedLabel:job.settings.speedLabel }).catch(() => {});
        last = id;
      },
      ask: async (title, detail, fields) => {
        const id = 'pedido-' + randomUUID();
        job.awaitingApproval = true;
        (job.activeApprovals ??= []).push(id);
        const decisions = fields.find(field=>field.approval)?.options.map(option=>option.value);
        const answer = new Promise(resolve => this.requests.set(id, { resolve, job, decisions:decisions && new Set(decisions) }));
        fields = fields.map(({ options, ...field }) => options?.length
          ? { ...field, type: 'select', explicit: true, options: options.map(option => [option.value, option.label]) }
          : field);
        await this.publish(job, { type: 'question', id, title, detail, fields });
        return answer;
      }
    };
    return signals;
  }

  async clearApprovals(job) {
    const ids = job.activeApprovals || [];
    job.activeApprovals = [];
    job.awaitingApproval = false;
    for (const id of ids) {
      const request = this.requests.get(id);
      this.requests.delete(id);
      request?.resolve({});
      await this.publish(job, { type: 'question_closed', id });
    }
  }

  async nativeProgress(project, job, measurement) {
    const state = await readState(project);
    const report = async (source, counts, modules) => {
      if (job.awaitingApproval) return;
      const progress = snapshot(measurement, source, counts, modules);
      if (progress.source || progress.modules || progress.activity || job.lastProgress) {
        await this.reportProgress(job, progress);
      }
    };
    if (job.skill === 'reversa-new') {
      const creation = state?.newproject_progress;
      const stamp = creation?.last_checkpoint_at;
      if (stamp && stamp !== measurement.priorCreation && stamp !== job.lastNativeCheckpoint) {
        job.lastNativeCheckpoint = creation.last_checkpoint_at;
        await this.publish(job, { type: 'checkpoint', scope: 'work', title: 'Criação · ' + creation.stage,
          reference: '.reversa/state.json#newproject_progress' });
      }
      const total = creation?.mode === 'expresso' ? 8 : creation?.mode === 'guiado' ? 4 : 0;
      const done = Array.isArray(creation?.completed_stages) ? new Set(creation.completed_stages).size : null;
      await report('creation', stamp && stamp !== measurement.priorCreation && total && done !== null && done <= total ? { done, total } : null);
      return state;
    }
    if (job.skill === 'reversa-forward-autonomous') {
      const queue = await forwardProgress(project);
      if (queue) {
        const { batch, done, total } = queue;
        const known = job.nativeTask === batch.id || job.workRefs?.includes(batch.id);
        if (known || (measurement.initial && bindings(measurement.initial, [batch], job).length)) {
          const batchSignature = JSON.stringify(batch);
          if (!known) (job.workRefs ??= []).push(batch.id);
          if (measurement.lastBatch !== batchSignature) {
            await this.publish(job, { type: 'batch', scope: 'work', batch });
            measurement.lastBatch = batchSignature;
          }
          await report('queue', total ? { done, total } : null);
          return state;
        }
      }
      await report();
      return state;
    }
    if (!documentationSkills.has(job.skill)) {
      await report();
      return state;
    }
    for (const [name, checkpoint] of Object.entries(state?.checkpoints || {})) {
      const tag = name + ':' + JSON.stringify(checkpoint);
      if (job.checkpoints.includes(tag)) continue;
      job.checkpoints.push(tag);
      await this.publish(job, { type: 'checkpoint', scope: 'work', title: 'Ponto salvo por ' + name,
        reference: '.reversa/state.json#checkpoints.' + name });
      const agent = documentationAgents[name];
      if (agent) {
        const observed = job.events.findLast(event => event.agent === agent && ['step','activity'].includes(event.type));
        if (observed?.state !== 'done') {
          const previous = job.events.findLast(event => event.agent && event.agent !== agent && event.state === 'done');
          await this.publish(job, { type: 'activity', state: 'done', id: observed?.id || 'native-' + agent, agent,
            title: observed?.title || 'Checkpoint registrado', detail: 'Etapa confirmada nos arquivos do Reversa.',
            from: observed?.from || (previous ? [previous.id] : []), model: job.settings.model, reasoningEffort: job.settings.reasoningEffort, speedLabel:job.settings.speedLabel });
        }
      }
    }
    if (measurement.review) {
      await report('review', await reviewCounts(project, state, measurement));
      return state;
    }
    const plan = await readProject(project, '.reversa/plan.md');
    if (plan && plan !== measurement.priorPlan) delete measurement.priorPlan;
    const counts = plan !== measurement.priorPlan ? planProgress(plan) : null;
    const modules = state?.checkpoints?.archaeologist;
    const analyzed = Array.isArray(modules?.modules_analyzed) ? modules.modules_analyzed.length : 0;
    const pending = Array.isArray(modules?.modules_pending) ? modules.modules_pending.length : 0;
    const stage = state?.phase === 'escavacao' && analyzed + pending && Array.isArray(modules?.modules_pending) &&
      Array.isArray(modules?.modules_analyzed) && JSON.stringify(modules) !== measurement.priorModules
      ? { done: analyzed, total: analyzed + pending } : null;
    await report('documentation', counts, stage);
    return state;
  }

  async reportProgress(job, progress) {
    const signature = JSON.stringify(progress);
    if (signature === job.lastProgress) return;
    job.lastProgress = signature;
    await this.publish(job, { type: 'progress', progress });
  }

  async askForPush(project, job, result) {
    const id = 'publicacao-' + randomUUID();
    try {
      const { account, target, branch, commit } = await this.github.pushTarget(project);
      job.pendingPush = { id, account: account.id, url: target.url, branch, commit };
      const destination = target.host + '/' + target.owner + '/' + target.repository;
      await this.publish(job, { type: 'question', id, title: 'Enviar alterações para o GitHub?',
        detail: [result.text, project.folder + ' · ' + branch + ' · ' + commit, account.login + ' → ' + destination + ' · refs/heads/' + branch].filter(Boolean).join('\n\n'),
        fields: [{ id: 'decision', label: 'Decisão', type: 'select', explicit: true, options: [['cancel', 'Recusar'], ['approve', 'Confirmar envio']] }] });
    } catch (error) {
      await this.publish(job, { type: 'question', id, title: 'O Reversa pediu um envio para o GitHub',
        detail: [result.text,error.message,'Abra GitHub do projeto para configurar o envio e informe ao Reversa como continuar.'].filter(Boolean).join('\n\n') });
    }
  }

  async answerPush(project, job, value) {
    const intent = job.pendingPush;
    const beforeInput = job.retryInput;
    const approved = value?.decision === 'approve';
    const refused = 'A pessoa recusou o envio ao GitHub. Preserve os commits locais.';
    // After a crash, never relay the original approval to the agent as a new instruction.
    job.retryInput = { text:approved
      ? 'A solicitação de envio já foi tratada pelo app, mas o resultado ainda não está disponível nesta tarefa. Não publique nem repita; confira em GitHub do projeto.'
      : refused };
    delete job.pendingPush;
    try { await this.store.save(); }
    catch (error) {
      job.pendingPush = intent;
      job.retryInput = beforeInput;
      throw error;
    }
    if (!approved) return refused;
    let result;
    try { result = await this.github.push(project, intent); }
    catch (error) {
      return 'O envio aprovado não pôde ser confirmado. Informe o resultado à pessoa e não tente publicar sozinho. ' + error.message;
    }
    const receipt = 'Envio aprovado e concluído pelo ReversaShip com a conta ' + result.account + ', na branch ' + result.branch + '.';
    const confirmed = [receipt, result.warning].filter(Boolean).join(' ');
    try { await this.publish(job, { type: 'message', text: confirmed }); }
    catch {
      const warning='O recibo da tarefa não foi salvo. O envio foi confirmado; não repita.';
      const event=job.events?.at(-1);
      if (event?.type==='message' && event.text===confirmed) {
        event.text += ' ' + warning;
        try { this.notify({kind:'session',project:job.project,session:job.token,event}); } catch {}
      }
      return confirmed + '\n' + result.output + '\n' + warning;
    }
    return confirmed + '\n' + result.output;
  }

  offerSuggestion(job, driver, id, input) {
    if (!driver.suggest || !input) return;
    const controller = new AbortController();
    this.observers.set(job.token, controller);
    const event = job.events.findLast(item => item.type === 'question' && item.id === id);
    const metadata = questionMetadata(job, event);
    // Never delay or fail a session because the optional observer is unavailable.
    void resolveAssistant(this, 'interpreter', job).then(config => driver.suggest({ ...input, metadata }, config, controller.signal)).then(async interaction => {
      if (!allowedSuggestion(interaction) || controller.signal.aborted || job.awaitingApproval || lastDecision(job)?.id !== id) return;
      await this.publish(job, { type: 'interaction', question: id, interaction });
    }).catch(error => {
      const settings=this.store.data.assistantModels?.interpreter || job.settings;
      if (settings?.provider==='openrouter' && !controller.signal.aborted && lastDecision(job)?.id===id)
        this.signals(job).message(error.message);
      if (settings?.provider==='anthropic' && !controller.signal.aborted && lastDecision(job)?.id===id)
        this.signals(job).message(error.message);
      if (settings?.acct===local.id && !controller.signal.aborted && lastDecision(job)?.id===id)
        this.signals(job).message('Interpretação local indisponível. '+error.message);
    }).finally(() => {
      if (this.observers.get(job.token) === controller) this.observers.delete(job.token);
    });
  }

  async run(project, job, request, folder, control, recovery) {
    let timer;
    let monitoring;
    const measurements = { review: request.action === 'review' || !!job.retryInput?.review };
    try {
      const previous = lastDecision(job);
      delete job.lastProgress;
      await this.publish(job, { type: 'busy', scope: 'session' });
      this.checkExecutor(job.settings);
      if (request.action === 'review' && job.documentReviewQuestion) {
        await this.publish(job, { type: 'question_closed', id: job.documentReviewQuestion });
        delete job.documentReviewQuestion;
      }
      if (request.action === 'attachments' && job.retryInput?.answerQuestion) {
        await this.publish(job, { type: 'question_closed', id: job.retryInput.answerQuestion });
      }
      const account = job.settings.acct===local.id ? local : job.settings.acct===antigravity.id ? antigravity : await this.accountAt(job.settings.acct);
      if ((usesApi(job.settings.provider)||usesApi(account?.provider)) &&
          (account?.provider!==job.settings.provider||account.id!==job.settings.acct)) throw changed();
      if (account?.provider==='google' && account!==antigravity) {
        throw Error('Escolha Google com a conta gerida pelo Antigravity.');
      }
      control.check();
      if (!account) throw Error('A conta selecionada foi desconectada. Vincule a conta novamente ou inicie com outra.');
      const codex = account.provider==='openai';
      let point, restored, target;
      if (recovery) {
        if (!codex || recovery.profileId!==account.profileId) throw changed();
        if (recovery.point.sent) {
          restored = await this.recovery.verify(job, project, recovery.point, true);
          if (restored.source.turnId!==recovery.turn || digest(restored.text)!==recovery.answer) throw changed();
        } else {
          point = recovery.point;
        }
      }
      const before = await readState(project);
      job.skill ??= request.entry?.skill;
      if (job.skill==='reversa-reviewer' && !job.turns && !job.dispatched) {
        const target=reviewTarget(before,(await projectFilesNamed(project,outputFolder(before),'*.md',64)).length);
        if (!target) throw Error('Ainda não encontrei documentação do Reversa para revisar. Use Documentar o app primeiro.');
        const expected=job.options?.reviewTarget;
        if (expected && (expected.folder!==target.folder || expected.level!==target.level)) {
          throw Error('A documentação ativa mudou. Confira a aba Documentação antes de iniciar uma nova revisão.');
        }
      }
      let reviewedVersion;
      if ((documentationRequired.has(job.skill) || job.skill === 'reversa-add') && !await projectDocumented(project, before)) {
        reviewedVersion = await this.featureReviews.verify(project, job);
        if (!reviewedVersion) throw Error('A documentação completa deste projeto está pendente.');
      }
      if (documentationSkills.has(job.skill) && !job.turns && !request.previousSession) {
        job.checkpoints = Object.entries(before?.checkpoints || {}).map(([name, value]) => name + ':' + JSON.stringify(value));
      }
      control.check();
      if (!job.version) {
        job.version = reviewedVersion || await installLocal(project.folder, request.questionMode);
        await this.store.save();
      }
      control.check();
      const kind = request.action;
      const hadSession = !!job.providerSession;
      let driver = this.live.get(job.token);
      if (driver?.closed) {
        this.live.delete(job.token);
        driver = null;
      }
      if (driver && point) throw changed();
      if (account===antigravity) {
        if (!job.providerSession && (job.dispatched || job.turns))
          throw Error('Falta a conversa original do Antigravity. Nenhuma nova sessão foi aberta.');
        if (driver && (driver.account!==antigravity || driver.id!==job.providerSession))
          throw Error('A sessão ativa não corresponde à conversa do Antigravity.');
      }
      if (usesApi(account.provider)) {
        if (!job.providerSession && (job.dispatched || job.turns)) throw changed();
        if (driver && (driver.session!==job.providerSession || driver.account?.id!==account.id ||
            driver.account.provider!==account.provider || driver.task!==job.task || driver.project!==project)) throw changed();
      } else if (driver && usesApi(driver.account?.provider)) throw changed();
      if (!driver && !restored) {
        if (codex) {
          if (!valid(account.profileId)) throw Error(loginNeeded);
          if (job.profileId && job.profileId!==account.profileId) throw changed();
          if (job.providerSession && !job.profileId && !point) {
            // Normal continuation of a pre-isolation checkpoint. Never attach
            // the new client to the Desktop or replay an unconfirmed delivery.
            if (job.transfer || job.pendingPush || job.activeApprovals?.length ||
                job.events.slice(0,-1).findLast(e=>e.type!=='idle')?.type==='failed') throw uncertain();
            point = anchor(job);
          }
          if (point) await this.recovery.verify(job, project, point);
        }
        for (const [token, previous] of this.live) {
          if (token !== job.token && this.store.data.sessions[token]?.project === project.key) {
            previous.close();
            this.live.delete(token);
          }
        }
        const factory = driverFor[account.provider];
        if (!factory) throw Error('O provedor selecionado está indisponível.');
        driver = new factory(project, this.signals(job), account, this.store.folder,
          usesApi(account.provider)?{api:this[account.provider],store:this.store,task:job.task}:undefined);
        try {
          await driver.connect();
          control.check();
          target = await driver.start(point ? {...job.settings,approvalsReviewer:'user'} : job.settings,
            point ? null : job.providerSession, {
            handoff:point ? handoff(point,job.skill) +
              (point.hash && job.entry?.type!=='custom' ? questionPolicy(request.questionMode || job.questionMode) : '') : '',
            outputFolder:before?.output_folder ? outputFolder(before) : null,
            custom:job.entry?.type==='custom', questionMode:request.questionMode || job.questionMode
          });
          if (point) {
            if (!valid(target) || target===point.source) throw changed();
          } else {
            if (codex && job.providerSession && job.providerSession!==target) throw changed();
            job.providerSession = target;
            if (codex) job.profileId = account.profileId;
          }
        } catch (error) {
          driver.close();
          throw error;
        }
        this.live.set(job.token, driver);
        await this.store.save();
      }
      if (kind === 'resume') await this.publish(job, { type: 'resumed', scope: 'work',
        ...(request.text ? { guidance: request.text } : {}) });
      // A prior delivery may leave a complete plan on disk for the next turn.
      const fresh = kind === 'start' || job.events.some(e => e.type === 'completed' && e.scope === 'work');
      if (job.skill === 'reversa-new' && fresh) measurements.priorCreation = before?.newproject_progress?.last_checkpoint_at;
      if (documentationSkills.has(job.skill)) {
        if (measurements.review) {
          await this.reportProgress(job, snapshot(measurements, 'review', await reviewCounts(project, before, measurements)));
        } else if (fresh || documentComplete(before)) {
          measurements.priorPlan = await readProject(project, '.reversa/plan.md').catch(() => null);
          measurements.priorModules = JSON.stringify(before?.checkpoints?.archaeologist);
        }
      }
      timer = setInterval(() => {
        if (job.awaitingApproval) { delete measurements.total; delete measurements.stage; return; }
        if (monitoring) return;
        monitoring = this.nativeProgress(project, job, measurements).catch(() => {}).finally(() => { monitoring = null; });
      }, 2500);
      const entry = job.entry?.type==='custom' ? job.entry : request.entry || job.entry;
      const input = job.retryInput;
      const questionMode = ['file', 'chat'].includes(request.questionMode) ? request.questionMode : job.questionMode;
      const native = !input && entry && ['start', 'resume'].includes(kind) && (!hadSession || job.dispatched === false) && !job.turns;
      let text;
      control.check();
      if (input && job.pendingPush && input.question === job.pendingPush.id) {
        text = await this.answerPush(project, job, input.value);
        job.retryInput = { text };
        await this.store.save();
      } else if (input) {
        text = input.text ?? Object.values(input.value || {}).flat().map(String).join('\n');
      } else if (native) text = taskText({ entry, options: entry.type==='custom' ? job.options : request.options || job.options, questionMode });
      else text = 'Quero continuar o trabalho que deixei para depois. Use a conversa original e o último checkpoint salvo pelo Reversa.';
      if (native && reviewedVersion) {
        text += '\n\nA pessoa confirmou a cobertura de _reversa_sdd para esta tarefa. Leia as especificações e lacunas existentes. Preserve as fases da descoberta e as permissões. Se faltar cobertura para o pedido, pare e explique a lacuna.';
      }
      if (!point?.hash && !native && !input?.review && questionMode && questionMode !== job.questionMode) {
        text += '\n\nConfiguração do projeto para este trabalho. ' + questionPolicy(questionMode);
      }
      const track = ['reversa-forward-autonomous','reversa-brainstorm','reversa-forward'].includes(job.skill);
      const priorRecords = track ? await nativeTasks(project).catch(() => null) : null;
      measurements.initial = priorRecords;
      const result = restored || await driver.turn({ text, entry: native ? entry : null, config: job.settings, images: input?.images, control,
        onProgress: (method, data) => observeExecutor(measurements, method, data),
        onDispatch: async change => {
          if(change && (!usesApi(account.provider)||typeof change!=='function'))throw changed();
          if(change)control.check();
          if (point) {
            await this.recovery.verify(job, project, point);
            control.check();
            if (point.hash && digest(job.retryInput?.text || '')!==point.hash) throw changed();
          }
          const queued = job.retryInput;
          const wasDispatched = job.dispatched;
          const previousMode = job.questionMode;
          if (!change && !point && wasDispatched && !queued && previousMode === questionMode) return;
          const oldProfile = job.profileId;
          if (point) {
            job.transfer = {...point, target, sent:digest(text)};
            job.providerSession = target;
            job.profileId = account.profileId;
          }
          job.dispatched = true;
          if (!input?.review) job.questionMode = questionMode;
          delete job.retryInput;
          try { await this.store.save(change); if(!change)control.check(); }
          catch (error) {
            if (point) {
              job.providerSession = point.source;
              job.profileId = oldProfile;
              job.transfer = point.hash ? point : undefined;
            }
            job.dispatched = wasDispatched;
            job.questionMode = previousMode;
            job.retryInput = queued;
            throw error;
          }
        }
      });
      this.controls.delete(job.token);
      if (control.update) {
        await this.clearApprovals(job);
        await control.update.catch(() => {});
      }
      if (job.activeApprovals?.length) await this.clearApprovals(job);
      const turn = captureTurn(job, result);
      if (job.transfer?.sent) {
        const {source,turn:previousTurn,target} = job.transfer;
        (job.sessionHistory ??= []).push({source,previousTurn,target,number:turn.number});
        job.settings = {...job.settings,approvalsReviewer:'user'};
        delete job.transfer;
      }
      clearInterval(timer);
      await monitoring;
      const state = await this.nativeProgress(project, job, measurements);
      let batch;
      if (priorRecords) {
        const records = await nativeTasks(project).catch(() => null);
        if (records) {
          job.workRefs = [...new Set([...(job.workRefs || []), ...bindings(priorRecords, records, job)])];
          batch = records.find(r => r.family === 'queue' && job.workRefs.includes(r.id));
        }
      }
      const canReview = result.kind === 'question' && documentation.has(job.skill) && state?.answer_mode === 'file';
      const review = canReview ? await readDocumentationReview(project, state).catch(() => null) : null;
      const { interaction, attention, delivery, reviewFile: reviewPending, ambiguous, responseKind, notice } = resolveTurn(turn, {
        previous, state, batch, complete: documentComplete(state), questions: review?.publicData.questions
      });
      if (result.kind === 'github_push') {
        await this.askForPush(project, job, result);
      } else if (reviewPending && delivery) {
        const { documents } = await collectDocuments(project, outputFolder(state));
        await this.publish(job, { type: 'completed', scope: 'work', title: 'Documentação pronta para validar', detail: result.text, documents, attention, documented: true });
      } else if (result.kind === 'question') {
        const id = 'pergunta-' + randomUUID();
        if (reviewPending) job.documentReviewQuestion = id;
        await this.publish(job, { type: 'question', id, title: result.title || 'O Reversa aguarda uma resposta', detail: result.text, interaction, responseKind, reviewFile: !!reviewPending });
        if (ambiguous && driver) this.offerSuggestion(job, driver, id, ambiguous);
      } else if (result.kind === 'completed' && documentationSkills.has(job.skill) && !documentComplete(state)) {
        await this.publish(job, { type: 'paused', scope: 'work', title: 'Documentação em andamento',
          detail: [result.text, 'O plano do Reversa ainda registra fases pendentes. Retome este trabalho para continuar.'].filter(Boolean).join('\n\n') });
      } else if (result.kind === 'completed' && job.skill === 'reversa-new' && !await projectDocumented(project, state)) {
        await this.publish(job, { type: 'paused', scope: 'work', title: 'Criação em andamento',
          detail: [result.text, 'O Reversa ainda não registrou o encerramento da criação com as especificações do projeto.'].filter(Boolean).join('\n\n') });
      } else if (result.kind === 'completed' && job.nativeTask?.startsWith('reversa-bug/') &&
          !(await nativeTasks(project)).some(task => task.id === job.nativeTask && task.result)) {
        await this.publish(job, { type: 'paused', scope: 'work', title: 'Correção em andamento',
          detail: [result.text, 'O registro do Reversa ainda não confirma que este defeito foi resolvido.'].filter(Boolean).join('\n\n') });
      } else if (result.kind === 'paused' || result.kind === 'completed') {
        const { documents } = await collectDocuments(project, outputFolder(state));
        await this.publish(job, { type: result.kind, scope: 'work', title: result.title || 'Resultado do Reversa',
          detail: result.text, documents, interaction, attention, documented: await projectDocumented(project, state) });
      } else await this.publish(job, { type:'message', phase:'final', title:result.title, notice, text:result.text?.trim() ? result.text :
        'O executor terminou este turno sem uma resposta final. O trabalho continua aberto. Você pode pedir uma atualização aqui.', interaction });
    } catch (error) {
      const lost = error.executorDisconnected && !control.stopping && !this.closing && turnEvidence(job);
      this.controls.delete(job.token);
      clearInterval(timer);
      await monitoring;
      await this.clearApprovals(job);
      const refused = error.message===conflict(job.providerSession);
      if (job.transfer || refused) {
        this.live.get(job.token)?.close();
        this.live.delete(job.token);
        const receipt = !!job.transfer?.sent;
        await this.publish(job, {type:'failed',scope:'work',title:'Sessão protegida', writerRejected:refused ? job.providerSession : undefined,
          recovery:receipt?'receipt':'review',
          detail:receipt?'O envio ficou sem confirmação. Confira o histórico antes de continuar.':
            job.transfer ? error.message : 'A sessão já está aberta em outro processo. Seu pedido foi preservado.'});
        return;
      }
      if (error.code==='TURN_INTERRUPTED' || error.code==='BEFORE_DISPATCH' ||
          (control.stopping && error.executorDisconnected)) {
        const reason = error.executorDisconnected ? 'A conexão foi encerrada durante a parada solicitada.' :
          error.code==='BEFORE_DISPATCH' ? 'O próximo pedido ficou guardado para a retomada.' :
          'O executor confirmou a interrupção. Alterações já feitas foram mantidas. A etapa em curso pode estar incompleta.';
        await this.publish(job,{type:'paused',scope:'work',title:'Trabalho interrompido',
          detail:reason+' Ao retomar, o Reversa usa a conversa e os pontos que já conseguiu salvar.'});
        return;
      }
      await this.publish(job, { type: /cota|assinatura|crédito|limite|quota|rate.limit|usage.limit|resource.exhausted/i.test(error.message) ? 'blocked' : 'failed',
        scope: 'work', title: 'A execução precisa de atenção', detail: error.message,
        ...(lost?.active ? {interrupted:true,stage:lost.stage} : {}) });
      const live = this.live.get(job.token);
      live?.close();
      this.live.delete(job.token);
    } finally {
      this.controls.delete(job.token);
      clearInterval(timer);
      job.running = false;
      job.awaitingApproval = false;
      this.running.delete(folder);
      await this.publish(job, { type: 'idle', scope: 'session' });
      this.notify({ kind: 'project-updated', project: project.key, task: job.task });
    }
  }

  close() {
    this.closing = true;
    this.workListeners.clear();
    for (const controller of this.observers.values()) controller.abort();
    this.observers.clear();
    for (const approval of this.requests.values()) approval.resolve({});
    for (const driver of this.live.values()) driver.close();
  }
}

module.exports = { Sessions, documentComplete, projectDocumented, planProgress, estimateProgress };
