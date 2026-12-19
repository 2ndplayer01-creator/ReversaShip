const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { _electron } = require('playwright-core');
const { installLocal } = require('../desktop/projects.cjs');
const { interpret } = require('../desktop/interpreter/index.cjs');

async function openArchived(page) {
  const section = page.locator('details.task-section[aria-label="Arquivados"]');
  await section.waitFor();
  assert.equal(await section.evaluate(node => node.open), false);
  await section.locator(':scope > summary').click();
  const cards = section.locator('details[data-record]');
  assert.ok(await cards.count() > 0);
  assert.equal(await section.locator('details[data-record][open]').count(), 0);
  await cards.first().locator(':scope > summary').click();
  return section;
}

async function windowFor(t, workspace, extra = [], template) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rs-desktop-test-'));
  const projects = path.join(root, 'projetos'), folder = path.join(projects, workspace);
  await fs.mkdir(folder, { recursive: true });
  if(template)await fs.cp(template,folder,{recursive:true});
  else{
    await fs.writeFile(path.join(folder, 'package.json'), '{"name":"agenda-teste","type":"module"}');
    await fs.writeFile(path.join(folder, 'reservas.mjs'), 'export function reservar(hora){ return Number.isInteger(hora) && hora >= 8 && hora <= 16; }\n');
  }
  for(const name of extra)await fs.mkdir(path.join(projects,name));
  let electron;
  t.after(async () => {
    await electron?.close();
    if (path.dirname(root) === os.tmpdir() && path.basename(root).startsWith('rs-desktop-test-')) await fs.rm(root, { recursive: true, force: true });
  });
  const packaged = process.env.REVERSASHIP_TEST_INSTALLED_EXE;
  const data = path.join(root, 'dados');
  const errors = [];
  async function launch() {
    electron = await _electron.launch({
      executablePath: packaged || require('electron'), args: packaged ? [] : [path.join(__dirname, '..')],
      env: { ...process.env, REVERSASHIP_DATA_FOLDER: data, REVERSASHIP_PROJECTS_FOLDER: projects }, timeout: 20000
    });
    const page = await electron.firstWindow({ timeout: 15000 });
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await page.locator('[data-project-id]').filter({has:page.getByText(workspace,{exact:true})}).waitFor();
    // Desktop scenarios begin after onboarding; the film has an independent replay suite.
    // Wait for boot to finish: the workspace is inert during boot and during the film.
    await page.waitForFunction(() => {
      const workspace = document.querySelector('#rr-sessions');
      return workspace && (!workspace.inert || document.querySelector('#rs-film'));
    });
    const tour = page.getByRole('dialog', { name: 'Tutorial do ReversaShip' });
    if (await tour.isVisible()) {
      await tour.getByRole('button', { name: 'Pular tutorial', exact: true }).click();
      await tour.waitFor({ state: 'detached' });
    }
    await page.waitForFunction(() => document.querySelector('#rr-sessions')?.inert === false);
    const button = (name, within = page) => within.getByRole('button', { name, exact: typeof name === 'string' });
    const tab = name => button(name, page.locator('#rs-nav')).click();
    async function reopen(afterClose) {
      await electron.close();
      await afterClose?.();
      return launch();
    }
    return { electron, page, folder, projects, data, button, tab, errors, reopen };
  }
  return launch();
}

const reviewCases=['limpo','adjacente','regra prévia'];
for (const docker of [true,false]) for (const scenario of (docker?reviewCases:
  [...reviewCases,'alteração rastreada','padrão anterior','recusa local','recusa versionada'])) test(
  'Ambiente e produção · atualização '+(docker?'com Compose e adaptador':'sem Docker e com atestados')+
  (scenario==='regra prévia'?'':' · Git · '+scenario),{timeout:150000},async t=>{
  const full=scenario==='regra prévia';
  const tracked=scenario==='recusa versionada';
  const existing=tracked||scenario==='padrão anterior'||scenario==='recusa local';
  const name=docker?'LaboratorioCompose':'LaboratorioManual';
  const w=await windowFor(t,name);
  const {git}=require('../desktop/delivery.cjs');
  const production={host:'deploy@'+(docker?'containers.invalid':'manual.invalid'),folder:docker?'/srv/containers':'/srv/site'};
  const project={key:'local/'+name,name,folder:w.folder,production,githubAsked:true};
  const dir=path.join(w.folder,'.reversaship');
  await fs.mkdir(dir);
  const method=docker?'recipe':'manual';
  const steps={test:docker?'compose':'manual',preflight:'ssh',backup:method,restore:method,activate:method,verify:method,rollback:method};
  const profile={...production,steps,...(docker?{adapter:'compose-v1'}:{})};
  await fs.writeFile(path.join(dir,'delivery.json'),JSON.stringify({version:1,project:'lab',environments:{sandbox:profile}}));
  if(docker)await fs.writeFile(path.join(dir,'compose.yaml'),'services: {testes: {image: exemplo.invalid/testes}}');
  const policy='.reversa/reversa-config.json', file=path.join(w.folder,policy);
  const config={version:1,allowLegacyEdits:!scenario.startsWith('recusa'),allowedPaths:[]};
  const bytes=JSON.stringify(config,null,2)+'\n';
  const writePolicy=async()=>{
    await fs.mkdir(path.dirname(file));
    await fs.writeFile(file,bytes,{flag:'wx'});
  };
  if(full)await fs.writeFile(path.join(w.folder,'.gitignore'),'/'+policy+'\n',{flag:'wx'});
  if(tracked)await writePolicy();
  await git(project,['init','-q']);
  await git(project,['add','.']);
  await git(project,['-c','user.name=Ensaio','-c','user.email=lab@example.invalid','commit','-qm','Teste']);
  const commit=(await git(project,['rev-parse','HEAD'])).stdout.trim();
  if(!full&&!tracked){
    const result=await git(project,['check-ignore','-q',policy]).then(()=>0,error=>error.code);
    assert.equal(result,1,'a fixture deve começar sem regra para a política');
  }
  const exclude=path.join(w.folder,'.git','info','exclude');
  const before=await fs.readFile(exclude);
  let dirty='';
  if(existing&&!tracked){
    await writePolicy();
    dirty='?? '+policy;
  }else if(scenario==='adjacente'){
    await fs.mkdir(path.dirname(file));
    await fs.writeFile(path.join(path.dirname(file),'vizinho.txt'),'preservar',{flag:'wx'});
    dirty='?? .reversa/vizinho.txt';
  }else if(scenario==='alteração rastreada'){
    await fs.appendFile(path.join(w.folder,'reservas.mjs'),'// edição local');
    dirty=' M reservas.mjs';
  }
  const remote=path.join(w.data,'ensaio.git');
  await git(project,['init','--bare',remote]);
  const {electron,button,page,errors}=await w.reopen(()=>fs.writeFile(path.join(w.data,'workspace.json'),JSON.stringify({projects:{[project.key]:project}})));
  await electron.evaluate(({app},{remote,commit,docker,full})=>{
    const load=process.getBuiltinModule('node:module').createRequire(app.getAppPath()+'/package.json');
    const {Updates}=load('./desktop/updates.cjs');
    const {git}=load('./desktop/delivery.cjs');
    const review=Updates.prototype.review;
    const lab=globalThis.labUpdate={events:[],online:!full,supported:!full,missed:false};
    const ref='refs/reversaship/releases/'+commit;
    Updates.prototype.review=function(project){
      this.ops.endpoint=async r=>r.host+':22';
      this.ops.confirmRemote=async r=>{if(!lab.online)throw Error('SSH indisponível');return r.folder};
      this.ops.testEnvironment=async()=>{if(!docker)throw Error('Docker proibido');lab.events.push('test');return {commit,at:123}};
      this.ops.stagedRevision=async p=>(await git(p,['ls-remote','--refs',remote,ref])).stdout.trim()===commit+'\t'+ref;
      this.ops.deliverRevision=async p=>{lab.events.push('stage');await git(p,['push','--no-follow-tags',remote,commit+':'+ref])};
      this.ops.adapterCall=async(r,req)=>{
        if(!docker)throw Error('Adaptador inesperado');
        if(req.action==='probe')return {...req,idempotent:true,status:true,
          capabilities:lab.supported?['backup','restore','activate','verify','rollback','verifyRollback']:[]};
        lab.events.push(req.action+':'+req.step);
        if(req.step==='activate' && !lab.missed){lab.missed=true;throw Error('resposta perdida')}
        return {...req,state:'done',proof:'b'.repeat(64)};
      };
      if(!full){
        const forbidden=async()=>{lab.events.push('operação indevida');throw Error('Somente revisão')};
        this.ops.deliverRevision=this.ops.testEnvironment=forbidden;
      }
      return review.call(this,project);
    };
  },{remote,commit,docker,full});
  const dialog=page.getByRole('dialog',{name:'Ambiente e produção'});
  const click=name=>button(name,dialog).click({timeout:25000});
  const wait=text=>dialog.getByText(text,{exact:false}).first().waitFor({timeout:25000});
  const attest=async label=>{
    await click(label);
    const ok=button('Registrar comprovante',dialog);
    assert.ok(await ok.isDisabled());
    await dialog.getByLabel('SHA-256 do comprovante').fill('c'.repeat(64));
    assert.ok(await ok.isDisabled());
    await dialog.getByRole('checkbox').check();
    await ok.click();
  };
  const status=async()=> (await git(project,['status','--porcelain','--untracked-files=all'])).stdout.trimEnd();
  assert.equal(await status(),dirty);
  if(existing)assert.equal(await fs.readFile(file,'utf8'),bytes);
  else await assert.rejects(fs.lstat(file),{code:'ENOENT'});
  assert.deepEqual(await fs.readFile(exclude),before);
  await button(new RegExp('^Abrir '+name+' · Produção SSH')).click();
  // Opening is asynchronous. Wait for publication and removal of the temporary link.
  if(!existing){
    const deadline=Date.now()+15000;
    while(Date.now()<deadline){
      const entry=await fs.lstat(file).catch(error=>{if(error.code!=='ENOENT')throw error});
      if(entry?.nlink===1)break;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
  }
  assert.equal(await fs.readFile(file,'utf8'),bytes);
  assert.equal(await status(),dirty);
  if(existing||full)assert.deepEqual(await fs.readFile(exclude),before);
  else assert.equal((await fs.readFile(exclude,'utf8')).trimEnd().split(/\r?\n/).at(-1),'/'+policy);
  await button('Ambiente e produção').click();
  await click('Atualizar servidor');
  if(!full){
    if(dirty){
      await wait('mantenha a pasta limpa');
      if(existing)await wait(policy);
      assert.equal(await button('Aprovar plano',dialog).count(),0);
    }else{
      await wait('Commit · '+commit);
      await click('Aprovar plano');
      await button(docker?'Rodar testes locais':'Atestar · Testes locais',dialog).waitFor();
      assert.equal(await button('Aprovar plano',dialog).count(),0);
    }
    assert.equal(await status(),dirty);
    assert.equal((await git(project,['rev-parse','HEAD'])).stdout.trim(),commit);
    assert.deepEqual(await electron.evaluate(()=>globalThis.labUpdate.events),[]);
    assert.equal((await git(project,['ls-remote',remote])).stdout.trim(),'');
    assert.deepEqual(errors,[]);
    return;
  }
  await click('Aprovar plano');
  await wait('SSH indisponível');
  await electron.evaluate(()=>{globalThis.labUpdate.online=true});
  if(docker){
    await click('Aprovar plano');await wait('não confirmou o adaptador');
    await electron.evaluate(()=>{globalThis.labUpdate.supported=true});
  }
  await click('Aprovar plano');
  if(docker)await click('Rodar testes locais');
  else await attest('Atestar · Testes locais');
  await click('Pré-checagem do destino');
  for(const step of ['Backup','Ensaio de restauração isolado']){
    if(docker){await click(step);await click('Confirmar etapa')}
    else await attest('Atestar · '+step);
  }
  await click('Revisar envio');
  assert.equal((await git(project,['ls-remote',remote])).stdout.trim(),'');
  await click('Enviar revisão por SSH');
  await wait('A ativação aguarda confirmação');
  assert.equal((await git(project,['ls-remote',remote])).stdout.trim(),commit+'\trefs/reversaship/releases/'+commit);
  if(docker){
    await click('Ativar revisão');
    assert.deepEqual(await electron.evaluate(()=>globalThis.labUpdate.events),['test','run:backup','run:restore','stage']);
    await click('Confirmar ativação');
    await wait('Falta confirmar o resultado');
    await click('Fechar');
    await button('Ambiente e produção').click();
    await click('Atualizar servidor');
    await click('Consultar resultado');
    await click('Verificar serviço');
  }else{
    await attest('Atestar · Ativar revisão');
    await attest('Atestar · Verificar serviço');
  }
  await wait('Atualização verificada');
  if (process.env.REVERSASHIP_TEST_UPDATE_DIR) await dialog.screenshot({path:path.join(process.env.REVERSASHIP_TEST_UPDATE_DIR,name+'.png')});
  if(docker){
    await click('Retornar à versão anterior');
    await click('Confirmar retorno');
    await click('Verificar retorno');
  }else{
    await attest('Retornar à versão anterior');
    await attest('Atestar · Verificar retorno');
  }
  await wait('Retorno verificado');
  const events=await electron.evaluate(()=>globalThis.labUpdate.events);
  assert.deepEqual(events,docker?['test','run:backup','run:restore','stage','run:activate','status:activate','run:verify','run:rollback','run:verifyRollback']:['stage']);
  assert.deepEqual(errors,[]);
});

test('GitHub do projeto prepara e envia só o candidato isolado com confirmação separada', { timeout: 90000 }, async t => {
  const w = await windowFor(t,'ProjetoPrivado');
  const { execFile } = require('node:child_process');
  const { promisify } = require('node:util');
  const { pathToFileURL } = require('node:url');
  const bare = path.join(w.data,'destino.git');
  const call = async (dir,...args) => (await promisify(execFile)('git',args,{cwd:dir,windowsHide:true,timeout:8000})).stdout.trim();
  const git = (...args)=>call(w.folder,...args);
  const remote = (...args)=>call(bare,...args);
  await git('init','--initial-branch=main');
  await git('config','user.name','Lab');
  await git('config','user.email','teste@example.invalid');
  await git('add','package.json');
  await git('commit','-m','Base local');
  await git('commit','--allow-empty','-m','Histórico local');
  const main = await git('rev-parse','HEAD');
  const candidate = await git('commit-tree', 'HEAD^{tree}', '-m', 'Versão independente');
  await git('branch','candidato/revisado',candidate);
  await git('branch','candidato/nao-aprovado',await git('commit-tree','HEAD^{tree}','-m','Outra versão'));
  await git('tag','-a','tag-local',candidate,'-m','Não enviar');
  await git('config','push.followTags','true');
  await git('init','--bare',bare);
  const account={ id:'lab', login:'devlab', host:'github.com', type:'github', name:'Teste' };
  const project={key:'local/ProjetoPrivado',name:'ProjetoPrivado',folder:w.folder,githubFirstCommit:candidate};
  const { page,button,electron,errors }=await w.reopen(()=>fs.writeFile(path.join(w.data,'workspace.json'),
    JSON.stringify({accounts:{lab:account},projects:{[project.key]:project}})));
  await electron.evaluate(({ app },url)=>{
    const load=process.getBuiltinModule('node:module').createRequire(app.getAppPath()+'/package.json');
    const {GitHub}=load('./desktop/github.cjs');
    const transport=GitHub.prototype.transport;
    const data=globalThis.repoTest={ exists:false, enabled:true, calls:[], sends:[], wrong:false };
    GitHub.prototype.api=async (account,endpoint,fields)=>{
      if(account.id!=='lab')throw Error('Conta de teste incorreta');
      const user={id:11,login:data.wrong?'outra':'devlab'};
      if(endpoint==='/user')return user;
      if(fields)data.calls.push([endpoint,...fields]);
      if(endpoint==='/user/repos' && fields?.includes('private=true') && fields.includes('auto_init=false'))data.exists=true;
      if(!data.exists)throw Object.assign(Error('Inconclusivo'),{status:404});
      if(endpoint.endsWith('/actions/permissions')){
        if(fields?.includes('enabled=false'))data.enabled=false;
        return {enabled:data.enabled};
      }
      return {id:22,owner:user,name:'entrega',private:true,visibility:'private',permissions:{admin:true,push:true}};
    };
    GitHub.prototype.transport=async function(p,a,target,rev) {
      if(target.url!=='https://github.com/devlab/entrega.git' || !url.startsWith('file:'))throw Error('Destino de ensaio incorreto');
      if(rev)data.sends.push(rev);
      return transport.call(this,p,a,{...target,url},rev);
    };
  },pathToFileURL(bare).href);
  await button('Abrir ProjetoPrivado').click();
  const dialog=page.getByRole('dialog',{name:'GitHub do projeto'});
  const click=name=>button(name,dialog).click();
  const status=dialog.getByRole('status');
  await dialog.getByLabel('Conta GitHub',{exact:true}).selectOption('lab');
  await click('Salvar');
  await button('GitHub do projeto').click();
  const repository=dialog.getByLabel('Nome do repositório privado');
  await repository.fill('entrega');
  assert.ok((await dialog.innerText()).includes(candidate));
  await electron.evaluate(()=>{globalThis.repoTest.wrong=true});
  await click('Verificar destino');
  await status.filter({hasText:'difere da selecionada'}).waitFor();
  await electron.evaluate(()=>{globalThis.repoTest.wrong=false});
  await click('Verificar destino');
  await status.filter({hasText:'404'}).waitFor();
  assert.equal(await electron.evaluate(()=>globalThis.repoTest.calls.length),0);
  await click('Criar repositório privado');
  await click('Desativar GitHub Actions');
  const local = dialog.getByLabel('Versão local');
  await local.waitFor();
  assert.equal(await local.locator('option').count(),2);
  assert.equal(await button('Revisar envio',dialog).isDisabled(),true);
  await local.selectOption('0');
  await click('Revisar envio');
  await button('Confirmar envio',dialog).waitFor();
  const review=await dialog.innerText();
  for(const text of [candidate,'candidato/revisado','refs/heads/main','https://github.com/devlab/entrega.git'])assert.ok(review.includes(text),text);
  assert.ok(!review.includes(main));
  assert.equal(await remote('for-each-ref'),'');
  if(process.env.REVERSASHIP_TEST_GITHUB_SCREENSHOT)await dialog.screenshot({path:process.env.REVERSASHIP_TEST_GITHUB_SCREENSHOT});
  await repository.fill('outro');
  assert.equal(await button('Confirmar envio',dialog).count(),0);
  await click('Fechar');
  await button('GitHub do projeto').click();
  await dialog.waitFor();
  assert.equal(await repository.inputValue(),'entrega');
  assert.equal(await button('Confirmar envio',dialog).count(),0);
  await click('Verificar destino');
  await local.selectOption('0');
  await click('Revisar envio');
  await click('Confirmar envio');
  await status.filter({hasText:'Envio confirmado'}).waitFor({timeout:20000});
  const result=await electron.evaluate(()=>globalThis.repoTest);
  assert.deepEqual(result.calls.map(item=>item[0]),['/user/repos','/repos/devlab/entrega/actions/permissions']);
  assert.deepEqual(result.sends,[{source:'candidato/revisado',commit:candidate,branch:'main',first:true}]);
  assert.equal(await remote('for-each-ref','--format=%(refname) %(objectname)'),'refs/heads/main '+candidate);
  assert.equal(await remote('rev-list','--all','--count'),'1');
  assert.equal(await git('rev-parse','HEAD'),main);
  assert.equal(await git('remote'),'');
  await click('Fechar');
  await button('GitHub do projeto').click();
  await click('Verificar destino');
  await status.filter({hasText:'já contém'}).waitFor();
  assert.equal(await button('Revisar envio',dialog).count(),0);
  await click('Fechar');
  // Simulate an already configured project. The transport still targets only the local bare fixture.
  await git('remote','add','origin','https://github.com/devlab/entrega.git');
  await git('switch','-c','revisao',candidate);
  await button('GitHub do projeto').click();
  await click('Enviar alterações para o GitHub');
  await button('Confirmar envio',dialog).waitFor();
  assert.equal(await electron.evaluate(()=>globalThis.repoTest.sends.length),1);
  assert.ok((await dialog.innerText()).includes('refs/heads/revisao'));
  await click('Cancelar');
  await click('Enviar alterações para o GitHub');
  await click('Confirmar envio');
  await status.filter({hasText:'Envio concluído'}).waitFor({timeout:20000});
  assert.equal(await remote('rev-parse','refs/heads/revisao'),candidate);
  assert.equal(await remote('rev-parse','refs/heads/main'),candidate);
  assert.equal(await remote('tag','--list'),'');
  assert.equal(await electron.evaluate(()=>globalThis.repoTest.sends.length),2);
  assert.deepEqual(errors,[]);
});

test('guia conserva abertura e fechamento quando a tela é redesenhada no mesmo instante', async t => {
  const {page, button} = await windowFor(t, 'GuiaTeste');
  await button('Abrir GuiaTeste').click();
  const guide = page.locator('.route-guide').first();
  await guide.waitFor();
  for (const open of [true, false]) {
    const result = await guide.evaluate(panel => {
      panel.querySelector('summary').click();
      const tab = [...document.querySelectorAll('#rs-nav button')].find(x => x.textContent.trim() === 'Trabalho');
      tab.click();
      return { replaced: !panel.isConnected, open: document.querySelector('.route-guide').open };
    });
    assert.deepEqual(result, {replaced: true, open});
  }
});

async function openProjectMenu(t, {blocked=false}={}) {
  const w = await windowFor(t, 'AgendaTeste');
  const { page, button, tab, folder } = w;
  await fs.mkdir(path.join(folder,'.reversa'));
  await fs.writeFile(path.join(folder,'.reversa','state.json'),JSON.stringify({
    completed:['reconhecimento','escavacao','interpretacao','geracao','revisao'],pending:[]
  }));
  if(blocked)await require('../desktop/edit-policy.cjs').savePolicy(folder,{revision:'missing',mode:'blocked'});
  await button('Abrir AgendaTeste').click();
  await page.waitForFunction(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    return typeof view?.projects[view.id]?.sessionDocumented==='boolean';
  });
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('rs-workspace:' + location.pathname));
    const key = state.id;
    state.revision += 100;
    state.accounts = [{ id: 'conta-teste', name: 'Teste', provider: 'openai' }];
    state.projects[key].engine.defaultModel = { acct: 'conta-teste', model: 'modelo-teste', reasoningEffort: 'high' };
    window.dispatchEvent(new CustomEvent('openai:set_globals',{ detail:{ globals:{ widgetState:{ privateContent:state } } } }));
    window.calls = [];
    window.fixture = new Map();
    window.emit = (type, fields = {}) => {
      const target = window.calls.findLast(call => ['start','resume'].includes(call.action));
      const current = window.fixture.get(target.session);
      return current.report({ type, seq: ++current.seq, task: target.task, ...fields });
    };
    document.querySelector('#rr-sessions').reversaShipSession.connect(key, call => {
      const { report, ...item } = call;
      if (!window.fixture.has(item.session)) window.fixture.set(item.session, { report, seq: 0 });
      window.calls.push(item);
      if(item.action==='preview-recovery')return {text:'Verificar o ensaio local antes da próxima etapa.',hash:'prova',accountId:'teste',name:'Teste'};
      if(item.action==='check-recovery'&&window.review)return window.review;
      if(item.action==='answer'&&window.refuseOnce){window.refuseOnce=false;return false}
      if(item.action==='resume'&&window.refuseResume){window.refuseResume=false;return false}
      if(item.action==='answer')return {turnStartsAt:window.fixture.get(item.session).seq+2};
      return true;
    }, { documented: true, loadModelCatalog: () => [{ id: 'modelo-teste', label: 'Modelo de teste', efforts: [{id:'high',label:'Alto'}] }] });
  });
  const emit = (type, fields) => page.evaluate(([t, f]) => window.emit(t, f), [type, fields]);
  return {...w,emit};
}

async function openDocumentSession(t, options) {
  const w=await openProjectMenu(t, options);
  await w.button('Documentar projeto').click();
  await w.button('Iniciar documentar projeto').click();
  await w.emit('busy', { scope:'session' });
  return w;
}

test('plano revisado na cópia abre na linha indicada, navega nas evidências e mantém a aprovação em rascunho',async t=>{
  const {page,folder,button,emit,errors}=await openDocumentSession(t);
  const dir=path.join(folder,'.reversa','cópia local','.reversa');
  await fs.mkdir(path.join(dir,'local-demo'),{recursive:true});
  await fs.writeFile(path.join(folder,'.reversa','plan.md'),'# Edição anterior');
  const plan='# Plano de geração\n\n'+('Escopo já validado. '.repeat(20)+'\n\n').repeat(8)+
    '## Geração detalhada das specs\n\nO plano tem 15 arquivos. [Evidências](local-demo/evidence.md)\n\n'+
    Array.from({length:30},(_,i)=>'- [ ] Arquivo '+(i+1)).join('\n');
  await fs.writeFile(path.join(dir,'plan.md'),plan);
  await fs.writeFile(path.join(dir,'local-demo','evidence.md'),'# Ambiente validado\n\n[Ver plano](../plan.md#L19)');
  const prefix=encodeURI(dir.replaceAll('\\','/'));
  await emit('question',{id:'aprovacao',title:'Aprovar o plano Detalhado?',
    detail:'[Plano revisado]('+prefix+'/plan.md:19) · [Inexistente](.reversa/ausente/.reversa/plan.md) · [Principal](.reversa/plan.md:1:3)'});
  await emit('idle',{scope:'session'});
  const draft=page.getByLabel('Sua resposta',{exact:true}),links=page.locator('.work-result').first();
  await draft.fill('CONTINUAR');
  for(let i=0;i<2;i++)await links.getByText('Inexistente').click();
  await page.getByText(/arquivo ainda não está disponível/).waitFor();
  assert.equal(await page.locator('.document-link-error').count(),1);
  await links.getByText('Plano revisado').click();
  const dialog=page.getByRole('dialog'),heading=dialog.locator('.cited-block');
  await Promise.race([heading.waitFor(),page.locator('.document-link-error').waitFor()]);
  if(await page.locator('.document-link-error').count())assert.fail(await page.locator('.document-link-error').innerText());
  assert.equal(await heading.innerText(),'Geração detalhada das specs');
  assert.equal(await heading.getAttribute('data-source-line'),'19');
  assert.equal(await page.locator('.document-link-error').count(),0);
  assert.doesNotMatch(await dialog.innerText(),/Edição anterior/);
  assert.match(await dialog.innerText(),/cópia local/);
  const visible=()=>heading.evaluate(el=>{
    const box=el.getBoundingClientRect(),body=el.closest('.artifact-body').getBoundingClientRect();
    // Chromium rounds scroll offsets to physical pixels at fractional Windows scaling.
    return Math.abs(box.top-body.top)<=1/window.devicePixelRatio&&box.bottom<body.bottom;
  });
  if(process.env.RS_LAB_SCREEN)await page.screenshot({path:path.join(process.env.RS_LAB_SCREEN,'plano.png')});
  assert(await visible());
  await dialog.getByRole('link',{name:'Evidências'}).click();
  await dialog.getByText('Ambiente validado').waitFor();
  await button('Voltar',dialog).click();
  assert(await visible());
  await button('Fechar',dialog).click();
  await links.getByText('Principal').click();
  await dialog.getByText('Edição anterior').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await draft.inputValue(),'CONTINUAR');
  assert.deepEqual(await page.evaluate(()=>window.calls.map(c=>c.action)),['start']);
  assert.deepEqual(errors,[]);
});

test('retomada mostra a rodada e o comentário real antes da primeira etapa sem substituir a próxima decisão',async t=>{
  const {page,button,tab,emit,errors}=await openDocumentSession(t);
  const title=page.locator('#rr-title'),status=page.locator('#rs-run-state');
  const update=page.locator('[aria-label="Última atualização do Reversa"]');
  await emit('question',{id:'acesso',title:'Aprovar a operação?'});
  await emit('question_closed',{id:'acesso'});
  await emit('failed',{scope:'work',title:'Conexão interrompida'});
  await emit('idle',{scope:'session'});
  await button('Retomar trabalho').click();
  const at=Date.now()-540000;
  await emit('busy',{scope:'session',at});
  await emit('resumed',{scope:'work',at:at+300});
  assert.equal(await title.innerText(),'Reversa em execução');
  await emit('message',{phase:'commentary',text:'Verificando o ambiente.',at:at+1000});
  await emit('progress',{progress:{activity:{kind:'command',at:Date.now()-5000}}});
  assert.match(await page.locator('#rs-progress').innerText(),/9 min/);
  assert.match(await page.locator('#rs-progress').innerText(),/Execução de comando/);
  await emit('message',{phase:'commentary',text:'Os testes passaram.'});
  await emit('message',{phase:'context',text:'Contexto anterior.'});
  assert.equal(await update.innerText(),'Os testes passaram.');
  for(const [name,selector] of [['Tarefas','.tasks-now'],['Casa de máquinas','.cm-foot'],['Trabalho','#rs-run-state']]){
    await tab(name);
    const text=await page.locator(selector).first().innerText();
    assert.match(text,/Em andamento/);assert.doesNotMatch(text,/Aguardando o Reversa/);
  }
  assert.equal(await update.innerText(),'Os testes passaram.');
  await emit('step',{id:'inventario',agent:'reversa-scout',title:'Revisão do inventário'});
  assert.equal(await title.innerText(),'Revisão do inventário');
  assert.equal(await update.count(),0);
  await emit('activity',{id:'inventario',agent:'reversa-scout',title:'Módulos confirmados',state:'done'});
  assert.equal(await title.innerText(),'Reversa em execução');
  await emit('message',{phase:'commentary',text:'Revisando o plano.'});
  assert.equal(await update.innerText(),'Revisando o plano.');
  await emit('question',{id:'plano',title:'Aprovar o plano?'});
  await emit('idle',{scope:'session'});
  assert.equal(await title.innerText(),'Aprovar o plano?');
  assert.equal(await status.innerText(),'Aguarda sua resposta');
  assert.equal(await update.count(),0);
  assert.deepEqual(await page.evaluate(()=>window.calls.map(c=>c.action)),['start','resume']);
  assert.deepEqual(errors,[]);
});

test('interromper, arquivar e restaurar não confirma a operação nem retoma o trabalho sozinho',async t=>{
  const {page,button,tab,emit,errors}=await openDocumentSession(t);
  const stop=button('Interromper trabalho');
  await emit('question',{id:'pedido-1',title:'Aprovar esta operação?',detail:'Consultar ambiente local\ndocker --context desktop-linux version',fields:[
    {id:'decision',type:'select',explicit:true,approval:true,label:'Decisão',descriptions:['','Comandos que começam por docker --context desktop-linux version',''],
     options:[['accept','Aprovar esta vez'],['rule-1','Aprovar e salvar regra no Codex'],['cancel','Cancelar a execução']]}]});
  await page.getByText(/Comandos que começam/).waitFor();
  assert.equal(await page.getByLabel('Decisão',{exact:true}).inputValue(),'');
  if(process.env.RS_LAB_SCREEN)await page.screenshot({path:path.join(process.env.RS_LAB_SCREEN,'aprovar.png')});
  await tab('Tarefas');assert.equal(await button('Arquivar trabalho').count(),0);
  await tab('Trabalho');await stop.click();await button('Manter em execução').click();
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  await stop.click();await button('Interromper agora').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).action),'interrupt');
  assert.equal(await page.evaluate(()=>window.calls.at(-1).turn),1);
  assert(await button('Enviar resposta').isDisabled());
  assert(await button('Escolher outro trabalho').isDisabled());
  await emit('question_closed',{id:'pedido-1'});
  await emit('paused',{scope:'work',title:'Trabalho interrompido',detail:'O Codex confirmou a interrupção.'});
  assert(await button('Escolher outro trabalho').isDisabled());
  await emit('idle',{scope:'session'});
  await tab('Tarefas');
  await button('Arquivar trabalho').click();
  const archived=await openArchived(page);
  if(process.env.RS_LAB_SCREEN)await page.screenshot({path:path.join(process.env.RS_LAB_SCREEN,'arquivados.png')});
  await button('Restaurar trabalho',archived).click();
  assert.equal(await archived.count(),0);
  assert.equal(await page.evaluate(()=>window.calls.length),2);
  await button('Continuar tarefa').click();
  await emit('idle',{scope:'session'});
  assert.equal(await page.evaluate(()=>window.calls.at(-1).action),'reconnect');
  assert(await button('Retomar trabalho').isVisible());
  assert.deepEqual(errors,[]);
});

test('arquivar com uma pergunta em aberto conserva o rascunho e não envia uma resposta',async t=>{
  const {page,button,tab,emit,errors}=await openDocumentSession(t);
  await emit('question',{id:'pergunta-1',title:'Qual idioma?'});
  await emit('idle',{scope:'session'});
  await page.getByLabel('Sua resposta',{exact:true}).fill('Português do Brasil');
  await tab('Tarefas');await button('Arquivar trabalho').click();
  assert.equal(await page.getByRole('region',{name:'Tarefas pendentes'}).getByText('Qual idioma?',{exact:true}).count(),0);
  await openArchived(page);
  await button('Restaurar trabalho').click();
  await button('Continuar tarefa').click();
  await emit('idle',{scope:'session'});
  assert.equal(await page.getByLabel('Sua resposta',{exact:true}).inputValue(),'Português do Brasil');
  assert.deepEqual(await page.evaluate(()=>window.calls.map(c=>c.action)),['start','reconnect']);
  assert.deepEqual(errors,[]);
});

test('o painel troca o plano entregue pela revisão da rodada e conserva a medição ao trocar de aba', async t => {
  const {page,emit,tab,errors}=await openDocumentSession(t);
  const panel=page.locator('#rs-progress'), bars=panel.locator('progress:visible');
  const snapshot=async name=>{
    if (process.env.RS_PROGRESS_SCREENSHOTS) await panel.screenshot({path:path.join(process.env.RS_PROGRESS_SCREENSHOTS,name+'.png')});
  };
  const at=Date.now()-83000;
  await emit('step',{id:'escavar',agent:'reversa-archaeologist',title:'Análise dos módulos',at});
  await emit('progress',{progress:{source:'documentation',counts:{done:11,total:33},modules:{done:2,total:5},totalEnd:Date.now()+60000}});
  assert.equal(await bars.count(),2);
  assert.equal(await bars.first().getAttribute('value'),'33');
  assert.equal(await bars.last().getAttribute('value'),'40');
  assert.match(await panel.innerText(),/Término estimado/);
  await snapshot('plano');
  await emit('step',{id:'fechar',agent:'reversa-reviewer',title:'Revisão do material',at});
  assert.equal(await bars.count(),1);
  await emit('progress',{progress:{total:100,stage:null}});
  assert.equal(await bars.count(),0);
  await emit('completed',{scope:'work',title:'Extração entregue',documents:[],documented:true});
  await emit('idle',{scope:'session'});
  assert(await panel.isHidden());
  await emit('busy',{scope:'session',at});
  await emit('step',{id:'revisar',agent:'reversa-reviewer',title:'Revisão das novas respostas',at:at+3000});
  assert.equal(await page.locator('#rr-title').innerText(),'Revisão das novas respostas');
  assert.doesNotMatch(await panel.innerText(),/100%|Sem medição|sem previsão|Término/);
  assert.match(await panel.innerText(),/Tempo nesta rodada/);
  await snapshot('atividade');
  const review=async done=>emit('progress',{progress:{source:'review',counts:{done,total:3},
    activity:{kind:'files',at:Date.now()-6000}}});
  await review(0);
  assert.match(await panel.innerText(),/0 de 3/);
  await snapshot('enviadas');
  await review(1);
  assert.match(await panel.innerText(),/1 de 3 · 33%/);
  await snapshot('revisao');
  for (const section of ['Tarefas','Documentação','Casa de máquinas']) await tab(section);
  assert.match(await page.locator('.cm-foot').first().innerText(),/Respostas incorporadas · 1 de 3/);
  await review(3);
  assert.match(await page.locator('.cm-foot').first().innerText(),/Respostas incorporadas · 3 de 3/);
  await tab('Trabalho');
  assert.match(await panel.innerText(),/3 de 3/);
  assert.equal(await bars.count(),0);
  assert.equal(await page.locator('#rs-run-state').innerText(),'Em andamento');
  await snapshot('confirmadas');
  await emit('question',{id:'aprovar',title:'Continuar a revisão?'});
  assert.equal(await page.locator('#rs-metrics').isVisible(),false);
  assert.deepEqual(errors,[]);
});

async function setHelperModel(w, role, account, model, effort) {
  const {page,button}=w;
  await button('Configurar '+role.toLowerCase()).click();
  const dialog=page.getByRole('dialog',{name:role});
  const field=label=>dialog.getByLabel(label,{exact:true});
  await field('Conta').selectOption({label:account});
  if(model){
    await field('Modelo').locator('option[value="'+model+'"]').waitFor({state:'attached',timeout:40000});
    await field('Modelo').selectOption(model);
    await field('Nível de raciocínio').selectOption(effort);
  }
  await button('Salvar',dialog).click();
  await dialog.waitFor({state:'hidden'});
}

test('as duas escolhas de IA do ReversaShip sobrevivem à reabertura e preservam o modelo do projeto',async t=>{
  const setup=await windowFor(t,'EscolhaDeModelos');
  const file=path.join(setup.data,'workspace.json');
  const account={id:'ensaio',type:'ai',provider:'openai',name:'Laboratório'};
  const changes=()=>fs.writeFile(file,JSON.stringify({accounts:{[account.id]:account}}));
  const w=await setup.reopen(changes);
  const catalog=async window=>window.electron.evaluate(({ipcMain})=>{
    ipcMain.removeHandler('reversaship:catalog');
    ipcMain.handle('reversaship:catalog',()=>({value:[
      {id:'compact',label:'Modelo rápido',efforts:[{id:'low'}]},
      {id:'large',label:'Modelo completo',efforts:[{id:'high'},{id:'medium'}],speeds:[{id:'default',label:'Padrão'},{id:'priority',label:'Rápida',description:'2x speed'},{id:'turbo',label:'Ultrarrápida'}]}
    ]}));
  });
  await catalog(w);
  const {button,page,tab}=w;
  await button('Abrir EscolhaDeModelos').click();
  await tab('Casa de máquinas');await button('Modelo do projeto').click();
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Conta',{exact:true}).selectOption('ensaio');
  await dialog.getByLabel('Modelo',{exact:true}).selectOption('large');
  await dialog.getByLabel('Nível de raciocínio').selectOption('high');
  assert.equal(await dialog.getByLabel('Aprovações de operações').inputValue(),'auto_review');
  await dialog.getByLabel('Aprovações de operações').selectOption('user');
  await dialog.getByLabel('Velocidade',{exact:true}).selectOption('priority');
  await button('Recarregar modelos',dialog).click();
  await dialog.getByText(/consumir mais da cota/).waitFor();
  assert.equal(await dialog.getByLabel('Velocidade',{exact:true}).inputValue(),'priority');
  if(process.env.RS_LAB_SCREEN)await dialog.screenshot({path:path.join(process.env.RS_LAB_SCREEN,'picker.png')});
  await button('Salvar',dialog).click();
  await button('Contas conectadas').click();
  await setHelperModel(w,'Sugestões de resposta','OpenAI · Laboratório','compact','low');
  await setHelperModel(w,'Interpretação de perguntas','OpenAI · Laboratório','large','medium');
  const prefs=page.locator('.assistant-models');
  assert.match(await prefs.innerText(),/Modelo rápido · Baixo/);
  assert.match(await prefs.innerText(),/Modelo completo · Médio/);
  if(process.env.RS_HELP_LAB)await page.screenshot({path:path.join(process.env.RS_HELP_LAB,'modelos.png')});
  const next=await w.reopen();
  await catalog(next);
  await next.button('Contas conectadas').click();
  assert.match(await next.page.locator('.assistant-models').innerText(),/Modelo rápido · Baixo/);
  await setHelperModel(next,'Sugestões de resposta','Usar o modelo da tarefa');
  const saved=JSON.parse(await fs.readFile(file,'utf8'));
  assert.equal(saved.assistantModels.answers,null);
  assert.equal(saved.assistantModels.interpreter.reasoningEffort,'medium');
  await next.button('Abrir EscolhaDeModelos').click();
  await next.tab('Casa de máquinas');
  await next.button('Modelo do projeto').click();
  const project=next.page.getByRole('dialog');
  await project.getByLabel('Nível de raciocínio').locator('option[value="high"]').waitFor({state:'attached'});
  assert.equal(await project.getByLabel('Modelo',{exact:true}).inputValue(),'large');
  assert.equal(await project.getByLabel('Nível de raciocínio').inputValue(),'high');
  assert.equal(await project.getByLabel('Velocidade',{exact:true}).inputValue(),'priority');
  assert.equal(await project.getByLabel('Aprovações de operações').inputValue(),'user');
  await project.getByLabel('Modelo',{exact:true}).selectOption('compact');
  assert.equal(await project.getByLabel('Velocidade',{exact:true}).inputValue(),'');
  await project.getByLabel('Conta',{exact:true}).selectOption('');
  assert(await next.button('Remover modelo',project).isEnabled());
  assert.equal(await next.button('Salvar',project).count(),0);
  await next.button('Fechar',project).click();
  await next.button('Modelo do projeto').click();
  await project.getByLabel('Nível de raciocínio').locator('option[value="high"]').waitFor({state:'attached'});
  assert.equal(await project.getByLabel('Modelo',{exact:true}).inputValue(),'large');
  assert(await next.button('Salvar',project).isEnabled());
  assert.deepEqual(next.errors,[]);
});

async function helpWindow(t, open=openDocumentSession) {
  const w=await open(t);
  await w.electron.evaluate(({ipcMain})=>{
    ipcMain.removeHandler('reversaship:answer-help');
    globalThis.helpCalls=[];
    ipcMain.handle('reversaship:answer-help',async (_,payload)=>{
      const n=globalThis.helpCalls.push(payload);
      if(payload.mode==='choice')return {value:{guidance:'Confira o horário.',suggestion:'Tarde',selection:['b']}};
      if(payload.mode==='explain')return {value:{guidance:'Confira o pedido antes de decidir.'}};
      if(payload.draft==='Falha')return {error:'Não foi possível consultar o modelo.'};
      if(payload.draft==='Aguarde')await new Promise(resolve=>{globalThis.finishHelp=resolve});
      return {value:{guidance:'O limite vale por reserva. Rodada '+n+'.',suggestion:'Permitir '+n+' reserva(s) por horário.'}};
    });
  });
  return w;
}

test('pedido personalizado mantém o rascunho, revisa sem iniciar e envia só o texto escolhido',async t=>{
  const {page,button,tab,electron,emit,errors}=await helpWindow(t,openProjectMenu);
  const names=await page.locator('.project-actions button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')));
  assert.deepEqual(names.slice(-2),['Pedido personalizado','Mais fluxos']);
  await button('Pedido personalizado').click();
  const field=page.getByLabel('Seu pedido',{exact:true}),send=button('Enviar pedido');
  assert(await send.isDisabled());
  assert(await button('Me ajude a escrever').isDisabled());
  await field.fill('Ver a agenda');
  await button('Me ajude a escrever').click();
  await button('Aceitar sugestão').waitFor();
  assert(await send.isDisabled());
  await field.fill('Ver a agenda sem editar o código');
  await button('Revisar sugestão').click();
  await page.getByText('Permitir 2 reserva(s) por horário.',{exact:true}).waitFor();
  const requests=await electron.evaluate(()=>globalThis.helpCalls);
  assert.equal(requests[1].mode,'compose');
  assert.equal(requests[1].previous,'Permitir 1 reserva(s) por horário.');
  assert.equal(requests[1].draft,'Ver a agenda sem editar o código');
  await tab('Documentação');await tab('Trabalho');
  assert.equal(await field.inputValue(),requests[1].draft);
  await button('Aceitar sugestão').click();
  assert.equal(await field.inputValue(),'Permitir 2 reserva(s) por horário.');
  assert.equal(await page.evaluate(()=>window.calls.length),0);
  await field.fill('Confira meu pedido revisado.');
  await send.click();
  const start=await page.evaluate(()=>window.calls[0]);
  assert.equal(start.action,'start');
  assert.deepEqual(start.entry,{type:'custom'});
  assert.equal(start.options.prompt,'Confira meu pedido revisado.');
  assert.doesNotMatch(JSON.stringify(start),/Ver a agenda|Permitir 1|Permitir 2/);
  await emit('busy',{scope:'session'});
  await emit('step',{id:'read',agent:'reversa-reviewer',title:'Conferindo as regras',at:Date.now()});
  await tab('Tarefas');await tab('Casa de máquinas');await tab('Trabalho');
  assert.equal(await button('Pedido personalizado').count(),0);
  await emit('completed',{scope:'work',title:'Conferência pronta',detail:'As regras conferem.'});
  await emit('idle',{scope:'session'});
  await button('Escolher outro trabalho').click();
  await tab('Tarefas');
  assert.match(await page.locator('#rr-content').textContent(),/Confira meu pedido revisado/);
  await tab('Trabalho');await button('Pedido personalizado').click();
  assert.equal(await field.inputValue(),'');
  await field.fill('Meu pedido original');
  await button('Me ajude a escrever').click();
  await button('Aceitar sugestão').waitFor();
  await button('Usar meu texto').click();
  await send.click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).options.prompt),'Meu pedido original');
  assert.deepEqual(errors,[]);
});

test('revisar documentação abre o Revisor e aguarda a decisão expressa da revisão cruzada',async t=>{
  const {page,folder,button,tab,emit,errors}=await openProjectMenu(t);
  const choose=()=>page.getByRole('combobox',{name:'Tipo de documentação',exact:true}).selectOption('reviewer');
  await button('Documentar projeto').click();await choose();
  assert(await button('Iniciar revisão').isDisabled());
  await fs.mkdir(path.join(folder,'_reversa_sdd'));
  await fs.writeFile(path.join(folder,'_reversa_sdd','domain.md'),'# Domínio');
  await fs.writeFile(path.join(folder,'.reversa','state.json'),JSON.stringify({doc_level:'detalhado',completed:['reconhecimento','escavacao','interpretacao','geracao','revisao'],pending:[]}));
  await tab('Documentação');await tab('Trabalho');
  await page.getByText('Documentação do projeto · Nível Detalhado').waitFor();
  await button('Iniciar revisão').click();
  const start=await page.evaluate(()=>window.calls[0]);
  assert.deepEqual(start.entry,{skill:'reversa-reviewer',args:[]});
  await emit('busy',{scope:'session'});
  const text='Quer que eu chame o Codex para fazer uma revisão independente das specs antes da minha?\n\n1. Sim, chamar o Codex agora para revisão cruzada\n2. Não, revisar só eu mesmo';
  const {interaction}=interpret({kind:'question',text},{skill:start.entry.skill});
  await emit('question',{id:'pergunta-cross',detail:text,title:'Segunda opinião',interaction});
  await emit('idle',{scope:'session'});
  const field=page.getByLabel('Autorizar a revisão cruzada?',{exact:true});
  assert.equal(await field.inputValue(),'');
  await field.selectOption('2');
  assert.equal(await page.evaluate(()=>window.calls.filter(c=>c.action==='answer').length),0);
  await page.locator('.work-response form').first().getByRole('button',{name:/Enviar|Confirmar/}).click();
  assert.deepEqual(Object.values(await page.evaluate(()=>window.calls.at(-1).value)),['2']);
  assert.deepEqual(errors,[]);
});

test('ajuda em pergunta simples revisa sem enviar, preserva a edição e envia só a escolha',async t=>{
  const {page,button,electron,emit,tab,errors}=await helpWindow(t);
  await emit('question',{id:'pergunta-limite',title:'Capacidade da agenda',detail:'Quantas reservas podem ocupar o mesmo horário?'});
  await emit('idle',{scope:'session'});
  const input=page.getByLabel('Sua resposta',{exact:true});
  await button('Me ajude a responder').click();
  await page.getByText('Permitir 1 reserva(s) por horário.',{exact:true}).waitFor();
  assert.equal(await input.inputValue(),'');
  assert(await button('Revisar sugestão').isDisabled());
  assert(await button('Usar resposta que escrevi').isDisabled());
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  await input.fill('São duas salas. Cabe uma reserva em cada uma?');
  await button('Revisar sugestão').click();
  await page.getByText('Permitir 2 reserva(s) por horário.',{exact:true}).waitFor();
  assert(await page.getByText('Como pensar na resposta',{exact:true}).last().isVisible());
  assert(await button('Revisar sugestão').isDisabled());
  await tab('Tarefas');await tab('Trabalho');
  assert.equal(await input.inputValue(),'São duas salas. Cabe uma reserva em cada uma?');
  await input.fill('Agora são três salas.');
  await button('Revisar sugestão').click();
  await page.getByText('Permitir 3 reserva(s) por horário.',{exact:true}).waitFor();
  const history=await electron.evaluate(()=>globalThis.helpCalls.map(c=>[c.draft,c.previous]));
  assert.deepEqual(history,[['',undefined],['São duas salas. Cabe uma reserva em cada uma?','Permitir 1 reserva(s) por horário.'],['Agora são três salas.','Permitir 2 reserva(s) por horário.']]);
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  if(process.env.RS_HELP_LAB)await page.screenshot({path:path.join(process.env.RS_HELP_LAB,'revisada.png')});
  await button('Aceitar sugestão').evaluate(el=>{el.click();el.click()});
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  assert.equal(await input.inputValue(),'Permitir 3 reserva(s) por horário.');
  await tab('Casa de máquinas');await tab('Trabalho');
  assert.equal(await input.inputValue(),'Permitir 3 reserva(s) por horário.');
  await button('Enviar resposta').click();
  await page.waitForFunction(()=>window.calls.length===2);
  const sent=await page.evaluate(()=>window.calls[1]);
  assert.equal(sent.question,'pergunta-limite');
  assert.deepEqual(sent.value,{answer:'Permitir 3 reserva(s) por horário.'});
  await emit('busy',{scope:'session'});
  await emit('question',{id:'pergunta-dia',title:'Horários',detail:'Em quais dias podemos reservar?',interaction:{type:'fields',fields:[['dia','Quais dias?']]}});
  await emit('idle',{scope:'session'});
  const days=page.getByLabel('Quais dias?',{exact:true});
  await days.fill('Falha');
  await button('Me ajude a responder').click();
  await page.getByText('Não foi possível consultar o modelo.',{exact:true}).waitFor();
  assert.equal(await days.inputValue(),'Falha');
  await days.fill('Segunda');
  await button('Tentar novamente').click();
  await page.locator('.help-suggestion:visible').waitFor();
  await days.fill('Terça e quinta.\nSomente de manhã.');
  await button('Usar resposta que escrevi').click();
  assert.equal(await page.evaluate(()=>window.calls.length),2);
  await button('Enviar resposta').click();
  await page.waitForFunction(()=>window.calls.length===3);
  assert.deepEqual(await page.evaluate(()=>window.calls[2].value),{answer:'Terça e quinta.\nSomente de manhã.'});
  assert.deepEqual(errors,[]);
});

test('aceitar ajuda na primeira das quatro perguntas mantém a revisão aberta até confirmar o formulário',async t=>{
  const {page,button,emit,errors}=await helpWindow(t);
  await emit('completed',{scope:'work',title:'Documentação concluída',detail:'Quatro decisões de negócio.'});
  await emit('idle',{scope:'session'});
  await page.evaluate(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    const p=view.projects[view.id],run=p.journey;
    p.documentationReview={
      file:'_reversa_sdd/questions.md',revision:'original',task:run.id,session:run.token,sequence:run.sequence,free:true,
      questions:['Nome','Horários','Identidade','Feriados'].map((title,i)=>({title,id:'q'+(i+1),status:'pending'}))
    };
    view.revision+=100;
    window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:{privateContent:view}}}}));
  });
  const form=page.getByRole('region',{name:'Perguntas da documentação'});
  const fields=form.getByRole('textbox');
  const groups=form.locator('.work-review-question');
  const reviews=()=>page.evaluate(()=>window.calls.filter(c=>c.action==='review'));
  const save=button(/^Enviar (?:\d+ )?respostas?$/,form);
  await fields.nth(2).fill('Terceira resposta');
  await fields.nth(0).fill('Quero uma sugestão');
  await button('Me ajude a responder',groups.nth(0)).click();
  await button('Aceitar sugestão',groups.nth(0)).waitFor();
  assert(await save.isDisabled());
  await button('Aceitar sugestão',groups.nth(0)).click();
  assert.equal((await reviews()).length,0);
  assert.equal(await fields.count(),4);
  assert.equal(await fields.nth(0).inputValue(),'Permitir 1 reserva(s) por horário.');
  assert.equal(await fields.nth(2).inputValue(),'Terceira resposta');
  await fields.nth(1).fill('Segunda resposta');
  await button('Me ajude a responder',groups.nth(1)).click();
  await button('Usar resposta que escrevi',groups.nth(1)).click();
  assert.equal((await reviews()).length,0);
  await fields.nth(3).fill('Quarta resposta');
  const include=groups.nth(2).getByRole('checkbox',{name:/Incluir no envio/});
  assert.equal(await save.innerText(),'Enviar 4 respostas');
  await include.uncheck();
  assert.equal(await save.innerText(),'Enviar 3 respostas');
  for(const i of [0,1,3])await groups.nth(i).getByRole('checkbox').uncheck();
  assert(await save.isDisabled());
  assert.equal((await reviews()).length,0);
  for(const i of [0,1,3])await groups.nth(i).getByRole('checkbox').check();
  await include.check();
  await save.click();
  const calls=await reviews();
  assert.equal(calls.length,1);
  assert.equal(calls[0].revision,'original');
  assert.deepEqual(calls[0].answers,[
    {id:'q1',answer:'Permitir 1 reserva(s) por horário.'},
    {id:'q2',answer:'Segunda resposta'},
    {id:'q3',answer:'Terceira resposta'},
    {id:'q4',answer:'Quarta resposta'}
  ]);
  assert.deepEqual(errors,[]);
});

test('a ajuda em entrevista separa os campos e descarta o retorno cancelado',async t=>{
  const {page,button,electron,emit,errors}=await helpWindow(t);
  await emit('question',{id:'pergunta-dupla',title:'Regras',detail:'Onde e quando?',
    interaction:{type:'fields',fields:[['a','Onde?'],['b','Quando?']]}});
  await emit('idle',{scope:'session'});
  const first=page.getByLabel('Onde?',{exact:true}),second=page.getByLabel('Quando?',{exact:true});
  await first.fill('Aguarde');await second.fill('Manhã');
  await button('Me ajude a responder').first().click();
  await button('Cancelar ajuda').click();
  await electron.evaluate(()=>globalThis.finishHelp());
  await first.fill('Locais');
  await button('Me ajude a responder').first().click();
  await button('Aceitar sugestão').click();
  assert.equal(await first.inputValue(),'Permitir 2 reserva(s) por horário.');
  assert.equal(await second.inputValue(),'Manhã');
  await button('Me ajude a responder').nth(1).click();
  await button('Aceitar sugestão').waitFor();
  assert(await button('Enviar respostas').isDisabled());
  await second.fill('À tarde');
  await button('Usar resposta que escrevi').click();
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  await button('Enviar respostas').click();
  await page.waitForFunction(()=>window.calls.length===2);
  assert.deepEqual(await page.evaluate(()=>window.calls[1].value),{answer:'Onde? Permitir 2 reserva(s) por horário.\nQuando? À tarde'});
  assert.deepEqual(errors,[]);
});

test('ajuda junto ao seletor, à opção condicional e à lista respeita cada formato de envio',async t=>{
  const {page,button,emit,tab,errors}=await helpWindow(t);
  const options=[['a','Manhã'],['b','Tarde']];
  await emit('question',{id:'pergunta-turno',title:'Horário',interaction:{type:'choices',
    groups:[{label:'Qual turno?',options}],detail:{when:['b'],label:'Qual a duração?'}}});
  await emit('idle',{scope:'session'});
  const form=page.locator('.work-response > form');
  const help=button('Me ajude a responder',form);
  assert.equal(await help.count(),1);
  await help.click();
  await page.getByLabel('Sua dúvida ou preferência (opcional)').fill('Depois do almoço');
  await button('Revisar sugestão').click();
  await button('Aceitar sugestão').waitFor();
  await tab('Tarefas');await tab('Trabalho');
  assert.equal(await page.getByLabel('Sua dúvida ou preferência (opcional)').inputValue(),'Depois do almoço');
  assert(await button('Confirmar escolha').isDisabled());
  if(process.env.RS_HELP_LAB){
    await button('Aceitar sugestão').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(process.env.RS_HELP_LAB,'escolha.png')});
  }
  await button('Aceitar sugestão').click();
  assert.equal(await page.getByLabel('Qual turno?').inputValue(),'b');
  assert.equal(await help.count(),2);
  assert(await button('Confirmar escolha').isDisabled());
  await help.nth(1).click();
  await page.getByLabel('Qual turno?').selectOption('a');
  assert.equal(await button('Aceitar sugestão').count(),0);
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  await button('Confirmar escolha').click();
  await page.waitForFunction(()=>window.calls.length===2);
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).value),{answer:'a'});
  await emit('busy',{scope:'session'});
  await emit('question',{id:'pergunta-lista',title:'Períodos',interaction:{type:'multiple',options,label:'Quais turnos?'}});
  await emit('idle',{scope:'session'});
  await help.click();
  await button('Aceitar sugestão').click();
  assert(await page.getByRole('checkbox',{name:'Tarde'}).isChecked());
  assert.equal(await page.evaluate(()=>window.calls.length),2);
  await button('Confirmar escolhas').click();
  await page.waitForFunction(()=>window.calls.length===3);
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).value),{answer:'b'});
  assert.deepEqual(errors,[]);
});

test('pedidos ao vivo e aprovações têm ajuda, só a pessoa decide e o envio continua explícito',async t=>{
  const {page,button,emit,errors}=await helpWindow(t);
  await emit('question',{id:'pedido-hora',title:'Qual turno?',fields:[
    {id:'turno',type:'select',explicit:true,label:'Turno',options:[['a','Manhã'],['b','Tarde']]},
    {id:'local',type:'text',label:'Local'}]});
  const help=button('Me ajude a responder');
  assert.equal(await help.count(),2);
  await page.getByLabel('Local',{exact:true}).fill('Centro');
  await help.first().click();
  await button('Aceitar sugestão').click();
  assert.equal(await page.getByLabel('Turno',{exact:true}).inputValue(),'b');
  await button('Enviar resposta').click();
  await page.waitForFunction(()=>window.calls.length===2);
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).value),{turno:'b',local:'Centro'});
  await emit('question',{id:'pedido-aprovar',title:'Aprovar esta operação?',detail:'Confirme a alteração dos horários.',fields:[
    {id:'decision',type:'select',explicit:true,label:'Decisão',options:[['accept','Aprovar'],['decline','Recusar']]}]});
  assert.equal(await page.locator('.work-caption').innerText(),'Pedido de aprovação');
  assert(await page.getByText('Confirme a alteração dos horários.',{exact:true}).first().isVisible());
  await help.click();
  await page.getByText('Confira o pedido antes de decidir.').waitFor();
  assert.equal(await page.getByLabel('Decisão',{exact:true}).inputValue(),'');
  assert.equal(await button('Aceitar sugestão').count(),0);
  assert.equal(await page.evaluate(()=>window.calls.length),2);
  await page.getByLabel('Decisão',{exact:true}).selectOption('decline');
  await button('Enviar resposta').click();
  await page.waitForFunction(()=>window.calls.length===3);
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).value),{decision:'decline'});
  await emit('busy',{scope:'session'});
  await emit('message',{phase:'final',text:'Amanhã a equipe estará disponível?'});
  await emit('idle',{scope:'session'});
  await help.click();
  await button('Aceitar sugestão').click();
  assert.equal(await page.evaluate(()=>window.calls.length),3);
  assert.equal(await page.getByLabel('Continuar a conversa').inputValue(),'Permitir 3 reserva(s) por horário.');
  await button('Enviar mensagem').click();
  await page.waitForFunction(()=>window.calls.length===4);
  assert.equal(await page.evaluate(()=>window.calls.at(-1).action),'message');
  assert.deepEqual(errors,[]);
});

test('o relatório sem perguntas abre completo e a navegação não envia instruções ao Reversa',async t=>{
  const {page,button,tab,emit,errors,folder}=await openDocumentSession(t);
  const report=page.locator('#rr-content > .work-report');
  const inventory='# Inventário da entrega\n\n```mermaid\ngraph TD\n  A --> B\n```';
  await fs.mkdir(path.join(folder,'_reversa_sdd'));
  await fs.writeFile(path.join(folder,'_reversa_sdd','inventory.md'),inventory);
  await emit('completed',{scope:'work',title:'Entrega de teste',detail:'Consulte o **inventário** antes de prosseguir.',
    documents:{'_reversa_sdd/inventory.md':inventory}});
  await emit('idle',{scope:'session'});
  assert(await report.locator('summary').isVisible());
  assert.equal(await report.locator('strong').innerText(),'inventário');
  assert(await report.locator('article').isVisible());
  assert.equal(await page.locator('.work-review-form').count(),0);
  const count=await page.evaluate(()=>window.calls.length);
  await report.locator('summary').click();
  await page.locator('.work-files > summary').click();
  let frames=0;
  page.on('frameattached',()=>frames++);
  await button(/^Inventário da entrega.*inventory\.md/).click();
  await page.getByRole('heading',{name:'Inventário da entrega'}).waitFor();
  const diagram=page.locator('.document-diagram');
  try {
    const expand=button('Ampliar diagrama',diagram);
    // Mermaid carrega em um iframe isolado. Aguarde a renderização, não apenas a abertura do documento.
    await expand.waitFor({state:'visible',timeout:30000});
    await expand.click();
  }
  catch(error){
    const frames=await Promise.all(page.frames().map(async f=>[f.url().split('/').at(-1),await f.evaluate(()=>[document.readyState,typeof window.mermaid,document.querySelector('.document-diagram')?.innerText]).catch(()=>null)]));
    throw Error(JSON.stringify({frames,errors}),{cause:error});
  }
  const viewer=page.getByRole('dialog',{name:'Diagrama de Inventário da entrega'});
  assert(await viewer.locator('img').evaluate(img=>img.naturalWidth>0));
  await button('Aumentar diagrama',viewer).click();
  assert.equal(await viewer.locator('output').innerText(),'125%');
  await button('Ver inteiro',viewer).click();
  assert(await viewer.locator('img').evaluate(img=>img.clientHeight<=img.parentElement.clientHeight&&img.clientWidth<=img.parentElement.clientWidth));
  await button('Fechar',viewer).click();
  assert.equal(frames,1,'a atualização do mesmo inventário não deve reiniciar o diagrama');
  await diagram.getByText('Ver código do diagrama').click();
  assert.match(await diagram.locator('code').innerText(),/A --> B/);
  await tab('Trabalho');
  assert(await report.locator('article').isHidden());
  await report.locator('summary').click();
  assert(await report.locator('article').isVisible());
  assert.equal(await page.evaluate(()=>window.calls.length),count);
  assert.deepEqual(errors,[]);
});

test('modelo do projeto sem cadastro oferece Google e Ollama sem escolher por conta própria',async t=>{
  const {page,button,tab,errors}=await windowFor(t,'SemConta');
  await button('Abrir SemConta').click();
  await tab('Casa de máquinas');await button('Modelo do projeto').click();
  const dialog=page.getByRole('dialog',{name:'Modelo do projeto'});
  const account=dialog.getByLabel('Conta',{exact:true}),model=dialog.getByLabel('Modelo',{exact:true});
  assert.equal(await account.inputValue(),'');
  assert.ok(await account.isEnabled());
  assert.deepEqual(await account.evaluate(el=>Array.from(el.options,o=>o.value).sort()),['','antigravity-personal','ollama-local']);
  assert.equal(await model.inputValue(),'');
  assert.ok(await model.isDisabled());
  assert.ok(await dialog.getByText('Escolha uma conta para ver os modelos.').isVisible());
  assert.ok(await button('Salvar',dialog).isDisabled());
  await button('Fechar',dialog).click();
  assert.deepEqual(errors,[]);
});

test('documentos homônimos mantêm o destino e diagramas inválidos preservam o texto',async t=>{
  const {page,folder,button,tab,errors}=await windowFor(t,'Mapas');
  const first=path.join(folder,'_reversa_sdd','agenda');
  const second=path.join(folder,'_reversa_sdd','financeiro');
  for(const dir of [first,second])await fs.mkdir(dir,{recursive:true});
  const contents='# Regras\n\n```mermaid\nIsto não é um diagrama\n```\n\n```mermaid\nflowchart LR\n A --> B\n```';
  await fs.writeFile(path.join(first,'rules.md'),contents);
  await fs.writeFile(path.join(second,'rules.md'),'# Regras\n\nConsulta de valores');
  await button('Abrir Mapas').click();
  await tab('Tarefas');await button('Escolher um trabalho').click();
  await button('Documentar projeto').waitFor();
  await tab('Documentação');
  const select=page.getByLabel('Documento',{exact:true});
  await select.locator('option').nth(1).waitFor({state:'attached'});
  assert.equal(new Set(await select.locator('option').allTextContents()).size,2);
  await select.selectOption({value:'_reversa_sdd/agenda/rules.md'});
  await page.getByText(/Não foi possível desenhar/).waitFor();
  assert(await page.locator('.document-diagram').first().getByText('Isto não é um diagrama').isVisible());
  await button('Ampliar diagrama').waitFor();
  await select.selectOption({value:'_reversa_sdd/financeiro/rules.md'});
  await page.getByText('Consulta de valores').waitFor();
  assert.equal(await page.locator('.document-diagram').count(),0);
  assert.equal(await fs.readFile(path.join(first,'rules.md'),'utf8'),contents);
  assert.deepEqual(errors,[]);
});

test('sessão do Desktop mostra o pedido e só encaminha após confirmação, sem repetir na conferência',async t=>{
  const {page,button,tab,emit,errors}=await openDocumentSession(t);
  const text='Verificar o ensaio local antes da próxima etapa.';
  await emit('failed',{scope:'work',title:'A execução precisa de atenção',detail:'thread 00000000-0000-4000-8000-000000000001 already has an active writer'});
  await emit('idle',{scope:'session'});
  await page.evaluate(text=>{window.review={ticket:'revisao',text}},text);
  assert.equal(await button('Retomar trabalho').count(),0);
  await page.locator('.recovery-review').getByText(text,{exact:true}).waitFor();
  assert.equal(await button('Conferir pedido salvo').count(),0);
  assert.equal(await button('Enviar em nova sessão').count(),0);
  await tab('Tarefas');await tab('Casa de máquinas');await tab('Trabalho');
  await button('Retomar pedido').waitFor();
  if(process.env.REVERSASHIP_TEST_RECOVERY_IMAGE)await page.screenshot({path:process.env.REVERSASHIP_TEST_RECOVERY_IMAGE});
  assert.equal(await page.evaluate(()=>window.calls.filter(c=>c.action==='resume').length),0);
  await button('Retomar pedido').click();
  await page.waitForFunction(()=>window.calls.some(c=>c.action==='resume'));
  const calls=await page.evaluate(()=>window.calls.filter(c=>c.action==='resume'));
  assert.equal(calls.length,1);assert.equal(calls[0].ticket,'revisao');assert.equal(calls[0].text,undefined);
  await emit('busy',{scope:'session'});await emit('resumed',{scope:'work'});
  await emit('failed',{scope:'work',title:'Conferir entrega',recovery:'receipt',detail:'Retorno perdido.'});
  await emit('idle',{scope:'session'});
  await page.evaluate(()=>{window.review={ticket:'recibo',receipt:true,text:'Resultado do ensaio.'}});
  await button('Recuperar resultado').waitFor();
  assert.equal(await button('Retomar pedido').count(),0);
  assert.equal(await button('Enviar em nova sessão').count(),0);
  await button('Recuperar resultado').click();
  await page.waitForFunction(()=>window.calls.at(-1).ticket==='recibo');
  assert.equal(await page.evaluate(()=>window.calls.at(-1).ticket),'recibo');
  assert.deepEqual(errors,[]);
});

test('MCP 013 · pausa, bloqueio e falha mostram o motivo e preservam a tarefa ao navegar e retomar',async t=>{
  const {page,button,tab,errors,emit}=await openDocumentSession(t);
  await emit('step',{id:'inventario',agent:'reversa-scout',title:'Lendo projeto',detail:'Levantando os módulos.'});
  for(const [type,status,interrupted] of [['paused','Pausada'],['blocked','Bloqueada'],['failed','Falhou'],['failed','Interrompida',true]]){
    const before=await page.evaluate(()=>window.calls.length);
    const reason='Conferir o inventário da etapa '+type;
    await emit(type,{scope:'work',title:'Atenção necessária',detail:reason,interrupted,
      stage:interrupted?'Lendo projeto':undefined});
    await emit('idle',{scope:'session'});
    await tab('Tarefas');
    assert((await page.locator('.tasks-now').innerText()).includes(status));
    await tab('Documentação');
    await button('Ver em Trabalho').click();
    await page.getByText(reason,{exact:true}).first().waitFor();
    await tab('Casa de máquinas');
    assert.equal(await page.locator('.cm-cue').innerText(),reason);
    assert.doesNotMatch(await page.locator('.cm-board').innerText(),/agente trabalhando/);
    await button('Ver etapa atual').click();
    assert.equal(await page.locator('#rs-run-state').innerText(),status);
    assert.equal(await page.getByText('Execução interrompida na etapa Lendo projeto.',{exact:true}).count(),interrupted?1:0);
    assert.equal(await page.evaluate(()=>window.calls.length),before);
    await button('Retomar trabalho').click();
    assert(await button('Escolher outro trabalho').isDisabled());
    await emit('resumed',{scope:'work'});
    await emit('busy',{scope:'session'});
  }
  const calls=await page.evaluate(()=>window.calls.map(x=>[x.action,x.task,x.session]));
  assert.deepEqual(calls.map(x=>x[0]),['start','resume','resume','resume','resume']);
  assert(calls.every(x=>x[1]===calls[0][1]&&x[2]===calls[0][2]));
  assert.deepEqual(errors,[]);
});

test('a orientação da pausa volta pela tarefa, resiste a falha e só sai uma vez com o clique',async t=>{
  const {page,button,tab,errors,emit}=await openDocumentSession(t);
  const field=page.locator('.resume-panel textarea');
  const guidance='Revise apenas o módulo da agenda.';
  await emit('step',{id:'scope',title:'Escolha do escopo',agent:'reversa-scout'});
  await emit('paused',{scope:'work',title:'Pausa para escolha',detail:'Indique a área quando quiser.'});
  assert(await button('Retomar trabalho').isDisabled());
  await emit('idle',{scope:'session'});
  await field.fill(guidance);
  for(const name of ['Tarefas','Documentação','Casa de máquinas','Trabalho'])await tab(name);
  assert.equal(await field.inputValue(),guidance);
  await button('Escolher outro trabalho').click();
  await tab('Tarefas');
  const item=page.locator('.pending-items [data-record]').first();
  if(!await item.evaluate(el=>el.open))await item.locator('summary').first().click();
  await button('Continuar tarefa').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).action),'reconnect');
  await emit('idle',{scope:'session'});
  assert.equal(await field.inputValue(),guidance);
  await page.evaluate(()=>{window.refuseResume=true});
  await button('Retomar com orientação').click();
  assert.equal(await field.inputValue(),guidance);
  assert(await button('Retomar com orientação').isEnabled());
  await button('Retomar com orientação').evaluate(b=>{b.click();b.click()});
  assert(await button('Escolher outro trabalho').isDisabled());
  const calls=await page.evaluate(()=>window.calls);
  assert.deepEqual(calls.map(c=>c.action),['start','reconnect','resume','resume']);
  assert(calls.every(c=>c.session===calls[0].session&&c.task===calls[0].task));
  assert.equal(calls.at(-1).text,guidance);
  await emit('busy',{scope:'session'});
  await emit('resumed',{scope:'work',guidance});
  await emit('question',{title:'Qual é a próxima área?',id:'next'});
  await emit('idle',{scope:'session'});
  assert.equal(await field.count(),0);
  assert.equal(await page.locator('#rr-content textarea:visible').first().inputValue(),'');
  assert.deepEqual(errors,[]);
});

test('erro de envio mantém a escolha e permite tentar a mesma pergunta de novo',async t=>{
  const {page,button,emit}=await openDocumentSession(t);
  await emit('question',{id:'pergunta-turno',title:'Horário',interaction:{type:'choices',
    groups:[{label:'Qual turno?',options:[['a','Manhã'],['b','Tarde']]}]}});
  await emit('idle',{scope:'session'});
  await page.getByLabel('Qual turno?').selectOption('b');
  await page.evaluate(()=>{window.refuseOnce=true});
  await button('Confirmar escolha').click();
  assert.equal(await page.getByLabel('Qual turno?').inputValue(),'b');
  assert(await button('Confirmar escolha').isEnabled());
  await button('Confirmar escolha').click();
  await page.waitForFunction(()=>window.calls.length===3);
  const replies=await page.evaluate(()=>window.calls.slice(1));
  assert.equal(replies[0].answerId,replies[1].answerId);
  assert.equal(replies[1].value.answer,'b');
});

test('janela Windows mantém as quatro abas sincronizadas e abre a tarefa correta', { timeout: 240000 }, async t => {
  const w=await openDocumentSession(t,{blocked:true});
  const {page,button,tab,folder,emit}=w;
  const clarification='**Q-002 · Transferência**\n\nQuando é possível transferir uma reserva? Quem assume a responsabilidade?';
  const refusal='A implementação está bloqueada pela permissão de edição. Salve a configuração em .reversa/reversa-config.json.\n\n```json\n{"version":1,"allowLegacyEdits":true,"allowedPaths":["oficina/**"]}\n```';
  await emit('question',{id:'pergunta-escrita',title:'Planejamento salvo, implementação bloqueada',detail:refusal});
  await emit('idle',{scope:'session'});
  const file=path.join(folder,'.reversa','reversa-config.json');
  await button('Revisar permissão').click();
  const permission=page.getByRole('dialog',{name:'Permissão de edição'});
  assert.equal(await permission.getByRole('combobox').inputValue(),'blocked');
  await button('Usar caminhos sugeridos pelo Reversa',permission).click();
  assert.equal(await permission.getByRole('textbox').inputValue(),'oficina/**');
  await button('Fechar',permission).click();
  assert.deepEqual(JSON.parse(await fs.readFile(file)),{version:1,allowLegacyEdits:false,allowedPaths:[]});
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  await button('Revisar permissão').click();
  await button('Usar caminhos sugeridos pelo Reversa',permission).click();
  await button('Salvar e continuar',permission).evaluate(b=>{b.click();b.click()});
  await page.waitForFunction(()=>window.calls.length===2);
  assert.deepEqual(JSON.parse(await fs.readFile(file)),{version:1,allowLegacyEdits:true,allowedPaths:['oficina/**']});
  assert.deepEqual(await page.evaluate(()=>window.calls.map(x=>x.action)),['start','answer']);
  assert.equal(await page.evaluate(()=>window.calls[1].question),'pergunta-escrita');
  await emit('busy',{scope:'session'});
  await emit('step',{id:'ultimo-plano',title:'Plano',detail:'Três tarefas previstas',agent:'reversa-to-do'});
  await emit('message',{phase:'final',title:'Plano salvo. Implementação bloqueada pela configuração',text:refusal});
  assert.equal(await button('Revisar permissão').count(),0);
  await emit('idle',{scope:'session'});
  await button('Revisar permissão').click();
  await permission.getByRole('combobox').waitFor();
  await button('Salvar e continuar',permission).evaluate(b=>{b.click();b.click()});
  await page.waitForFunction(()=>window.calls.length===3);
  assert.deepEqual(await page.evaluate(()=>window.calls.map(x=>x.action)),['start','answer','message']);
  assert.equal(await page.evaluate(()=>window.calls[2].session===window.calls[0].session),true);
  await emit('busy',{scope:'session'});
  await emit('message',{phase:'final',text:'Recebi a orientação.'});
  await emit('idle',{scope:'session'});
  assert.equal(await button('Revisar permissão').count(),0);
  await emit('busy',{scope:'session'});
  const projection=interpret({kind:'question',text:clarification},{skill:'reversa',state:{answer_mode:'chat'}});
  assert.equal(projection.responseKind,'clarification');
  await emit('question',{id:'duvida',title:'Revisão',detail:clarification,...projection});
  await emit('idle',{scope:'session'});
  const answerBox=page.getByLabel('Sua resposta',{exact:true});
  const beforeDraft=await page.evaluate(()=>window.calls.length);
  const partialAnswer='Até a confirmação. A segunda parte ainda depende da equipe.';
  await answerBox.fill(partialAnswer);
  await answerBox.evaluate(input=>input.setSelectionRange(2,8));
  await emit('message',{phase:'commentary',text:'Atualização do inventário.'});
  assert.deepEqual(await answerBox.evaluate(input=>[input===document.activeElement,input.selectionStart,input.selectionEnd]),[true,2,8]);
  assert.match(await page.locator('#rr-content').innerText(),/Responda à dúvida acima/);
  for (const [label,selector] of [['Trabalho','#rs-run-state'],['Tarefas','.tasks-now'],['Documentação','[data-document-actions]'],['Casa de máquinas','.cm-foot']]) {
    await tab(label);
    assert.match(await page.locator(selector).first().innerText(),/Dúvida da documentação/);
  }
  await button('Ver etapa atual').click();
  assert.equal(await answerBox.inputValue(),partialAnswer);
  assert.equal(await page.evaluate(()=>window.calls.length),beforeDraft);
  assert(await button('Escolher outro trabalho').isDisabled());
  await button('Enviar resposta').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),partialAnswer);
  await emit('busy',{scope:'session'});
  await emit('question', { id:'nome',title:'Confirmar o nome do projeto' });
  assert.doesNotMatch(await page.locator('#rr-content').innerText(),/Responda à dúvida acima/);
  assert.equal(await answerBox.inputValue(),'');
  await page.getByLabel('Sua resposta',{exact:true}).fill('AgendaTeste');
  await emit('question',{id:'segunda-pergunta',title:'Qual versão da agenda?'});
  await tab('Tarefas');
  const queued=page.locator('.pending-items [data-record]').filter({hasText:'Qual versão da agenda?'});
  assert.match(await queued.innerText(),/Depois da pergunta atual/);
  await queued.locator(':scope > summary').click();
  await button('Ver pergunta atual',queued).click();
  assert.equal(await answerBox.inputValue(),'AgendaTeste');
  await button('Enviar resposta').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).question),'nome');
  assert.equal(await page.locator('#rr-title').innerText(),'Qual versão da agenda?');
  assert.equal(await answerBox.inputValue(),'');
  await answerBox.fill('Versão nacional');
  await button('Enviar resposta').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).question),'segunda-pergunta');
  await emit('idle', { scope:'session' });
  assert(await button('Escolher outro trabalho').isDisabled());
  await emit('busy', { scope:'session' });
  await emit('question', { id:'comando-nativo',title:'Retomar o plano',detail:'Digite **CONTINUAR** para seguir.',
    interaction:{type:'command',command:'CONTINUAR'} });
  await emit('idle', { scope:'session' });
  await button('Continuar').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'CONTINUAR');
  await emit('busy',{scope:'session'});
  const descriptionPrompt='Digite **CONTINUAR** junto com a descrição para prosseguir com /reversa-requirements conforme a sugestão acima.';
  const description=interpret({kind:'question',text:descriptionPrompt},{skill:'reversa-forward'});
  await emit('question',{id:'command-and-text',title:'Descrição da função',detail:descriptionPrompt,...description});
  await emit('idle',{scope:'session'});
  assert(await button('Continuar').isDisabled());
  await page.getByLabel('Descreva a função que você quer criar',{exact:true}).fill('Contar os campos');
  await button('Continuar').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'CONTINUAR\nContar os campos');
  await emit('busy',{scope:'session'});
  const exportPrompt=[
    'O `erp-monitor.json` chama `CONFIGURAR_ADAPTADOR_ERP` para ler alterações e confirmar o checkpoint. O `erp-reader.json` também chama um adaptador na etapa `Consultar ERP`. A skill `reversa-n8n` pede confirmação quando falta o export de um sub-workflow.',
    '',
    '1. Se você tem o JSON do adaptador, coloque-o em `_reversa_n8n/workflows/` e diga o nome do arquivo.',
    '2. Se o export está indisponível, confirme se devo registrar o adaptador como lacuna e seguir com os dois workflows.'
  ].join('\n');
  const upload=interpret({kind:'question',text:exportPrompt},{skill:'reversa-n8n'});
  await emit('question',{id:'file-or-gap',title:'Adaptador',detail:exportPrompt,...upload});
  await emit('idle',{scope:'session'});
  assert(await button('Selecionar exportações do n8n').isVisible());
  assert(await button('Enviar texto').isVisible());
  assert(await button('Enviar texto').isDisabled());
  await page.locator('.work-decision textarea:visible').fill('Registre como lacuna.');
  await button('Enviar texto').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'Registre como lacuna.');
  await emit('busy', { scope:'session' });
  await emit('question', { id:'escolhas-nativas',title:'Preparar o mini-site',
    interaction:{type:'choices',groups:[{label:'Público',options:[['1','Novo dev'],['2','Stakeholder']]},
      {label:'Profundidade',options:[['1','Visão geral'],['2','Sistema completo']]}]} });
  await emit('idle', { scope:'session' });
  await page.getByLabel('Público',{exact:true}).selectOption('2');
  await page.getByLabel('Profundidade',{exact:true}).selectOption('1');
  await button('Confirmar escolhas').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'2, 1');
  await emit('busy',{scope:'session'});
  const sitePrompt='Faça três escolhas.\n\n1. Público — 1. Novo dev · 2. Stakeholder · 3. Time externo · 4. Outro.\n2. Profundidade — 1. Visão geral · 2. Sistema completo · 3. Specs selecionadas · 4. Outro.\n3. Estilo — 1. Sóbrio · 2. Premium · 3. Denso · 4. Exploratório · 5. Outro.\n\nPode responder na ordem, por exemplo 1, 2, 1.';
  const siteControl=interpret({kind:'question',text:sitePrompt},{skill:'reversa-docs'}).interaction;
  await tab('Documentação');
  const beforeSite=await page.evaluate(()=>window.calls.length);
  await emit('question',{id:'site-detalhado',title:'Preferências do site',detail:sitePrompt,interaction:siteControl});
  await emit('idle',{scope:'session'});
  await emit('question',{task:'outra-tarefa',id:'estranha',title:'Pedido estranho'});
  assert.match(await page.locator('[data-document-actions]').innerText(),/3 escolhas solicitadas/);
  await button('Responder em Trabalho').click();
  const menu=name=>page.getByRole('combobox',{name,exact:true});
  await menu('Público do site').selectOption('4');
  await menu('Profundidade').selectOption('3');
  await menu('Estilo visual').selectOption('5');
  await page.getByLabel('Público do site · Descreva a outra opção').fill('Suporte');
  await page.getByLabel('Quais especificações devem entrar no site?').fill('Agenda');
  await page.getByLabel('Estilo visual · Descreva a outra opção').fill('Conteúdo que não deve sair');
  await menu('Estilo visual').selectOption('1');
  await menu('Profundidade').selectOption('4');
  assert(await button('Confirmar escolhas').isDisabled());
  await page.getByLabel('Profundidade · Descreva a outra opção').fill('Não enviar');
  await tab('Tarefas');
  assert.match(await page.locator('.tasks-now').innerText(),/3 escolhas solicitadas/);
  await tab('Casa de máquinas');
  assert.match(await page.locator('.cm-foot').first().innerText(),/3 escolhas solicitadas/);
  await button('Ver etapa atual').click();
  await menu('Profundidade').selectOption('3');
  assert.equal(await page.getByLabel('Quais especificações devem entrar no site?').inputValue(),'Agenda');
  assert.equal(await page.evaluate(()=>window.calls.length),beforeSite);
  await button('Confirmar escolhas').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'4, 3, 1\nPúblico do site — Suporte\nProfundidade — Agenda');
  await tab('Documentação');
  assert(await page.locator('[data-document-actions]').isHidden());
  await tab('Trabalho');
  const detail = 'Responda **APROVO O DIFF** para aplicar.\n\nDigite **CONTINUAR** para a próxima oportunidade.';
  const {interaction} = interpret({kind:'question',text:detail},{skill:'reversa-refactor'});
  await emit('busy', { scope:'session' });
  await emit('question', { id:'pergunta-diff', title:'Revisar alteração', detail, interaction });
  await emit('idle', { scope:'session' });
  assert(await button('Próxima oportunidade').isVisible());
  if(process.env.REVERSASHIP_TEST_DECISION_SCREENSHOT)await page.screenshot({path:process.env.REVERSASHIP_TEST_DECISION_SCREENSHOT});
  await button('Aprovar alteração').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'APROVO O DIFF');
  await emit('busy', { scope:'session' });
  const suggested = {type:'choices',inferred:true,groups:[{label:'Cor',options:[['azul','Azul'],['verde','Verde']]}]};
  await emit('question', { id:'pergunta-cor', title:'Prefere azul ou verde?' });
  await emit('idle', { scope:'session' });
  await emit('interaction', {question:'pergunta-diff',interaction:suggested});
  const draft = page.getByLabel('Sua resposta',{exact:true});
  await draft.fill('Fico com verde');
  await emit('interaction', {question:'pergunta-cor',interaction:suggested});
  assert.equal(await draft.inputValue(),'Fico com verde');
  await button('Enviar resposta').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'Fico com verde');
  await emit('busy', {scope:'session'});
  await emit('question', { id:'pergunta-cor-final', title:'E para o título?' });
  await emit('idle', { scope:'session' });
  await emit('interaction', {question:'pergunta-cor-final',interaction:suggested});
  assert(await button('Confirmar escolha').isDisabled());
  await page.getByLabel('Cor',{exact:true}).selectOption('azul');
  await button('Confirmar escolha').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'azul');
  await emit('busy', { scope:'session' });
  await emit('question',{id:'pedido-escolha',title:'Origem dos dados',fields:[{
    id:'origem',type:'select',label:'Qual base?',header:'Fonte de dados',explicit:true,
    options:[['primeira','Primeira'],['segunda','Segunda']],descriptions:['Base do ensaio.','Amostra de validação.']
  }]});
  const sourceField=page.getByLabel('Qual base?',{exact:true});
  assert.equal(await sourceField.inputValue(),'');
  assert.match(await page.locator('#rr-content').innerText(),/Base do ensaio/);
  await sourceField.selectOption('segunda');
  await emit('message',{phase:'commentary',text:'Digite CONTINUAR.'});
  await tab('Tarefas');await tab('Trabalho');
  assert.equal(await sourceField.inputValue(),'segunda');
  await button('Enviar resposta').click();
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).value),{origem:'segunda'});
  await emit('busy',{scope:'session'});
  const longChoice='Outra base cadastrada pela equipe de atendimento, conforme o contrato de integração. '.repeat(3).trim();
  await emit('question',{id:'origem-extra',title:'Conferir a origem',fields:[{
    id:'base',label:'Base para consulta',type:'select',explicit:true,options:[['other',longChoice],['local','Local']]
  }]});
  const base=page.getByLabel('Base para consulta',{exact:true});
  await base.selectOption('other');
  assert.equal(await page.locator('.choice-preview').innerText(),longChoice);
  assert.equal(await page.getByLabel('Descreva sua orientação').count(),0);
  await base.selectOption('local');
  assert(await page.locator('.choice-preview').isHidden());
  await base.selectOption('other');
  await button('Enviar resposta').click();
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).value),{base:'other'});
  await emit('busy',{scope:'session'});
  await emit('step',{title:'Conferindo a aparência',agent:'reversa-scout',id:'visual'});
  const transmissionCount=await page.evaluate(()=>window.calls.length);
  await emit('message',{phase:'context',text:'Pergunta anterior sobre o fluxo.'});
  await emit('message',{phase:'final',text:'A renderização ficou sem verificação.',notice:'verification-pending'});
  await emit('message',{phase:'commentary',text:'Último comentário.'});
  await emit('idle',{scope:'session'});
  const status='Verificação visual pendente';
  assert.equal(await page.locator('#rs-run-state').innerText(),status);
  assert.equal(await page.locator('#rr-title').innerText(),'Documentar projeto');
  assert.equal(await page.locator('#rr-intro').innerText(),'');
  assert.equal(await page.locator('#rs-run-agent').innerText(),'');
  assert.match(await page.locator('.work-result').first().innerText(),/renderização ficou/);
  assert.equal(await page.locator('.work-caption').innerText(),'Aviso do Reversa');
  assert.equal(await page.locator('.work-report').count(),0);
  for(const [section,selector] of [['Tarefas','.tasks-now'],['Documentação','[data-document-actions]'],['Casa de máquinas','.cm-foot']]){
    await tab(section);
    assert((await page.locator(selector).first().innerText()).includes(status));
    if(section==='Tarefas')assert.doesNotMatch(await page.locator('.tasks-now').innerText(),/Conferindo a aparência/);
  }
  await button('Ver etapa atual').click();
  assert.equal(await page.evaluate(()=>window.calls.length),transmissionCount);
  assert(await button('Escolher outro trabalho').isEnabled());
  await tab('Documentação');
  await emit('busy',{scope:'session'});
  await emit('step', { id:'scout', agent:'reversa-scout', title:'Inventariar módulos', detail:'Lendo código de reservas.' });
  assert.match(await page.locator('.rail-project[aria-current]').getAttribute('aria-label'),/Inventariar módulos · Em andamento/);
  assert(await page.locator('[data-document-actions]').isHidden());
  await tab('Trabalho');
  assert.equal(await page.locator('#rr-title').innerText(),'Inventariar módulos');
  assert(await button('Escolher outro trabalho').isDisabled());
  await emit('task', { id:'low', kind:'bug', path:'standard', title:'Revisar etiqueta', priority:'P2', bugId:'BUG-0002' });
  await emit('task', { id:'top', kind:'bug', path:'standard', title:'Corrigir reserva duplicada', priority:'P0', bugId:'BUG-0003' });
  await emit('task', { id:'middle', kind:'bug', path:'standard', title:'Revisar horário', priority:'P1', bugId:'BUG-0004' });
  await tab('Tarefas');
  assert.match(await page.locator('.tasks-now').innerText(),/Documentar projeto/);
  const pending = page.locator('.pending-items>li');
  const labels = (await pending.allInnerTexts()).map(label => label.split('\n')[0]).join('|');
  assert.match(labels,/Corrigir reserva duplicada.*Revisar horário.*Revisar etiqueta/);
  assert.equal(await button('Iniciar tarefa',page.locator('.tasks-pending')).count(),0);
  await tab('Casa de máquinas');
  assert.match(await page.locator('.cm-task').innerText(),/Documentar projeto/);
  assert(await page.locator('.cm-board [data-agent="reversa-scout"]').isVisible());
  await button('Todos os agentes').click();
  const search=page.getByLabel('Buscar agente por nome ou função');
  await search.fill('scout');
  await emit('progress',{progress:{total:18,stage:5}});
  assert.match(await page.locator('.cm-foot').first().innerText(),/18% no total/);
  assert(await search.evaluate(field=>field===document.activeElement));
  await emit('message',{phase:'commentary',text:'Conferindo módulos.'});
  assert(await search.evaluate(field=>field===document.activeElement));
  assert.equal(await search.inputValue(),'scout');
  await tab('Trabalho');
  await emit('checkpoint',{scope:'work',title:'Inventário salvo',reference:'.reversa/state.json#checkpoints.scout'});
  await emit('paused',{scope:'work',title:'Documentação guardada',detail:'Inventário gravado, escavação pendente.'});
  assert(await button('Escolher outro trabalho').isDisabled());
  await emit('idle',{scope:'session'});
  await button('Escolher outro trabalho').click();
  await tab('Tarefas');
  const pendingFix=page.locator('[data-record]').filter({hasText:'Corrigir reserva duplicada'}).first();
  if(!(await pendingFix.evaluate(node=>node.open)))await pendingFix.locator('summary').click();
  await pendingFix.getByRole('button',{name:/Iniciar tarefa|Continuar tarefa/}).first().click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).entry.skill),'reversa-debugger-fix');
  assert.deepEqual(await page.evaluate(()=>window.calls.at(-1).entry.args),['BUG-0003']);
  await emit('busy',{scope:'session'});
  await emit('step',{id:'fix',agent:'reversa-debugger-fix',title:'Conferir a regra da reserva'});
  await emit('activity',{id:'test',agent:'reversa-reviewer',state:'live',title:'Conferência pedida'});
  await emit('completed',{scope:'work',title:'Reserva corrigida',detail:'Resultado da correção.'});
  assert(await button('Escolher outro trabalho').isDisabled());
  await emit('activity',{id:'test',agent:'reversa-reviewer',state:'done',title:'Conferência concluída'});
  await emit('idle',{scope:'session'});
  assert.equal(await page.locator('#rr-title').innerText(),'Reserva corrigida');
  await tab('Tarefas');
  assert.match(await page.locator('#rr-content').innerText(),/Reserva corrigida/);
  await tab('Trabalho');await button('Escolher outro trabalho').click();await tab('Tarefas');
  const saved=page.locator('[data-record]').filter({hasText:'Documentar projeto'}).filter({hasText:'Para continuar'}).first();
  if(!(await saved.evaluate(node=>node.open)))await saved.locator(':scope > summary').click();
  await saved.getByRole('button',{name:'Continuar tarefa'}).click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).action),'resume');
  assert.equal(await page.evaluate(()=>window.calls.at(-1).previousSession),await page.evaluate(()=>window.calls[0].session));
  await emit('step',{id:'arch',agent:'reversa-archaeologist',title:'Analisar reservas'});
  await tab('Casa de máquinas');
  assert.match(await page.locator('.cm-task').innerText(),/Documentar projeto/);
  assert(await page.locator('.cm-board [data-agent="reversa-scout"]').isVisible());
  assert(await page.locator('.cm-board [data-agent="reversa-archaeologist"]').isVisible());
  assert.equal(await page.locator('.cm-board [data-agent="reversa-debugger-fix"]').count(),0);
  await tab('Trabalho');
  const docs=path.join(folder,'_reversa_sdd'),site=path.join(folder,'_reversa_docs');
  await fs.mkdir(docs);await fs.mkdir(site);
  const inventory='# Inventário de AgendaTeste\n\n[Consultar horários](regras.md#hor%C3%A1rios)';
  const rules='# Regras do projeto\n\n[Ir ao resumo](#resumo)\n\n'+
    'Parágrafo de documentação de teste.\n\n'.repeat(50)+'## Horários\n\n## Resumo';
  await fs.writeFile(path.join(docs,'inventory.md'),inventory);
  await fs.writeFile(path.join(docs,'regras.md'),rules);
  await fs.writeFile(path.join(site,'index.html'),'<html lang="pt-BR"><title>Site teste</title><h1>Documentação do AgendaTeste</h1><!--'+
    ' '.repeat(1024 * 1024)+'--></html>');
  await emit('completed',{scope:'work',title:'Documentação concluída',documented:true,
    attention:'suggestion',interaction:{type:'command',command:'CONTINUAR'},
    documents:{'_reversa_sdd/inventory.md':inventory,'_reversa_sdd/regras.md':rules}});
  await emit('idle',{scope:'session'});
  await tab('Documentação');
  await page.getByRole('heading',{name:'Inventário de AgendaTeste',exact:true}).waitFor();
  await page.getByRole('link',{name:'Consultar horários'}).click();
  await page.waitForFunction(()=>{
    const heading=document.querySelector('[data-doc-anchor="horários"]');
    const shell=document.querySelector('.shell-main').getBoundingClientRect();
    return heading && heading.getBoundingClientRect().top<shell.bottom;
  });
  await page.getByRole('link',{name:'Ir ao resumo'}).click();
  await page.waitForFunction(()=>document.activeElement.dataset.docAnchor==='resumo');
  assert.equal(await button('Aplicar na pasta do projeto').count(),0);
  assert.equal(await page.evaluate(()=>Object.hasOwn(window.reversaDesktop,'docs-copy')),false);
  await page.getByText('Onde está salvo',{exact:true}).click();
  assert(await page.getByText(docs,{exact:true}).isVisible());
  assert.equal(await fs.readFile(path.join(docs,'inventory.md'),'utf8'),inventory);
  assert.equal(await fs.readFile(path.join(docs,'regras.md'),'utf8'),rules);
  assert.deepEqual((await fs.readdir(docs)).sort(),['inventory.md','regras.md']);
  await assert.rejects(fs.stat(path.join(folder,'Documentação ReversaShip')),{code:'ENOENT'});
  await assert.rejects(fs.stat(path.join(w.data,'Documentação')),{code:'ENOENT'});
  const viewer=w.electron.waitForEvent('window');
  await button('Abrir versão visual').click();
  const web=await viewer;
  await web.getByRole('heading',{name:'Documentação do AgendaTeste'}).waitFor();
  await web.close();
  const owner=await page.evaluate(()=>window.calls.findLast(call=>call.action==='resume').session);
  await tab('Trabalho');
  await button('Escolher outro trabalho').click();
  await tab('Tarefas');
  assert.equal(await page.locator('.pending-items [data-record]').filter({hasText:'Documentação concluída'}).count(),0);
  const suggestion=page.locator('[data-record]').filter({hasText:'Próxima etapa sugerida'});
  if(!await suggestion.evaluate(node=>node.open))await suggestion.locator(':scope > summary').click();
  const beforeReopen=await page.evaluate(()=>window.calls.length);
  await button('Ver próxima etapa',suggestion).click();
  assert.deepEqual(await page.evaluate(i=>window.calls.slice(i).map(c=>[c.action,c.session]),beforeReopen),[['reconnect',owner]]);
  await emit('idle',{scope:'session'});
  assert(await button('Continuar',page.locator('.work-response')).isEnabled());
  assert.equal(await page.evaluate(()=>window.calls.length),beforeReopen+1);
  await button('Escolher outro trabalho').click();
  await tab('Documentação');
  await button('Preparar atualização do site').click();
  await page.locator('#rr-content .rr-primary:visible').first().click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).entry.skill),'reversa-docs');
  await emit('busy',{scope:'session'});
  await emit('completed',{scope:'work',title:'Site publicado localmente',detail:'Índice disponível.'});
  await emit('idle',{scope:'session'});
  const siteOwner=await page.evaluate(()=>window.calls.at(-1).project);
  const notifySite=()=>w.electron.evaluate(({BrowserWindow},project)=>{
    BrowserWindow.getAllWindows()[0].webContents.send('reversaship:event',{kind:'project-updated',project});
  },siteOwner);
  const index=path.join(site,'index.html'),pendingIndex=path.join(site,'preparando.html');
  await fs.rename(index,pendingIndex);
  await notifySite();await button('Abrir site da documentação').waitFor({state:'hidden'});
  await fs.rename(pendingIndex,index);
  await notifySite();await button('Abrir site da documentação').waitFor();
  for(const origin of ['Trabalho','Tarefas']){
    await tab(origin);
    if(origin==='Tarefas'){
      const history=page.locator('details.task-section[aria-label="Histórico e resultados"]');
      assert.equal(await history.evaluate(section=>section.open),false);
      await history.locator(':scope > summary').click();
      const siteTask=history.locator('[data-record]').filter({hasText:'Site publicado localmente'}).first();
      if(!await siteTask.evaluate(row=>row.open))await siteTask.locator(':scope > summary').click();
    }
    const opened=w.electron.waitForEvent('window',{timeout:5000});
    await button('Abrir site da documentação').click();
    const local=await opened;
    await local.getByRole('heading',{name:'Documentação do AgendaTeste'}).waitFor();
    await local.close();
    assert.equal(await page.locator('#rs-nav [aria-current]').innerText(),origin);
  }
  const main = await w.electron.browserWindow(page);
  await main.evaluate(win => { if (win.isMaximized()) win.unmaximize(); win.setSize(730,590); });
  await page.waitForFunction(()=>window.innerWidth<=730);
  await tab('Casa de máquinas');
  await button('Modelo do projeto').click();
  const modelDialog=page.getByRole('dialog',{name:'Modelo do projeto',exact:true});
  await modelDialog.waitFor();
  assert(await modelDialog.evaluate(node=>{
    const bounds=node.getBoundingClientRect();
    return bounds.left>=0 && bounds.right<=innerWidth && bounds.top>=0 && bounds.bottom<=innerHeight;
  }));
  await button('Fechar',modelDialog).click();
  await button('Contas conectadas').click();
  await button('Vincular conta GitHub').waitFor();
  assert.equal(await page.locator('.account-roadmap li').filter({hasText:'OpenRouter'}).count(),0);
  await button('Vincular conta de IA').click();
  assert.deepEqual(await page.getByLabel('Provedor',{exact:true}).locator('option').allTextContents(),['OpenAI','OpenRouter','Claude']);
  await page.getByLabel('Provedor',{exact:true}).selectOption('anthropic');
  const warning='Usa a cota da API da Anthropic e pode gerar cobrança. Não usa a assinatura Claude.';
  assert.equal(await page.getByText(warning,{exact:true}).count(),1);
  assert.equal(await page.locator('#rs-anthropic-key').getAttribute('type'),'password');
  await button('Cancelar').click();
  assert.equal(await button('Iniciar projeto').count(),1);
  await button('Iniciar projeto',page.locator('.shell-rail')).click();
  await button('Varredura de projetos').waitFor();
  await button('Produção por SSH',page.locator('#rs-nav')).click();
  await page.getByLabel('Servidor ou apelido SSH').waitFor();
  await page.getByLabel('Chave privada SSH (opcional)',{exact:true}).waitFor();
  assert.deepEqual(w.errors,[]);
});

test('permissão local respeita a recusa, a reabertura e mudanças feitas fora da janela', async t=>{
  const w=await windowFor(t,'Anterior');
  const {page,button,projects}=w;
  const shot=async name=>{
    if(process.env.REVERSASHIP_EDITS_SHOTS)await page.screenshot({path:path.join(process.env.REVERSASHIP_EDITS_SHOTS,name+'.png')});
  };
  await button('Iniciar projeto',page.locator('.shell-rail')).click();
  await button('Criar um projeto novo').click();
  await page.getByLabel('Nome do app',{exact:true}).fill('SomentePlano');
  const check=page.getByRole('checkbox',{name:/Permitir que o Reversa/});
  await shot('criacao');
  await check.uncheck();
  await button('Criar projeto').evaluate(button=>{button.click();button.click()});
  const github=page.getByRole('dialog',{name:'GitHub do projeto'});
  await github.waitFor();
  const file=path.join(projects,'SomentePlano','.reversa','reversa-config.json');
  assert.equal(JSON.parse(await fs.readFile(file)).allowLegacyEdits,false);
  await button('Salvar',github).click();
  await button('Fechar',page.getByRole('dialog',{name:'Modelo do projeto'})).click();
  await button('Ambiente e produção').click();
  await button('Permissão de edição').click();
  const modal=page.getByRole('dialog',{name:'Permissão de edição'});
  const mode=modal.getByRole('combobox');
  assert.equal(await mode.inputValue(),'blocked');
  await mode.selectOption('project');
  const newer={version:1,allowLegacyEdits:true,allowedPaths:['app/**'],outputFolder:'doc'};
  await fs.writeFile(file,JSON.stringify(newer));
  await button('Salvar permissão').click();
  await modal.getByText(/mudou desde a abertura/).waitFor();
  assert.deepEqual(JSON.parse(await fs.readFile(file)),newer);
  await button('Reler configuração').click();
  await modal.getByRole('textbox').waitFor();
  assert.equal(await mode.inputValue(),'limited');
  await fs.mkdir(path.join(projects,'SomentePlano','test'));
  await w.electron.evaluate(({dialog},folders)=>{
    dialog.showOpenDialog=async()=>({canceled:false,filePaths:[folders.shift()]});
  },[path.join(projects,'Anterior'),path.join(projects,'SomentePlano','test')]);
  await button('Adicionar pasta…').click();
  await modal.getByText(/Escolha uma subpasta deste projeto/).waitFor();
  assert.equal(await modal.getByRole('textbox').inputValue(),'app/**');
  await button('Reler configuração').click();
  await button('Adicionar pasta…').click();
  await page.waitForFunction(()=>document.querySelector('dialog textarea')?.value==='app/**\ntest/**');
  await shot('permissao');
  await button('Salvar permissão').click();
  await modal.waitFor({state:'hidden'});
  const next=await w.reopen();
  await next.button('Abrir SomentePlano').click();
  await next.button('Ambiente e produção').click();
  await next.button('Permissão de edição').click();
  const paths=next.page.getByRole('dialog',{name:'Permissão de edição'}).getByRole('textbox');
  assert.equal(await paths.inputValue(),'app/**\ntest/**');
  assert.deepEqual(JSON.parse(await fs.readFile(file)),{...newer,allowedPaths:['app/**','test/**']});
  await assert.rejects(fs.stat(path.join(projects,'Anterior','.reversa','reversa-config.json')),{code:'ENOENT'});
  assert.deepEqual(w.errors,[]);
});

test('falhas de gravação e de exibição permitem recuperar o formulário sem repetir a criação', async t=>{
  const {page,button,electron,projects,errors,data}=await windowFor(t,'Replica');
  await button('Iniciar projeto',page.locator('.shell-rail')).click();
  await button('Criar um projeto novo').click();
  await electron.evaluate(()=>{
    const fs=process.getBuiltinModule('node:fs/promises'),rename=fs.rename;
    globalThis.restoreStorage=()=>{fs.rename=rename};
    fs.rename=async (source,destination)=>{
      if(destination.endsWith('workspace.json'))throw Object.assign(Error('Sem espaço de teste'),{code:'ENOSPC'});
      return rename(source,destination);
    };
  });
  const input=page.getByLabel('Nome do app',{exact:true});
  await input.fill('Rascunho');
  await button('Tentar salvar novamente').waitFor();
  assert.equal(await input.inputValue(),'Rascunho');
  await button('Criar projeto').click();
  await page.locator('.entry-error').filter({hasText:'Não há espaço disponível no disco'}).waitFor();
  await assert.rejects(fs.stat(path.join(projects,'Rascunho')),{code:'ENOENT'});
  assert.equal(await input.inputValue(),'Rascunho');
  // Exercise a manual retry while storage is unavailable. A scheduled save may
  // succeed immediately after storage recovers and remove the button itself.
  await button('Tentar salvar novamente').click();
  await electron.evaluate(()=>globalThis.restoreStorage());
  await page.evaluate(()=>document.querySelector('#rs-save-warning button')?.click());
  await button('Tentar salvar novamente').waitFor({state:'hidden'});
  const persisted=JSON.parse(await fs.readFile(path.join(data,'workspace.json'),'utf8'));
  assert.equal(persisted.view.formDrafts.Criar['Nome do app'],'Rascunho');
  await page.evaluate(()=>{
    const node=document.querySelector('#rr-content');
    node.replaceChildren=()=>{delete node.replaceChildren;throw Error('Falha de teste da tela')};
  });
  await button('Iniciar projeto',page.locator('.shell-rail')).click();
  await button('Exibir novamente').click();
  await button('Criar um projeto novo').click();
  assert.equal(await input.inputValue(),'Rascunho');
  await assert.rejects(fs.stat(path.join(projects,'Rascunho')),{code:'ENOENT'});
  assert.deepEqual(errors,[]);
});

test('reabre a janela após a queda do renderizador e recupera a tarefa sem dispará-la', {timeout:35000}, async t => {
  const {electron,page,button,tab,data}=await windowFor(t,'Retorno');
  await button('Iniciar projeto',page.locator('.shell-rail')).click();
  await button('Criar um projeto novo').click();
  await page.getByLabel('Nome do app',{exact:true}).fill('RetornoNovo');
  await button('Criar projeto').click();
  const github=page.getByRole('dialog',{name:'GitHub do projeto'});
  await button('Salvar',github).click();
  await button('Fechar',page.getByRole('dialog',{name:'Modelo do projeto'})).click();
  await tab('Tarefas');
  await page.locator('[data-record]').filter({hasText:'Criar um projeto novo'}).waitFor();
  const recovered=await electron.evaluate(async ({BrowserWindow,dialog})=>{
    const wc=BrowserWindow.getAllWindows()[0].webContents;
    const original=dialog.showMessageBox, prompts=[];
    dialog.showMessageBox=async (_,options)=>{prompts.push(options.buttons[0]);return {response:0}};
    try {
      await new Promise((resolve,reject)=>{
        const stop=setTimeout(()=>reject(Error('A janela não recarregou')),12000);
        wc.once('did-finish-load',()=>{clearTimeout(stop);resolve()});
        wc.forcefullyCrashRenderer();
      });
      for(let i=0;i<80;i++){
        const restored=await wc.executeJavaScript(`(() => {
          const item=[...document.querySelectorAll('[data-project-id]')].find(el=>el.innerText.includes('RetornoNovo'));
          if(!item)return;
          item.click();
          document.querySelectorAll('#rs-nav button')[1]?.click();
          return [...document.querySelectorAll('[data-record]')].map(el=>el.innerText);
        })()`);
        if(restored?.length)return {prompts,restored};
        await new Promise(resolve=>setTimeout(resolve,75));
      }
      throw Error('A tarefa não voltou após a queda');
    } finally { dialog.showMessageBox=original; }
  });
  assert.deepEqual(recovered.prompts,['Reabrir tela']);
  assert.equal(recovered.restored.filter(v=>v.includes('Criar um projeto novo')&&v.includes('Pendente')).length,1);
  assert.equal(Object.keys(JSON.parse(await fs.readFile(path.join(data,'workspace.json'),'utf8')).sessions||{}).length,0);
});

test('cria a pasta, oferece GitHub e guarda a tarefa se a escolha do modelo for cancelada', { timeout: 45000 }, async t => {
  const { page, button, tab, projects, errors } = await windowFor(t,'AgendaExistente');
  await button('Iniciar projeto',page.locator('.shell-rail')).click();
  await button('Criar um projeto novo').click();
  await page.getByLabel('Nome do app',{exact:true}).fill('AgendaNova');
  const target=page.getByLabel('Criar a pasta do projeto em',{exact:true});
  assert.equal(await target.inputValue(),projects);
  assert.equal(await page.getByRole('checkbox',{name:/Permitir que o Reversa/}).isChecked(),true);
  await button('Criar projeto').click();
  const github=page.getByRole('dialog',{name:'GitHub do projeto',exact:true});
  await github.waitFor();
  assert((await fs.stat(path.join(projects,'AgendaNova'))).isDirectory());
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(projects,'AgendaNova','.reversa','reversa-config.json'))),
    {version:1,allowLegacyEdits:true,allowedPaths:[]});
  await github.getByLabel('Conta GitHub',{exact:true}).selectOption({label:'Escolher depois'});
  await button('Salvar',github).click();
  const models=page.getByRole('dialog',{name:'Modelo do projeto',exact:true});
  await models.waitFor();
  await button('Fechar',models).click();
  await tab('Tarefas');
  const task=page.locator('[data-record]').filter({hasText:'Criar um projeto novo'});
  await task.waitFor();
  assert.match(await task.innerText(), /Pendente/);
  assert.equal(await page.evaluate(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    return view.projects[view.id].pendingDesktopStart;
  }),undefined);
  assert.deepEqual(errors,[]);
});

test('atualiza documentos e tarefas quando os arquivos mudam entre visitas ao projeto', { timeout:45000 }, async t=>{
  const original=await windowFor(t,'AgendaArquivos');
  let { page, button, tab }=original;
  const { folder, errors }=original;
  const docs=path.join(folder,'_reversa_sdd'), bug=path.join(folder,'_reversa_bugs','app','bugs','agenda');
  await fs.mkdir(path.join(folder,'.reversa'));
  await fs.writeFile(path.join(folder,'.reversa','state.json'),JSON.stringify({
    completed:['reconhecimento','escavacao','interpretacao','geracao','revisao'],pending:[]
  }));
  await fs.mkdir(docs);
  await fs.mkdir(bug,{recursive:true});
  const document=path.join(docs,'inventory.md'), record=path.join(bug,'bug.md');
  const body='---\nid: BUG-001\ntitle: Rever agenda\nstatus: open\npriority: P1\n---\n';
  await fs.writeFile(document,'# Inventário local da agenda');
  await fs.writeFile(record,body);
  await button('Abrir AgendaArquivos').click();
  await tab('Documentação');
  const title=page.getByRole('heading',{name:'Inventário local da agenda'});
  await title.waitFor();
  await page.evaluate(()=>window.reversaDesktop['save-view'](JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname))));
  ({ page, button, tab }=await original.reopen(async()=>{
    await fs.unlink(document);
    await fs.unlink(record);
  }));
  await page.getByRole('heading',{name:'Documentos do projeto'}).waitFor();
  await page.getByText('Ainda não há documentos disponíveis para consulta neste projeto.',{exact:true}).waitFor();
  assert.equal(await page.getByRole('heading',{name:'Inventário local da agenda'}).count(),0);
  await tab('Tarefas');
  const task=page.locator('[data-record]').filter({hasText:'Rever agenda'});
  if(!(await task.evaluate(node=>node.open)))await task.locator('summary').click();
  await task.getByText('O arquivo de origem da tarefa está indisponível.').waitFor();
  assert.equal(await task.getByRole('button',{name:'Iniciar tarefa'}).count(),0);
  await fs.writeFile(record,body);
  await button('Abrir AgendaArquivos').click();
  await task.getByRole('button',{name:'Iniciar tarefa'}).waitFor();
  assert.equal(await task.count(),1);
  assert.deepEqual(errors,[]);
});

test('uma fila sem documentação completa explica o impedimento antes da tentativa',async t=>{
  const {folder,page,tab,button,errors}=await windowFor(t,'FilaSemDocumentacao');
  const base=path.join(folder,'.reversa');
  await fs.mkdir(base);
  await fs.writeFile(path.join(base,'forward-autonomous.json'),JSON.stringify({
    'started-at':'2026-12-10',status:'blocked',queue:[{item:'Agenda',status:'blocked'}]
  }));
  await button('Abrir FilaSemDocumentacao').click();
  await tab('Tarefas');
  const row=page.locator('.pending-items [data-record]');
  await row.locator(':scope > summary').click();
  assert.match(await row.innerText(),/documentação precisa estar completa/i);
  assert.equal(await button('Retomar fila').count(),0);
  await button('Preparar documentação').click();
  await button('Iniciar documentar projeto').waitFor();
  await tab('Tarefas');
  assert.equal(await row.count(),1);
  assert.deepEqual(errors,[]);
});

test('a fila bloqueada retoma o modo automático e mostra o mesmo registro nas abas', {timeout:90000}, async t=>{
  const {page,folder,button,tab,errors}=await windowFor(t,'AgendaFila');
  const base=path.join(folder,'.reversa');
  await fs.mkdir(base);
  const file=path.join(base,'forward-autonomous.json');
  const queue={'started-at':'2026-12-10',status:'blocked',queue:[
    {item:'Calendário',status:'done'},
    {item:'Feriados',status:'blocked',note:'Aguardando configuração'},
    {item:'Agenda semanal',status:'pending'}]};
  const serialized=JSON.stringify(queue);
  await fs.writeFile(path.join(base,'state.json'),JSON.stringify({
    completed:['reconhecimento','escavacao','interpretacao','geracao','revisao'],pending:[]
  }));
  await fs.writeFile(file,serialized);
  await fs.writeFile(path.join(base,'active-ideation.json'),JSON.stringify({
    'session-id':7,'short-name':'horarios','current-stage':'ideacao'
  }));
  const premises=path.join(folder,'_reversa_forward','001-horarios');
  await fs.mkdir(premises,{recursive:true});
  await fs.writeFile(path.join(premises,'questions.md'),'# Premissas adotadas\n\nDomingo sem atendimento.');
  await button('Abrir AgendaFila').click();
  await page.waitForFunction(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    return view.projects[view.id].taskLedger?.some(item=>item.native?.family==='queue');
  });
  await page.evaluate(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    view.revision+=100;
    view.projects[view.id].engine.defaultModel={acct:'fixture',model:'modelo-teste'};
    window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:{privateContent:view}}}}));
    window.calls=[];
    document.querySelector('#rr-sessions').reversaShipSession.connect(view.id,call=>{
      window.calls.push(call);
      if(call.action==='resume')call.report({type:'busy',scope:'session',seq:1,task:call.task});
      return true;
    },{documented:true});
  });
  await tab('Documentação');
  await button('Ler premissas').click();
  const dialog=page.getByRole('dialog');
  assert.match(await dialog.innerText(),/Domingo sem atendimento/);
  await button('Fechar',dialog).click();
  await tab('Tarefas');
  const rows=page.locator('.pending-items [data-record]');
  assert.equal(await rows.count(),3);
  const open=async name=>{
    const row=rows.filter({hasText:name});
    if(!await row.evaluate(node=>node.open))await row.locator(':scope > summary').click();
    return row;
  };
  await button('Marcar como lidas',await open('Revisar premissas')).click();
  assert.equal(await rows.count(),2);
  const idea=await open('Brainstorm');
  assert(await button('Retomar brainstorm',idea).isVisible());
  const batch=await open('Fila automática de funções');
  assert.match(await batch.innerText(),/Calendário[\s\S]*Feriados[\s\S]*Aguardando configuração[\s\S]*Agenda semanal/);
  if(process.env.REVERSASHIP_TEST_QUEUE_SCREENSHOT)await page.screenshot({path:process.env.REVERSASHIP_TEST_QUEUE_SCREENSHOT});
  assert.equal(await page.evaluate(()=>window.calls.length),0);
  await button('Retomar fila',batch).click();
  assert.deepEqual(await page.evaluate(()=>window.calls.map(c=>[c.action,c.entry.skill,c.options])),
    [['resume','reversa-forward-autonomous',{mode:'auto'}]]);
  assert.equal(await page.locator('.work-checkpoint li').count(),3);
  assert(await button('Escolher outro trabalho').isDisabled());
  await tab('Casa de máquinas');
  assert.equal(await page.locator('.cm-task .work-checkpoint li').count(),3);
  await tab('Tarefas');
  assert.equal(await page.locator('.tasks-now .work-checkpoint li').count(),3);
  assert.equal(await button('Retomar brainstorm').count(),0);
  assert.equal(await rows.count(),1);
  const detail='Fila bloqueada pela política allowedPaths.\n\n1. **Retomar até o sync.** Inclua o arquivo em allowedPaths e me avise.\n2. **Limitar ao planejamento.** Confirme o encerramento no to-do.';
  const {interaction}=interpret({kind:'question',text:detail},{skill:'reversa-forward-autonomous'});
  assert.equal(interaction.groups[0].options.length,2);
  assert(interaction.requireContext);
  await page.evaluate(({detail,interaction})=>{
    const {report,task}=window.calls[0];
    report({seq:2,type:'question',id:'bloqueio',task,title:'Aguardando liberação',detail,interaction});
    report({seq:3,type:'idle',scope:'session',task});
  },{detail,interaction});
  await tab('Trabalho');
  const choice=page.getByLabel('Como tratar o bloqueio?');
  assert.equal(await choice.inputValue(),'');
  await choice.selectOption('2');
  assert(await button('Confirmar escolha').isDisabled());
  await page.getByLabel(/^Explique ao Reversa/).fill('Encerrar no to-do.');
  await tab('Casa de máquinas');
  await tab('Trabalho');
  assert.equal(await choice.inputValue(),'2');
  assert.equal(await page.evaluate(()=>window.calls.length),1);
  await button('Confirmar escolha').click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'2\nEncerrar no to-do.');
  await verifyConditionalQueue({page,tab,button});
  assert.equal(await fs.readFile(file,'utf8'),serialized);
  assert.deepEqual(errors,[]);
});

async function verifyConditionalQueue({page,tab,button}){
  const detail='A escrita foi recusada. Você pode acrescentar o arquivo em allowedPaths e avisar para eu retomar a fila. Se quiser avançar, pode optar por pular a feature 002. Nesse caso, confirme também se quer incluir formatFieldFlag, que ficou adiada.';
  const batch=require('../desktop/work-records.cjs').queueRecord({
    'started-at':'2026-12-10',status:'blocked',queue:[
      {item:'Revisar rótulo',status:'blocked','feature-dir':'_reversa_forward/002-rotulo'},
      {item:'formatFieldFlag(flag)',status:'pending',note:'Adiado a pedido do usuário.'}]
  });
  const ctx={skill:'reversa-forward-autonomous',batch};
  const result={kind:'question',text:detail};
  const {interaction}=interpret(result,ctx);
  assert.equal(interaction.type,'queueDecision');
  assert.notEqual(interpret(result,{...ctx,batch:null}).interaction?.type,'queueDecision');
  assert.notEqual(interpret({...result,text:detail.replace('002','100')},ctx).interaction?.type,'queueDecision');
  assert.notEqual(interpret({...result,kind:'completed'},ctx).interaction?.type,'queueDecision');
  assert.notEqual(interpret({...result,text:'Exemplo. '+detail},ctx).interaction?.type,'queueDecision');
  await page.evaluate(({detail,interaction,batch})=>{
    const {report,task}=window.calls[0];
    report({seq:4,type:'busy',scope:'session',task});
    report({seq:5,type:'batch',scope:'work',batch,task});
    report({seq:6,type:'question',id:'permission',task,title:'Retomada bloqueada pela política de edição',detail,interaction});
    report({seq:7,type:'idle',scope:'session',task});
  },{detail,interaction,batch});
  const route=page.getByLabel('Como tratar a função 002?');
  const deferred=page.getByLabel('E a função adiada formatFieldFlag?');
  const send=button('Enviar decisão');
  assert.equal(await route.inputValue(),'');
  assert(await deferred.isHidden());
  assert(await send.isDisabled());
  await route.selectOption('skip');
  assert(await deferred.isVisible());
  assert(await send.isDisabled());
  await deferred.selectOption('keep');
  await tab('Tarefas');
  await tab('Trabalho');
  assert.equal(await route.inputValue(),'skip');
  assert.equal(await deferred.inputValue(),'keep');
  assert(await send.isEnabled());
  assert(await button('Escolher outro trabalho').isDisabled());
  await route.selectOption('permission');
  assert(await deferred.isHidden());
  assert(await send.isDisabled());
  await route.selectOption('skip');
  assert.equal(await page.evaluate(()=>window.calls.length),2);
  await send.click();
  assert.equal(await page.evaluate(()=>window.calls.at(-1).value.answer),'Pule a função 002. Mantenha formatFieldFlag adiada.');
}

async function interruptedQuestion(t){
  const original=await windowFor(t,'AgendaConversa',['ProjetoParalelo']);
  const { page, button, data }=original;
  await button('Abrir AgendaConversa').click();
  await page.waitForFunction(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    return typeof view?.projects[view.id]?.sessionDocumented==='boolean';
  });
  await page.evaluate(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    view.revision+=100;
    view.projects[view.id].engine.defaultModel={acct:'fixture',model:'modelo-teste'};
    window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:{privateContent:view}}}}));
    document.querySelector('#rr-sessions').reversaShipSession.connect(view.id,call=>{
      if(call.action==='start'){
        call.report({seq:1,type:'busy',scope:'session',task:call.task});
        call.report({seq:2,type:'question',id:'nome',task:call.task,title:'Qual é o nome?'});
      }
      return true;
    });
  });
  await button('Documentar projeto').click();
  await button('Iniciar documentar projeto').click();
  await page.getByLabel('Sua resposta',{exact:true}).fill('Agenda Azul');
  await button('Abrir ProjetoParalelo').click();
  assert.equal(await button('Enviar resposta').count(),0);
  await button(/^Abrir AgendaConversa(?: ·|$)/).click();
  assert.equal(await page.getByLabel('Sua resposta',{exact:true}).inputValue(),'Agenda Azul');
  const snapshot=await page.evaluate(async()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    await window.reversaDesktop['save-view'](view);
    return view;
  });
  const { journey:run }=snapshot.projects[snapshot.id];
  return {original,page,button,data,snapshot,run};
}

test('a entrega com perguntas pendentes continua entre as quatro abas e conserva o rascunho', {timeout:120000}, async t=>{
  const {original,page,button,data,snapshot,run}=await interruptedQuestion(t);
  await original.tab('Tarefas');
  assert.match(await page.locator('.tasks-now').innerText(),/Documentar projeto/);
  const req=page.locator('.pending-items [data-record]').filter({hasText:'Qual é o nome?'});
  assert.equal(await req.count(),1);
  if(!await req.evaluate(n=>n.open))await req.locator(':scope > summary').click();
  await button('Responder em Trabalho',req).click();
  assert.equal(await page.getByLabel('Sua resposta',{exact:true}).inputValue(),'Agenda Azul');
  const reopened=await original.reopen(async()=>{
    const file=path.join(data,'workspace.json');
    const saved=JSON.parse(await fs.readFile(file,'utf8'));
    const folder=original.folder;
    await fs.mkdir(path.join(folder,'.reversa'),{recursive:true});
    await fs.mkdir(path.join(folder,'_reversa_sdd'),{recursive:true});
    await fs.writeFile(path.join(folder,'.reversa/state.json'),JSON.stringify({answer_mode:'file',completed:['reconhecimento','escavacao','interpretacao','geracao','revisao'],pending:[]}));
    const body=['Nome','Horários','Identidade','Feriados'].map((name,i)=>[
      '## Q-00'+(i+1)+' '+name,'',i===2?'🟢 **CONFIRMADO**':'Qual a regra?', '',
      '**Resposta:** '+(i===2?'Regra preservada.':'<!-- preencha aqui -->'),''
    ].join('\n')).join('\n');
    await fs.writeFile(path.join(folder,'_reversa_sdd/questions.md'),body);
    saved.view.revision+=100;
    saved.view.projects[snapshot.id].journey.sendingInteraction='Salvando respostas…';
    saved.sessions[run.token]={token:run.token,task:run.id,project:snapshot.id,providerSession:'lab-abc',running:false,skill:'reversa-autonomous',sequence:4,
      answers:[run.request],answerReceipts:[{id:run.request,question:'nome',value:{answer:'Agenda Azul'}}],
      events:[
        {seq:1,type:'busy',scope:'session',task:run.id},
        {seq:2,type:'question',id:'nome',task:run.id,title:'Qual é o nome?'},
        {seq:3,type:'completed',scope:'work',task:run.id,title:'Documentação concluída',detail:'Três pendências na documentação.',documents:{'_reversa_sdd/questions.md':body}},
        {seq:4,type:'idle',scope:'session',task:run.id}
      ]};
    await fs.writeFile(file,JSON.stringify(saved));
  });
  const p=reopened.page, b=reopened.button;
  const panel=p.getByRole('region',{name:'Perguntas da documentação'});
  await panel.waitFor();
  const report=p.locator('#rr-content > .work-report');
  assert(await report.locator('summary').isVisible());
  assert.equal(await report.evaluate(el=>el.open),false);
  assert.equal(await p.locator('.work-report ~ .work-panel .work-review-form').count(),1);
  assert.equal(await panel.locator('.work-panel-status').innerText(),'3 pendentes');
  assert.equal(await p.locator('#rr-title').innerText(),'Documentação com perguntas em aberto');
  assert.equal(await panel.getByRole('textbox').count(),3);
  await panel.getByRole('textbox',{name:/Q-001/}).fill('Rascunho isolado');
  assert(await b('Enviar 1 resposta').isEnabled());
  await report.locator('summary').click();
  assert.equal(await report.locator('h4').innerText(),'Documentação concluída');
  assert.equal(await report.locator('article').innerText(),'Três pendências na documentação.');
  await reopened.tab('Tarefas');
  assert.equal(await b('Responder em Trabalho').count(),1);
  assert.doesNotMatch(await p.locator('.work-body').innerText(),/Nenhuma tarefa em andamento/);
  await b('Responder em Trabalho').click();
  assert(await report.locator('article').isVisible());
  await report.locator('summary').click();
  await reopened.tab('Casa de máquinas');
  const pendingReview=p.getByRole('region',{name:'Revisão de documentação pendente'});
  await pendingReview.getByText('3 perguntas aguardando resposta',{exact:true}).waitFor();
  assert.doesNotMatch(await p.getByRole('complementary',{name:'Tarefas e etapas'}).innerText(),/Documentar projeto|3 perguntas/);
  assert.doesNotMatch(await p.locator('.cm-mode').innerText(),/Histórico da tarefa/);
  await b('Responder em Trabalho',pendingReview).click();
  assert.equal(await panel.getByRole('textbox',{name:/Q-001/}).inputValue(),'Rascunho isolado');
  await reopened.tab('Documentação');
  await b('Responder em Trabalho').click();
  assert.equal(await report.evaluate(el=>el.open),false);
  assert.equal(await panel.getByRole('textbox',{name:/Q-001/}).inputValue(),'Rascunho isolado');
  await b('Escolher outro trabalho').click();
  await reopened.tab('Tarefas');
  const row=p.locator('[data-record]').filter({hasText:'Documentação concluída'}).first();
  await row.waitFor();
  if(!await row.evaluate(n=>n.open))await row.locator(':scope > summary').click();
  assert.match(await row.innerText(),/3 perguntas aguardando resposta/);
  assert.doesNotMatch(await row.locator(':scope > summary').innerText(),/Documentação concluída/);
  assert.equal(await row.locator('.work-report .report-original').textContent(),'Documentação concluída');
  assert.equal(await p.locator('.pending-items [data-record]').count(),1);
  assert.equal(await p.locator('.pending-items [data-record] > summary > strong').filter({hasText:'Qual é o nome?'}).count(),0);
  await b('Responder perguntas da documentação',row).click();
  await panel.waitFor();
  assert.equal(await panel.getByRole('textbox').count(),3);
  assert.equal(await panel.getByRole('textbox',{name:/Q-001/}).inputValue(),'Rascunho isolado');
  assert.equal(await panel.getByRole('textbox',{name:/Q-003/}).count(),0);
  const resumed=await p.evaluate(()=>{const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));return view.projects[view.id].journey});
  assert.equal(resumed.token,run.token);
  assert.equal(resumed.id,run.id);
  const questions=path.join(original.folder,'_reversa_sdd','questions.md');
  const pending=await fs.readFile(questions,'utf8');
  await fs.writeFile(questions,pending.replace('<!-- preencha aqui -->','Nome confirmado pela equipe.'));
  await b('Atualizar perguntas').click();
  await panel.getByText('2 pendentes · 1 aguardando revisão').waitFor();
  assert.match(await panel.locator('.work-saved-answers').innerText(),/Q-001/);
  assert(await b('Revisar respostas salvas').isEnabled());
  await panel.getByRole('textbox',{name:/Q-002/}).fill('Atendimento pela manhã');
  assert(await b('Enviar 1 resposta').isEnabled());
  await fs.writeFile(questions,pending.replaceAll('<!-- preencha aqui -->','Decisão salva.'));
  await b('Atualizar perguntas').click();
  await p.getByRole('heading',{name:'Respostas aguardando revisão'}).waitFor();
  assert.equal(await panel.getByRole('textbox').count(),0);
  assert(await b('Revisar respostas salvas').isEnabled());
  for(const name of ['Tarefas','Documentação','Casa de máquinas']){
    await reopened.tab(name);
    await b('Revisar em Trabalho').click();
    await panel.waitFor();
  }
  assert.deepEqual(reopened.errors,[]);
});

async function savedRequest(t,authenticated=false,withoutDefault=false){
  const {original,data,snapshot,run}=await interruptedQuestion(t);
  const id='00000000-0000-4000-8000-000000000023', file=path.join(data,'workspace.json');
  const w=await original.reopen(async()=>{
    const saved=JSON.parse(await fs.readFile(file,'utf8'));
    const current=saved.view.projects[snapshot.id].journey;
    saved.view.revision+=100;
    current.current={type:'waiting',title:'Mensagem enviada',fields:[]};delete current.request;
    if(withoutDefault)saved.view.projects[snapshot.id].engine.defaultModel=null;
    saved.accounts={fixture:{name:'Laboratório',provider:'openai',type:'ai',id:'fixture',identity:'teste@example.invalid',...(authenticated?{profileId:'00000000-0000-4000-8000-000000000095'}:{})}};
    saved.sessions[run.token]={token:run.token,task:run.id,project:snapshot.id,providerSession:id,dispatched:true,
      entry:{type:'custom'},version:'1.3.7',turns:1,answers:[],checkpoints:[],turnLog:[{number:1,source:{turnId:'00000000-0000-4000-8000-000000000027'}}],
      settings:{acct:'fixture',model:'teste'},running:false,sequence:7,retryInput:{text:'Somente uma simulação.'},
      messages:['msg-lab'],events:[
        {seq:3,type:'completed',scope:'work',task:run.id,title:'Revisão feita',at:100},
        {seq:4,type:'idle',scope:'session',task:run.id},
        {seq:5,type:'busy',scope:'session',task:run.id,at:200000},
        {seq:6,type:'failed',scope:'work',task:run.id,title:'Sessão interrompida',detail:'thread '+id+' already has an active writer'},
        {seq:7,type:'idle',scope:'session',task:run.id}
      ]};
    await fs.writeFile(file,JSON.stringify(saved));
  });
  await w.button('Retomar pedido').waitFor();
  await w.electron.evaluate(({app,shell},{folder,authenticated,id})=>{
    if(!app.getPath('userData').includes('rs-desktop-test-'))throw Error('Perfil não isolado');
    const load=process.getBuiltinModule('node:module').createRequire(app.getAppPath()+'/package.json');
    const {driverFor}=load('./desktop/providers.cjs');
    const {Recovery}=load('./desktop/session-recovery.cjs');
    const status=globalThis.fakeAccount={authenticated,browser:0,starts:0,sent:[],cancellations:0};
    const original=Recovery.prototype.verify;
    Recovery.prototype.verify=function(...args){
      this.read=async()=>({thread:{id,cwd:folder,status:{type:'notLoaded'},originator:'reversaship_desktop'},
       last:{id:'00000000-0000-4000-8000-000000000027',status:'completed',completedAt:100}});
      return original.apply(this,args);
    };
    shell.openExternal=async url=>{
      if(url!=='https://auth.openai.com/laboratorio')throw Error('Endereço inesperado');
      status.browser++;
      if(status.unavailable)throw Error('Sem navegador');
    };
    driverFor.openai.prototype.connect=async function(){
      const rpc=this.rpc={closed:false,onEvent:(method,body)=>this.event(method,body),close(){this.closed=true},
        async call(method,params){
          if(method==='account/read')return {account:status.authenticated?{type:'chatgpt',email:status.other?'outra@example.invalid':'teste@example.invalid'}:null};
          if(method==='account/login/start'){
            status.starts++;
            const loginId='simulacao-'+status.starts;
            globalThis.callback=(success,stale)=>{
              if(success&&!stale)status.authenticated=true;
              rpc.onEvent('account/login/completed',{loginId:stale?'antigo':loginId,success});
            };
            return {loginId,authUrl:'https://auth.openai.com/laboratorio'};
          }
          if(method==='account/login/cancel'){status.cancellations++;return {}}
          if(method==='windowsSandbox/readiness')return {status:'ready'};
          if(method==='thread/start'){
            status.reviewer=params.approvalsReviewer;
            return {thread:{id:'00000000-0000-4000-8000-000000000096'}};
          }
          if(method==='turn/start'){
            status.sent.push(params.input[0].text);
            const turn={id:'00000000-0000-4000-8000-000000000097',status:'completed',items:[
              {id:'r',type:'agentMessage',phase:'final_answer',text:'Resposta da simulação'}]};
            setTimeout(()=>rpc.onEvent('turn/completed',{threadId:params.threadId,turn}),80);
            return {turn};
          }
          throw Error('Método fora do ensaio');
        }
      };
    };
  },{folder:original.folder,authenticated,id});
  const status=()=>w.electron.evaluate(()=>globalThis.fakeAccount);
  const job=async()=>JSON.parse(await fs.readFile(file,'utf8')).sessions[run.token];
  return {...w,status,job,id};
}

test('Retomar pedido usa a conta da tarefa já autenticada, sem navegador e sem um segundo clique', {timeout:45000},async t=>{
  const w=await savedRequest(t,true);
  await w.page.locator('.recovery-text').getByText('Somente uma simulação.').waitFor();
  assert.deepEqual((await w.status()).sent,[]);
  await w.button('Retomar pedido').click();
  await w.page.getByText('Resposta da simulação',{exact:true}).first().waitFor();
  const status=await w.status();
  assert.equal(status.browser,0);assert.equal(status.starts,0);assert.equal(status.reviewer,'user');
  assert.deepEqual(status.sent,['Somente uma simulação.']);
  assert.equal((await w.job()).sessionHistory[0].source,w.id);
  await w.button('Contas conectadas').click();
  await w.page.getByText('Conectada',{exact:true}).waitFor();
  if(process.env.REVERSASHIP_TEST_ACCOUNT_IMAGE)await w.page.screenshot({path:process.env.REVERSASHIP_TEST_ACCOUNT_IMAGE});
  assert.equal(await w.button('Entrar com ChatGPT').count(),0);
  assert.deepEqual(w.errors,[]);
});

test('login nativo simulado volta ao mesmo pedido e ignora outra confirmação', {timeout:45000},async t=>{
  const w=await savedRequest(t);
  await w.button('Retomar pedido').click();
  await w.page.getByText(/Autorize o login no navegador/).first().waitFor();
  assert(await w.button('Retomar pedido').isDisabled());
  if(process.env.REVERSASHIP_TEST_WAIT_IMAGE)await w.page.screenshot({path:process.env.REVERSASHIP_TEST_WAIT_IMAGE});
  await w.electron.evaluate(()=>globalThis.callback(true,true));
  assert.equal((await w.status()).browser,1);
  assert.equal((await w.status()).sent.length,0);
  await w.electron.evaluate(()=>globalThis.callback(true,false));
  await w.page.getByText('Resposta da simulação',{exact:true}).first().waitFor();
  assert.deepEqual((await w.status()).sent,['Somente uma simulação.']);
  assert.equal((await w.job()).sessionHistory[0].source,w.id);
  await w.button('Contas conectadas').click();
  await w.page.getByText('Conectada',{exact:true}).waitFor();
  assert.equal((await w.status()).starts,1);
  assert.deepEqual(w.errors,[]);
});

test('falha ao abrir o navegador e recusa do login aparecem no pedido sem envio', {timeout:45000},async t=>{
  const w=await savedRequest(t);
  await w.electron.evaluate(()=>{globalThis.fakeAccount.unavailable=true});
  await w.button('Retomar pedido').click();
  await w.page.getByRole('alert').filter({hasText:'abrir o navegador padrão'}).waitFor();
  assert.equal((await w.status()).cancellations,1);
  await w.electron.evaluate(()=>{globalThis.fakeAccount.unavailable=false});
  await w.button('Retomar pedido').click();
  await w.page.getByText(/Autorize o login no navegador/).first().waitFor();
  await w.electron.evaluate(()=>globalThis.callback(false,false));
  await w.page.getByRole('alert').filter({hasText:'login não foi concluído'}).waitFor();
  assert.equal((await w.status()).sent.length,0);
  assert.equal((await w.job()).retryInput.text,'Somente uma simulação.');
  assert.equal((await w.job()).providerSession,w.id);
  assert.deepEqual(w.errors,[]);
});

test('login pela conta troca o botão por Conectada sem iniciar tarefa', {timeout:45000},async t=>{
  const w=await savedRequest(t);
  await w.button('Contas conectadas').click();
  await w.button('Entrar com ChatGPT').click();
  await w.page.getByText(/Aguardando autorização no navegador/).first().waitFor();
  await w.electron.evaluate(()=>globalThis.callback(true,false));
  await w.page.getByText('Conectada',{exact:true}).waitFor();
  if(process.env.REVERSASHIP_TEST_ACCOUNT_IMAGE)await w.page.screenshot({path:process.env.REVERSASHIP_TEST_ACCOUNT_IMAGE});
  assert.equal(await w.button('Entrar com ChatGPT').count(),0);
  assert.equal((await w.status()).browser,1);assert.equal((await w.status()).sent.length,0);
  assert.equal((await w.job()).retryInput.text,'Somente uma simulação.');
  assert.deepEqual(w.errors,[]);
});

test('retomada sem modelo padrão do projeto usa o modelo da tarefa e não abre login', {timeout:45000},async t=>{
  const w=await savedRequest(t,true,true);
  await w.button('Retomar pedido').click();
  await w.page.getByText('Resposta da simulação',{exact:true}).first().waitFor();
  const result=await w.status();
  assert.equal(result.browser,0);assert.deepEqual(result.sent,['Somente uma simulação.']);
  assert.equal((await w.job()).settings.model,'teste');
  assert.deepEqual(w.errors,[]);
});

test('outra identidade no retorno mantém o pedido intacto e não concede a sessão', {timeout:45000},async t=>{
  const w=await savedRequest(t);
  await w.button('Retomar pedido').click();
  await w.page.getByText(/Autorize o login no navegador/).first().waitFor();
  await w.electron.evaluate(()=>{globalThis.fakeAccount.other=true;globalThis.callback(true,false)});
  await w.page.getByRole('alert').filter({hasText:'identidade do ChatGPT é diferente'}).waitFor();
  assert.equal((await w.status()).sent.length,0);
  assert.equal((await w.job()).retryInput.text,'Somente uma simulação.');
  assert.equal((await w.job()).providerSession,w.id);
  assert.deepEqual(w.errors,[]);
});

test('uma mensagem confirmada antes da queda libera a sessão sem pedir reenvio',async t=>{
  const {original,data,snapshot,run}=await interruptedQuestion(t);
  const reopened=await original.reopen(async()=>{
    const file=path.join(data,'workspace.json');
    const saved=JSON.parse(await fs.readFile(file,'utf8'));
    const current=saved.view.projects[snapshot.id].journey;
    saved.view.revision+=100;
    current.current={type:'waiting',title:'Mensagem enviada',fields:[]};
    delete current.request;
    current.pendingMessage={id:'msg-lab',text:'Continue.'};
    saved.sessions[run.token]={token:run.token,task:run.id,project:snapshot.id,providerSession:'lab-abc',running:false,skill:'reversa',sequence:4,
      messages:['msg-lab'],events:[
        {seq:3,type:'completed',scope:'work',task:run.id,title:'Documentação concluída'},
        {seq:4,type:'idle',scope:'session',task:run.id}
      ]};
    await fs.writeFile(file,JSON.stringify(saved));
  });
  await reopened.page.getByRole('heading',{name:'Documentação concluída'}).waitFor();
  await reopened.page.waitForFunction(()=>![...document.querySelectorAll('button')].some(el=>el.textContent==='Reenviar mensagem'));
  assert(await reopened.button('Escolher outro trabalho').isEnabled());
  assert.deepEqual(reopened.errors,[]);
});

test('reabrir a janela confirma a resposta aceita e libera a entrega que chegou durante a interrupção', { timeout:45000 }, async t=>{
  const {original,data,snapshot,run}=await interruptedQuestion(t);
  const reopened=await original.reopen(async()=>{
    const file=path.join(data,'workspace.json');
    const saved=JSON.parse(await fs.readFile(file,'utf8'));
    saved.sessions[run.token]={
      token:run.token,task:run.id,project:snapshot.id,running:false,sequence:4,
      answers:[run.request],answerReceipts:[{id:run.request,question:'nome',value:{answer:'Agenda Azul'}}],
      events:[
        {seq:1,type:'busy',scope:'session',task:run.id},
        {seq:2,type:'question',id:'nome',task:run.id,title:'Qual é o nome?'},
        {seq:3,type:'completed',scope:'work',task:run.id,title:'Documentação concluída'},
        {seq:4,type:'idle',scope:'session',task:run.id}
      ]
    };
    await fs.writeFile(file,JSON.stringify(saved));
  });
  await reopened.page.getByRole('heading',{name:'Documentação concluída'}).waitFor();
  assert.equal(await reopened.button('Enviar resposta').count(),0);
  assert.equal(await reopened.page.getByText('Sua resposta · Agenda Azul',{exact:true}).count(),1);
  await reopened.button('Escolher outro trabalho').click();
  assert.deepEqual(reopened.errors,[]);
});

test('catálogo, interrupção e arquivo na janela real mantêm a tarefa após reiniciar', {
  timeout:140000, skip:process.env.REVERSASHIP_TEST_STOP!=='1'
},async t=>{
  const w=await windowFor(t,'AgendaInterrupcao');
  const {page,button,tab,folder,data}=w;
  await installLocal(folder,'chat');
  await button('Contas conectadas').click();await button('Vincular conta de IA').click();
  await page.getByRole('textbox',{name:'Nome para identificar a conta'}).fill('Ensaio local');
  await button('Conectar conta').click();
  await page.getByText('OpenAI · Ensaio local',{exact:true}).waitFor({timeout:36000});
  await button('Abrir AgendaInterrupcao').click();
  await tab('Casa de máquinas');await button('Modelo do projeto').click();
  const dlg=page.getByRole('dialog');
  await dlg.getByLabel('Conta',{exact:true}).selectOption({label:'OpenAI · Ensaio local'});
  const model=dlg.getByLabel('Modelo',{exact:true});
  const wanted=process.env.REVERSASHIP_TEST_MODEL;
  await model.locator('option[value]:not([value=""])').first().waitFor({state:'attached',timeout:36000});
  await model.selectOption(wanted||{index:1});
  const effort=dlg.getByLabel('Nível de raciocínio',{exact:true});
  if(await effort.locator('option[value="low"]').count())await effort.selectOption('low');
  const speed=dlg.getByLabel('Velocidade',{exact:true});
  await speed.selectOption('default');
  assert.equal(await dlg.getByLabel('Aprovações de operações').inputValue(),'auto_review');
  if(process.env.RS_LAB_SCREEN)await dlg.screenshot({path:path.join(process.env.RS_LAB_SCREEN,'real-model.png')});
  await button('Salvar',dlg).click();
  await tab('Trabalho');await button('Documentar projeto').click();await button('Iniciar documentar projeto').click();
  await button('Interromper trabalho').waitFor({timeout:20000});
  const read=async()=>Object.values(JSON.parse(await fs.readFile(path.join(data,'workspace.json'),'utf8')).sessions)[0];
  const deadline=Date.now()+30000;
  while(!(await read()).dispatched&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,75));
  const job=await read();
  assert(job.providerSession&&job.dispatched);
  assert.equal(job.settings.serviceTier,'default');
  if(wanted)assert.equal(job.settings.model,wanted);
  await button('Interromper trabalho').click();
  await button('Interromper agora').click();
  try{
    await page.getByText(/Codex confirmou a interrupção/).first().waitFor({timeout:15000});
  }catch(error){
    const state=await read();
    throw Error(JSON.stringify({events:state.events.map(e=>e.type),ui:await page.locator('.interrupt-bar,.rr-note').allInnerTexts(),errors:w.errors}),{cause:error});
  }
  await tab('Tarefas');await button('Arquivar trabalho').click();
  await page.locator('details.task-section[aria-label="Arquivados"]').waitFor();
  const paused=await read();
  assert(!paused.running);assert(!paused.awaitingApproval);
  assert.equal(paused.events.at(-2).type,'paused');
  assert.equal(paused.events.at(-1).type,'idle');
  const next=await w.reopen();
  await next.button('Abrir AgendaInterrupcao').click();await next.tab('Tarefas');
  const archive=await openArchived(next.page);
  await next.button('Restaurar trabalho',archive).click();
  await next.button('Continuar tarefa').click();
  await next.button('Retomar trabalho').waitFor();
  assert.equal((await read()).providerSession,job.providerSession);
  assert.equal((await read()).running,false);
  assert.deepEqual(next.errors,[]);
});

test('documenta, guarda e retoma uma sessão real do Reversa pelo app Windows', { timeout: 600000, skip:process.env.REVERSASHIP_TEST_LIVE_CODEX!=='1' }, async t=>{
  const w=await windowFor(t,'AgendaReal');
  const { page, button, tab, folder }=w;
  await installLocal(folder,'chat');
  const stateFile=path.join(folder,'.reversa','state.json'),planFile=path.join(folder,'.reversa','plan.md');
  const state=async()=>JSON.parse(await fs.readFile(stateFile,'utf8'));
  await fs.writeFile(stateFile,JSON.stringify({...await state(),user_name:'Validação',doc_language:'Português'},null,2));
  await button('Contas conectadas').click();
  await button('Vincular conta de IA').click();
  await page.getByRole('textbox',{name:'Nome para identificar a conta'}).fill('ChatGPT de teste');
  await button('Conectar conta').click();
  await page.getByText('OpenAI · ChatGPT de teste',{exact:true}).waitFor({timeout:42000});
  await button('Abrir AgendaReal').click();
  await tab('Casa de máquinas');await button('Modelo do projeto').click();
  const dlg=page.getByRole('dialog');
  await dlg.getByLabel('Conta',{exact:true}).selectOption({label:'OpenAI · ChatGPT de teste'});
  const model=dlg.getByLabel('Modelo',{exact:true});
  await model.locator('option[value]:not([value=""])').first().waitFor({state:'attached',timeout:42000});
  const available=await model.locator('option[value]:not([value=""])').evaluateAll(options=>options.map(o=>o.value));
  await model.selectOption(available.includes('gpt-6.2-sol')?'gpt-6.2-sol':available[0]);
  const effort=dlg.getByLabel('Nível de raciocínio',{exact:true});
  if(await effort.count()&&await effort.locator('option[value="low"]').count())await effort.selectOption('low');
  await button('Salvar',dlg).click();
  await tab('Trabalho');await button('Documentar projeto').click();await button('Iniciar documentar projeto').click();
  try {
    await page.locator('#rr-content .work-response').or(button('Enviar resposta')).first().waitFor({timeout:90000});
  } catch (error) {
    const title=await page.locator('#rr-title').innerText();
    const notes=await page.locator('#rr-content > .rr-note').allInnerTexts();
    throw Error([title,...notes].join('\n'),{cause:error});
  }
  const skill=await fs.readFile(path.join(folder,'.agents','skills','reversa','SKILL.md'));
  assert.deepEqual(skill,await fs.readFile(path.join(path.dirname(require.resolve('reversa/package.json')),'agents','reversa','SKILL.md')));
  const exit=button('Escolher outro trabalho');
  const form=page.locator('#rr-content .work-response');
  const send=button('Enviar resposta').or(form);
  const operation=()=>page.locator('#rr-content > .journey-fields .rr-label select').first();
  async function respond(text){
    const body=page.locator('#rr-content');
    const before=await page.locator('#rr-title').innerText();
    if(await form.count()){
      if(text==='Pode iniciar o Scout.' && await button('Iniciar o Scout',form).count()){
        await button('Iniciar o Scout',form).click();
      }else if(text.startsWith('Aprovo o plano') && await button('Aprovar plano',form).count()){
        await button('Aprovar plano',form).click();
      }else if(await button('Enviar resposta',form).count()){
        await form.locator('form').first().getByRole('textbox').fill(text);
        await button('Enviar resposta',form).click();
      }else{
        const alternative=form.locator('.work-followup');
        if(!await alternative.evaluate(node=>node.open))await alternative.locator(':scope > summary').click();
        await alternative.getByRole('textbox').fill(text);
        await alternative.getByRole('button',{name:/^Enviar (texto|ajustes)$/}).click();
      }
    }else if(await operation().count()){
      const options=await operation().locator('option[value]:not([value=""])').allTextContents();
      const choice=options.find(option=>option===text||option.toLowerCase().includes(text.toLowerCase()));
      assert(choice,'A opção pedida não apareceu para '+before+' ('+options.join(', ')+').');
      await operation().selectOption({label:choice});
      await button('Enviar resposta').click();
    }else{
      await body.getByRole('textbox').first().fill(text);
      await button('Enviar resposta').click();
    }
    await page.waitForFunction(old=>document.querySelector('#rr-title').textContent!==old||
      (!document.querySelector('.work-response')&&![...document.querySelectorAll('button')].some(button=>button.textContent==='Enviar resposta')),before,{timeout:18000});
  }
  async function questionOrFree(){
    await page.waitForFunction(()=>document.querySelector('.work-response')||[...document.querySelectorAll('button')].some(button=>
      button.textContent==='Enviar resposta'||button.textContent==='Escolher outro trabalho'&&!button.disabled),null,{timeout:260000});
    const current=await page.locator('#rr-content > .rr-note,#rr-content > .work-result,#rr-content > .journey-fields').allInnerTexts();
    return (await page.locator('#rr-title').innerText()+'\n'+current.join('\n')).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  }
  let scout;
  for(let attempt=0;attempt<16;attempt++){
    const question=await questionOrFree();
    scout=(await state()).checkpoints?.scout;
    if(await exit.isEnabled())break;
    if(await operation().count()&&question.includes('aprovar esta operacao')){
      await respond('Recusar');
    }else if(scout){
      await respond('Escolho Essencial e organização por módulo. Não extraia a alma agora. Quero pausar a documentação neste checkpoint do Scout, antes da escavação. Salve as escolhas já confirmadas e preserve o plano para retomada.');
    }else if(/especifica.{0,30}(idioma|lingua)|(idioma|lingua).{0,45}(especifica|spec)/i.test(question)){
      await respond('Português');
    }else if(/idioma|lingua/.test(question)){
      await respond('pt-br');
    }else if(/nome.{0,30}projeto/.test(question)&&!question.includes('plano')){
      await respond('AgendaReal');
    }else if(/iniciar o scout|comecar com o scout/.test(question)){
      await respond('Pode iniciar o Scout.');
    }else if(/plano|comecar|scout|aprova/.test(question)){
      await respond('Aprovo o plano. Pode começar com o Scout.');
    }else if(/nome/.test(question)){
      await respond('Validação');
    }else throw Error('Pergunta nativa fora do roteiro de teste: '+question.slice(0,500));
  }
  assert(scout,['O Reversa não gravou um checkpoint do Scout.',await page.locator('#rr-title').innerText(),
    ...(await page.locator('#rr-content > .rr-note').allInnerTexts())].join('\n'));
  await exit.waitFor();
  assert(await exit.isEnabled());
  const savedState=await fs.readFile(stateFile),savedPlan=await fs.readFile(planFile);
  await exit.click();
  await tab('Tarefas');
  await page.locator('[data-record]').filter({hasText:'Documentar projeto'}).filter({hasText:'Para continuar'}).first().waitFor();
  await tab('Trabalho');await button('Documentar projeto').click();
  await page.locator('.flow-settings').getByLabel('Tipo de documentação',{exact:true}).selectOption('extract-soul');
  await button('Iniciar resumir a essência do app').click();
  for(let attempt=0;attempt<5;attempt++){
    const question=await questionOrFree();
    if(await exit.isEnabled())break;
    if(question.includes('aprovar esta operacao')&&await operation().count())await respond('Recusar');
    else await respond('Pode gerar a síntese do projeto com o inventário existente. Preserve o state.json e o plano da documentação.');
  }
  assert.match(await fs.readFile(path.join(folder,'_reversa_sdd','soul.md'),'utf8'),/agenda|reserva/i);
  assert.deepEqual(await fs.readFile(stateFile),savedState);
  assert.deepEqual(await fs.readFile(planFile),savedPlan);
  await exit.click();await tab('Tarefas');
  const deferred=page.locator('[data-record]').filter({hasText:'Documentar projeto'}).filter({hasText:'Para continuar'}).first();
  if(!(await deferred.evaluate(node=>node.open)))await deferred.locator(':scope > summary').click();
  await deferred.getByRole('button',{name:'Continuar tarefa'}).click();
  await button('Escolher outro trabalho').waitFor();
  await tab('Casa de máquinas');
  assert.match(await page.locator('.cm-task').innerText(),/Documentar projeto/);
  assert(await page.locator('.cm-board [data-agent="reversa-scout"]').isVisible());
  await tab('Trabalho');
  const resumed=await questionOrFree();
  assert.match(resumed,/scout|escavacao|arqueolog|modulo|checkpoint/);
  for(let attempt=0;attempt<6;attempt++){
    const current=await state();
    if(current.checkpoints?.archaeologist?.modules_analyzed?.includes('reservas'))break;
    if(await send.count()){
      if(await operation().count())await respond('Recusar');
      else await respond('Pode seguir pelo primeiro módulo pendente, a partir do checkpoint já salvo. Depois de concluir esse módulo, grave o ponto de retomada e pause.');
    }else{
      const follow=page.getByLabel('Continuar a conversa',{exact:true});
      if(!await follow.count())break;
      if(!await follow.isVisible())await page.getByText('Dar uma orientação ao Reversa',{exact:true}).click();
      await follow.fill('Analise o primeiro módulo pendente previsto no plano e pause após salvar o checkpoint da escavação.');
      await button('Enviar mensagem').click();
    }
    await questionOrFree();
  }
  assert((await state()).checkpoints?.archaeologist?.modules_analyzed?.includes('reservas'),
    'A escavação não foi retomada a partir do módulo pendente.');
  const original=(await state()).checkpoints.scout;
  assert.equal(original.completed_at,scout.completed_at);
  assert.deepEqual(original.files,scout.files);
  assert.deepEqual(w.errors,[]);
});

async function documentationFixture(t, useHelperModels=false) {
  const w=await windowFor(t,'Agenda laboratório',[],process.env.REVERSASHIP_TEST_REVIEW_FIXTURE);
  const {page,button,tab,folder,data}=w;
  const preserve=['state.json','plan.md','config.toml'];
  const artifacts=await Promise.all(preserve.map(name=>fs.readFile(path.join(folder,'.reversa',name))));
  await installLocal(folder,'file');
  await Promise.all(preserve.map((name,index)=>fs.writeFile(path.join(folder,'.reversa',name),artifacts[index])));
  const questions=path.join(folder,'_reversa_sdd','questions.md');
  const original=await fs.readFile(questions,'utf8');
  assert.equal((original.match(/<!-- preencha aqui -->/g)||[]).length,4);
  await button('Contas conectadas').click();
  await button('Vincular conta de IA').click();
  await page.getByRole('textbox',{name:'Nome para identificar a conta'}).fill('ChatGPT de laboratório');
  await button('Conectar conta').click();
  await page.getByText('OpenAI · ChatGPT de laboratório',{exact:true}).waitFor({timeout:42000});
  if(useHelperModels){
    await setHelperModel(w,'Sugestões de resposta','OpenAI · ChatGPT de laboratório','gpt-6.2-sol','low');
    await setHelperModel(w,'Interpretação de perguntas','OpenAI · ChatGPT de laboratório','gpt-6.2-sol','medium');
  }
  await button('Abrir Agenda laboratório').click();
  await tab('Casa de máquinas');await button('Modelo do projeto').click();
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Conta',{exact:true}).selectOption({label:'OpenAI · ChatGPT de laboratório'});
  const model=dialog.getByLabel('Modelo',{exact:true});
  await model.locator('option[value="gpt-6.2-sol"]').waitFor({state:'attached',timeout:42000});
  await model.selectOption('gpt-6.2-sol');
  const effort=dialog.getByLabel('Nível de raciocínio',{exact:true});
  if(await effort.locator('option[value="low"]').count())await effort.selectOption('low');
  await button('Salvar',dialog).click();
  await tab('Trabalho');
  await page.getByLabel('Perguntas do projeto').selectOption('file');
  await button('Documentar projeto').click();
  await page.getByRole('radio',{name:'Automático',exact:true}).check();
  await button('Iniciar documentar projeto').click();
  const form=page.getByRole('region',{name:'Perguntas da documentação'});
  try{await form.waitFor({timeout:150000})}catch(error){
    throw Error(await page.locator('#rr-content').innerText(),{cause:error});
  }
  assert.equal(await form.getByRole('textbox').count(),4);
  const field=form.getByRole('textbox',{name:/Q-003/});
  return {...w,form,field,questions,original};
}

test('ajuda real na documentação revisa sem alterar a tarefa e entrega apenas a sugestão escolhida', {
  timeout: 520000, skip: !process.env.REVERSASHIP_TEST_ASSIST || !process.env.REVERSASHIP_TEST_REVIEW_FIXTURE
}, async t => {
  const {page,form,field,questions,original,button,tab,data,errors}=await documentationFixture(t,true);
  const group=form.locator('.work-review-question').filter({has:page.getByRole('textbox',{name:/Q-003/})});
  const other=form.getByRole('textbox',{name:/Q-001/});
  const current=async()=>Object.values(JSON.parse(await fs.readFile(path.join(data,'workspace.json'),'utf8')).sessions);
  const [before]=await current();
  const drafts=['Quais os riscos? Precisamos de identificação automática agora?','Mantenha a identificação humana ou pela sessão autenticada. Deixe a comprovação automática do e-mail fora do escopo. Deixe a frase curta.'];
  await other.fill('Outra pergunta, rascunho de laboratório.');
  await field.fill(drafts[0]);
  await button('Me ajude a responder',group).click();
  await tab('Casa de máquinas');await tab('Trabalho');
  const suggestion=group.locator('.help-result > .help-suggestion');
  await suggestion.waitFor({timeout:120000});
  assert.equal(await field.inputValue(),drafts[0]);
  assert(await button('Revisar sugestão',group).isDisabled());
  await field.fill(drafts[1]);
  await button('Revisar sugestão',group).click();
  await group.getByText('Sugestão 2',{exact:true}).waitFor({timeout:120000});
  assert.equal(await field.inputValue(),drafts[1]);
  assert.equal(await fs.readFile(questions,'utf8'),original);
  assert.equal((await current())[0].turns,before.turns);
  const chosen=await suggestion.innerText();
  assert(chosen.trim() && !chosen.includes('Deixe a frase curta.'));
  await group.locator('.answer-help').scrollIntoViewIfNeeded();
  if(process.env.RS_HELP_LAB)await page.screenshot({path:path.join(process.env.RS_HELP_LAB,'ajuda-real.png')});
  await button('Aceitar sugestão',group).click();
  assert.equal(await field.inputValue(),chosen);
  assert.equal(await other.inputValue(),'Outra pergunta, rascunho de laboratório.');
  assert.equal(await fs.readFile(questions,'utf8'),original);
  assert.equal((await current())[0].turns,before.turns);
  assert(await button('Enviar 2 respostas',form).isEnabled());
  await form.getByRole('checkbox',{name:/Incluir no envio · Q-001/}).uncheck();
  await tab('Tarefas');await tab('Trabalho');
  assert.equal(await form.getByRole('checkbox',{name:/Incluir no envio · Q-001/}).isChecked(),false);
  await button('Enviar 1 resposta',form).click();
  await page.waitForFunction(()=>document.querySelectorAll('.work-review-question').length===3,
    null,{timeout:160000});
  const result=await fs.readFile(questions,'utf8');
  assert.equal(result.match(/<!-- preencha aqui -->/g).length,3);
  assert(result.includes(chosen.replaceAll('<','&lt;').replaceAll('\n','\n> ')));
  assert(!result.includes(drafts[0])&&!result.includes('Outra pergunta, rascunho de laboratório.'));
  assert.equal(await other.inputValue(),'Outra pergunta, rascunho de laboratório.');
  const after=await current();
  assert.equal(after.length,1);
  assert.equal(after[0].token,before.token);
  assert.equal(after[0].providerSession,before.providerSession);
  assert.equal(after[0].turns,before.turns+1);
  assert.deepEqual(errors,[]);
});

test('responde à documentação pela janela e o Reversa revisa na mesma sessão', {
  timeout: 410000, skip: !process.env.REVERSASHIP_TEST_REVIEW_FIXTURE
}, async t => {
  const w=await documentationFixture(t);
  const {page,tab,button,data,form,field,questions}=w;
  await field.fill('Na homologação de laboratório, manter a identificação humana ou pelo login. Comprovação automática de posse do e-mail fora do escopo.');
  await tab('Casa de máquinas');await tab('Trabalho');
  assert.match(await field.inputValue(),/homologação de laboratório/);
  if(process.env.REVERSASHIP_TEST_REVIEW_SCREENSHOT)await page.screenshot({ path:process.env.REVERSASHIP_TEST_REVIEW_SCREENSHOT });
  const stored=()=>fs.readFile(path.join(data,'workspace.json'),'utf8').then(JSON.parse);
  const before=Object.values((await stored()).sessions)[0];
  await button('Enviar 1 resposta',form).click();
  const panel=page.locator('#rs-progress');
  await panel.getByText('Respostas incorporadas',{exact:true}).waitFor({timeout:30000});
  assert.doesNotMatch(await panel.innerText(),/100%|Sem medição|sem previsão/);
  if(process.env.RS_PROGRESS_SCREENSHOTS)await panel.screenshot({path:path.join(process.env.RS_PROGRESS_SCREENSHOTS,'real.png')});
  await page.waitForFunction(()=>document.querySelector('.work-review-question')&&document.querySelectorAll('.work-review-question').length===3,
    null,{timeout:150000});
  assert.equal((await fs.readFile(questions,'utf8')).match(/<!-- preencha aqui -->/g).length,3);
  assert.match(await fs.readFile(questions,'utf8'),/homologação de laboratório/);
  const after=Object.values((await stored()).sessions);
  assert.equal(after.length,1);
  assert.equal(after[0].token,before.token);
  assert.equal(after[0].providerSession,before.providerSession);
  assert(after[0].turns>before.turns);
  const progress=after[0].events.filter(e=>e.seq>before.sequence && e.type==='progress').map(e=>e.progress);
  assert(progress.length && progress.every(p=>p.source!=='documentation'));
  assert.deepEqual(progress[0].counts,{done:0,total:1});
  if(process.env.RS_PROGRESS_SCREENSHOTS)await fs.writeFile(path.join(process.env.RS_PROGRESS_SCREENSHOTS,'real.json'),JSON.stringify(progress));
  assert.deepEqual(w.errors,[]);
});


test('busca documental foca a linha exata dentro do código e preserva a prosa',async t=>{
  const {page,folder,tab,button,errors}=await windowFor(t,'GuiaLocal');
  const docs=path.join(folder,'_reversa_sdd');
  await fs.mkdir(docs);
  const body=['# Guia','','Texto anterior','','~~~js','primeira','AgulhaLab < 3 && x','última',
    '~~~','','ProsaLab','','    exemplo','    IndentadoLab',''].join('\n');
  await fs.writeFile(path.join(docs,'README.md'),body);
  await button('Abrir GuiaLocal').click();
  await tab('Documentação');
  for(const [term,line] of [['AgulhaLab',7],['IndentadoLab',14],['ProsaLab',11]]){
    await page.getByRole('searchbox',{name:'Buscar na documentação'}).fill(term);
    const result=page.locator('.sdd-results button').filter({hasText:term});
    assert.match(await result.innerText(),new RegExp('linha '+line+'\\b'));
    await result.click();
    const target=page.locator('.rs-document .cited-block');
    assert.deepEqual(await target.evaluate(el=>[
      el.dataset.sourceLine,el.textContent,!!el.closest('pre'),el===document.activeElement
    ]),[String(line),body.split('\n')[line-1].trimStart(),term!=='ProsaLab',true]);
    assert.equal(await page.locator('.rs-document pre').first().textContent(),'primeira\nAgulhaLab < 3 && x\núltima\n');
    await button('Voltar ao mapa').click();
  }
  assert.deepEqual(errors,[]);
});

test('mapa da documentação usa o nível declarado, contextualiza a pergunta e permite consultar a árvore',async t=>{
  const {page,folder,tab,button,errors}=await windowFor(t,'GuiaLocal');
  const save=async(rel,body)=>{
    const file=path.join(folder,rel);
    await fs.mkdir(path.dirname(file),{recursive:true});
    await fs.writeFile(file,body);
  };
  await save('.reversa/state.json',JSON.stringify({output_folder:'guias',doc_level:'detalhado',pending:['revisao']}));
  await save('guias/projetos/requirements.md','# Pastas · Requisitos\n\nO caminho precisa estar em uma unidade local.');
  await save('guias/projetos/tasks.md','# Verificação');
  await save('guias/questions.md','# Perguntas\n\n## Pastas de rede\n\n[Projetos](projetos/requirements.md)');
  await save('guias/README.md','# Guia');
  await button('Abrir GuiaLocal').click();await tab('Documentação');
  await page.getByText('Detalhada',{exact:true}).waitFor();
  await page.getByText('Cobertura parcial',{exact:true}).waitFor();
  await button('Pastas de rede · Pastas').click();
  await page.locator('.rs-document h2.cited-block').filter({hasText:'Pastas de rede'}).waitFor();
  await page.getByRole('link',{name:'Projetos',exact:true}).click();
  await page.getByText('O caminho precisa estar em uma unidade local.',{exact:true}).waitFor();
  await button('Voltar ao mapa').click();
  await page.getByRole('searchbox',{name:'Buscar na documentação'}).fill('caminho');
  await page.locator('.sdd-results button').click();
  await page.locator('.rs-document .cited-block').waitFor();
  await button('Voltar ao mapa').click();
  await page.getByRole('searchbox',{name:'Buscar na documentação'}).fill('');
  await page.locator('.sdd-tree > summary').click();
  assert.equal(await page.locator('.sdd-tree button').count(),4);
  assert.equal(await button('Abrir versão visual').count(),0);
  assert.deepEqual(errors,[]);
});
