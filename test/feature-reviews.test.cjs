const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const vm = require('node:vm');

async function fixture(t) {
  const folder = await fs.mkdtemp(path.join(__dirname, 'review-fixture-'));
  t.after(() => fs.rm(folder, { recursive: true, force: true }));
  const project = { key: 'local', folder };
  const state = { project: 'Exemplo', version: '1.3.7', doc_level: 'completo', output_folder: '_reversa_sdd',
    phase: null, completed: [], checkpoints: {},
    pending: ['reconhecimento', 'escavacao', 'interpretacao', 'geracao', 'revisao'] };
  async function write(key, body) {
    const file = path.join(folder, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body);
  }
  const setState = changes => write('.reversa/state.json', JSON.stringify({ ...state, ...changes }));
  await setState({});
  await write('.reversa/version', state.version);
  const doc = (key, body = '') => write('_reversa_sdd/' + key + '.md',
    '# Exemplo ' + key + '\n' + body + '\nA área de pedidos registra a confirmação, mantém o histórico e confere a identidade da tarefa antes de executar.\n');
  for (const key of ['inventory','architecture','domain','dependencies','questions','gaps',
    'pedidos/design','pedidos/contracts','pedidos/tasks']) await doc(key);
  for (const key of ['code-spec-matrix','spec-impact-matrix']) await doc('traceability/' + key, '| pedidos | registro |');
  await doc('README', '[Pedidos](pedidos/requirements.md)');
  await doc('pedidos/requirements', 'R01 Registrar o pedido\n## Critérios de aceitação\nO registro mantém o identificador.');
  await doc('confidence-report', 'Revisão de confiança do Exemplo. Nível completo\n| Pedidos | 1 | 0 | 0 | 100% |\n| Total | 1 | 0 | 0 | 100% |');
  return { project, setState, write, doc };
}

const job = { task: 'rs-1', skill: 'reversa-forward' };
const reviews = () => new (require('../desktop/feature-reviews.cjs').FeatureReviews)();

test('backups regulares não alteram a revisão nem o fingerprint', async t => {
  const { project, write } = await fixture(t);
  const { inspectDocumentation } = require('../desktop/feature-reviews.cjs');
  const before = await inspectDocumentation(project);
  await write('_reversa_sdd/README.md.bak', 'antigo');
  await write('_reversa_sdd/README.md.004.bak', 'anterior');
  await write('_reversa_sdd/pedidos/design.md.bak', 'cópia');
  assert.deepEqual(await inspectDocumentation(project), before);
  assert.equal(await reviews().review(project, job.task, () => false), false);
});

test('backup não substitui contrato ausente ou inválido', async t => {
  const { project, write } = await fixture(t);
  const file = path.join(project.folder, '_reversa_sdd/pedidos/contracts.md');
  await fs.rename(file, file + '.bak');
  const check = () => reviews().review(project, job.task, () => true);
  await assert.rejects(check(), /contracts\.md/);
  await write('_reversa_sdd/pedidos/contracts.md', '# Vazio');
  await assert.rejects(check(), /contracts\.md/);
});

test('recusa arquivo desconhecido mesmo com sufixo .bak', async t => {
  const { project, write } = await fixture(t);
  await write('_reversa_sdd/dados.bin.bak', 'dados');
  await assert.rejects(reviews().review(project, job.task, () => true), /Markdown/);
});

test('recusa junção e link físico com nome de backup', async t => {
  const { project } = await fixture(t);
  const link = path.join(project.folder, '_reversa_sdd/copia.md.bak');
  const check = () => reviews().review(project, job.task, () => true);
  await fs.symlink(path.join(project.folder, '.reversa'), link, 'junction');
  await assert.rejects(check(), /atalho/);
  await fs.writeFile(path.join(project.folder, 'origem'), 'teste');
  await fs.link(path.join(project.folder, 'origem'), path.join(project.folder, '_reversa_sdd/a.md.bak'));
  await assert.rejects(check(), /Markdown/);
});

test('cinco fases pendentes permitem revisão explícita apenas da tarefa original', async t => {
  const { project, doc } = await fixture(t);
  const state = path.join(project.folder, '.reversa/state.json');
  const before = await fs.readFile(state);
  const gate = reviews();
  assert.equal(await gate.verify(project, job), null);
  assert.equal(await gate.review(project, job.task, () => false), false);
  assert.equal(await gate.verify(project, job), null);
  assert.equal(await gate.review(project, job.task, snapshot => {
    assert.deepEqual(snapshot.modules, ['pedidos']);
    return true;
  }), true);
  assert.equal(await gate.verify(project, job), '1.3.7');
  assert.equal(await gate.verify(project, { ...job, task: 'rs-2' }), null);
  assert.equal(await gate.verify(project, { ...job, skill: 'reversa-debugger' }), null);
  assert.equal(await gate.verify({ ...project, key: 'outro' }, job), null);
  assert.deepEqual(await fs.readFile(state), before);
  await doc('pedidos/design', 'Alterado');
  await assert.rejects(gate.verify(project, job), /mudou/);
});

test('não aceita troca de conteúdo durante a confirmação', async t => {
  const { project, doc } = await fixture(t);
  const gate = reviews();
  await assert.rejects(gate.review(project, job.task, async () => {
    await doc('questions', 'Nova pergunta');
    return true;
  }), /mudou/);
  assert.equal(await gate.verify(project, job), null);
});

test('recusa estado parcial, nível menor, pasta insegura e material incompleto antes da confirmação', async t => {
  const { project, setState, doc, write } = await fixture(t);
  const gate = reviews();
  let prompts = 0;
  const blocked = async () => {
    await assert.rejects(gate.review(project, job.task, () => { prompts++; return true; }));
    assert.equal(prompts, 0);
    assert.equal(await gate.verify(project, job), null);
  };
  for (const change of [{ phase: 'geracao' }, { completed: ['geracao'] }, { pending: [] },
    { doc_level: 'basico' }, { output_folder: '../_reversa_sdd' }, { checkpoints: { revisao: true } }]) {
    await setState(change);
    await blocked();
  }
  await setState({});
  await doc('README', '[Pedidos](pedidos/requirements.md) [Outra](outra/requirements.md)');
  await blocked();
  await doc('README', '[Pedidos](pedidos/requirements.md)');
  await write('_reversa_sdd/pedidos/design.md', '# Vazio');
  await blocked();
  await doc('pedidos/design');
  await doc('confidence-report', 'Sem validação');
  await blocked();
});

test('recusa diretório vinculado e arquivo ausente', async t => {
  const { project } = await fixture(t);
  const gate = reviews();
  const base = path.join(project.folder, '_reversa_sdd');
  await fs.symlink(path.join(base, 'pedidos'), path.join(base, 'atalho'), 'junction');
  await assert.rejects(gate.review(project, job.task, () => true), /atalho/);
  await fs.unlink(path.join(base, 'atalho'));
  await fs.unlink(path.join(base, 'pedidos/contracts.md'));
  await assert.rejects(gate.review(project, job.task, () => true), /contracts/);
});

test('a interface conserva a tarefa e as opções, respeita cancelamento e ignora troca de projeto', async () => {
  const source = await fs.readFile(path.join(__dirname, '../app/workspace.js'), 'utf8');
  const start = source.indexOf('const reviewingFeatures=');
  assert.ok(start >= 0, 'Falta revisão da tarefa bloqueada');
  const p = {}, t = { id: job.task, kind: 'feature', path: 'standard', name: 'Pedido', launchOptions: { mode: 'auto', defaults: true } };
  let active = p, answer = false;
  const calls = [];
  const review = vm.runInNewContext(source.slice(start, source.indexOf('function restore(', start)) + '\nreviewFeatureTask', {
    desktop: { 'review-feature-docs': () => answer }, projectKey: () => 'local', active: () => active,
    workAvailable: () => true, canStartTask: () => true, jTask: () => t, startJourney: (...args) => calls.push(args)
  });
  await review(p, t);
  answer = true;
  const pending = review(p, t);
  active = {};
  await pending;
  assert.equal(calls.length, 0);
  active = p;
  await review(p, t);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][4], t);
  assert.equal(calls[0][3].mode, 'auto');
  assert.equal(calls[0][3].defaults, true);
  assert.equal(calls[0][7], true);
  assert.equal(p.sessionDocumented, undefined);
});
