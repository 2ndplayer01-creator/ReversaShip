const { nativeInteraction, prose } = require('../native-interactions.cjs');
const { requestsDocumentationReview } = require('../documentation-review.cjs');
const { assess } = require('../../app/work-manager.js');
const { captureTurn } = require('./bronze.cjs');
const { classify, documentation } = require('./silver.cjs');
const { present, allowedSuggestion } = require('./gold.cjs');
const { contextOf, inactive, jointDecision } = require('./context.cjs');

const lastDecision = job => job.events.findLast(event =>
  !(event.type==='message' && ['commentary','context'].includes(event.phase)) &&
  ['question', 'completed', 'message', 'paused', 'failed', 'blocked', 'busy'].includes(event.type));

function reviewRequest(event, skill, state, complete, questions) {
  if (state?.answer_mode !== 'file' || !documentation.has(skill) || !event ||
      event.fields?.length || event.interaction || event.type !== 'question') return false;
  if (event.responseKind) return false;
  if (event.reviewFile) return !questions || questions.some(q=>q.status!=='applied');
  if (!event.id?.startsWith('pergunta-')) return false;
  const text = prose([event.title, event.detail].filter(Boolean).join('\n'));
  const context=contextOf(text);
  if (inactive(context) || jointDecision(context) || nativeInteraction(text, skill)) return false;
  return requestsDocumentationReview(text, complete, questions);
}

// If a new or invalid shape breaks a rule, keep the protocol event and its
// original text. No retry, approval or new model call is implied by a fallback.
function project(result, context) {
  try {
    const silver = classify(result, context);
    const view = present(silver);
    const rule = silver.control && !view.interaction ? 'invalid-control' : silver.rule;
    if (['invalid-control','incomplete-menu','example','deferred-instruction','data'].includes(rule)) view.preserveText=true;
    return { intent:silver.intent, rule, view };
  } catch {
    return { intent:result?.kind === 'question' ? 'open' : 'passthrough', rule:'unrecognized', view:{preserveText:true} };
  }
}

function interpret(result, context) {
  return project(result, context).view;
}

function resolveTurn(receipt, context) {
  const result = receipt.original;
  const { intent, rule, view } = project(result, { ...context, skill:receipt.skill });
  const decision = assess(result, view, context.complete);
  receipt.interpretation = { intent, rule, control:decision.interaction?.type || null, attention:decision.attention };
  return { ...decision, reviewFile:view.reviewFile, ambiguous:view.ambiguous, responseKind:view.responseKind, notice:view.notice };
}

module.exports = { captureTurn, resolveTurn, interpret, allowedSuggestion, documentation, reviewRequest, lastDecision };
