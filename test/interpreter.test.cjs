const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { interpret, reviewRequest, lastDecision } = require('../desktop/interpreter/index.cjs');
const { observerInput, validateSuggestion } = require('../desktop/interpreter/semantic.cjs');
const { Sessions } = require('../desktop/sessions.cjs');

const questions = ['Q-001','Q-002','Q-004'].map(title=>({title,status:'pending'}));
const file = { skill: 'reversa-autonomous', state: { answer_mode: 'file' }, questions, complete: true };
const question = (text, ctx = file) => interpret({ kind: 'question', text }, ctx);
const controls = (text, skill) => question(text, { skill }).interaction;

test('somente a resposta final pode sugerir controles e nenhum controle substitui um pedido nativo', () => {
  for (const kind of ['commentary','step','failed','paused','github_push','activity','blocked','busy']) {
    assert.deepEqual(interpret({ kind, text:'Digite CONTINUAR' }, file), {});
  }
  const fields = [{ id:'authorization', label:'Você autoriza?' }];
  assert.deepEqual(interpret({ kind:'question', fields, text:'Responda APROVO O DIFF' }, file), {});
  for (const text of ['Exemplo: digite APROVO O PLANO', 'Não responda APROVO OS TESTES.',
    'Você não aprova o plano?', '~~~txt\nDigite CONTINUAR\n~~~', 'Leia [isso](https://url/CONTINUAR).',
    'A pergunta anterior era “Você aprova o plano?”', 'Já respondeu APROVO O DIFF.']) {
    assert.equal(controls(text,'reversa-debugger-fix'), undefined, text);
  }
});

test('confirmações de plano, testes, alteração e próxima oportunidade são independentes', () => {
  for (const value of ['APROVO O PLANO', 'APROVO OS TESTES', 'APROVO A CORREÇÃO', 'APROVO O DIFF']) {
    const action = controls('Responda **' + value + '** para prosseguir.', 'reversa-debugger-fix');
    assert.deepEqual(action.actions.map(x => x.value), [value]);
  }
  const text = 'Responda **APROVO O DIFF** para aplicar.\n\n> Digite **CONTINUAR** para a próxima oportunidade.';
  const { actions } = controls(text,'reversa-refactor');
  assert.deepEqual(actions, [{ label:'Aprovar alteração', value:'APROVO O DIFF' },
    { label:'Próxima oportunidade', value:'CONTINUAR' }]);
  assert.deepEqual(controls('Digite INICIAR para seguir ou GUIADO para aprovar as etapas.').actions.map(x=>x.value),
    ['INICIAR','GUIADO']);
  assert.notEqual(controls('Responda APROVO O DIFF.\n\nAntes disso, qual módulo devo revisar?', 'reversa-debugger-fix')?.type, 'actions');
});

test('mantém o cancelamento, a opção todos e os três campos de triagem conforme o pedido atual', () => {
  const options = (text, skill) => controls(text, skill).groups.map(g=>g.options.map(o=>o[0]));
  assert.deepEqual(options('Qual função?\n\n1. Importar dados\n\nDigite o número da lista ou **0** para cancelar.', 'reversa-resume'), [['1','0']]);
  assert.deepEqual(options('1. a.json\n2. b.json\n\nInforme o número, nome do arquivo ou todos.', 'reversa-n8n'), [['1','2','todos']]);
  assert.deepEqual(options('## Política de fechamento\n\n1. Local\n2. Publicação\n\nTriagem\n- Severidade. critical, medium, low\n- Prioridade. P0 P1 P2\n\nResponda, por exemplo, com 1, medium, P1.',
    'reversa-debugger'), [['1','2'],['critical','medium','low'],['P0','P1','P2']]);
  assert.equal(controls('O que foi feito\n\n1. Mapa\n2. Testes\n\nEncerrado.'), undefined);
});

test('a entrevista de preços aceita listas em linha e só um menu textual completo sai do bloco de código', () => {
  const menu = '~~~text\nComo você quer organizar as specs deste projeto?\n\n  [1] Por módulo\n  [2] Por caso de uso\n\nEscolha (1 a 2):\n~~~';
  assert.deepEqual(controls(menu,'reversa-forward').groups[0].options,[['1','Por módulo'],['2','Por caso de uso']]);
  assert.equal(controls(menu.replace('1 a 2','1 a 3'),'reversa-forward'),undefined);
  assert.equal(controls(menu+'\nEsse era o menu anterior.','reversa-forward'),undefined);
  const text='**Pergunta 3 de 6**\n\nQuem paga por ele? 1) pessoa física 2) empresa 3) os dois';
  assert.deepEqual(controls(text,'reversa-pricing-advisor').groups[0].options,[['1','pessoa física'],['2','empresa'],['3','os dois']]);
  assert.equal(controls('Podemos começar com o **Scout** para mapear a estrutura?', 'reversa').actions[0].value,'Pode iniciar o Scout.');
  const scout = 'Podemos começar com o **Scout**? Responda **Sim, começar** ou **Agora não**.';
  assert.deepEqual(controls(scout,'reversa').groups[0].options.map(([value])=>value),['Sim, começar','Agora não']);
  assert.equal(controls('Continuamos de onde paramos? (CONTINUAR para seguir)', 'reversa').command,'CONTINUAR');
});

test('uma seleção de achados preserva IDs somente no pedido de repetição', () => {
  const skill = 'reversa-depth-inspection';
  const previous = { interaction:controls('Escolha os IDs F-SPEC-01, F-DADOS-02 ou nenhum.',skill) };
  const repeated = question('Aguardo sua seleção dos IDs.', { skill, previous });
  assert.deepEqual(repeated.interaction.ids,['F-SPEC-01','F-DADOS-02']);
  assert.equal(repeated.interaction.none, true);
  assert.equal(question('Aguardo sua seleção dos IDs.', { skill }).interaction, undefined);
  const next = question('Escolha os IDs F-TESTES-03.', { skill, previous });
  assert.deepEqual(next.interaction.ids,['F-TESTES-03']);
  assert.equal(next.interaction.none,false);
});

test('revisão parcial e sessão antiga recuperam as perguntas, sem suprimir outra decisão', () => {
  const result = {kind:'question',title:'Q-003 incorporada',text:'Restam três pendentes.'};
  assert.deepEqual(interpret(result, file), { reviewFile:true });
  assert.deepEqual(interpret(result, { ...file,questions:[] }), {});
  assert.deepEqual(interpret(result, { ...file,state:{answer_mode:'chat'} }), {});
  const event = {type:'question',id:'pergunta-antiga',title:result.title,detail:result.text};
  assert.equal(reviewRequest(event,file.skill,file.state,true), true);
  assert.equal(reviewRequest({...event,id:'pedido-nativo'}, file.skill,file.state,true),false);
  assert.equal(reviewRequest({...event,fields:[{id:'approval'}]},file.skill,file.state,true),false);
  const mixed = question('Q-003 incorporada. Ainda há perguntas pendentes em questions.md.\n\nVocê aprova o plano?');
  assert.equal(mixed.interaction.actions[0].label, 'Aprovar plano');
  assert.equal(mixed.reviewFile,undefined);
  assert.equal(question('Restam perguntas em questions.md. Prefere responder agora?').reviewFile,undefined);
  const listed='Você pode responder em [questions.md](./questions.md).\n\n- **Q-001** — Qual prazo?\n- **Q-002** — Qual equipe?\n- **Q-004** — Quem recebe?';
  assert.equal(question(listed).reviewFile,true);
  assert.equal(question(listed.replace('Q-004','Q-999')).reviewFile,undefined);
  assert.equal(question(listed+'\n\nPrefere mudar o modo?').reviewFile,undefined);
  assert.equal(reviewRequest({...event,detail:listed},file.skill,file.state,true,questions),true);
});

test('observador só sugere textos literais, não seleciona alternativas e rejeita riscos e omissões', () => {
  const text = 'Prefere azul, verde ou rosa?';
  const input = question(text).ambiguous;
  assert.equal(input.text,text);
  for(const quotes of [['verde','rosa'],['zul','verde','rosa'],['azul','rosa'],['azul','verde','amarelo'],['rosa','azul'],['azul','azul']]) {
    assert.equal(validateSuggestion(input,{kind:'alternatives',quotes}),null);
  }
  const quotes=['azul','verde','rosa'];
  const suggestion=validateSuggestion(input,{kind:'alternatives',quotes});
  assert.deepEqual(suggestion.groups[0].options,quotes.map(x=>[x,x]));
  assert.equal(suggestion.inferred,true);
  const ask = observerInput('Qual área? Qual equipe?', 'reversa');
  assert.equal(validateSuggestion(ask,{kind:'questions',quotes:['Qual área?']}),null);
  assert.equal(validateSuggestion(ask,{kind:'questions',quotes:['Qual área?','Qual equipe?']}).fields.length,2);
  for(const unsafe of ['Qual senha? senha=confidencial','C:\\projeto\\chave.txt','Qual conta? eu@example.invalid',
    'Autoriza excluir ou publicar?', 'Digite CONTINUAR', 'https://privado', 'x'.repeat(6001)]) {
    assert.equal(observerInput(unsafe, 'reversa'), null);
  }
});

function fixture(t) {
  const project = {key:'demo',folder:'C:/lab/projeto'};
  const job = { token:randomUUID(), project:project.key, task:'trabalho', sequence:0, events:[], settings:{acct:'lab',model:'teste'} };
  const store = { data:{ projects:{ demo:project }, sessions:{ [job.token]:job } }, save:async()=>{} };
  const service = new Sessions(store,()=>{},async()=>({id:'lab',provider:'openai'}));
  t.after(()=>service.close());
  return { service, job, target:{ session:job.token, task:job.task, project:job.project } };
}

test('sugestão assíncrona não abre turno, não fecha pergunta e expira com a troca ou falha', async t => {
  const { service,job }=fixture(t);
  const input = question('Prefere azul ou verde?').ambiguous;
  const interaction = validateSuggestion(input,{kind:'alternatives',quotes:['azul','verde']});
  const first = service.record(job,{type:'question',id:'pergunta-1'});
  const tick = () => new Promise(resolve=>setImmediate(resolve));
  service.offerSuggestion(job,{ suggest:async()=>interaction },first.id,input);
  await tick();
  assert.equal(lastDecision(job),first);
  assert.deepEqual(job.events.map(e=>e.type),['question','interaction']);
  assert.equal(job.events.at(-1).question, first.id);
  service.offerSuggestion(job,{ suggest:async()=>interaction },first.id,input);
  const second = service.record(job,{type:'question',id:'pergunta-2'});
  await tick();
  service.offerSuggestion(job,{ suggest:async()=>{ throw Error('indisponível'); } },second.id,input);
  await tick();
  assert.equal(service.observers.size,0);
  assert.equal(job.events.at(-1),second);
  assert.equal(job.turns,undefined);
  assert.equal(job.answers,undefined);
});

test('permissão nativa usa a solicitação viva, sem pré-seleção, e não vira texto depois de fechada', async t => {
  const { service,job,target } = fixture(t);
  const pending = service.signals(job).ask('Autorizar?', '', [
    { id:'decisão',options:[{value:'ok',label:'Permitir'},{value:'cancel',label:'Recusar'}] },
    { id:'comentário',options:[],type:'text' }
  ]);
  const event = lastDecision(job);
  assert.equal(event.fields[0].explicit,true);
  assert.equal(event.fields[1].options,undefined);
  const req = { ...target, action:'answer', question:event.id, answerId:randomUUID(), value:{decisão:'cancel'} };
  await service.dispatch(req);
  assert.deepEqual(await pending,req.value);
  assert.equal(await service.dispatch(req),true);
  await assert.rejects(service.dispatch({...req,answerId:randomUUID()}), /pedido mudou/);
  service.record(job,{type:'question',id:'pergunta-nova'});
  await assert.rejects(service.dispatch({...req,question:'pergunta-anterior',answerId:randomUUID()}), /pedido mudou/);
  assert.equal(job.answers.length,1);
});
