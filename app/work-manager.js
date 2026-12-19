// Shared by Electron and the renderer. No disk, timers, DOM, model or dispatch access.
(function (root, build) {
  const manager = build();
  if (typeof module === 'object' && module.exports) module.exports = manager;
  else root.reversaWork = manager;
})(globalThis, function () {
  'use strict';
  const waiting = new Set(['Aguarda tarefa vinculada','Pendente','Para continuar','Aguarda sua resposta',
    'Em andamento','Bloqueada','Conferir registro','Revisão disponível','Pausada']);
  const rank = item => /^P[0-3]$/.test(item.priority) ? Number(item.priority[1]) : 4;
  const open = review => review?.questions?.some(q => q.status !== 'applied');

  function reviewLabel(review) {
    if (!open(review)) return '';
    const n = review.questions.filter(q => q.status === 'pending').length;
    const saved = review.questions.filter(q => q.status === 'saved').length;
    return [n && (n===1?'1 pergunta aguardando resposta':n+' perguntas aguardando resposta'),
      saved && (saved===1?'1 resposta aguardando revisão':saved+' respostas aguardando revisão')].filter(Boolean).join(' · ');
  }

  function currentReview(review, run) {
    if (!open(review) || !run?.token || review.session!==run.token || review.task!==run.id) return null;
    if (run.reviewAfter?.session===run.token && run.reviewAfter.seq>review.sequence) return null;
    return review;
  }

  // Never turn a restricted planning instruction into an unrestricted start.
  function exactInteraction(text, control) {
    if (typeof text!=='string') return control;
    const last=text.trim().split(/\n\s*\n/).at(-1);
    if (!last || /<!--|\x60{3}|~~~|exemplo|anterior|não (?:digite|responda)|já respondeu|depois (?:digite|responda)/i.test(text)) return control;
    const literal=last.match(/\b(?:digite|responda)(?: com)?\s+[*\x60“"]*(INICIAR até o to-do|RETOMAR)[*\x60”"]*[.!\s]*$/i);
    if (!literal || (control && control.type!=='command')) return control;
    return {type:'command',command:literal[1]};
  }

  function assess(result, projection, complete=false) {
    // Legacy callers can lack a projection or supply a truncated planning command.
    // Never rediscover an action from a turn already classified as open.
    const legacy=projection===undefined || projection?.interaction?.command==='INICIAR';
    projection??={};
    const interaction=!result.fields?.length && !projection.preserveText && ['question','message','completed','unknown'].includes(result.kind)
      ? (legacy ? exactInteraction(result.text,projection.interaction) : projection.interaction) : undefined;
    const delivery=result.kind==='completed' || !!(result.kind==='question' && projection.reviewFile && complete);
    let attention=null;
    if (projection.reviewFile) attention='review';
    else if (result.kind==='question' || result.kind==='github_push') attention='request';
    else if (['blocked','paused','failed'].includes(result.kind)) attention='resume';
    else if (delivery && (interaction?.optional || interaction?.type==='command' && /^CONTINUAR\b/i.test(interaction.command))) attention='suggestion';
    else if (interaction) attention='decision';
    return {delivery,attention,interaction};
  }

  // Merge only native evidence. Keep user records, receipts, drafts and session IDs intact.
  function reconcile(ledger, records, run, origin, now) {
    const owners=new Map(ledger.map(t=>[t.id,t]));
    const seen=new Set(), claimed=new Set();
    const grouped=new Set(records.filter(r=>r.family==='queue').flatMap(r=>r.items
      .map((item,i)=>item.folder?'reversa-feature/'+item.folder:'reversa-queue/'+r.id.slice('reversa-batch/'.length)+'/'+i)));
    for (const record of records) {
      const id='arquivo/'+record.id;
      const owner=record.owner && owners.get(record.owner);
      let entry=owner || owners.get(id);
      if (!entry) {
        entry={id,externalId:record.id,source:'session',type:'Tarefa do Reversa',at:now,
          parent:origin!==id ? origin : undefined};
        ledger.push(entry);
        owners.set(id,entry);
      }
      if (owner && owner.id!==id) claimed.add(id);
      seen.add(entry.id);
      const changed=entry.nativeStatus!==record.status || entry.native?.id!==record.id;
      entry.native=record;
      entry.nativeStatus=record.status;
      delete entry.nativeMissing;
      delete entry.superseded;
      if (entry.id===id) {
        Object.assign(entry,{name:record.title,kind:record.kind,path:record.path,detail:record.detail,
          priority:record.priority,reference:record.reference,bugId:record.bugId,launchOptions:record.options});
      }
      if (run?.id===entry.id && !run.outcome) continue;
      if (entry.id!==id && (!['queue','idea'].includes(record.family) || entry.result && !record.result)) continue;
      if (!changed && entry.status && !record.result) continue;
      entry.status=record.status;
      if (record.result) {
        if (!entry.result || !entry.started) entry.result=record.result;
        entry.ended??=now;
      } else if (!entry.started) { delete entry.result; delete entry.ended; }
    }
    for (const t of ledger) {
      if (seen.has(t.id)) continue;
      if (!t.id.startsWith('arquivo/')) { delete t.native; delete t.nativeStatus; continue; }
      const retired=claimed.has(t.id) || grouped.has(t.externalId) || t.externalId?.startsWith('reversa-queue/') ||
        ['idea','queue','feature','paused','assumptions'].includes(t.native?.family) || t.native?.warning;
      if (retired && t.id!==run?.id) t.superseded=true;
      if (!t.result && !t.savedSession && t.id!==run?.id) t.nativeMissing=true;
    }
  }

  function classify(t, review) {
    if (t.superseded || t.archivedAt) return null;
    if (t.id===review?.task && open(review)) return {kind:'review',label:reviewLabel(review)};
    const n=t.native;
    if (n?.warning) return {kind:'warning',label:'Conferir registro'};
    if (n?.family==='assumptions') return t.seenRevision===n.revision ? null : {kind:'assumptions',label:'Revisar premissas'};
    if (t.followup?.kind==='decision' && t.result && t.status==='Encerrada') return t.followup;
    if (n?.family==='queue' && !n.result) return {kind:'queue',label:n.status==='Bloqueada'?'Fila bloqueada':'Retomar fila'};
    if (n?.family==='idea') return {kind:'idea',label:'Retomar brainstorm'};
    if (t.status==='Sugerida') return {kind:'suggestion',label:'Sugestão'};
    if (waiting.has(t.status)) return {kind:'pending',label:t.status};
    if (t.followup) return {kind:t.followup.kind,label:t.followup.label};
    return null;
  }

  function busyProject(p) {
    return !!(p.journey || (p.stage && !p.preparing) || p.engine?.run);
  }

  function canStart(t) {
    if (t.archivedAt || t.nativeMissing || t.superseded || t.native?.warning || t.native?.family==='assumptions') return false;
    if (t.result && t.followup && t.status==='Encerrada') return false;
    if (['queue','idea'].includes(t.native?.family)) return !t.native.result;
    return ['Sugerida','Pendente','Bloqueada','Para continuar'].includes(t.status);
  }

  const prompts=new Map([
    ['queue',['Fila aguardando decisão','Explique como quer seguir com o bloqueio. Responder aqui não altera as permissões do projeto.']],
    ['briefing',['Entrevista em aberto','Responda aos pontos da entrevista juntos. A confirmação do plano vem depois.']],
    ['partial',['Decisões em aberto','Você pode responder só aos itens que já decidiu. Indique o número de cada um.']],
    ['mode-start',['Escolha e autorização','Indique o modo desejado e diga se autoriza a execução nas condições apresentadas.']],
    ['queue-start',['Confirmação da fila','Confira as escolhas da fila. Inclua o comando de início apenas se quiser autorizar a execução.']],
    ['alternative',['Aguarda dados da integração','Informe os dados disponíveis ou indique onde está o arquivo solicitado.']],
    ['evidence',['Escolha e evidências','Indique a opção e inclua as evidências solicitadas. Se não houver outras, informe isso junto com a escolha.']],
    ['briefing-start',['Entrevista e autorização','Responda aos pontos da entrevista. Inclua o comando de início somente se quiser autorizar a execução agora.']],
    ['joint',['Decisão em conjunto','O pedido envolve mais de uma alteração. Especifique o que aprova, o que quer ajustar e o que deve ficar pendente.']],
    ['verdict',['Aguarda avaliação da regra','Diga se a regra corresponde ao que o sistema deve fazer. Se precisar de mais evidências, peça ao Reversa.']],
    ['clarification',['Dúvida da documentação','Responda à dúvida acima. Se uma parte ainda depender de confirmação, indique qual.']],
    ['screenshots',['Aguarda localização das capturas','Indique onde estão as capturas na cópia local ou diga quais ainda faltam.']],
    ['decision',['Aguarda sua decisão','Escreva sua decisão ou explique o que precisa mudar antes de prosseguir.']],
    ['choice',['Aguarda sua escolha','Indique sua preferência e inclua as condições que devem ser respeitadas.']],
    ['questions',['Perguntas em aberto','Responda aos pontos acima em uma só mensagem. Indique o que ainda estiver em aberto.']]
  ]);
  const notices=new Map([
    ['sync-wait','Sincronização aguardando outra etapa'],
    ['verification-pending','Verificação visual pendente'],
    ['recorded-verdict','Veredito já registrado'],
    ['checkpoint','Ponto de retomada salvo'],
    ['prompt','Instruções de uso']
  ]);
  function responseHint(step) {
    if (step?.type==='question' && !step.interaction && !step.reviewFile) return prompts.get(step.responseKind)?.[1];
  }

  // One description for every surface. Only the active question owns its
  // controls. An optional follow-up on a result never becomes required.
  function requestLabel(run) {
    if (!run || run.hold || run.awaitingReplay || run.current?.type!=='question') return null;
    if (run.sendingAnswer || run.sendingInteraction) return 'Enviando resposta';
    const control=run.current.interaction;
    if (run.current.reviewFile) return 'Perguntas da documentação';
    if (!control) return prompts.get(run.current.responseKind)?.[0] || 'Aguarda sua resposta';
    if (control.inferred) return 'Aguarda sua resposta';
    switch(control.type) {
      case 'fields': return control.fields?.length>1 ? control.fields.length+' respostas solicitadas' : 'Aguarda sua resposta';
      case 'choices': return control.groups?.length>1 ? control.groups.length+' escolhas solicitadas' : 'Aguarda sua escolha';
      case 'attachment': return control.alternative ? 'Aguarda arquivo ou resposta' : 'Aguarda um arquivo';
      case 'multiple': case 'findings': return 'Aguarda sua seleção';
      default: return 'Aguarda sua decisão';
    }
  }

  function view(p) {
    const ledger=p.taskLedger || [], run=p.journey;
    const task=run && ledger.find(t=>t.id===run.id);
    const review=p.documentationReview;
    const visibleReview=run && review?.task===run.id ? currentReview(review,run) : open(review)&&!ledger.some(t=>t.id===review.task&&t.archivedAt)?review:null;
    const busy=busyProject(p);
    const delivered=!!(run?.outcome && run.current?.type==='result');
    const executing=!!(run && !run.hold && !run.idle && !delivered);
    const current=delivered ? null : task || null;
    const pending=[], suggestions=[], history=[], archived=[], byId=new Map();
    for (const row of ledger) {
      if (row.archivedAt && row!==task) { archived.push(row); continue; }
      if (row.heldWith) continue;
      if (row.result && ['Encerrada','Interrompida','Falhou'].includes(row.status)) history.push(row);
      const entry=classify(row,visibleReview);
      if (!entry) continue;
      byId.set(row.id,entry);
      if (row===current) continue;
      (entry.kind==='suggestion'?suggestions:pending).push(row);
    }
    pending.sort((a,b)=>rank(a)-rank(b));
    archived.sort((a,b)=>b.archivedAt-a.archivedAt);
    history.sort((a,b)=>(b.ended||b.at)-(a.ended||a.at));
    const request=requestLabel(run);
    // A confirmed turn can spend minutes using tools before the next named step.
    // This is display state only. It never advances a question or finishes a task.
    const activeTurn=!!(executing && run.source==='session' && run.activeTurn && !request && !run.awaitingReplay &&
      !run.stopping && !run.waitingForTurn && !run.finishCandidate && !run.pendingMessage && !run.sendingInteraction);
    const betweenSteps=activeTurn && (run.current?.type==='waiting' || run.current?.type==='activity' && run.current.inProgress===false ||
      run.current?.type==='work' && (run.meter?.closed || task?.lastObserved?.seq<run.activeTurn));
    const update=activeTurn ? run.meter?.update : null;
    const notice=!request && !delivered && run?.idle && !run.hold && !run.awaitingReplay &&
      !run.waitingForTurn && !run.nextInteraction ? notices.get(run.lastMessage?.notice) : null;
    const status=run?.stopping?'Interrompendo trabalho':run?.hold?.resuming?'Retomada solicitada':run?.hold?.status || (run?.awaitingReplay?'Sincronizando a sessão':
      request || notice || (delivered?byId.get(task?.id)?.label || 'Encerrada':
      run?.idle?'Aguardando você':betweenSteps?'Em andamento':current?.status || 'Em andamento'));
    return {busy,executing,current,delivered,task,status,request,notice,betweenSteps,update,review:visibleReview,pending,suggestions,history,archived,byId};
  }
  return Object.freeze({busyProject,canStart,reconcile,view,assess,currentReview,reviewLabel,rank,classify,responseHint});
});
