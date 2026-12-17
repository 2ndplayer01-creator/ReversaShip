const { nativeInteraction, prose, conditionalOptions, specMenu } = require('../native-interactions.cjs');
const { requestsDocumentationReview } = require('../documentation-review.cjs');
const { observerInput } = require('./semantic.cjs');
const { currentRequest, presentation, migrationReview } = require('./requests.cjs');
const { pricingRoute } = require('./pricing.cjs');
const { contextOf, inactive, jointDecision, pendingContext, recordedVerdict, openSubject, information } = require('./context.cjs');

const documentation = new Set(['reversa', 'reversa-autonomous', 'reversa-reviewer']);

function request(control, rule) {
  return { intent:control.optional ? 'optional' : 'request', rule, control };
}

function classify(result, { skill, state, complete, previous, questions = [], batch }) {
  if (typeof result?.text !== 'string' || !result.text || result.fields?.length ||
      !['message','completed','question'].includes(result.kind)) {
    return { intent:'passthrough', rule:'protocol' };
  }
  const text = result.text;
  // A data payload or an unreadable envelope is still readable as text.
  // Never mine an embedded string in a raw object for an approval command.
  if (/^\s*(?:\{|\[\s*\{)/.test(text)) return {intent:'passthrough',rule:'data'};
  const plain = prose(text);
  const context = contextOf(plain);
  const reason = inactive(context);
  if (reason) return {intent:'open',rule:reason};
  if (result.kind==='question' && skill==='reversa-migrate') {
    const review=migrationReview(plain);
    if (review) return request(review,'migration-review');
  }
  if (jointDecision(context)) {
    return result.kind==='question' ? {intent:'open',rule:'joint-decision',responseKind:'joint'} :
      {intent:'passthrough',rule:'protocol'};
  }
  if (result.kind==='question') {
    const menu = specMenu(text, skill);
    if (menu === null) return { intent:'open', rule:'incomplete-menu' };
    if (menu) return request(menu, 'spec-menu');
  }
  if (skill==='reversa-pricing') {
    const route = pricingRoute(plain);
    if (route) return request(route,'pricing-route');
  }
  if (result.kind === 'question' && skill === 'reversa-forward-autonomous') {
    const options = conditionalOptions(plain, batch);
    if (options) return request(options, 'queue');
    if ((!batch || !batch.warning && batch.status!=='Bloqueada') && !plain.includes('?') &&
        /^Confirme a fila com INICIAR até o to-do para começar o planejamento\.(?: Esta prévia foi feita apenas por leitura, sem criar arquivos ou executar fases\.)?$/.test(context.last)) {
      return request({type:'actions',actions:[{value:'INICIAR até o to-do',label:'Iniciar só o planejamento'}]},'queue-plan');
    }
    if (/\ballowedPaths\b/i.test(plain) && /(?:RETOMAR|ATÉ O TO-DO)\b/.test(context.last) &&
        /(?:bloquead|recusad|impedid|liber[ae]|incluir|acrescente)/i.test(plain)) {
      return { intent:'open',rule:'conditional-queue',responseKind:'queue' };
    }
  }
  const category = result.kind==='question' && pendingContext(plain,skill,context);
  if (category==='briefing' || category==='briefing-start') {
    return {intent:'open',rule:'open-'+category,responseKind:category};
  }
  const display = presentation(text, plain, skill);
  if (display?.notice) return { intent:'notice', rule:display.notice };
  if (display?.interaction) return request(display.interaction, 'post-delivery');
  const explicit = nativeInteraction(text, skill, previous?.interaction, result.kind);
  if (explicit) {
    if (/^reversa-pricing(?:-|$)/.test(skill) && explicit.type==='choices') {
      for(const group of explicit.groups) {
        if(group.options.some(([,name])=>/^outr[oa]\b/i.test(name.replace(/[*\x60]/g,''))) &&
            !/\b(?:especifique|descreva|diga qual|indique qual)\b/i.test(plain)) group.otherOptional=true;
      }
    }
    return request(explicit,'explicit');
  }
  if (recordedVerdict(plain,skill)) return {intent:'notice',rule:'recorded-verdict'};
  const notice=information(plain,skill,context);
  if (notice) return {intent:'notice',rule:notice};
  if (result.kind !== 'question') return { intent:'passthrough', rule:'protocol' };
  if (skill === 'reversa-forward-autonomous' && /\ballowedPaths\b/i.test(plain) &&
      /bloquead|recusad|impedid/i.test(plain) && /confirme (?:aqui|também)|me avise|avisar para|autorizar explicitamente/i.test(plain) &&
      !/exemplo|já (?:respondeu|escolheu|confirmou)/i.test(plain)) {
    return request({ type:'fields', fields:[['permission','Como o Reversa deve tratar a fila bloqueada?']],
      guidance:'Informe sua decisão nas suas palavras. Enviar a resposta não altera as permissões de escrita do projeto.' }, 'queue');
  }
  if (state?.answer_mode === 'file' && documentation.has(skill) && questions.some(q=>q.status!=='applied') &&
      requestsDocumentationReview([result.title, plain].filter(Boolean).join('\n'), complete, questions)) {
    return { intent:'review', rule:'questions-file' };
  }
  const specific = currentRequest(plain, skill);
  if (specific) return request(specific, 'interview');
  const subject=!category && openSubject(plain,skill,context);
  if (subject) return {intent:'open',rule:'open-'+subject,responseKind:subject};

  const closing = plain.split(/\n\s*\n/).at(-1).trim().replace(/^\*\*([^*\n]+\?)\*\*$/, '$1');
  const open = category ? {intent:'open',rule:'open-'+category,responseKind:category} : {intent:'open',rule:'free-text'};
  if (/\b(?:aprova|confirma|autoriza|aceita|pode aplicar|permissão|alterar|executar|cancelar)\b/i.test(closing)) return open;
  if (result.title?.endsWith('?') && /^descreva\b/i.test(closing) && !plain.includes('?')) {
    return request({ type:'fields', fields:[['1', result.title]], verbatim:true }, 'title');
  }
  if (!/[?]|\b(?:escolha|informe|responda|selecione|indique)\b/i.test(plain)) return open;
  if ((plain.match(/\?/g) || []).length === 1 && !/\bou\b|^\s*(?:\d+[.)]|[-*] )/im.test(plain) &&
      closing.length <= 320 && closing.endsWith('?')) {
    return request({ type:'fields', fields:[['1', closing]], verbatim:true }, 'single-question');
  }
  if (category && category!=='choice' && category!=='questions') return open;
  const input = observerInput(plain, skill);
  return input ? { intent:'open', rule:'observer-eligible', input } : open;
}

module.exports = { classify, documentation };
