const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { GitHub, parseRemote, pickAccount } = require('../desktop/github.cjs');
const { available, execute } = require('../desktop/process.cjs');
const { discover, installLocal, projectFiles, remoteSpec, remoteRootCommand, readState, collectDocuments } = require('../desktop/projects.cjs');
const { Store } = require('../desktop/store.cjs');
const { openWorkResult } = require('../desktop/work-artifacts.cjs');
const { outcome, taskText, driverFor } = require('../desktop/providers.cjs');
const { Sessions, documentComplete, projectDocumented, planProgress, estimateProgress } = require('../desktop/sessions.cjs');
const { nativeTasks } = require('../desktop/native-tasks.cjs');
const { environmentSource, composeSettings, localAddress, reviewDelivery, deliverRevision } = require('../desktop/delivery.cjs');

async function scratch(t) {
  const prefix = path.join(os.tmpdir(), 'rs-contract-');
  const folder = await fs.mkdtemp(prefix);
  t.after(async () => {
    if (path.dirname(folder) === os.tmpdir() && path.basename(folder).startsWith('rs-contract-')) {
      await fs.rm(folder, { recursive: true, force: true });
    }
  });
  return folder;
}

test('prévia respeita a cópia do Reversa e não expõe configurações, atalhos ou pastas externas', async t => {
  const parent=await scratch(t),project={folder:path.join(parent,'Projeto')},web=[];
  async function write(file){
    const target=path.join(project.folder,file);
    await fs.mkdir(path.dirname(target),{recursive:true});
    await fs.writeFile(target,file);
  }
  const read=file=>openWorkResult(project,file,(base,entry)=>web.push([path.relative(project.folder,base).split(path.sep).join('/'),entry]));
  for(const file of ['.reversa/plan.md','.reversa/dt/.reversa/plan.md','.reversa/dt/.reversa/context/runtime-scope-review.md',
    '.reversa/dt/.reversa/local-demo/evidence.md','.reversa/backups/completo-20261214/manifest-sha256.json',
    '.reversa/dt/_reversa_sdd/one/requirements.md','_reversa_sdd/questions.md']){
    await write(file);
    const data=await read(file);
    assert.equal(data.text,file);
    assert.equal(data.markdown,file.endsWith('.md'));
  }
  for(const file of ['.reversa/dt/.reversa/local-demo/evidence/home.png','.reversa/dt/_reversa_docs/index.html']){
    await write(file);assert.equal(await read(file),null);
  }
  assert.deepEqual(web,[['.reversa/dt/.reversa/local-demo/evidence','home.png'],['.reversa/dt/_reversa_docs','index.html']]);
  await assert.rejects(read('.reversa/other/.reversa/plan.md'),/ainda não está disponível/);
  for(const file of ['.reversa/state.json','.reversa/dt/.reversa/config.toml','.reversa/dt/.reversa/context/settings.json',
    '.reversa/dt/.reversa/local-demo/compose.yaml','.reversa/dt/README.md','.reversa/dt/.reversa/plan.md:19',
    '.reversa/backups/a/backup.json','_reversa_sdd/.env.json','_reversa_sdd/../.reversa/state.json','_reversa_sdd/dir\\other.md',
    '../.reversa/plan.md',path.resolve(project.folder,'.reversa/plan.md'),null]){
    await assert.rejects(read(file),/não aponta/);
  }
  await fs.symlink(path.join(project.folder,'.reversa'),path.join(project.folder,'_reversa_sdd','atalho'),'junction');
  await assert.rejects(read('_reversa_sdd/atalho/plan.md'),/atalho/);
});

test('migra o destino SSH e preserva o histórico sem habilitar a execução remota', async t => {
  const folder = await scratch(t);
  const server = { host: 'operador@servidor', folder: '/srv/projetos/agenda' };
  await fs.writeFile(path.join(folder, 'workspace.json'), JSON.stringify({
    projects: { agenda: { key: 'agenda', name: 'Agenda', folder: server.folder, remote: server, github: 'conta' } },
    sessions: { anterior: { project: 'agenda', task: 'Documentar' } }
  }));
  const store = await new Store(folder).open();
  assert.deepEqual(store.data.projects.agenda, { key: 'agenda', name: 'Agenda', folder: null, production: server, github: 'conta' });
  assert.deepEqual(store.data.sessions.anterior, { project: 'agenda', task: 'Documentar', legacyRemote: true });
});

test('prioriza a receita no repositório e preserva a receita de revisões anteriores', async t => {
  const folder = await scratch(t);
  assert.equal(await environmentSource({ folder }), null);
  for (const [directory, source] of [['.reversaship-local', 'legacy'], ['.reversaship', 'project']]) {
    const recipe = path.join(folder, directory);
    await fs.mkdir(recipe);
    await fs.writeFile(path.join(recipe, 'compose.yaml'), 'services: {}\n');
    assert.equal(await environmentSource({ folder }), source);
  }
});

test('a revisão de produção exige um commit local limpo com testes e confirmação correspondentes', async t => {
  const folder = await scratch(t);
  const git = await available('git');
  const command = args => execute(git, args, { cwd: folder, windowsHide: true });
  await command(['init', '-q']);
  await fs.writeFile(path.join(folder, 'app.txt'), 'Versão local\n');
  await command(['add', 'app.txt']);
  await command(['-c', 'user.name=Teste', '-c', 'user.email=teste@example.test', 'commit', '-qm', 'Versão local']);
  const commit = (await command(['rev-parse', 'HEAD'])).stdout.trim();
  const project = { folder, production: { host: 'servidor.invalid', folder: '/srv/projeto' } };
  await assert.rejects(reviewDelivery(project), /Rode os testes locais/);
  project.localTest = { commit };
  const approved = await reviewDelivery(project);
  assert.equal(approved.commit, commit);
  assert.equal(approved.destination, 'ssh://servidor.invalid/srv/projeto');
  await assert.rejects(deliverRevision(project, { ...approved, destination: 'ssh://outro.invalid/srv/projeto' }), /destino mudou/);
  await fs.appendFile(path.join(folder, 'app.txt'), 'Alteração sem testes\n');
  await assert.rejects(reviewDelivery(project), /commit local/);
});

test('escolhe a conta GitHub pelo proprietário, permissão e preferência salva', () => {
  const destination = parseRemote('git@github.com:familia/projeto.git');
  assert.deepEqual(destination, { host: 'github.com', owner: 'familia', repository: 'projeto', url: 'https://github.com/familia/projeto.git' });
  assert.equal(parseRemote('file:///c:/projetos/teste.git'), null);
  const accounts = [
    { id: 'read', login: 'readonly', push: false },
    { id: 'owner', login: 'familia', push: true },
    { id: 'other', login: 'editor', push: true }
  ];
  assert.equal(pickAccount(accounts, destination), 'owner');
  assert.equal(pickAccount(accounts, destination, 'other'), 'other');
  assert.equal(pickAccount(accounts, destination, 'read'), 'owner');
  assert.equal(pickAccount(accounts.slice(1), { owner: 'empresa' }), null);
  assert.equal(pickAccount(accounts.slice(2), { owner: 'empresa' }), 'other');
});

test('recupera somente o código do login GitHub que ainda está pendente', () => {
  const github = new GitHub({}, () => {});
  github.processes.set('pendente', { host: 'github.com', code: 'ABCD-1234' });
  github.processes.set('sem-codigo', { host: 'github.com', code: null });
  assert.deepEqual(github.deviceLogin('pendente'), { host: 'github.com', code: 'ABCD-1234' });
  assert.throws(() => github.deviceLogin('sem-codigo'), /comece a vinculação novamente/i);
  github.processes.delete('pendente');
  assert.throws(() => github.deviceLogin('pendente'), /expirou/);
});

test('envia o commit e a branch escolhidos para um repositório descartável', { timeout: 15000 }, async t => {
  const root = await scratch(t), folder = path.join(root, 'app'), bare = path.join(root, 'destino.git');
  const git = await available('git');
  const call = (cwd, args) => execute(git, args, { cwd, windowsHide: true, timeout: 7000 });
  await fs.mkdir(folder);
  await call(root, ['init', '--bare', bare]);
  await call(folder, ['init', '--initial-branch=teste']);
  await fs.writeFile(path.join(folder,'README.md'),'Projeto isolado');
  await call(folder, ['add','README.md']);
  await call(folder, ['-c','user.name=Validação','-c','user.email=validacao@example.invalid','commit','-m','Teste isolado de envio']);
  await call(folder, ['-c','user.name=Validação','-c','user.email=validacao@example.invalid','tag','-a','teste-local','-m','Tag local não aprovada']);
  await call(folder, ['config','push.followTags','true']);
  const destination = pathToFileURL(bare).href;
  const configured = parseRemote('https://github.com/equipe/agenda.git');
  const store = await new Store(path.join(root,'dados')).open();
  const developer = { id:'dev', type:'github', host:'github.com', login:'colaborador' };
  const owner = { id:'equipe', type:'github', host:'github.com', login:'equipe' };
  store.data.accounts = { dev:developer, equipe:owner };
  const app = new GitHub(store, () => {});
  t.mock.method(app, 'api', async (account, endpoint) => endpoint === '/user' ? { login: account.login } : { permissions:{ push:true } });
  t.mock.method(app, 'target', async () => ({ ...configured, url: destination }));
  t.mock.method(app, 'binary', async () => git);
  const project = { folder, github:'dev' };
  const local = (await call(folder,['rev-parse','HEAD'])).stdout.trim();
  const intent = { account:'dev', url:destination, branch:'teste', commit:local };
  await assert.rejects(app.push(project,{...intent,account:'equipe'}), /mudou desde a solicitação/);
  const receipt = await app.push(project,intent);
  assert.equal(receipt.account,'colaborador');
  assert.equal(receipt.branch,'teste');
  assert.equal((await call(bare,['tag','--list'])).stdout.trim(),'');
  await call(folder, ['config','url.' + pathToFileURL(path.join(root,'outro.git')).href + '.pushInsteadOf',destination]);
  await assert.rejects(app.push(project,intent), /redireciona o destino aprovado/);
  await call(folder, ['config','--unset','url.' + pathToFileURL(path.join(root,'outro.git')).href + '.pushInsteadOf']);
  await call(folder, ['-c','user.name=Validação','-c','user.email=validacao@example.invalid','commit','--allow-empty','-m','Depois da aprovação']);
  await assert.rejects(app.push(project,intent), /commit mudou desde a solicitação/);
  const published = (await call(bare,['rev-parse','refs/heads/teste'])).stdout.trim();
  assert.equal(published,local);
});

test('isola a configuração do Docker para receitas antigas e atuais e só abre serviços prontos', async t=>{
  const folder=await scratch(t);
  const ambient=process.env.COMPOSE_PROJECT_NAME;
  process.env.COMPOSE_PROJECT_NAME='outro-projeto';
  t.after(()=>{
    if(ambient==null)delete process.env.COMPOSE_PROJECT_NAME;
    else process.env.COMPOSE_PROJECT_NAME=ambient;
  });
  await fs.mkdir(path.join(folder,'.reversaship'));
  await fs.mkdir(path.join(folder,'.reversaship-local'));
  await fs.writeFile(path.join(folder,'.reversaship','.env'),'AMBIENTE=atual');
  await fs.writeFile(path.join(folder,'.reversaship-local','.env'),'AMBIENTE=anterior');
  for(const [source,directory] of [['project','.reversaship'],['legacy','.reversaship-local']]){
    const {env,options}=await composeSettings({folder},source);
    assert.equal(env.COMPOSE_PROJECT_NAME,undefined);
    assert.equal(env.COMPOSE_DISABLE_ENV_FILE,'1');
    assert.match(env.REVERSASHIP_PROJECT_NAME,/^rs-[a-f0-9]{12}$/);
    assert.deepEqual(options,['-f',path.join(directory,'compose.yaml'),'--env-file',path.join(directory,'.env')]);
  }
  const publisher=port=>({Protocol:'tcp',URL:'127.0.0.1',PublishedPort:port});
  const gateway={Service:'gateway',State:'running',Health:'healthy',Publishers:[publisher(8080)]};
  const app={Service:'app',State:'running',Health:'starting',Publishers:[publisher(8000)]};
  assert.equal(localAddress([gateway,app]),null);
  assert.equal(localAddress([gateway,{...app,Health:'healthy'}]),'http://127.0.0.1:8000/');
  assert.equal(localAddress([gateway,{...app,Health:'healthy',Publishers:[]}]),'http://127.0.0.1:8080/');
});

test('instala as skills originais e preserva a instalação e os arquivos do projeto', async t => {
  const folder = await scratch(t);
  const instructions = path.join(folder, 'AGENTS.md');
  await fs.writeFile(instructions, 'Instruções próprias do app.');
  const version = await installLocal(folder, 'file');
  assert.equal(version, '1.3.7');
  assert.equal(await fs.readFile(instructions, 'utf8'), 'Instruções próprias do app.');
  const native = await fs.readFile(path.join(folder, '.agents', 'skills', 'reversa', 'SKILL.md'));
  const packageRoot = path.dirname(require.resolve('reversa/package.json'));
  const upstream = await fs.readFile(path.join(packageRoot, 'agents', 'reversa', 'SKILL.md'));
  assert.deepEqual(native, upstream);
  assert.equal(await installLocal(folder, 'chat'), version);
  assert.equal((await readState({ folder })).answer_mode, 'file');
  await assert.rejects(projectFiles({ folder }, { operation: 'write', file: '.agents/skills/reversa/SKILL.md', text: 'alteração' }));
  await assert.rejects(projectFiles({ folder }, { operation: 'read', file: '../externo' }));
  await assert.rejects(projectFiles({ folder }, { operation: 'write', file: 'index.js', text: 'código' }));
  for(const file of ['.reversa/trabalho/.reversa/state.json','.reversa/trabalho/_reversa_sdd/novo.md']){
    await assert.rejects(projectFiles({folder},{operation:'write',file,text:'outra extração'}),/pasta de documentação/);
  }
  await projectFiles({folder},{operation:'write',file:'.reversa/backups/b1/_reversa_sdd/inventory.md',text:'Backup'});
  await projectFiles({ folder }, { operation: 'write', file: '_reversa_sdd/inventory.md', text: 'Inventário' });
  const profile = await scratch(t);
  const legacy = path.join(profile,'Documentação');
  await fs.mkdir(legacy);
  await fs.writeFile(path.join(legacy,'copia.md'),'cópia preservada');
  const original=path.join(folder,'_reversa_sdd','inventory.md');
  const before=await fs.stat(original);
  const result=await collectDocuments({key:'teste',folder},'_reversa_sdd');
  assert.equal(result.documents['_reversa_sdd/inventory.md'],'Inventário');
  assert.equal(result.destination,path.dirname(original));
  assert.equal(await fs.readFile(original,'utf8'),'Inventário');
  assert.equal((await fs.stat(original)).mtimeMs,before.mtimeMs);
  assert.deepEqual(await fs.readdir(legacy),['copia.md']);
});

test('delega a gravação às permissões e pastas declaradas pelo Reversa', async t => {
  const folder = await scratch(t);
  const project = { folder };
  await fs.mkdir(path.join(folder, '.reversa'));
  const config = path.join(folder, '.reversa', 'reversa-config.json');
  const write = (file, text = 'teste') => projectFiles(project, { operation: 'write', file, text });
  await assert.rejects(write('addons/modulo.py'), /ausente.*allowLegacyEdits=false/);
  await assert.rejects(write('_reversa_improviso/out.md'), /A política do Reversa proíbe/);
  await write('.reversa/config.toml', '[specs]\ngranularity = "module"\n');

  const policy = { version: 1, allowLegacyEdits: false, allowedPaths: ['addons/**/*.py'], outputFolder: 'specs' };
  await fs.writeFile(config, JSON.stringify(policy));
  await assert.rejects(write('addons/modulo.py'), /allowLegacyEdits=false/);
  await write('specs/inventario.md');

  policy.allowLegacyEdits = true;
  await fs.writeFile(config, JSON.stringify(policy));
  await write('addons/modulo.py', 'código aprovado');
  assert.equal(await fs.readFile(path.join(folder, 'addons', 'modulo.py'), 'utf8'), 'código aprovado');
  await assert.rejects(write('deploy/servico.py'), /allowedPaths.*caminho não casa/);
  await assert.rejects(write('.reversa/reversa-config.json'), /ato exclusivo do usuário/);
  assert.deepEqual(JSON.parse(await fs.readFile(config, 'utf8')), policy);
});

test('a leitura auxiliar de uma skill não inicia o especialista no painel', async t => {
  const folder = await scratch(t);
  await installLocal(folder, 'chat');
  const stages = [];
  const driver = new driverFor.openai({ folder }, { stage: step => stages.push(step) });
  const result = await driver.serverRequest('item/tool/call', {
    tool: 'reversaship_arquivos', arguments: { operation: 'read', file: '.agents/skills/reversa-scout/SKILL.md' }
  });
  assert.equal(result.success, true);
  assert.match(result.contentItems[0].text, /name: reversa-scout/);
  assert.deepEqual(stages, []);
});

test('usa a alternativa de arquivos quando o Codex informa sandbox pendente, e volta ao nativo na retomada', { skip: process.platform !== 'win32' }, async () => {
  const driver = new driverFor.openai({ folder: process.cwd() }, {});
  const status = ['updateRequired', 'ready'];
  const instructions = [];
  driver.requireAccount = async () => {};
  driver.rpc = { call: async (method, params) => {
    if (method === 'windowsSandbox/readiness') return { status: status.shift() };
    instructions.push([method, params.developerInstructions]);
    return { thread: { id: 'sessao-local' } };
  } };

  await driver.start({});
  await driver.start({}, 'sessao-local');
  assert.equal(instructions[0][0], 'thread/start');
  assert.match(instructions[0][1], /sandbox do Windows precisa de atualização\. Use reversaship_arquivos/);
  assert.equal(instructions[1][0], 'thread/resume');
  assert.match(instructions[1][1], /Use as ferramentas nativas do Codex/);
});

test('envia o turno pelo ChatGPT com modelo e raciocínio escolhidos, sem bloqueio de cota no app', async () => {
  const identity = 'teste@example.invalid';
  const driver = new driverFor.openai({ folder: process.cwd() }, {}, { identity });
  const calls = [];
  driver.rpc = { call: async (method, params) => {
    calls.push({ method, params });
    if (method === 'account/read') return { account: { type: 'chatgpt', email: identity } };
    if (method === 'windowsSandbox/readiness') return { status: 'ready' };
    if (method === 'thread/start') return { thread: { id: 'conversa' } };
    if (method === 'turn/start') {
      await driver.event('item/completed', { threadId: 'conversa', item: {
        type: 'agentMessage', phase: 'final_answer', text: '{"kind":"completed","text":"Resultado"}'
      } });
      await driver.event('turn/completed', { threadId: 'conversa', turn: { status: 'completed' } });
      return {};
    }
    throw Error('Chamada inesperada: ' + method);
  } };
  const config = { model: 'modelo-do-projeto', reasoningEffort: 'high' };
  await driver.start(config);
  assert.equal((await driver.turn({ text: 'Continuar trabalho', config })).kind, 'completed');
  assert.equal(calls.find(call => call.method === 'thread/start').params.model, config.model);
  assert.equal(calls.find(call => call.method === 'turn/start').params.effort, config.reasoningEffort);
  assert.equal(calls.filter(call => call.method === 'account/read').length, 2);
  assert.equal(calls.some(call => call.method === 'account/rateLimits/read'), false);
});

test('identifica novos arquivos e não entra em dependências na varredura', async t => {
  const root = await scratch(t);
  await fs.mkdir(path.join(root, 'Grupo', 'Aplicativo', 'node_modules'), { recursive: true });
  await fs.writeFile(path.join(root, 'Grupo', 'Aplicativo', 'package.json'), '{}');
  const first = (await discover(root)).children;
  assert.equal(first[0].hasFiles, false);
  assert.equal(first[0].children[0].entryFile, 'package.json');
  assert.deepEqual(first[0].children[0].children, []);
  await fs.writeFile(path.join(root, 'Grupo', 'Anotação.md'), 'texto');
  assert.equal((await discover(root)).children[0].files[0], 'Anotação.md');
});

test('uma disputa temporária pelo workspace preserva as duas sessões e a ordem das gravações', async t => {
  const store = await new Store(await scratch(t)).open();
  await store.save();
  const rename = fs.rename;
  const attempts = [];
  const locks = ['EPERM', 'EBUSY', 'EACCES'];
  t.mock.method(fs, 'rename', async (source, target) => {
    if (target !== store.file) return rename(source, target);
    attempts.push(source);
    if (locks.length) throw Object.assign(new Error('arquivo em uso'), { code: locks.shift() });
    return rename(source, target);
  });
  store.data.sessions.a = { project: 'A', running: true };
  const first = store.save();
  store.data.sessions.b = { project: 'B', running: true };
  await Promise.all([first, store.save()]);
  assert.deepEqual(attempts.slice(0, 4), Array(4).fill(attempts[0]));
  assert.equal(attempts.length, 5);
  assert.notEqual(attempts[4], attempts[0]);
  assert.deepEqual((await new Store(store.folder).open()).data.sessions, store.data.sessions);
  assert.deepEqual(await fs.readdir(store.folder), ['workspace.json']);
});

test('falha persistente preserva o arquivo anterior e permite salvar depois', async t => {
  const store = await new Store(await scratch(t)).open();
  store.data.view = { revision: 1 };
  await store.save();
  const failure = Object.assign(new Error('arquivo em uso'), { code: 'EPERM' });
  const stub = t.mock.method(fs, 'rename', async () => { throw failure; });
  store.data.view = { revision: 2 };
  await assert.rejects(store.save(), error => error === failure);
  assert(stub.mock.callCount() > 1);
  assert.equal((await new Store(store.folder).open()).data.view.revision, 1);
  assert.deepEqual(await fs.readdir(store.folder), ['workspace.json']);
  stub.mock.restore();
  await store.save();
  assert.equal((await new Store(store.folder).open()).data.view.revision, 2);
});

test('erro de espaço em disco é mostrado sem tentar substituir o arquivo de novo', async t => {
  const store = await new Store(await scratch(t)).open();
  const stub = t.mock.method(fs, 'rename', async () => {
    throw Object.assign(new Error('disco cheio'), { code: 'ENOSPC' });
  });
  await assert.rejects(store.save(), { code: 'ENOSPC' });
  assert.equal(stub.mock.callCount(), 1);
  assert.deepEqual(await fs.readdir(store.folder), []);
});

test('persiste histórico sem confundir mensagem com conclusão', async t => {
  const store = await new Store(await scratch(t)).open();
  store.data.view = { revision: 1 };
  const first = store.save();
  store.data.view = { revision: 2, tarefa: 'Documentar projeto' };
  await Promise.all([first, store.save()]);
  assert.equal((await new Store(store.folder).open()).data.view.revision, 2);
  assert.equal(outcome('O reconhecimento terminou.').kind, 'message');
  assert.equal(outcome('{"kind":"paused","title":"Pausa","text":"Inventário salvo"}').kind, 'paused');
  assert.equal(outcome('{"kind":"completed","title":"Fim","text":"Entrega"}').kind, 'completed');
  assert.deepEqual(planProgress('- [x] Scout\n- [ ] Arqueólogo'), { done: 1, total: 2 });
  assert.equal(documentComplete({ pending: ['revisao'], completed: ['reconhecimento'] }), false);
  assert.match(taskText({ entry: { skill: 'reversa-autonomous', args: [] }, questionMode: 'file' }, s => s), /quando a skill permitir/);
});

test('valida o destino SSH de um projeto', () => {
  assert.deepEqual(remoteSpec('usuario@meu-servidor', '/srv/meu app/'), { host: 'usuario@meu-servidor', folder: '/srv/meu app' });
  assert.throws(() => remoteSpec('-oProxyCommand=outro', '/srv/app'));
  assert.throws(() => remoteSpec('servidor', 'projetos/app'));
  assert.equal(remoteSpec('servidor', '/srv/app', 2222, 'C:\\chaves\\teste').identityFile,'C:\\chaves\\teste');
  for (const port of [0, 65536, '1e3', ' 22', '0x16']) assert.throws(() => remoteSpec('servidor', '/srv/app', port), /porta SSH/);
  assert.throws(() => remoteSpec('servidor', '/srv/app', null, '../arq'));
});

test('o comando de verificação SSH aceita raízes Git e identifica subpastas e diretórios comuns', {timeout:15000}, async t=>{
  const root=await scratch(t);
  const normal=path.join(root,'repo de teste'), bare=path.join(root,'repositorio.git');
  const child=path.join(normal,'modulo'), empty=path.join(root,'pasta comum');
  const git=await available('git');
  const shell=await available('sh', ['C:\\Program Files\\Git\\bin\\bash.exe']);
  const options={cwd:root,windowsHide:true,timeout:6000};
  await fs.mkdir(child,{recursive:true});
  await fs.mkdir(empty);
  await execute(git,['init',normal],options);
  await execute(git,['init','--bare',bare],options);
  const check=folder=>execute(shell,['-c',remoteRootCommand(folder.replaceAll('\\','/'))],options);
  assert.match((await check(normal)).stdout.trim(),/repo de teste$/);
  assert.match((await check(bare)).stdout.trim(),/repositorio\.git$/);
  await assert.rejects(check(child),{code:46});
  await assert.rejects(check(empty),{code:45});
  await assert.rejects(check(path.join(root,'ausente')),{code:44});
});
test('importa registros nativos sem concluir um bug antes do DONE e da closure', async t => {
  const folder = await scratch(t);
  const bug = path.join(folder, '_reversa_bugs', 'app', 'bugs', 'reserva');
  await fs.mkdir(bug, { recursive: true });
  const header = [
    '---', 'id: BUG-20260715-A7K3', 'title: "Reserva duplicada: calendário"', 'status: resolved',
    'priority: P0', 'closure:', '  satisfied: true', 'resolution_kind: fixed', '---', ''
  ].join('\n');
  await fs.writeFile(path.join(bug, 'bug.md'), header);
  await fs.mkdir(path.join(folder, '.reversa'));
  await fs.writeFile(path.join(folder, '.reversa', 'active-requirements.json'), JSON.stringify({
    'paused-features': [{ 'feature-dir': '_reversa_forward/002-renovacao', 'feature-id': '002', 'short-name': 'renovacao' }]
  }));
  await fs.writeFile(path.join(folder, '.reversa', 'forward-autonomous.json'), JSON.stringify({
    status: 'paused', 'started-at': '2026-12-09T08:30:00Z', queue: [{ item: '003-entrega', 'feature-dir': '_reversa_forward/003-entrega', status: 'running' },
      { item: 'Regras dos feriados', status: 'pending' }]
  }));
  const [pending, batch, paused] = await nativeTasks({ folder });
  assert.equal(pending.status, 'Para continuar');
  assert.equal(pending.bugId, 'BUG-20260715-A7K3');
  assert.equal(pending.priority, 'P0');
  assert.equal(paused.path, 'resume');
  assert.deepEqual(batch.options, { mode: 'auto' });
  assert.deepEqual(batch.items.map(item => item.title), ['003-entrega','Regras dos feriados']);
  await fs.writeFile(path.join(bug, 'DONE.md'), 'Corrigido');
  assert.equal((await nativeTasks({ folder }))[0].result.title, 'Reserva duplicada: calendário');
});

test('libera o próximo trabalho do projeto novo após encontrar as specs do Reversa New', async t => {
  const folder = await scratch(t), base = path.join(folder, '_reversa_sdd');
  const state = { newproject_progress: { stage: 'done' } };
  await fs.mkdir(path.join(base, 'sdd'), { recursive: true });
  await fs.writeFile(path.join(base, 'prd.md'), 'Requisitos');
  assert.equal(await projectDocumented({ folder }, state), false);
  await fs.writeFile(path.join(base, 'sdd', 'reservas.md'), 'Especificação');
  assert.equal(await projectDocumented({ folder }, state), true);
});

test('calcula o término por etapas observadas e reinicia a estimativa se o plano mudar', () => {
  const measurements = {};
  assert.equal(estimateProgress(measurements,'total',{done:1,total:4},10000),null);
  assert.equal(estimateProgress(measurements,'total',{done:2,total:4},20000),null);
  assert.equal(estimateProgress(measurements,'total',{done:3,total:4},30000),40000);
  assert.equal(estimateProgress(measurements,'total',{done:3,total:7},31000),null);
});

test('reserva a pasta para uma execução enquanto outro projeto trabalha', { timeout: 15000 }, async t => {
  const root = await scratch(t);
  const folderA = path.join(root, 'agenda'), folderB = path.join(root, 'financeiro');
  for (const folder of [folderA, folderB]) {
    await fs.mkdir(path.join(folder, '.reversa'), { recursive: true });
    await fs.writeFile(path.join(folder, '.reversa', 'version'), '1.3.7');
  }
  const store = await new Store(path.join(root, 'workspace')).open();
  store.data.projects = { agenda: { key:'agenda', folder:folderA }, duplicate: { key:'duplicate', folder:folderA },
    financeiro: { key:'financeiro', folder:folderB } };
  const events = [], releases = new Map();
  driverFor.contract = class {
    constructor(project) { this.project = project; }
    async connect() {}
    async start() { return randomUUID(); }
    async turn() { return new Promise(resolve => releases.set(this.project.key, resolve)); }
    close() {}
  };
  t.after(() => { delete driverFor.contract; });
  const service = new Sessions(store, event => events.push(event), async () => ({ provider:'contract' }));
  const request = key => ({ action:'start', project:key, session:randomUUID(), task:'test',
    entry:{skill:'reversa-extract-soul',args:[]}, models:{project:{acct:'fixture',model:'fixture'}} });
  await service.dispatch(request('agenda'));
  await assert.rejects(service.dispatch(request('duplicate')), /execução trabalhando nesta pasta/);
  await service.dispatch(request('financeiro'));
  assert.equal(service.running.size,2);
  while(releases.size<2)await new Promise(resolve=>setImmediate(resolve));
  releases.get('financeiro')({ kind:'completed',title:'Síntese financeiro',text:'Concluída' });
  releases.get('agenda')({ kind:'completed',title:'Síntese agenda',text:'Concluída' });
  while(events.filter(event=>event.event?.type==='idle').length<2)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(service.running.size,0);
  assert.deepEqual(events.filter(event=>event.event?.type==='completed').map(event=>[event.project,event.event.title]).sort(),
    [['agenda','Síntese agenda'],['financeiro','Síntese financeiro']]);
  service.close();
});

test('encerra a aprovação órfã depois de reiniciar o serviço', async t => {
  const folder = await scratch(t);
  const store = await new Store(path.join(folder,'workspace')).open();
  const token=randomUUID(), task='documentar', key='app';
  store.data.projects[key]={key,folder};
  store.data.sessions[token]={project:key,token,task,sequence:2,running:true,awaitingApproval:true,activeApprovals:['pedido'],events:[
    {seq:1,task,type:'busy',scope:'session'},{seq:2,task,type:'question',id:'pedido',title:'Permitir leitura?'}
  ]};
  await store.save();
  const recovered=await new Store(store.folder).open();
  const received=[];
  const service=new Sessions(recovered,event=>received.push(event.event));
  await service.recoverInterrupted();
  await service.recoverInterrupted();
  await Promise.all([
    service.dispatch({action:'reconnect',session:token,project:key,task,after:1}),
    service.dispatch({action:'reconnect',session:token,project:key,task,after:4})
  ]);
  assert.deepEqual(received.map(event=>[event.type,event.id]),[
    ['question','pedido'],['question_closed','pedido'],['failed',undefined],['idle',undefined],['idle',undefined]
  ]);
  assert.equal(recovered.data.sessions[token].running,false);
  const persisted=await new Store(store.folder).open();
  assert.equal(persisted.data.sessions[token].events.filter(event=>event.type==='failed').length,1);
});

test('permite reenviar uma aprovação quando a gravação falha', async t => {
  const folder = await scratch(t);
  const store = await new Store(path.join(folder,'workspace')).open();
  const token=randomUUID(), task='documentar', key='app', question='confirmação';
  const job={project:key,token,task,answers:[],activeApprovals:[question],awaitingApproval:true};
  store.data.projects[key]={key,folder};
  store.data.sessions[token]=job;
  const service=new Sessions(store,()=>{});
  const received=[];
  service.requests.set(question,{job,resolve:value=>received.push(value)});
  const save=store.save.bind(store);
  let first=true;
  t.mock.method(store,'save',async()=>{
    if(first){first=false;throw Error('O arquivo está ocupado.')}
    return save();
  });
  const answer={action:'answer',session:token,project:key,task,question,answerId:'1',value:{decision:'accept'}};
  await assert.rejects(service.dispatch(answer),/arquivo está ocupado/);
  assert.deepEqual(job.answers,[]);
  assert.deepEqual(job.answerReceipts,[]);
  assert.deepEqual(job.activeApprovals,[question]);
  assert.equal(job.awaitingApproval,true);
  await Promise.all([service.dispatch(answer),service.dispatch(answer)]);
  assert.deepEqual(received,[{decision:'accept'}]);
  assert.deepEqual(job.answers,['1']);
  assert.deepEqual(job.answerReceipts,[{id:'1',question,value:{decision:'accept'}}]);
  assert.equal(job.awaitingApproval,false);
});

test('retoma a entrada original quando a execução falhou antes do primeiro turno', {timeout:12000}, async t => {
  const folder=await scratch(t);
  await fs.mkdir(path.join(folder,'.reversa'));
  await fs.writeFile(path.join(folder,'.reversa','version'),'1.3.7');
  const store=await new Store(path.join(folder,'workspace')).open();
  store.data.projects.app={key:'app',folder};
  const turns=[];
  let first=true;
  driverFor.retryFixture=class {
    async connect(){}
    async start(config,previous){return previous||'thread-original'}
    async turn(turn){
      turns.push(turn);
      if(first){first=false;throw Error('Cota indisponível antes do envio.')}
      await turn.onDispatch();
      return {kind:'message',text:'Recebido'};
    }
    close(){}
  };
  t.after(()=>{delete driverFor.retryFixture});
  const service=new Sessions(store,()=>{},async()=>({provider:'retryFixture'}));
  const session=randomUUID();
  const request={project:'app',session,task:'síntese'};
  const entry={skill:'reversa-extract-soul',args:[]};
  await service.dispatch({...request,action:'start',entry,options:{subject:'agenda'},
    models:{project:{acct:'fixture',model:'fixture'}}});
  while(!store.data.sessions[session].events.some(event=>event.type==='idle'))await new Promise(resolve=>setImmediate(resolve));
  assert.equal(store.data.sessions[session].dispatched,false);
  await service.dispatch({...request,action:'resume'});
  while(store.data.sessions[session].events.filter(event=>event.type==='idle').length<2)await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(turns[1].entry,entry);
  assert.match(turns[1].text,/agenda/);
  assert.equal(store.data.sessions[session].providerSession,'thread-original');
  assert.equal(store.data.sessions[session].dispatched,true);
  service.close();
});

test('reabre a conexão e preserva a resposta se a cota falhar antes do envio', {timeout:12000}, async t => {
  const folder = await scratch(t);
  await fs.mkdir(path.join(folder,'.reversa'));
  await fs.writeFile(path.join(folder,'.reversa','version'),'1.3.7');
  const store = await new Store(path.join(folder,'workspace')).open();
  store.data.projects.app={key:'app',folder};
  const drivers=[], started=[], delivered=[];
  let turns=0;
  driverFor.followupFixture=class {
    async connect(){drivers.push(this)}
    async start(config,previous){started.push(previous);return previous||'thread-preservada'}
    async turn(turn){
      turns++;
      if(turns===2)throw Error('Cota indisponível antes do envio.');
      await turn.onDispatch();
      delivered.push(turn.text);
      return turns===1?{kind:'question',title:'Qual nome?',text:'Informe o nome.'}:{kind:'message',text:'Recebido'};
    }
    close(){this.closed=true}
  };
  t.after(()=>{delete driverFor.followupFixture});
  const service=new Sessions(store,()=>{},async()=>({provider:'followupFixture'}));
  const session=randomUUID(), request={project:'app',session,task:'síntese'};
  const waitForIdle=async(count)=>{
    while(store.data.sessions[session].events.filter(event=>event.type==='idle').length<count)
      await new Promise(resolve=>setImmediate(resolve));
  };
  await service.dispatch({...request,action:'start',questionMode:'chat',entry:{skill:'reversa-extract-soul',args:[]},
    models:{project:{acct:'fixture',model:'fixture'}}});
  await waitForIdle(1);
  drivers[0].closed=true;
  const question=store.data.sessions[session].events.find(event=>event.type==='question').id;
  await service.dispatch({...request,action:'answer',question,questionMode:'file',answerId:'resposta',value:{answer:'Agenda Azul'}});
  await waitForIdle(2);
  assert.deepEqual(started,[null,'thread-preservada']);
  assert.equal(store.data.sessions[session].retryInput.value.answer,'Agenda Azul');
  assert.equal(store.data.sessions[session].questionMode,'chat');
  await service.dispatch({...request,action:'resume',questionMode:'file'});
  await waitForIdle(3);
  assert.match(delivered[1],/^Agenda Azul\n\n.*Reúna perguntas/);
  assert.equal(store.data.sessions[session].questionMode,'file');
  assert.equal(store.data.sessions[session].retryInput,undefined);
  assert.equal(started[2],'thread-preservada');
  service.close();
});

test('edição local padrão permite dois arquivos internos e preserva a pasta irmã', async t => {
  const base = await fs.realpath(await scratch(t));
  const folder = path.join(base,'App'), other = path.join(base,'App2');
  await fs.mkdir(folder);
  await fs.mkdir(other);
  await require('../desktop/edit-policy.cjs').openEditPolicy(folder);
  const write = file => projectFiles({folder},{operation:'write',file,text:'local'});
  for (const file of ['a.js','src/b.js']) {
    await write(file);
    assert.equal(await fs.readFile(path.join(folder,file),'utf8'),'local');
  }
  await assert.rejects(write('../App2/a.js'), /fora/);
  await assert.rejects(write(path.join(other,'b.js')), /inválido/);
  await fs.symlink(other,path.join(folder,'link'),'junction');
  await assert.rejects(write('link/c.js'), /atalho/);
  assert.deepEqual(await fs.readdir(other),[]);
  const external = path.join(other,'original.js');
  await fs.writeFile(external,'preservado');
  await fs.link(external,path.join(folder,'alias.js'));
  await assert.rejects(write('alias.js'), /vinculado/);
  assert.equal(await fs.readFile(external,'utf8'),'preservado');
});
