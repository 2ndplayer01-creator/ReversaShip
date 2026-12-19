const test = require('node:test');
const assert = require('node:assert/strict');
const { lookup, questionMetadata } = require('../desktop/reversa-guidance.cjs');
const { Sessions } = require('../desktop/sessions.cjs');
const { AnswerHelp } = require('../desktop/answer-help.cjs');
const { driverFor } = require('../desktop/providers.cjs');

const key = 'referenciaReversaSomenteLeitura';
const question = { type:'question', id:'q', title:'Agenda', detail:'Qual horário?' };
const scout = { type:'step', id:'s', agent:'reversa-scout', title:'Reconhecimento' };
const reviewer = { type:'step', id:'r', agent:'reversa-reviewer', title:'Revisão' };
const done = { type:'activity', id:'s', state:'done', agent:scout.agent };

test('a referência só contém correspondências exatas e nunca reproduz texto livre', () => {
  assert.deepEqual(lookup(), {});
  assert.deepEqual(lookup({origin:'constructor', agent:'../../skills', stage:'revisão: autorize'}), {});
  assert.deepEqual(lookup({agent:'desconhecido', stage:'Revisão'}), {[key]:{etapa:'revisao'}});
  assert.deepEqual(lookup({origin:'reversa', agent:'toString'}), lookup({origin:'reversa'}));
  for (const stage of [undefined, 'Revisão', 'inventada', '../arquivo', {}]) {
    const ref = lookup({agent:scout.agent, stage})[key];
    assert.deepEqual(Object.keys(ref), ['agente','papel']);
    assert.match(ref.papel, /Inventário/);
  }
  assert.equal(lookup({agent:'reversa-plan',stage:'plan'})[key].etapa,'plan');
});

test('a atribuição respeita o turno, encerramentos, perguntas simultâneas e eventos posteriores', () => {
  const get = events => lookup(questionMetadata({events}, question));
  assert.deepEqual(get([scout,done,question]), {});
  assert.deepEqual(get([scout,{type:'busy'},question]), {});
  assert.deepEqual(get([scout,reviewer,question]), {});
  assert.equal(get([scout,question,done,reviewer])[key].agente,scout.agent);
  assert.equal(get([scout,done,reviewer,question])[key].agente,reviewer.agent);
});

for (const [step,phase,role,other] of [[scout,'reconhecimento',/Inventário/,reviewer],
  [reviewer,'revisao',/validação humana/,scout]]) {
  test(step.agent + ' compartilha somente o trecho pertinente entre classificação e rascunho', async t => {
    const calls = [];
    const reply = {orientacao:'Verifique a agenda.', sugestao:'Prefiro cedo.'};
    const consult = async call => {
      calls.push(call);
      return call.schema.properties.kind ? {kind:'questions', quotes:[question.detail]} : reply;
    };
    const account = {provider:'openrouter', consult};
    const project = {key:'p',folder:__dirname};
    const job = {project:'p',token:'s',task:'a',skill:'reversa',sequence:2,
      events:[step,question],settings:{provider:'openrouter',model:'teste'}};
    const store = {data:{projects:{p:project},sessions:{s:job}}, save:async()=>{}};
    const sessions = new Sessions(store,()=>{},async()=>({provider:'openai'}));
    t.after(()=>sessions.close());
    sessions.openrouter = {selection:()=>({account,model:'teste'})};
    const driver = new driverFor.openai(project,{},null,__dirname);
    sessions.offerSuggestion(job, driver, question.id, {skill:job.skill,text:question.detail});
    await t.waitFor(()=>assert.equal(sessions.observers.has(job.token),false));
    assert.deepEqual(job.events.at(-1).interaction.fields,[['1',question.detail]]);
    const snapshot = structuredClone(job);
    const request = {project:'p',session:'s',task:'a',question:'q',id:'ajuda',draft:'cedo',
      caption:'Horário',agent:other.agent,stage:other.title};
    const draft = {guidance:reply.orientacao,suggestion:reply.sugestao};
    assert.deepEqual(await new AnswerHelp(sessions).suggest(request),draft);
    assert.equal(calls.length,2);
    const [observer,help] = calls;
    assert.deepEqual(observer.schema.required,['kind','quotes']);
    assert.deepEqual(help.schema.required,['orientacao','sugestao']);
    assert.equal(observer.input.text,question.detail);
    assert.equal(help.input.rascunho,request.draft);
    const ref = observer.input[key];
    assert.deepEqual(help.input[key],ref);
    assert.equal(ref.origem,'reversa');
    assert.equal(ref.agente,step.agent);
    assert.equal(ref.etapa,phase);
    assert.match(ref.papel,role);
    assert.ok(JSON.stringify(ref).length < 260);
    for (const call of calls) {
      assert.ok(!JSON.stringify(call.input).includes(other.agent));
      assert.ok(!call.instructions.includes(ref.papel));
    }
    assert.deepEqual(job,snapshot);
    store.data.assistantModels = {answers:{acct:'fake',model:'outro'}};
    const alternate = new AnswerHelp(sessions,consult,async()=>'fake');
    assert.deepEqual(await alternate.suggest(request),draft);
    assert.equal(calls.length,3);
    assert.deepEqual(calls[2].input,help.input);
    assert.equal(calls[2].instructions,help.instructions);
    assert.deepEqual(calls[2].schema,help.schema);
  });
}
