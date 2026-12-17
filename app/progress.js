// Present observations from the active turn. This module never decides when a task ends.
(function (root, build) {
  const progress = build();
  if (typeof module === 'object' && module.exports) module.exports = progress;
  else root.reversaProgress = progress;
})(globalThis, function () {
  'use strict';
  const labels = new Map([
    ['documentation','Itens do plano de documentação'], ['review','Respostas incorporadas'],
    ['creation','Etapas de criação'], ['queue','Itens encerrados na fila'],
    ['executor','Passos do plano desta rodada'], ['modules','Módulos analisados']
  ]);
  const actions = new Map([
    ['command','Execução de comando'], ['edit','Edição de arquivos'], ['search','Pesquisa na web'],
    ['files','Consulta de arquivos'], ['agent','Atividade entre agentes'], ['tool','Uso de ferramenta'],
    ['image','Consulta de imagem']
  ]);

  function observe(run, event) {
    const at = Number.isFinite(event.at) && event.at > 0 ? event.at : null;
    if (event.type === 'busy' || (event.type === 'resumed' && run.activeTurn)) {
      delete run.progress;
      const resumed = event.type === 'resumed';
      run.meter = { started: resumed ? (run.meter?.started ?? at) : at, at, note: resumed ? 'Retomada da sessão' : 'Início da rodada' };
      return;
    }
    if (['idle','failed','blocked','paused','completed','resumed','question','question_closed'].includes(event.type)) {
      delete run.progress;
      delete run.meter;
      return;
    }
    if (!['progress','step','message','activity','batch','checkpoint'].includes(event.type)) return;
    const meter = run.meter ??= {};
    let note;
    if (event.type === 'progress') {
      const data = event.progress || {};
      const previous = run.progress;
      run.progress = data;
      const activity = data.activity;
      if (actions.has(activity?.kind) && activity.at > (meter.at || 0)) {
        meter.note = actions.get(activity.kind);
        meter.at = activity.at;
      }
      if (data.source && (data.source !== previous?.source || data.counts?.done !== previous?.counts?.done ||
          data.counts?.total !== previous?.counts?.total || data.modules?.done !== previous?.modules?.done))
        note = data.source === 'review' ? (data.counts?.done ? 'Confirmação de respostas' : 'Respostas salvas') : 'Atualização da contagem';
    } else if (event.type === 'step') {
      delete meter.closed;
      delete meter.update;
      if (run.progress) run.progress = {...run.progress, stage:null, stageEnd:null, modules:null};
      note = 'Início da etapa';
    } else if (event.type === 'activity') {
      if (event.id === run.current?.activityId) {
        meter.closed = event.state === 'done';
        if (meter.closed && run.progress) run.progress = {...run.progress, stage:null, stageEnd:null, modules:null};
      }
      note = event.state === 'done' ? 'Etapa concluída' : 'Atualização de agente';
    } else if (event.type === 'checkpoint') note = 'Ponto de retomada salvo';
    else if (event.type === 'batch') note = 'Atualização da fila';
    else if (event.phase !== 'context') {
      note = 'Mensagem do Reversa';
      if (event.phase === 'commentary' && run.activeTurn && run.current?.type !== 'question') meter.update = event.text;
      else delete meter.update;
    }
    if (note && at && at >= (meter.at || 0)) Object.assign(meter,{at,note});
  }

  function elapsed(ms) {
    const s = Math.floor(ms / 1000);
    if (s < 60) return s + ' s';
    const min = Math.floor(s / 60);
    return min < 60 ? min + ' min ' + s % 60 + ' s' : Math.floor(min / 60) + ' h ' + min % 60 + ' min';
  }

  function metric(source, counts, percent, end, fallback, now, timeOf) {
    let value, summary, pct = null, hint = '';
    if (labels.has(source) && Number.isSafeInteger(counts?.done) && Number.isSafeInteger(counts.total) &&
        counts.total > 0 && counts.done >= 0 && counts.done <= counts.total) {
      const { done, total } = counts;
      const label = labels.get(source);
      value = done + ' de ' + total;
      summary = label + ' · ' + value;
      if (done < total) {
        pct = Math.floor(100 * done / total);
        if (done) value += ' · ' + pct + '%';
        else if (source === 'review') hint = 'Aguardando a primeira confirmação do Reversa';
      } else hint = 'Contagem completa · aguardando o retorno do Reversa';
    } else if (!source && Number.isFinite(percent) && percent >= 0 && percent < 100) {
      pct = Math.floor(percent);
      value = pct + '%';
      summary = value + (fallback === 'Progresso total' ? ' no total' : ' da etapa');
    } else return null;
    if (pct !== null && Number.isFinite(end) && end > now) hint = 'Término estimado por volta de ' + timeOf(end);
    return {label:labels.get(source) || fallback, value, pct, hint, summary};
  }

  function frame(run, status, suspended, now, timeOf) {
    const meter = run.meter;
    const active = !suspended && !run.idle && !run.outcome && !run.waitingForTurn && !run.sendingAnswer &&
      !run.sendingInteraction && !run.pendingMessage && !['question','result'].includes(run.current?.type);
    const empty = { status, pct:null, stagePct:null, cells:[], summary:'', active };
    if (!active || !meter) return empty;
    const data = run.progress || {};
    const total = metric(data.source, data.counts, data.total, data.totalEnd, 'Progresso total', now, timeOf);
    const stage = !meter.closed && (!data.modules || run.current?.agent === 'reversa-archaeologist') &&
      metric(data.modules ? 'modules' : null, data.modules, data.stage, data.stageEnd, 'Etapa atual', now, timeOf);
    const duration = meter.started && now >= meter.started ? elapsed(now - meter.started) : '';
    const recent = meter.at && now >= meter.at && meter.note;
    const first = total || (duration && {label:'Tempo nesta rodada',value:duration,hint:'Início às ' + timeOf(meter.started)});
    const second = stage || (recent && {label:'Última atividade',value:now - meter.at < 2000 ? 'agora' : 'há ' + elapsed(now - meter.at),
      hint:meter.note + ' às ' + timeOf(meter.at)});
    return { ...empty, pct:total?.pct ?? null, stagePct:stage?.pct ?? null, cells:[first,second],
      summary:total?.summary || stage?.summary || '', clock:!!(duration || recent || data.totalEnd > now || data.stageEnd > now),
      elapsed:total && duration ? duration + ' nesta rodada' : '', closed:meter.closed };
  }
  return Object.freeze({observe,frame});
});
