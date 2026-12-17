const test = require('node:test');
const assert = require('node:assert/strict');
const { GitHub } = require('../desktop/github.cjs');
const { Sessions } = require('../desktop/sessions.cjs');

const identity = { account: 'selected', host: 'github.com', owner: 'lab', repository: 'sample' };
const revision = { source: 'candidato/isolado', commit: 'a'.repeat(40), branch: 'main' };

function sandbox() {
  const account = { type: 'github', id: 'selected', login: 'lab', host: identity.host };
  const store = { data: { accounts: { selected: account, other: { ...account, id: 'other', login: 'other' } } }, async save() {} };
  const github = new GitHub(store, () => {});
  const project = { github: account.id, folder: 'app' };
  const lab = { account, github, project, user: { login: 'lab', id: 11 }, calls: [], pushes: [],
    repo: { id: 42, owner: { login:'lab', id: 11 }, name:'sample', visibility:'private', private:true, permissions:{ push:true, admin:true } },
    actions: { enabled: false }, empty: true };
  github.api = async (actor, endpoint, fields) => {
    assert.equal(actor.id, account.id);
    lab.calls.push({ endpoint, fields });
    if (endpoint === '/user') return lab.user;
    if (endpoint === '/repos/lab/sample') {
      if (lab.status) throw Object.assign(Error('GitHub ' + lab.status), {status:lab.status});
      return lab.repo;
    }
    if (endpoint === '/user/repos') {
      assert.deepEqual(fields, ['--method','POST','-f','name=sample','-F','private=true','-F','auto_init=false']);
      lab.status = null;
      return lab.repo;
    }
    assert.equal(endpoint, '/repos/lab/sample/actions/permissions');
    if (fields) {
      assert.deepEqual(fields, ['--method','PUT','-F','enabled=false']);
      lab.actions.enabled = false;
    }
    if (lab.actionsStatus) throw Object.assign(Error('Sem acesso'), {status:lab.actionsStatus});
    return lab.actions;
  };
  github.git = async (_, args) => {
    if (args[0] === 'rev-parse') return { stdout:'app\n' };
    if (args[0] === 'remote') return { stdout:lab.hasOrigin?'origin\n':'' };
    if (args.includes('for-each-ref')) return { stdout:revision.source+'\t'+(lab.newTip||revision.commit)+'\t\nmain\t'+'b'.repeat(40)+'\tparent\n' };
    if (args.includes('cat-file')) return { stdout:'tree treeid\n'+(lab.parent?'parent old\n':'')+'\nmessage' };
    assert.equal(args[0], 'check-ref-format');
  };
  github.transport = async (p, actor, target, ref) => {
    assert.equal(p, project);
    assert.equal(actor.id, account.id);
    assert.equal(target.url, 'https://github.com/lab/sample.git');
    if (!ref) return { empty: lab.empty };
    lab.pushes.push(ref);
    return { account: account.login, output: ref.commit };
  };
  lab.run = (action, previous, fields = {}) => github.first.run(project, { ...identity, action, ticket: previous?.ticket, ...fields });
  return lab;
}

test('sem origin exige uma conta explícita, o mesmo dono e um nome simples', async () => {
  for (const wrong of [{ account:'other' }, { owner:'other' }, { host:'example.org' }, { repository:'outro/projeto' }, { repository:'..' }]) {
    const lab = sandbox();
    await assert.rejects(lab.run('check', null, wrong));
    assert.deepEqual(lab.calls, []);
  }
  const lab = sandbox();
  const info = await lab.github.inspect(lab.project);
  assert.equal(info.target, null);
  assert.deepEqual(info.initial.candidates, [{source:revision.source,commit:revision.commit}]);
  lab.user.login = 'other';
  await assert.rejects(lab.run('check'), /autenticada/);
  lab.project.github = null;
  await assert.rejects(lab.run('check'), /conta/);
  assert.equal(lab.calls.length, 1);
});

test('404 inconclusivo só oferece criação privada explícita e Actions requer outra escolha', async () => {
  const lab = sandbox();
  lab.status = 404;
  lab.actions.enabled = true;
  const check = await lab.run('check');
  assert.equal(check.state,'unknown');
  assert.match(check.message,/pode não existir ou estar fora/);
  assert.equal(lab.calls.some(c=>c.fields),false);
  const created = await lab.run('create',check);
  assert.equal(created.state,'enabled');
  assert.equal(lab.actions.enabled,true);
  const ready = await lab.run('disable',created);
  assert.equal(ready.state,'ready');
  assert.equal(lab.calls.filter(c=>c.fields).length,2);
  assert.deepEqual(lab.pushes,[]);
  await assert.rejects(lab.run('create',check), /expirou/);
});

test('recusa criação se o repositório aparece entre consulta e confirmação', async () => {
  const lab = sandbox();
  lab.status = 404;
  const check = await lab.run('check');
  delete lab.status;
  await assert.rejects(lab.run('create',check), /mudaram/);
  assert.equal(lab.calls.some(c=>c.fields),false);
});

test('erros de rede e de autorização nunca oferecem criação e 404 de Actions não indica repositório ausente', async () => {
  for (const status of [401,403,429,503,'rede']) {
    const lab = sandbox();
    lab.status = status;
    await assert.rejects(lab.run('check'), /GitHub/);
    await assert.rejects(lab.run('create'));
    assert.ok(!lab.calls.some(c=>c.fields));
  }
  for (const status of [403,404]) {
    const lab = sandbox();
    lab.actionsStatus = status;
    const checked = await lab.run('check');
    assert.equal(checked.state,'blocked');
    assert.match(checked.message,/Actions/);
  }
});

test('bloqueia público, proprietário divergente, escrita insuficiente, referências existentes e Actions incerto', async () => {
  for (const setup of [
    lab => lab.repo.private = false, lab => lab.repo.visibility = 'public', lab => lab.repo.owner.id++,
    lab => lab.repo.owner.login = 'another', lab => lab.repo.name = 'renamed', lab => lab.repo.permissions.push = false,
    lab => lab.empty = false, lab => lab.actions = {}, lab => lab.repo.archived = true,
    lab => { lab.actions.enabled = true; lab.repo.permissions.admin = false; }
  ]) {
    const lab = sandbox();
    setup(lab);
    const result = await lab.run('check');
    assert.equal(result.state,'blocked');
    assert.equal(result.ticket,undefined);
    await assert.rejects(lab.run('send',result,revision));
    assert.equal(lab.pushes.length,0);
  }
});

test('revisão autoriza somente o próximo clique, com o commit único e a branch conferidos', async () => {
  const lab = sandbox();
  const check = await lab.run('check');
  await assert.rejects(lab.run('send',check,revision));
  const reviewed = await lab.run('review',await lab.run('check'),revision);
  assert.equal(reviewed.state,'review');
  assert.deepEqual(reviewed.revision,revision);
  assert.equal(lab.pushes.length,0);
  const sent = await lab.run('send',reviewed,revision);
  assert.equal(sent.state,'sent');
  await assert.rejects(lab.run('send',reviewed,revision));
  assert.deepEqual(lab.pushes,[{...revision,first:true}]);
});

test('recusa substituições após revisão, inclusive origem, conta, repositório recriado, Actions, tags e histórico oculto', async () => {
  for (const mutate of [
    lab=>{lab.repo.id++},lab=>{lab.empty=false},lab=>{lab.hasOrigin=true},lab=>{lab.actions.enabled=true},
    lab=>{lab.repo.private=false},lab=>{lab.user.login='other'}, lab=>{lab.parent=true},lab=>{lab.newTip='c'.repeat(40)},
    lab=>{lab.project.github='other'},lab=>{lab.repo.permissions.push=false},lab=>{lab.github.first.forget(lab.project)},
    ()=>({source:'main'}),()=>({branch:'release'}),()=>({commit:'c'.repeat(40)}),()=>({repository:'wrong'})
  ]) {
    const lab = sandbox();
    const approved = await lab.run('review',await lab.run('check'),revision);
    const override = mutate(lab);
    await assert.rejects(lab.run('send',approved,{...revision,...override}));
    assert.deepEqual(lab.pushes,[]);
  }
});

test('pedido do agente sem origin conduz à janela nativa e nunca usa a main aberta como alternativa', async () => {
  const lab=sandbox();
  lab.github.target=async()=>null;
  const sessions = new Sessions(lab.github.store,()=>{},()=>{},lab.github);
  const events=[], job={};
  sessions.publish=async(_,e)=>events.push(e);
  await sessions.askForPush(lab.project,job,{text:'Enviar a versão aprovada.'});
  assert.match(events[0].detail,/GitHub do projeto/);
  assert.equal(job.pendingPush,undefined);
  assert.deepEqual(lab.pushes,[]);
});

test('a restrição do projeto vale no serviço mesmo se a janela enviar outro SHA ou surgir um origin',async()=>{
  const lab=sandbox();
  lab.project.githubFirstCommit=revision.commit;
  lab.github.target=async()=>({url:'https://github.com/lab/sample.git'});
  assert.equal((await lab.github.inspect(lab.project)).initial.state,'blocked');
  await assert.rejects(lab.github.pushTarget(lab.project),/primeiro envio/);
  lab.newTip='c'.repeat(40);
  await assert.rejects(lab.run('check'), /não está mais disponível/);
  delete lab.newTip;
  await assert.rejects(lab.run('review',await lab.run('check'),{...revision,commit:'c'.repeat(40)}));
  assert.equal(lab.project.githubFirstCommit,revision.commit);
  assert.equal(lab.pushes.length,0);
});
