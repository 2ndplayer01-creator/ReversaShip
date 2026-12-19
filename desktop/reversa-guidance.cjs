const { agents } = require('./reversa-guide.json');

const known = name => typeof name === 'string' && Object.hasOwn(agents, name);
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
const stages = new Set(Object.values(agents).flatMap(({phase, stage}) => [phase, stage].filter(Boolean)));

function lookup({ origin, agent, stage } = {}) {
  const reference = {};
  if (known(origin)) reference.origem = origin;
  if (known(agent)) {
    reference.agente = agent;
    reference.papel = agents[agent].role;
  } else if (known(origin)) {
    reference.papelDaOrigem = agents[origin].role;
  }
  const key = typeof stage === 'string' && stage.length <= 64 && normalize(stage);
  if (stages.has(key) && (!known(agent) || [agents[agent].phase, agents[agent].stage].includes(key))) {
    reference.etapa = key;
  }
  return Object.keys(reference).length ? { referenciaReversaSomenteLeitura: reference } : {};
}

// Bind to the actual question. A completed step, a previous turn or parallel
// specialists cannot establish which agent owns a question.
function questionMetadata(job, event) {
  const origin = job.skill;
  if (!event || event.type !== 'question') return { origin };
  if (event.agent || event.stage) return { origin, agent:event.agent, stage:event.stage };
  const closed = new Set();
  let step;
  for (let i = job.events.indexOf(event) - 1; i >= 0; i--) {
    const item = job.events[i];
    if (item.type === 'busy' || item.type === 'idle') break;
    if (item.type === 'activity' && item.state === 'done') closed.add(item.id);
    if (item.type !== 'step' || !item.id || closed.has(item.id)) continue;
    if (step) return { origin };
    step = item;
  }
  return { origin, agent:step?.agent, stage:step?.title };
}

module.exports = { lookup, questionMetadata };
