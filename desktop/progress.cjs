// A measurement lives for one provider turn. Only counts and activity codes reach the UI.
const { createHash } = require('node:crypto');
const { readDocumentationReview } = require('./documentation-review.cjs');

function planProgress(plan) {
  const rows = (plan || '').split(/\r?\n/).filter(line => /^\s*[-*]\s+\[[ xX]\]/.test(line));
  return rows.length ? { done: rows.filter(line => /^\s*[-*]\s+\[[xX]\]/.test(line)).length, total: rows.length } : null;
}

function percentage(done, total) {
  return total > 0 ? Math.floor(100 * Math.min(total, done) / total) : null;
}

function estimateProgress(measurements, key, counts, now) {
  if (!counts || counts.total <= 0) {
    delete measurements[key];
    return null;
  }
  const previous = measurements[key];
  if (!previous || previous.total !== counts.total || previous.done > counts.done) {
    measurements[key] = { ...counts, at: now, samples: 0, start: now, base: counts.done };
    return null;
  }
  if (previous.done !== counts.done) {
    previous.at = now;
    previous.done = counts.done;
    previous.samples++;
  }
  if (previous.samples < 2 || counts.done >= counts.total) return null;
  const measured = (previous.at - previous.start) / (counts.done - previous.base);
  const finish = previous.at + measured * (counts.total - counts.done);
  return finish > now && now - previous.at <= 2 * measured ? Math.round(finish) : null;
}

const actions = new Map([
  ['commandExecution', 'command'], ['fileChange', 'edit'], ['webSearch', 'search'],
  ['mcpToolCall', 'tool'], ['collabAgentToolCall', 'agent'], ['imageView', 'image']
]);
function observeExecutor(turn, method, data) {
  if (method === 'turn/plan/updated') {
    const plan = data.plan;
    const valid = Array.isArray(plan) && plan.length && plan.every(row =>
      typeof row?.step === 'string' && ['pending','inProgress','completed'].includes(row.status));
    const key = valid && createHash('sha256').update(JSON.stringify(plan.map(row => row.step))).digest('hex');
    if (turn.planKey !== key) delete turn.total;
    turn.planKey = key;
    turn.plan = valid ? { done: plan.filter(row => row.status === 'completed').length, total: plan.length } : null;
    return;
  }
  const item = data.item;
  let kind = actions.get(item?.type);
  if (kind === 'command' && Array.isArray(item.commandActions) && item.commandActions.length &&
      item.commandActions.every(action => ['read','listFiles','search'].includes(action?.type))) kind = 'files';
  if (item?.type === 'dynamicToolCall' && item.tool === 'reversaship_arquivos') {
    kind = item.arguments?.operation === 'write' ? 'edit' : 'files';
  }
  if (kind) turn.activity = { kind, at: Date.now() };
}

// The question id includes the context, which changes when the reviewer confirms an answer.
// Only track unique, unchanged headings. Never infer confirmation from a missing question.
async function reviewCounts(project, state, turn) {
  const review = await readDocumentationReview(project, state).catch(() => null);
  const rows = review?.publicData.questions;
  if (!rows) return null;
  const byTitle = new Map();
  for (const row of rows) byTitle.set(row.title, byTitle.has(row.title) ? null : row.status);
  turn.answers ??= rows.filter(row => row.status === 'saved').map(row => row.title);
  if (!turn.answers.length || turn.answers.some(title => !['applied','saved'].includes(byTitle.get(title)))) return null;
  return { done: turn.answers.filter(title => byTitle.get(title) === 'applied').length, total: turn.answers.length };
}

function snapshot(turn, source, counts, modules = null) {
  if (!counts && !turn.review && turn.plan) {
    source = 'executor';
    counts = turn.plan;
  }
  if (!counts) source = null;
  if (turn.source !== source) delete turn.total;
  turn.source = source;
  const now = Date.now();
  return {
    source, counts: counts || null, modules, activity: turn.activity || null,
    total: counts ? percentage(counts.done, counts.total) : null,
    stage: modules ? percentage(modules.done, modules.total) : null,
    totalEnd: estimateProgress(turn, 'total', counts, now),
    stageEnd: estimateProgress(turn, 'stage', modules, now)
  };
}

module.exports = { planProgress, estimateProgress, observeExecutor, reviewCounts, snapshot };
