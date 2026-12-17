const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { nativeInteraction } = require('../desktop/native-interactions.cjs');

test('a pergunta original do Revisor mantém as duas alternativas sem autorizar o envio',async()=>{
  const source=await fs.readFile(path.join(path.dirname(require.resolve('reversa/package.json')),'agents','reversa-reviewer','SKILL.md'),'utf8');
  const question=source.split(/\r?\n/).filter(line=>line.startsWith('> ') && /plugin do Codex está ativo|Sim, chamar o Codex|Não, revisar só eu mesmo/.test(line))
    .map(line=>line.slice(2)).join('\n').replace(/^"|"$/g,'');
  const {interpret}=require('../desktop/interpreter/index.cjs');
  const offer=text=>interpret({kind:'question',text},{skill:'reversa-reviewer'}).interaction;
  const control=offer(question);
  assert.equal(control?.crossReview,true);
  assert.deepEqual(control.groups[0].options.map(([id])=>id),['1','2']);
  for(const incomplete of [question.split('\n2.')[0],question+'\n3. Mais tarde','Exemplo:\n'+question,question+'\n\nOutra pergunta?']){
    assert(!offer(incomplete)?.crossReview);
  }
  assert(!interpret({kind:'completed',text:question},{skill:'reversa-reviewer'}).interaction?.crossReview);
});
const { readDocumentationReview, fillDocumentationAnswers } = require('../desktop/documentation-review.cjs');
const { Store } = require('../desktop/store.cjs');
const { Sessions } = require('../desktop/sessions.cjs');
const { driverFor } = require('../desktop/providers.cjs');

test('a autorização literal de debate só aparece no pedido atual e mantém a palavra exata', () => {
  const skill = 'reversa-debugger-debate';
  const question = 'O debate ainda não começou. Para autorizar essa configuração, responda **AUTORIZO**.';
  assert.deepEqual(nativeInteraction(question, skill), {
    type: 'actions', actions: [{ label: 'Autorizar o debate', value: 'AUTORIZO' }]
  });
  assert.equal(nativeInteraction(question, 'reversa-debugger'), null);
  assert.equal(nativeInteraction('Exemplo de resposta. ' + question, skill), null);
  assert.equal(nativeInteraction(question + '\n\nO debate já foi iniciado.', skill), null);
  assert.equal(nativeInteraction('> ' + question, skill), null);
  assert.equal(nativeInteraction('Para autorizar essa configuração, responda AUTORIZO O ENVIO.', skill), null);
  assert.equal(nativeInteraction('Não responda AUTORIZO.', skill), null);
});

test('precificação mantém a escolha de recalcular e deixa números sugeridos em branco', () => {
  const menu = 'Deseja recalcular o dimensionamento desta tarefa? S/N\n\n' +
    '- **S** para recalcular apenas este dimensionamento, com backup do `size.json` atual.\n' +
    '- **N** para manter a estimativa atual.';
  const skill = 'reversa-pricing-size';
  assert.deepEqual(nativeInteraction(menu, skill)?.groups?.[0], {
    label: 'Deseja recalcular o dimensionamento desta tarefa?',
    options: [['S', 'Recalcular apenas este dimensionamento, com backup do size.json atual.'],
      ['N', 'Manter a estimativa atual.']]
  });
  assert.equal(nativeInteraction('Exemplo. ' + menu, skill), null);
  assert.equal(nativeInteraction(menu + '\n\nO cálculo foi mantido.', skill), null);
  assert.equal(nativeInteraction(menu.replace('- **N**', '- **S**'), skill), null);
  const ask = 'Quantos usuários ou clientes finais essa função impacta?';
  assert.deepEqual(nativeInteraction('**Pergunta 2 de 3.** ' + ask +
    ' Confirme o valor fictício respondendo apenas **10**, ou informe outro número.', 'reversa-pricing-estimate'),
    { type: 'fields', fields: [['1', ask]] });
});

test('projeta apenas comandos e escolhas emitidos pelo Reversa', () => {
  assert.deepEqual(nativeInteraction('O Scout terminou. Digite **CONTINUAR** para seguir.', 'reversa'), { type: 'command', command: 'CONTINUAR' });
  assert.equal(nativeInteraction('Quando o plano estiver pronto, vou pedir INICIAR.', 'reversa-autonomous'), null);
  assert.equal(nativeInteraction('Escolhas salvas. Abra `/reversa-migrate` em outra sessão.', 'reversa'), null);
  const interview = '### Pra quem é o mini-site?\n\n1. Novo dev entrando\n2. Stakeholder\n\n### Qual profundidade?\n\n1. Visão geral\n2. Sistema completo\n\nResponda com as duas escolhas na ordem.';
  assert.deepEqual(nativeInteraction(interview, 'reversa-docs').groups.map(group => group.options), [
    [['1', 'Novo dev entrando'], ['2', 'Stakeholder']], [['1', 'Visão geral'], ['2', 'Sistema completo']]
  ]);
  const levels = 'Qual nível de documentação você quer?\n\n◉ **1. Essencial** ← padrão\n○ **2. Completo**\n○ **3. Detalhado**\n\nDigite 1, 2 ou 3.';
  assert.equal(nativeInteraction(levels, 'reversa').groups[0].options.length, 3);
  assert.equal(nativeInteraction('O plano está aprovado ou quer ajustar algo antes de começar?', 'reversa').type, 'confirmation');
  assert.deepEqual(nativeInteraction('1. **Objetivo** — Por que migrar?\n2. **Escopo** — O que entra?\n\nPode responder em bloco.', 'reversa-migrate').fields.map(([id])=>id), ['1','2']);
  assert.equal(nativeInteraction('## Entrevista\n\n1. Qual é o problema?\n2. Qual é a métrica?', 'reversa-new'), null);
  assert.equal(nativeInteraction('Envie screenshots da interface para documentar.', 'reversa-visor').kind, 'image');
  assert.equal(nativeInteraction('Coloque os workflows exportados em `_reversa_n8n/workflows/`.', 'reversa-n8n').kind, 'n8n');
  const upload = 'Coloque o JSON em _reversa_n8n/workflows/.';
  assert.equal(nativeInteraction(upload, 'reversa-n8n').alternative, undefined);
  const either = nativeInteraction(upload+' Se o export está indisponível, confirme se devo registrar o adaptador como lacuna e seguir com os dois workflows.', 'reversa-n8n');
  assert.equal(either.kind,'n8n');
  assert.match(either.alternative,/Responder/);
});

async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rs-native-interactions-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const folder = path.join(root, 'projeto');
  await fs.mkdir(path.join(folder, '.reversa'), { recursive: true });
  await fs.mkdir(path.join(folder, '_reversa_sdd'));
  const project = { key: 'projeto', folder };
  const phases = ['reconhecimento', 'escavacao', 'interpretacao', 'geracao', 'revisao'];
  const state = { answer_mode: 'file', completed: phases, pending: [] };
  await fs.writeFile(path.join(folder, '.reversa/state.json'), JSON.stringify(state));
  const file = path.join(folder, '_reversa_sdd/questions.md');
  const source = ['# Perguntas', '', '## Q-001 Emissão', '', 'Qual emissor?', '', '**Resposta:** <!-- preencha aqui -->', '',
    '## Q-002 Transferência', '', 'O que vale?', '', '**Resposta:** <!-- preencha aqui -->', '',
    '## Q-003 Validação', '', '🟢 **CONFIRMADO** pela resposta anterior.', '', '**Resposta:** Regra preservada.', ''].join('\r\n');
  await fs.writeFile(file, source);
  return { root, project, state, file, source };
}

test('preserva as perguntas abertas e respostas anteriores ao preencher os campos nativos', async t => {
  const { project, state, source } = await fixture(t);
  const review = await readDocumentationReview(project, state);
  assert.deepEqual(review.publicData.questions.map(question => question.status), ['pending', 'pending', 'applied']);
  const [first] = review.publicData.questions;
  const changed = fillDocumentationAnswers(review, review.publicData.revision, [{ id: first.id, answer: 'Decisão de teste.\n## Detalhe literal' }]);
  assert.equal(changed.replace('**Resposta:**\r\n\r\n> Decisão de teste.\r\n> ## Detalhe literal\r\n', '**Resposta:** <!-- preencha aqui -->'), source);
  assert.throws(() => fillDocumentationAnswers(review, 'versão antiga', []), /atualizou as perguntas/);
});

test('recupera uma revisão parcial salva como pergunta em texto nas versões anteriores', async t => {
  const { root, project, file, source } = await fixture(t);
  const store = await new Store(path.join(root, 'dados')).open();
  const token = randomUUID();
  const event = { type:'question', id:'pergunta-retomada', title:'Q-003 incorporada ao checkpoint',
    detail:'Você pode responder aqui ou em [questions.md](./questions.md).\n\n- **Q-001** — Qual emissor?\n- **Q-002** — O que vale?' };
  store.data.sessions[token] = { token, project:project.key, task:'documentar', providerSession:'original',
    skill:'reversa-autonomous', events:[event,{type:'idle'}] };
  const service = new Sessions(store,()=>{});
  t.after(()=>service.close());
  const { review } = await service.status(project);
  assert.equal(review.question,event.id);
  assert.equal(review.session,token);
  assert.deepEqual(review.questions.filter(q=>q.status==='pending').map(q=>q.title),['Q-001 Emissão','Q-002 Transferência']);
  assert.equal(await fs.readFile(file,'utf8'),source);
  event.detail+='\n\nVocê aprova o plano?';
  assert.equal((await service.status(project)).review,null);
});

test('grava pelo protocolo da interface e usa o aviso literal na sessão que documentou', { timeout: 18000 }, async t => {
  const { root, project, file } = await fixture(t);
  const store = await new Store(path.join(root, 'dados')).open();
  store.data.projects[project.key] = project;
  const token = randomUUID();
  store.data.sessions[token] = { token, project: project.key, task: 'documentar', providerSession: 'conversa-original',
    version: '1.3.7', skill: 'reversa-autonomous', questionMode: 'file', sequence: 2, turns: 1, messages: [],
    settings: { acct: 'teste', model: 'teste' }, events: [{ seq: 1, type: 'completed', scope: 'work', title: 'Extração concluída' }, { seq: 2, type: 'idle', scope: 'session' }] };
  let result;
  driverFor.reviewFixture = class {
    async connect() {}
    async start(settings, previous) { assert.equal(previous, 'conversa-original'); return previous; }
    async turn(turn) {
      assert.match(await fs.readFile(file, 'utf8'), /> Uma resposta pela tela/);
      result = turn.text;
      await turn.onDispatch();
      return { kind: 'question', title: 'Outras perguntas', text: 'Você pode preencher as outras respostas em questions.md quando estiver pronto.' };
    }
    close() {}
  };
  t.after(() => { delete driverFor.reviewFixture; });
  const events = [];
  const service = new Sessions(store, event => events.push(event), async () => ({ provider: 'reviewFixture' }));
  t.after(() => service.close());
  const { review } = await service.status(project);
  const request = { action: 'review', project: project.key, session: token, task: 'documentar', revision: review.revision, messageId: 'teste',
    answers: [{ id: review.questions[0].id, answer: 'Uma resposta pela tela' }] };
  await service.exclusive(project, () => assert.rejects(service.dispatch(request), /já existe/i));
  await service.dispatch(request);
  while (!events.some(event => event.event?.type === 'idle')) await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(result, 'respondi as perguntas');
  assert(events.some(event => event.event?.type === 'completed'));
  assert(!events.some(event => event.event?.type === 'question'));
  assert.equal(await service.dispatch(request), true);
});

test('entrega o arquivo selecionado somente para o pedido que solicitou a exportação', { timeout: 12000 }, async t => {
  const { root, project } = await fixture(t);
  const store=await new Store(path.join(root,'dados')).open();
  store.data.projects[project.key]=project;
  const token=randomUUID();
  const request={project:project.key,session:token,task:'n8n'};
  store.data.sessions[token]={token,project:project.key,task:request.task,providerSession:'transporte',version:'1.3.7',skill:'reversa-n8n',
    sequence:2,turns:1,messages:[],settings:{acct:'teste',model:'teste'},events:[
      {seq:1,type:'question',id:'pedir-json',detail:'Coloque os workflows exportados em `_reversa_n8n/workflows/`.'},
      {seq:2,type:'idle',scope:'session'}
    ]};
  const exportFile=path.join(root,'workflow.json'),workflow='{"name":"laboratório","nodes":[],"connections":{}}';
  await fs.writeFile(exportFile,workflow);
  const target=path.join(project.folder,'_reversa_n8n/workflows/workflow.json');
  const events=[];
  let sent;
  driverFor.attachFixture=class{
    async connect(){}
    async start(settings,previous){return previous}
    async turn(turn){
      assert.equal(await fs.readFile(target,'utf8'),workflow);
      sent=turn.text;await turn.onDispatch();
      return {kind:'question',title:'Qual automação?',text:'Encontrei uma exportação. Quer documentar workflow.json?'};
    }
    close(){}
  };
  const service=new Sessions(store,event=>events.push(event),async()=>({provider:'attachFixture'}));
  t.after(()=>{service.close();delete driverFor.attachFixture});
  const selection=await service.pickAttachments(request,async(filters,multiple)=>{
    assert.deepEqual(filters[0].extensions,['json']);assert.equal(multiple,true);return [exportFile];
  });
  assert.deepEqual(selection.names,['workflow.json']);
  await assert.rejects(service.dispatch({...request,task:'outra',action:'attachments',selection:selection.id,messageId:'invalid'}),/pertence a outro/);
  await service.dispatch({...request,action:'attachments',selection:selection.id,messageId:'arquivo'});
  while(!events.some(event=>event.event?.type==='idle'))await new Promise(resolve=>setTimeout(resolve,20));
  assert.match(sent,/^reversa-n8n\n/);
  assert(events.some(event=>event.event?.type==='question_closed'&&event.event.id==='pedir-json'));
  assert.equal(await fs.readFile(exportFile,'utf8'),workflow);
});
