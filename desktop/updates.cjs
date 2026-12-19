const { randomUUID } = require('node:crypto');
const delivery = require('./delivery.cjs');
const { BuildSpaceError } = require('./build-space.cjs');
const profile = require('./update-profile.cjs');
const { stages, digest } = profile;
const registration = require('./register-executor.cjs');
const writes = new Set(['backup','restore','stage','activate','rollback']);
const changed = 'A revisão, a receita ou o destino mudou. Reabra a atualização para conferir.';
const unknown = 'A operação ficou sem confirmação. Consulte o resultado antes de prosseguir. A escrita não será repetida.';

const privateSteps = ['test','stage','preflight','backup','restore'];
function nextStep(completed,plan) {
  if (plan?.privateRehearsal) return privateSteps.find(step=>!completed[step]) || null;
  if (completed.rollback) return completed.verifyRollback ? null : 'verifyRollback';
  return stages.slice(0,7).find(step=>!completed[step]) || null;
}

class Updates {
  constructor(store, ops = { ...delivery, ...profile }, progress = ()=>{}) {
    this.store = store;
    this.ops = ops;
    this.progress = progress;
    this.reviews = new WeakMap();
  }

  async review(project) {
    this.reviews.delete(project);
    const remote = project.production;
    if (!remote) throw Error('Configure o servidor SSH deste projeto.');
    const scope = digest([project.key, project.folder, remote]);
    const history = Object.values(project.updateRuns || {});
    const unresolved = history.find(run=>run.registration?.state==='pending' || run.pending || run.completed.activate && !run.completed.verify && !run.completed.verifyRollback ||
      run.completed.rollback && !run.completed.verifyRollback);
    if (unresolved && unresolved.scope !== scope) throw Error('Há uma atualização pendente no destino anterior. Volte a esse destino para conferir.');
    let plans = [], notice = '';
    try { plans = await this.ops.plans(project); }
    catch (error) { notice = error.code || error.cmd ? 'Confira a leitura da receita versionada e do commit local.' : error.message; }
    const latest = history.filter(run=>run.scope===scope && run.completed.activate)
      .sort((a,b)=>b.completed.activate.at-a.completed.activate.at)[0];
    const current = latest?.completed.rollback ? null : latest;
    const recovery = unresolved || current;
    if (recovery && !plans.some(p=>p.id===recovery.plan.id)) plans.push({ ...recovery.plan, recovery:true });
    if (unresolved) plans = plans.filter(p=>p.id===unresolved.plan.id);
    if (!plans.length) throw Error(notice || changed);
    const server = await this.ops.endpoint(remote).catch(()=>null);
    if (!server) throw Error('O OpenSSH não identificou o servidor configurado. Confira o endereço e a porta.');
    const ticket = randomUUID();
    const options = plans.map(plan=>{
      const run = project.updateRuns?.[plan.id];
      if (run && run.server!==server) throw Error('O endereço efetivo do servidor mudou. Confira a configuração SSH.');
      const completed = run?.completed || {};
      const pending = run?.pending || null;
      const next = nextStep(completed,plan);
      registration.guard(run);
      return { plan, executor:registration.binding(run), approved:!!run, completed, pending, fault:run?.fault,
        next: pending || (plan.recovery && !['verify','verifyRollback'].includes(next) ? null : next),
        canRollback: !pending && !!completed.activate && !completed.rollback && current===run };
    });
    for (const option of options) {
      option.registration=registration.offer(project,option.plan,server);
      if (option.plan.privateRehearsal) {
        option.canRollback=false;
        option.publicationBlock='Este destino permite apenas ensaio em área privada. A versão em uso permanece intacta.';
        continue;
      }
      if (option.plan.automatic && !option.pending && ['stage','activate'].includes(option.next)) {
        try {
          option.publicationBlock = await this.publicationBlock(project,option.plan,server,option.completed);
        } catch (error) { if(option.executor)throw error;option.publicationBlock=error.message; }
      }
    }
    this.reviews.set(project,{ticket,options,scope,server,expires:Date.now()+600000});
    return { ticket, options, server, notice };
  }

  async checkServer(project, plan, server) {
    try {
      const remote = project.production;
      if (await this.ops.endpoint(remote)!==server || await this.ops.confirmRemote(remote)!==plan.target.folder) throw Error();
    } catch { throw Error('SSH indisponível ou destino diferente do revisado. Confira a identidade, a porta e a pasta.'); }
    if (plan.adapter) {
      await registration.active(project,plan,server);
      try { return await profile.call(this.ops,project,plan,'probe','capabilities',{}); }
      catch { throw Error('O servidor não confirmou o adaptador, as etapas e a consulta de resultados exigidos pela receita.'); }
    }
  }

  async publicationBlock(project,plan,server,completed) {
    const probe=await this.checkServer(project,plan,server);
    if (project.updateRuns?.[plan.id]?.registration?.artifact && (!completed.restore?.proof || probe?.restoreProof!==completed.restore.proof))
      throw Error('O servidor não confirmou o ensaio do pacote atual. Confira o registro antes de publicar.');
    if (probe?.mode==='rehearsal') return 'Este destino permite apenas ensaio. Para publicar, selecione um destino com ativação, verificação e retorno habilitados e teste nele.';
    if (probe?.mode!=='deploy' || !probe.full) return 'O servidor precisa confirmar permissão para publicar, ativar, verificar o serviço e retornar à versão anterior.';
    if (!completed.restore?.proof || probe.restoreProof!==completed.restore.proof) return 'O servidor precisa confirmar o mesmo ensaio de restauração para esta versão e receita. Confira o procedimento antes de publicar.';
    return null;
  }

  async perform(project, input) {
    const review = this.reviews.get(project);
    this.reviews.delete(project);
    const option = review?.options.find(o=>o.plan.id===input.id);
    if (!option || input.ticket!==review.ticket || Date.now()>review.expires || input.confirmed!==true ||
      review.scope!==digest([project.key,project.folder,project.production])) throw Error('Confira o plano e confirme a ação nesta janela.');
    const state=project.updateRuns?.[option.plan.id];
    if(option.executor!==registration.binding(state)) throw Error(changed);
    registration.guard(state);
    if (input.step==='replace-executor' || input.step==='registration-status') {
      return registration.perform(this,project,review,option,input.step);
    }
    if (state?.registration?.state==='pending'||option.registration?.checking) throw Error('Consulte o registro pendente antes de continuar.');
    if (!option.plan.automatic) return this.single(project,review,option,input);
    const {plan,next,pending,canRollback}=option;
    const prepare=plan.privateRehearsal ? privateSteps : ['test','preflight','backup','restore'];
    const actions={
      prepare: !pending && prepare.includes(next) && [...(!option.approved?['approve']:[]),...prepare.slice(prepare.indexOf(next))],
      apply: !plan.privateRehearsal && !pending && option.publicationBlock===null && ['stage','activate'].includes(next) && [...(next==='stage'?['stage']:[]),'activate','verify'],
      health: !pending && ['verify','verifyRollback'].includes(next) && [next],
      rollback: canRollback && ['rollback','verifyRollback'],
      status: pending && ['status']
    };
    const sequence=actions[input.step];
    if (!Array.isArray(sequence)) throw Error('Esta ação não está liberada para a revisão escolhida.');
    // A single user decision is scoped to one plan. Recovery never replays the sequence.
    for (const step of sequence) {
      this.progress({kind:'update-progress',project:project.key,id:plan.id,step});
      const run=project.updateRuns?.[plan.id];
      try {
        const receipt=await this.single(project,review,{...option,next:nextStep(run?.completed||{},plan),
          canRollback:canRollback || step==='rollback' && !!run?.completed.activate},{step});
        if (receipt?.notStarted) return receipt;
      } catch (error) {
        if (error.canReturn && step==='verify' && input.step==='apply') {
          sequence.push('rollback','verifyRollback');
          continue;
        }
        const state=project.updateRuns?.[plan.id];
        if (state) {
          state.fault={step:pending||step,at:Date.now()};
          await this.store.save().catch(()=>{});
        }
        if (error.cmd || error.code) throw Error('Confira a revisão, os testes locais e a conexão antes de prosseguir.');
        throw error;
      }
    }
    return {returned:sequence.includes('rollback')};
  }

  async single(project,review,option,input) {
    const { plan, pending, canRollback } = option;
    const run = project.updateRuns?.[plan.id];
    if(option.executor!==registration.binding(run))throw Error(changed);
    registration.guard(run);
    const step = input.step;
    const allowed = !run ? ['approve'] : pending ? ['status'] : [option.next, canRollback && 'rollback'];
    if (typeof step!=='string' || !allowed.includes(step)) throw Error('Esta etapa não está liberada.');
    if (!plan.recovery && !pending && !['rollback','verifyRollback'].includes(step)) {
      if (!(await this.ops.plans(project)).some(p=>p.id===plan.id)) throw Error(changed);
    }
    if (plan.privateRehearsal) {
      const action=pending||step;
      if (action!=='approve' && !privateSteps.includes(action)) throw Error('Destino exclusivo de ensaio.');
      if (!['approve','test'].includes(action)) {
        await this.checkServer(project,plan,review.server);
        if (action!=='stage' && (!run.completed.stage || !await this.ops.stagedRevision(project,plan.commit))) {
          throw Error('A revisão privada não está mais no destino aprovado.');
        }
      }
    } else if (plan.automatic && ['stage','activate'].includes(step)) {
      const block=await this.publicationBlock(project,plan,review.server,run.completed);
      if (block) throw Error(block);
    } else if (!plan.automatic || !['approve','test'].includes(step)) await this.checkServer(project,plan,review.server);
    if (!run) {
      const runs = project.updateRuns ??= {};
      runs[plan.id] = { scope:review.scope, server:review.server, plan, approvedAt:Date.now(), completed:{} };
      try { await this.store.save(); }
      catch { delete runs[plan.id]; throw Error('Não foi possível registrar a aprovação.'); }
      return;
    }
    const action = pending || step;
    const method = plan.methods[action];
    const manual = method==='manual';
    const manualProof = input.proof;
    if (manual && (input.attested!==true || typeof manualProof!=='string' || !/^[a-f0-9]{64}$/.test(manualProof))) {
      throw Error('Confirme a operação manual e informe o SHA-256 do comprovante.');
    }
    if (!pending && action==='stage') {
      await this.ops.reviewDelivery(project,run.completed.test,plan);
    }
    if (!pending && action==='activate' && !await this.ops.stagedRevision(project,plan.commit).catch(()=>false)) {
      throw Error('A revisão preparada não foi encontrada no servidor. A ativação está bloqueada.');
    }
    let exists = false;
    if (action==='stage' && !pending) {
      try { exists = await this.ops.stagedRevision(project,plan.commit); }
      catch { throw Error('Não foi possível conferir a referência Git de destino. Nenhuma transferência iniciada.'); }
      if (plan.privateRehearsal && !exists) await this.checkServer(project,plan,review.server);
    }
    const writing = writes.has(action) && !manual;
    if (writing && !pending) {
      run.pending=action;
      try { await this.store.save(); }
      catch { delete run.pending; throw Error('Não foi possível salvar o ponto de retomada. Nenhuma ação iniciada.'); }
    }
    const before = project.lastDelivery;
    const beforeFault = run.fault;
    const clearPending = async () => {
      delete run.pending;
      delete run.fault;
      try { await this.store.save(); }
      catch {
        run.pending=action;
        if (beforeFault) run.fault=beforeFault;
        throw Error(unknown);
      }
    };
    let proof, details;
    try {
      if (manual) proof = manualProof;
      else if (method==='compose' || method==='node') {
        const result = await this.ops.testEnvironment(project,method);
        if (result.commit!==(plan.checkout||plan.commit) || !(await this.ops.plans(project)).some(p=>p.id===plan.id)) throw Error();
        proof = digest([plan.id,action,result.at,result.report]);
      } else if (method==='ssh') {
        proof = digest([plan.id,action,review.server]);
      } else if (method==='git') {
        const { commit, destination } = plan;
        if (!pending && !exists) {
          await this.ops.deliverRevision(project,{commit,destination},run.completed.test,plan);
        }
        if (!await this.ops.stagedRevision(project,commit)) throw Error();
        const ref='refs/reversaship/releases/'+commit;
        if (!plan.privateRehearsal) project.lastDelivery={commit,destination,ref,at:Date.now()};
        proof = digest([plan.id,action,ref]);
      } else if (method==='recipe') {
        const result = await profile.call(this.ops,project,plan,pending?'status':'run',action,run.completed);
        if (result?.notStarted && pending && writing) return clearPending().then(()=>({notStarted:true}));
        if (plan.automatic) details=result;
        proof=details?.proof || result;
      } else throw Error();
    } catch (error) {
      if (method === 'compose' && error instanceof BuildSpaceError) throw error;
      if (plan.automatic && error.unchanged) {
        await clearPending();
        throw Error('O servidor recusou a operação antes de alterar o serviço. Confira os dados e a versão ativa.');
      }
      if (error.canReturn) throw error;
      if (plan.automatic && !run.pending) throw Error({
        test:'Os testes locais falharam ou o código mudou. Confira a suíte local. Nada enviado.',
        preflight:'O servidor não confirmou as condições de atualização. Nada enviado.',
        verify:'O serviço ainda não confirmou a saúde da nova versão. Confira o resultado ou solicite o retorno.',
        verifyRollback:'O retorno ainda precisa da verificação do serviço.'
      }[action] || 'Etapa sem confirmação.');
      throw Error(run.pending ? unknown : 'A etapa não foi confirmada. Confira o resultado na plataforma antes de tentar novamente.');
    }
    run.completed[action]={method,proof,...details,at:Date.now(),commit:plan.commit,
      ...(run.registration?.artifact && action!=='test' && {executor:run.registration.artifact})};
    delete run.fault;
    delete run.pending;
    try { await this.store.save(); }
    catch {
      delete run.completed[action];
      if (beforeFault) run.fault=beforeFault;
      if (writing) run.pending=action;
      if (action==='stage') project.lastDelivery=before;
      throw Error(writing ? unknown : 'Não foi possível guardar o comprovante desta etapa.');
    }
  }
}

module.exports = { Updates, nextStep };
