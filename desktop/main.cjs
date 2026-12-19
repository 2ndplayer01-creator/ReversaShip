const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, Tray, Menu, nativeImage, session, protocol } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');
const { randomUUID, createHash } = require('node:crypto');
const { Store } = require('./store.cjs');
const storage = require('./storage.cjs');
const { registerAppUpdate, confirmLaunch } = require('./app-update.cjs');
const appTarget = process.platform==='linux'?process.env.APPIMAGE:process.execPath;
const updateStage = process.env.REVERSASHIP_UPDATE_STAGE;
const updateFailure = process.env.REVERSASHIP_UPDATE_FAILED;
delete process.env.REVERSASHIP_UPDATE_STAGE;
delete process.env.REVERSASHIP_UPDATE_FAILED;
let pendingCommands = 0;
let startupStorage, firstUse;
const { readPolicy, savePolicy, createFolder, openEditPolicy, checkProjectRoot } = require('./edit-policy.cjs');
const { Sessions } = require('./sessions.cjs');
const { AnswerHelp } = require('./answer-help.cjs');
const openrouter=require('./openrouter.cjs');
const anthropic=require('./anthropic.cjs');
const { saveAssistantModel } = require('./assistant-models.cjs');
const { GitHub } = require('./github.cjs');
const { inspectLocal, repositoryURL } = require('./github-local.cjs');
const { identityOf, singleLogin } = require('./account-login.cjs');
const { recordedDelivery } = require('./delivery-receipt.cjs');
const { linkVerifiedProfile } = require('./account-link.cjs');
const { driverFor } = require('./providers.cjs');
const { antigravity } = require('./antigravity-cli.cjs');
const { exists, folderAt, discover, remoteSpec, confirmRemote, projectFile } = require('./projects.cjs');
const { openWorkResult } = require('./work-artifacts.cjs');
const { environmentSource, startEnvironment, testEnvironment, workingCopyPath, bindWorkingCopy, reviewDelivery, deliverRevision } = require('./delivery.cjs');
const { shutdownProcesses } = require('./process.cjs');
const updateProfiles = require('./update-profile.cjs');
const deploy = require('./deploy.cjs');
const {LocalWeb} = require('./local-web.cjs');
const {CloudflareLocal} = require('./cloudflare-local.cjs');
const {LocalAccess} = require('./local-access.cjs');
const { rememberKey } = require('./ssh-agent.cjs');

const { projectBase } = require('./project-base.cjs');
const { mcpConfiguration, startMcp } = require('./mcp-server.cjs');
const { readInstalledMcp } = require('./mcp-install.cjs');
const { createMcpDesktop } = require('./mcp-desktop.cjs');
const { answerHelpTarget } = require('./mcp-handoff.cjs');
let mcpServer, mcpConfig, mcpConfigError, installedMcp=false;
try { mcpConfig = mcpConfiguration(process.env); }
catch (error) { mcpConfigError = error; }
let rootFolder;

async function chooseProjectBase(unavailable) {
  const answer = await dialog.showMessageBox({
    type:'warning', title:'ReversaShip', message:'Escolha uma pasta para os projetos',
    detail:'Não foi possível usar ou criar ' + unavailable + '. Para concluir a configuração, escolha uma pasta deste computador onde você possa ler e gravar. O ReversaShip vai procurar projetos nela.',
    buttons:['Escolher pasta', 'Sair'], defaultId:0, cancelId:1
  });
  if (answer.response !== 0) return null;
  const result = await dialog.showOpenDialog({title:'Escolher pasta dos projetos',properties:['openDirectory','createDirectory']});
  return result.canceled ? null : result.filePaths[0];
}

const index = path.join(__dirname, '..', 'app', 'index.html');
const preload = path.join(__dirname, 'preload.cjs');
const rendererUrl = pathToFileURL(index).href;
const iconPath = path.join(__dirname, '..', 'app', 'icon.png');
let store, sessions, github, window, tray, exiting = false;

if (process.env.REVERSASHIP_DATA_FOLDER) app.setPath('userData', process.env.REVERSASHIP_DATA_FOLDER);
app.setName('ReversaShip');
app.setAppUserModelId('br.reversaship.desktop');
protocol.registerSchemesAsPrivileged([{scheme:'rs-diagram',privileges:{standard:true,secure:true}}]);

// The sandbox has an opaque origin. It can only load these three bundled resources.
function registerDiagrams(){
  const resources=new Map([
    ['rs-diagram://local/diagram.html','app/diagram.html'],
    ['rs-diagram://local/diagram.js','app/diagram.js'],
    ['rs-diagram://local/mermaid.min.js','node_modules/mermaid/dist/mermaid.min.js']
  ]);
  protocol.handle('rs-diagram',async ({url})=>{
    const resource=resources.get(url);
    if(!resource)return new Response(null,{status:404});
    const body=await fs.readFile(path.join(__dirname,'..',resource));
    const type=resource.endsWith('.html')?'text/html':'text/javascript';
    return new Response(body,{headers:{'Content-Type':type+'; charset=utf-8'}});
  });
}

function openMain() {
  if (!sessions) return;
  if (window && !window.isDestroyed()) {
    window.show();window.focus();return;
  }
  window = new BrowserWindow({
    title: 'ReversaShip', width: 1260, height: 860, minWidth: 730, minHeight: 590,
    backgroundColor: '#eef2f9', autoHideMenuBar: true, icon: iconPath, show: false,
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const current = window;
  current.webContents.on('render-process-gone', async (_, details) => {
    if (exiting || current.isDestroyed() || details.reason === 'clean-exit') return;
    const choice = await dialog.showMessageBox(current, {
      type:'warning', title:'ReversaShip', message:'A janela parou de responder.',
      detail:'Reabrir a tela recupera o último estado salvo e consulta as sessões em andamento sem iniciar outra tarefa.',
      buttons:['Reabrir tela','Agora não'], defaultId:0, cancelId:1
    });
    if (!exiting && !current.isDestroyed() && choice.response === 0) current.reload();
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (url.split('#')[0] !== rendererUrl) event.preventDefault();
  });
  window.once('ready-to-show', () => window.show());
  window.on('close', event => {
    if (!exiting && sessions.running.size && tray) { event.preventDefault();window.hide(); }
  });
  window.on('closed', () => { window = null; });
  window.loadFile(index);
}

function notify(message) {
  if (window && !window.isDestroyed() && !window.webContents.isCrashed()) window.webContents.send('reversaship:event', message);
  if (tray && message.kind === 'session') tray.setToolTip('ReversaShip' + (sessions.running.size ? ' · ' + sessions.running.size + ' em andamento' : ''));
}

function handle(name, callback) {
  ipcMain.handle('reversaship:' + name, async (event, payload) => {
    if (event.sender !== window?.webContents || event.senderFrame.url.split('#')[0] !== rendererUrl) throw Error('Origem de comando inválida.');
    if (exiting && name==='session') return {error:'O aplicativo está encerrando.'};
    const tracked = !name.startsWith('app-update-');
    if (tracked) pendingCommands++;
    try { return { value: await callback(payload) }; }
    catch (error) {
      if (error.code === 'ENOSPC') return { error:'Não há espaço disponível no disco. Libere espaço e tente novamente.' };
      if (['edit-policy','open-edit-policy','save-edit-policy','register','resolve-folder'].includes(name) && ['EPERM','EACCES','EBUSY'].includes(error.code)) {
        return { error:'O Windows não permitiu o acesso. Verifique se a pasta está disponível e se o arquivo está em uso.' };
      }
      return { error: error.message || 'A operação ficou indisponível.' };
    }
    finally { if (tracked) pendingCommands--; }
  });
}

function projectAt(key) {
  if (typeof key !== 'string' || !Object.hasOwn(store.data.projects, key)) throw Error('Abra um projeto primeiro.');
  return store.data.projects[key];
}

function publicAccount({ secret, ...account }) {
  if(account.provider==='anthropic')return anthropic.publicAccount(account);
  return account.provider==='openrouter'?openrouter.publicAccount(account):account;
}

async function accountAt(id) {
  if (typeof id !== 'string' || !Object.hasOwn(store.data.accounts, id)) return null;
  const account = store.data.accounts[id];
  return account.disconnected ? null : publicAccount(account);
}

async function authorize(url) {
  const target = new URL(url);
  const approved = /^(?:auth\.openai\.com|chatgpt\.com|openrouter\.ai|accounts\.google\.com|github\.com)$/i;
  if (target.protocol !== 'https:' || !approved.test(target.hostname)) throw Error('O provedor devolveu um endereço de autenticação inválido.');
  await shell.openExternal(target.href);
}

async function openDocumentation(project) {
  if (!await projectFile(project, '_reversa_docs/index.html')) throw Error('Gere o site de documentação na pasta deste projeto antes de abrir.');
  return openLocalSite(path.join(project.folder, '_reversa_docs'));
}

async function openLocalSite(folder, entry = 'index.html') {
  const base = await fs.realpath(folder).catch(() => null);
  if (!base || !(await exists(path.join(base, entry)))) throw Error('O arquivo de documentação ficou indisponível.');
  const partition = session.fromPartition('documentation-' + randomUUID());
  function permitted(url) {
    try {
      const file = fileURLToPath(url);
      const relative = path.relative(base, file);
      return !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep);
    } catch { return false; }
  }
  partition.setPermissionRequestHandler((_sender, _permission, reply) => reply(false));
  partition.webRequest.onBeforeRequest(async (details, callback) => {
    if (details.url.startsWith('data:')) return callback({ cancel: false });
    if (!permitted(details.url)) return callback({ cancel: true });
    const file = await fs.realpath(fileURLToPath(details.url)).catch(() => null);
    callback({ cancel: !file || !permitted(pathToFileURL(file).href) });
  });
  const viewer = new BrowserWindow({ width: 1120, height: 810, title: 'Documentação · ReversaShip', icon: iconPath,
    parent: window, autoHideMenuBar: true, webPreferences: { session: partition, sandbox: true, contextIsolation: true, nodeIntegration: false } });
  viewer.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  viewer.webContents.on('will-navigate', (event, url) => { if (!permitted(url)) event.preventDefault(); });
  await viewer.loadFile(path.join(base, entry));
  return true;
}

function authSignals() {
  return { message() {}, stage() {}, ask() { throw Error('Finalize o login antes de iniciar uma tarefa.'); } };
}

function setupMcp() {
  if (mcpConfigError) {
    dialog.showErrorBox('MCP do ReversaShip desligado', mcpConfigError.message);
    return;
  }
  if (!mcpConfig) return;
  const bridge = createMcpDesktop({
    notify,
    sessionMatches:(key,flow,id)=>{
      const job=store.data.sessions[id];
      return job?.project===key && job.skill===({corrigir:'reversa-debugger',criar_funcao:'reversa-forward'})[flow];
    },
    eligible: project => !!window && !window.isDestroyed() && !window.webContents.isLoading() &&
      store.data.view?.id === project.key && !sessions.running.has(sessions.reservedFolder(project)),
    confirm: async (project, signal, route) => {
      openMain();
      const draft=route?.action==='draft';
      const options=[route?.options?.depth,route?.options?.layout].filter(Boolean).join(' · ');
      const {response} = await dialog.showMessageBox(window, {
        type:'question',title:'Pedido local via MCP',
        message:draft ? 'Abrir preparação: '+route.nome+'?' : 'Iniciar Documentar projeto?',
        detail:project.name + '\n' + project.folder + (options ? '\n'+options : '') +
          (draft ? '\n\nNenhum executor será iniciado. Você pode conferir o fluxo antes de enviar.' +
            (route.contexto ? '\nO contexto só segue ao Reversa se você revisá-lo e enviar como resposta.' : '') :
            '\n\nO ReversaShip usará o modelo configurado para o projeto. As próximas decisões ficam no aplicativo.'),
        buttons:[draft?'Abrir preparação':'Iniciar documentação','Cancelar'],defaultId:1,cancelId:1,noLink:true,signal
      });
      return response === 0;
    }
  });
  const helpRequests=new Map();
  const currentHelp=entry=>{
    const job=store.data.sessions[entry.session],target=answerHelpTarget(job);
    return job?.project===entry.project&&target?.question===entry.target.question&&
      target.sequence===entry.target.sequence&&target.field===entry.target.field;
  };
  function askAnswerHelp(project,session,target,report){
    if(!window||window.isDestroyed()||window.webContents.isLoading()||store.data.view?.id!==project.key||helpRequests.size>=8)return false;
    const entry={project:project.key,session,target,report,claimed:false};
    if(!currentHelp(entry))return false;
    const id=randomUUID();
    entry.timer=setTimeout(()=>{
      helpRequests.delete(id);
      report('indisponivel_no_app');
    },4000);
    helpRequests.set(id,entry);
    notify({kind:'mcp-answer-help',id,project:project.key,session,question:target.question,sequence:target.sequence,field:target.field});
    return true;
  }
  handle('mcp-route-receipt', receipt => {
    if(!receipt?.helpState)return bridge.receipt(receipt);
    const entry=helpRequests.get(receipt.id);
    if(!entry)return false;
    if(receipt.helpState==='claim'){
      if(entry.claimed||!currentHelp(entry))return false;
      entry.claimed=true;
      clearTimeout(entry.timer);
      entry.timer=setTimeout(()=>{
        helpRequests.delete(receipt.id);
        entry.report('indisponivel_no_app');
      },120000);
      return true;
    }
    if(!entry.claimed&&!['indisponivel_no_app','cancelada_no_app'].includes(receipt.helpState))return false;
    if(!['indisponivel_no_app','cancelada_no_app','disponivel_no_app','consulta_ja_aberta_no_app'].includes(receipt.helpState))return false;
    clearTimeout(entry.timer);
    helpRequests.delete(receipt.id);
    entry.report(currentHelp(entry)?receipt.helpState:'cancelada_no_app');
    return true;
  });
  let revoked=false;
  void startMcp(mcpConfig,{
    observe:listener=>sessions.observeWork(listener),
    authorized:async()=>{
      if(exiting||revoked)return false;
      if(!installedMcp)return true;
      const current=await readInstalledMcp(store.folder).catch(()=>null);
      if(!current || current.token!==mcpConfig.token || current.project!==mcpConfig.project ||
          current.port!==mcpConfig.port)revoked=true;
      return !revoked&&!exiting;
    },
    projects:() => Object.values(store.data.projects),
    dispatch:bridge.dispatch,
    draftStatus:bridge.draftStatus,
    askAnswerHelp,
    requestDocumentation:bridge.requestDocumentation,
    jobs:() => Object.values(store.data.sessions),
    job:id => store.data.sessions[id]
  }).then(server => {
    if (exiting) void server.stop();
    else mcpServer = server;
  }).catch(error => {
    if (!exiting) dialog.showErrorBox('MCP do ReversaShip desligado', error.code === 'EADDRINUSE'
      ? 'A porta local está em uso. Escolha outra porta ou encerre o outro serviço.'
      : 'Não foi possível abrir o MCP local. Confira a pasta e a configuração.');
  });
}

function registerDesktopUpdate() {
  if (app.isPackaged) registerAppUpdate(handle,{
    current:app.getVersion(), platform:process.platform, arch:process.arch,
    target:appTarget,
    profile:store.folder, projects:()=>Object.values(store.data.projects).map(p=>p.folder),
    busy:()=>pendingCommands>0 || sessions.running.size>0 || storage.busy(store.data),
    flush:()=>store.writes, notify, open:url=>shell.openExternal(url),
    quit:()=>{
      exiting=true;
      tray?.destroy();
      tray=null;
      app.quit();
    }
  });
  else handle('app-update-check',()=>null);
}

function registerHandlers() {
  const updates = sessions.updates;
  registerDesktopUpdate();
  const local = process.env.REVERSASHIP_DATA_FOLDER ? path.dirname(store.folder) : process.env.LOCALAPPDATA;
  const backupRoot = local && path.join(local, 'ReversaShip-Backups');
  const storageBusy = () => sessions.running.size > 0 || storage.busy(store.data);
  let reviewing = false;
  handle('storage', async key => {
    projectAt(key);
    const disk = await fs.statfs(store.folder);
    const backups = backupRoot ? await storage.inventory(backupRoot) : [];
    const builds = local ? await storage.buildInventory(path.join(local,'ReversaShip-Laboratorio'),app.getVersion()) : [];
    const cache = await session.defaultSession.getCacheSize().catch(()=>null);
    return {cache, backups, builds, free:disk.bavail * disk.bsize, previous:startupStorage, blocked:storageBusy()};
  });
  handle('storage-review', async ({key,name}) => {
    projectAt(key);
    if (!backupRoot || reviewing) throw Error('Revisão indisponível.');
    reviewing = true;
    try {
      return await storage.recycle(backupRoot, name, storageBusy, async (item,keep) => {
        const choice = await dialog.showMessageBox(window, {
          type:'warning', title:'Backup compartilhado', buttons:['Cancelar','Mover para a Lixeira'],
          defaultId:0, cancelId:0, message:'Mover '+item.name+' para a Lixeira?',
          detail:'Este backup abrange todos os projetos. Conferimos os hashes do programa e do perfil. A cópia '+keep.name+' será preservada.',
          checkboxLabel:'Já confirmei que consigo restaurar a cópia preservada', checkboxChecked:false
        });
        return choice.response===1 && choice.checkboxChecked;
      }, file=>shell.trashItem(file));
    } catch { throw Error('Cópia preservada ou operação sem confirmação. Confira novamente a lista e a integridade dos backups.'); }
    finally { reviewing=false; }
  });
  async function requireSimpleDelivery(project) {
    if (await updateProfiles.configured(project)) throw Error('Use o plano de atualização em Ambiente e produção para esta revisão.');
  }
  const web = new LocalWeb(local);
  const connector = new CloudflareLocal(path.join(store.folder,'cloudflare-tunnels'),web);
  const access = new LocalAccess(local,connector);
  app.once('before-quit', () => {connector.shutdown();web.shutdown();});
  const reviewLocal = async (project,choice) => ({...await web.review(project),supported:access.supports(choice)});
  handle('local-production', ({key,choice}) => reviewLocal(projectAt(key),choice));
  for (const [channel,operation] of [['local-prepare','prepare'],['local-web','change']]) {
    handle(channel, ({key,choice,...input}) => {
      const project = projectAt(key);
      return sessions.exclusive(project, async () => {
        if (connector.locked() && operation==='change') throw Error('Desligue o túnel antes de mudar a versão ou desligar o site.');
        await web[operation](project,input);
        return reviewLocal(project,choice);
      });
    });
  }
  handle('local-access', ({key,choice}) => access.check(projectAt(key),choice));
  handle('local-switch', ({key,...input}) => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => access.change(project,input));
  });
  handle('deploy-inspect', key => deploy.inspect(projectAt(key)));
  handle('deploy-prepare', ({key, ...input}) => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => deploy.prepare(project,input,store));
  });
  handle('deploy-probe', ({key,id,confirmedHash}) => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => deploy.probe(project,id,updates,confirmedHash));
  });
  handle('update-review', key => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => updates.review(project));
  });
  handle('update-step', ({ key, ...input }) => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => updates.perform(project, input));
  });
  handle('boot', () => ({ rootFolder, firstUse, projects: Object.values(store.data.projects), accounts: Object.values(store.data.accounts)
    .filter(account => !account.disconnected && (account.provider!=='anthropic'||anthropic.available(account))).map(publicAccount),
    view: store.data.view, assistantModels: store.data.assistantModels || {} }));
  handle('assistant-model', request => saveAssistantModel(sessions,request));
  handle('save-view', async (view) => { store.data.view = view;await store.save();return true; });
  handle('scan', async () => await exists(rootFolder) ? (await discover(rootFolder)).children : []);
  async function localFolderAt(folder) {
    const normalized = await folderAt(folder);
    await checkProjectRoot(folder);
    if (path.relative(folder, normalized)) throw Error('A pasta selecionada mudou.');
    return normalized;
  }
  handle('resolve-folder', async folder => {
    try { return await localFolderAt(folder); }
    catch (error) {
      if (['ENOENT','ENOTDIR'].includes(error.code)) throw Error('Pasta não encontrada. Confira o caminho e tente novamente.');
      throw error;
    }
  });
  handle('pick-folder', async key => {
    const project = key ? projectAt(key) : null;
    const result = await dialog.showOpenDialog(window, project
      ? { title:'Escolher uma pasta dentro do projeto',defaultPath:project.folder,properties:['openDirectory'] }
      : { title:'Escolher pasta do projeto',defaultPath:rootFolder,properties:['openDirectory','createDirectory'] });
    if (project && !result.canceled) {
      const relative = path.relative(project.folder, await folderAt(result.filePaths[0]));
      if (!relative || path.isAbsolute(relative) || relative.split(path.sep).includes('..')) {
        throw Error('Escolha uma subpasta deste projeto. Para liberar a pasta inteira, selecione “Toda a pasta do projeto”.');
      }
      return relative.split(path.sep).join('/') + '/**';
    }
    return result.canceled ? null : localFolderAt(result.filePaths[0]);
  });
  handle('ssh-remember', file => rememberKey(file));
  handle('pick-ssh-key', async () => {
    const result = await dialog.showOpenDialog(window, { title: 'Escolher a chave privada SSH', properties: ['openFile'] });
    return result.canceled ? null : result.filePaths[0];
  });
  function validProjectKey(key) {
    if (typeof key !== 'string' || !key || key.length > 1400 || key.includes('\0') || ['__proto__','prototype','constructor'].includes(key)) {
      throw Error('Identificador de projeto inválido.');
    }
  }
  handle('register', async ({ key, name, folder, create, allowCode }) => {
    validProjectKey(key);
    async function register(normalized) {
      const prior = store.data.projects[key];
      if (prior && (create || (prior.folder && path.relative(prior.folder, normalized) !== ''))) {
        throw Error('Essa identidade de projeto já foi associada a outra pasta.');
      }
      const project = Object.assign(prior || {}, { key, name: String(name || path.basename(normalized)).slice(0, 240), folder: normalized });
      store.data.projects[key] = project;
      try { await store.save(); }
      catch (error) {
        if (!prior && store.data.projects[key] === project) delete store.data.projects[key];
        throw error;
      }
      return project;
    }
    if (create) {
      if (typeof folder !== 'string' || !path.isAbsolute(folder)) throw Error('Informe a pasta do novo projeto.');
      return sessions.exclusive({folder}, () => createFolder(folder, allowCode, async target => register(await folderAt(target))));
    }
    return register(await localFolderAt(folder));
  });
  handle('edit-policy', key => readPolicy(projectAt(key).folder));
  function changeEditPolicy(key, apply) {
    const project = projectAt(key);
    const {folder} = project;
    return sessions.exclusive(project, async () => {
      if (Object.values(store.data.sessions).some(job => (job.project === key ||
          store.data.projects[job.project]?.folder === folder) &&
          (job.running || job.awaitingApproval || job.activeApprovals?.length))) {
        throw Error('Aguarde o fim da operação em andamento antes de alterar a permissão.');
      }
      if (projectAt(key).folder !== folder) throw Error('A pasta vinculada mudou.');
      return apply(folder);
    });
  }
  handle('open-edit-policy', key => changeEditPolicy(key, openEditPolicy));
  handle('save-edit-policy', ({key, ...choice}) => changeEditPolicy(key, folder => savePolicy(folder, choice)));
  handle('project', key => sessions.status(projectAt(key)));
  handle('review-feature-docs', ({ key, task }) => {
    const project = projectAt(key);
    return sessions.featureReviews.review(project, task, async ({ modules, files }) => {
      const { response } = await dialog.showMessageBox(window, {
        type: 'question', buttons: ['Cancelar', 'Confirmar e continuar'], defaultId: 0, cancelId: 0,
        message: 'A documentação cobre o pedido de Criar uma função?',
        detail: [project.folder, 'Tarefa ' + task, files + ' documentos no nível completo.',
          'Áreas verificadas: ' + modules.join(', '),
          'Confira as lacunas na aba Documentação. Confirme apenas se elas não impedirem este pedido.',
          'A confirmação vale para esta tarefa e não altera as etapas ou permissões do Reversa.'].join('\n')
      });
      return response === 1;
    });
  });
  handle('production-save', async ({ key, name, folder, target }) => {
    if (key) validProjectKey(key);
    const production = remoteSpec(target.host, target.folder, target.port, target.identityFile);
    production.folder = await confirmRemote(production);
    const candidate = await workingCopyPath(folder, rootFolder, production);
    const samePath = value => value?.toLowerCase() === candidate.toLowerCase();
    key ||= Object.values(store.data.projects).find(project => samePath(project.folder))?.key || 'pasta/' + candidate.toLowerCase();
    validProjectKey(key);
    return sessions.exclusive({ folder: candidate }, async () => {
      const prior = store.data.projects[key];
      if (prior?.folder && !samePath(prior.folder)) throw Error('Escolha a pasta local já vinculada a este projeto.');
      const normalized = await bindWorkingCopy(candidate, production, prior);
      const link = { key, name: String(name || path.basename(normalized)).slice(0, 240), folder: normalized, production };
      await store.save(data => { data.projects[key] = Object.assign(data.projects[key] || {}, link); });
      const project=store.data.projects[key];
      const environment = { notice:'Cópia local pronta. Confira a receita em Ambiente e produção antes de executar.' };
      return { project, environment };
    });
  });
  handle('production-check', async key => {
    const { production } = projectAt(key);
    return !!production && await confirmRemote(production) === production.folder;
  });
  handle('environment', async key => {
    const project = projectAt(key);
    const managed = await updateProfiles.configured(project);
    const configuration = managed ? await deploy.inspect(project) : null;
    return { source: await environmentSource(project), managed,
      deployNotice: configuration && configuration.status!=='reviewed' ? configuration.reason : null,
      lastTest: project.localTest || null, lastDelivery: project.lastDelivery || null };
  });
  handle('environment-start', async key => {
    const project = projectAt(key);
    const result = await sessions.exclusive(project, async () => {
      if (await updateProfiles.configured(project)) {
        const plans = await updateProfiles.plans(project);
        if (!plans.some(p=>p.methods.test==='compose' && project.updateRuns?.[p.id])) throw Error('Confira e aprove o plano com Docker Compose antes de abrir o ambiente.');
        return startEnvironment(project).catch(error=>{
          if (error instanceof require('./build-space.cjs').BuildSpaceError) throw error;
          throw Error('O ambiente local não iniciou. Confira o Docker e a receita aprovada.');
        });
      }
      return startEnvironment(project);
    });
    if (result.url) await shell.openExternal(result.url);
    return result;
  });
  handle('environment-test', key => {
    const project = projectAt(key);
    return sessions.exclusive(project, async () => {
      await requireSimpleDelivery(project);
      delete project.localTest;
      await store.save();
      try { project.localTest = await testEnvironment(project); }
      catch (error) {
        project.localTest = { at: Date.now(), error: error.message };
        await store.save();
        throw error;
      }
      await store.save();
      return project.localTest;
    });
  });
  handle('production-review', async key => {
    const project = projectAt(key);
    await requireSimpleDelivery(project);
    return reviewDelivery(project);
  });
  handle('production-send', ({ key, ...expected }) => {
    const project = projectAt(key);
    return sessions.exclusive(project, async () => {
      await requireSimpleDelivery(project);
      return deliverRevision(project,expected,undefined,undefined,(revision,send,readback)=>
        recordedDelivery({project,slot:'sshTransfer',identity:{commit:revision.commit,destination:revision.destination},
          save:async receipt=>{ if (receipt) project.lastDelivery=receipt; await store.save(); },send,readback}));

    });
  });
  const help = new AnswerHelp(sessions);
  handle('answer-help', request => help.suggest(request));
  handle('cancel-answer-help', id => help.cancel(id));
  handle('session', message => sessions.dispatch(message));
  handle('work-files', request => sessions.pickAttachments(request, async (filters, multiple) => {
    const choice = await dialog.showOpenDialog(window, { title: 'Escolher arquivos para o Reversa', filters,
      properties: multiple ? ['openFile', 'multiSelections'] : ['openFile'] });
    return choice.canceled ? [] : choice.filePaths;
  }));
  handle('account-state',async id=>{
    const account=await accountAt(id);
    if (!account || account.type!=='ai' || account.provider!=='openai') throw Error('Confira a conta vinculada.');
    if (!account.profileId) return {connected:false};
    const driver=new driverFor.openai({folder:store.folder},authSignals(),account,store.folder);
    try {
      await driver.connect();
      return {connected:!!identityOf(await driver.accountInfo(),account.identity)};
    } finally { driver.close(); }
  });
  const connectAccount=singleLogin(async ({ provider, name, existingId }, signal) => {
    const existing = existingId && store.data.accounts[existingId];
    if (existingId && (!existing || existing.type !== 'ai' || existing.provider !== provider || existing.disconnected)) {
      throw Error('Esta conta mudou. Abra Contas conectadas novamente.');
    }
    if (!(typeof name === 'string' && name.trim()) || provider!=='openai') throw Error('Informe um nome e um provedor de IA.');
    const account = { id: existing?.id || randomUUID(), profileId: existing?.profileId || randomUUID(),
      provider, name: existing?.name || name.trim().slice(0, 120), type: 'ai', identity:existing?.identity };
    const driver = new driverFor[provider]({ folder: store.folder }, authSignals(), account, store.folder);
    try {
      await driver.connect();
      const verified = await driver.login(async url=>{
        await authorize(url);
        notify({kind:'login-pending',account:existingId});
      },signal);
      account.identity = verified.email || verified.name || '';
    } finally { driver.close(); }
    const previous = account.identity && Object.values(store.data.accounts)
      .find(saved => saved.type === 'ai' && saved.provider === provider && saved.identity === account.identity);
    if (!account.identity || existing && (!existing.identity || account.identity !== existing.identity ||
        store.data.accounts[existingId] !== existing || existing.disconnected)) {
      throw Error('A conta conectada não corresponde ao perfil escolhido. Confira o login antes de continuar.');
    }
    if (existing && existing.profileId===account.profileId) return publicAccount(existing);
    const linked = linkVerifiedProfile(account, previous);
    store.data.accounts[linked.id] = linked;
    try { await store.save(); }
    catch(error) {
      if (previous) store.data.accounts[linked.id]=previous;
      else delete store.data.accounts[linked.id];
      throw error;
    }
    return publicAccount(linked);
  });
  const registerRouter=singleLogin((input,signal)=>sessions.openrouter.register(input,signal));
  handle('register-openrouter',registerRouter);
  const registerClaude=singleLogin((input,signal)=>sessions.anthropic.register(input,signal));
  handle('register-anthropic',registerClaude);
  handle('connect-account',connectAccount);
  handle('cancel-account-login',async ({attempt})=>await registerClaude.cancel(attempt) || await registerRouter.cancel(attempt) || connectAccount.cancel(attempt));
  sessions.recovery.connect=account=>connectAccount({existingId:account.id,provider:account.provider,name:account.name});
  handle('catalog', async ({ account: id, provider, model, auxiliary }) => {
    if (provider==='openrouter' || store.data.accounts[id]?.provider==='openrouter') {
      if (provider!=='openrouter') throw Error('Confira o provedor da conta OpenRouter.');
      return sessions.openrouter.catalog(id,undefined,auxiliary!==true);
    }
    if (provider==='anthropic'||store.data.accounts[id]?.provider==='anthropic'||id==='claude-native') {
      if(provider!=='anthropic')throw Error('Confira o provedor da conta Claude.');
      return sessions.anthropic.catalog(id);
    }
    const ollama=require('./ollama.cjs');
    if (id===ollama.local.id && provider==='ollama') return ollama.catalog(auxiliary!==true);
    const connected = id===antigravity.id && provider==='google' ? antigravity : await accountAt(id);
    if (connected?.provider==='google' && connected!==antigravity) throw Error('Escolha Google com a conta gerida pelo Antigravity.');
    if (!connected || connected.id!==id || connected.provider!==provider ||
        connected.type !== 'ai' || !Object.hasOwn(driverFor, connected.provider)) {
      throw Error('Vincule uma conta de IA disponível para consultar os modelos.');
    }
    const driver = new driverFor[connected.provider]({ folder: store.folder }, authSignals(), connected, store.folder);
    try { await driver.connect();return await driver.catalog(model); }
    finally { driver.close(); }
  });
  handle('disconnect-account', async id => {
    const account = await accountAt(id);
    if (!account) return true;
    if (Object.values(store.data.sessions).some(job => job.running && job.settings?.acct === id)) throw Error('Esta conta está em uso em uma tarefa.');
    if (account.provider==='anthropic') {
      await sessions.anthropic.disconnect(id);
      return true;
    }
    if (account.provider==='openrouter') {
      await sessions.openrouter.disconnect(id);
      return true;
    }
    const affected=new Set();
    await store.save(data => {
      if (!data.accounts[id]) return;
      if (account.type === 'ai') data.accounts[id].disconnected = true;
      else {
        delete data.accounts[id];
        for (const project of Object.values(data.projects)) if (project.github === id) {
          affected.add(project.key);
          delete project.github;
          delete project.githubAsked;
          delete project.githubDestination;
        }
      }
    });
    for (const key of affected) github.first.forget(store.data.projects[key]);
    return true;
  });
  handle('github-link', ({ host }) => github.connect(host));
  handle('github-code', async id => {
    const { host, code } = github.deviceLogin(id);
    clipboard.writeText(code);
    await shell.openExternal('https://' + host + '/login/device');
    return true;
  });
  handle('github-info', async request => {
    if (request?.localOnly !== true) return github.inspect(projectAt(request));
    // Skip publicationInfo, which may verify accounts against GitHub.
    const local = await inspectLocal(github, projectAt(request.key));
    return {
      repository: repositoryURL(local.origin)?.full ?? null,
      branch: local.branch === 'HEAD destacado' ? null : local.branch
    };
  });
  handle('github-repos', ({account,page}) => github.repositories.list(account,page));
  handle('github-preview', ({key,mode,account,url,folder}) =>
    github.repositories.preview({mode,account,url,folder},mode==='link'?projectAt(key):null));
  handle('github-confirm', ({key,ticket,action}) => {
    const service=github.repositories;
    const project=action==='link'?projectAt(key):null;
    const scope=project || service.tickets.get(ticket)?.state.dest;
    if (!scope) throw Error('Verifique a origem novamente.');
    return sessions.exclusive(scope,()=>service.confirm(ticket,action,project));
  });
  handle('github-cancel', ticket => github.repositories.cancel(ticket));
  handle('github-select', ({ key, id }) => github.select(projectAt(key), id));
  handle('github-first', ({ key, ...input }) => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => github.first.run(project, input));
  });
  handle('github-push', ({ key, ...expected }) => {
    const project = projectAt(key);
    return sessions.exclusive(project, () => github.push(project, expected));
  });
  handle('site', key => openDocumentation(projectAt(key)));
  handle('work-result', ({ project: key, file }) => openWorkResult(projectAt(key), file, openLocalSite));
  handle('docs-link', async href => {
    const url = new URL(href);
    if (url.protocol !== 'https:' || url.username || url.password) throw Error('O endereço deve usar uma conexão HTTPS.');
    await shell.openExternal(url.href);
    return true;
  });
  handle('open-source', async raw => {
    const url=new URL(raw);
    if(url.protocol!=='https:'||!['github.com','learn.chatgpt.com','docs.github.com','antigravity.google','openrouter.ai','opencode.ai','agentclientprotocol.com'].includes(url.hostname)){
      throw Error('A referência externa está indisponível.');
    }
    await shell.openExternal(url.href);
    return true;
  });
  handle('clipboard', value => {
    if (typeof value !== 'string' || value.length > 16000) throw Error('Valor inválido.');
    clipboard.writeText(value);return true;
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', openMain);
  app.whenReady().then(async () => {
    registerDiagrams();
    store = await new Store(app.getPath('userData')).open();
    // The single-instance lock is held before looking for interrupted trials.
    const { dockerTrials } = require('./docker-trials.cjs');
    void dockerTrials.open(store.folder);
    if (process.env.REVERSASHIP_MCP === undefined) {
      try { mcpConfig = await readInstalledMcp(store.folder); installedMcp=!!mcpConfig; }
      catch (error) { mcpConfigError = error; }
    }
    firstUse = !store.data.projectBase && !store.data.view && [store.data.projects,store.data.accounts,store.data.sessions].every(values => !Object.keys(values).length);
    rootFolder = await projectBase(store, chooseProjectBase, process.env.REVERSASHIP_PROJECTS_FOLDER || undefined);
    if (!rootFolder) { app.quit(); return; }
    startupStorage = await storage.startupCache(session.defaultSession, store);
    github = new GitHub(store, notify);
    const service = new Sessions(store, notify, accountAt, github);
    service.anthropic=anthropic.createAnthropic(store,require('electron').safeStorage);
    service.openrouter=openrouter.createOpenRouter(store,require('electron').safeStorage);
    const wasBusy = storage.busy(store.data);
    await service.recoverInterrupted();
    sessions = service;
    if (!wasBusy) {
      await require('./managed-artifacts.cjs').recover({
        busy: () => sessions.running.size > 0 || storage.busy(store.data),
        protectedPaths: [store.folder, rootFolder, ...Object.values(store.data.projects)
          .map(project => project.folder).filter(Boolean)]
      });
    }
    registerHandlers();
    openMain();
    if (app.isPackaged && updateStage) window.once('ready-to-show',()=>{
      confirmLaunch(appTarget,updateStage,app.getVersion(),updateFailure).catch(()=>{
        dialog.showErrorBox('Atualização','Não foi possível confirmar a reabertura. A cópia de segurança foi mantida.');
      });
    });
    if (updateFailure) {
      const reason=updateFailure;
      dialog.showErrorBox('Atualização não concluída', (reason==='space'?'Espaço insuficiente. ':
        reason==='hash'?'O SHA-256 do pacote mudou. ':'Falha ao instalar ou reabrir o aplicativo. ')+
        'A versão anterior foi reaberta. Confira as permissões da pasta antes de tentar novamente.');
    }
    setupMcp();
    const icon = nativeImage.createFromPath(iconPath);
    if (!icon.isEmpty()) {
      tray = new Tray(icon.resize({ width: 16, height: 16 }));
      tray.setToolTip('ReversaShip');
      tray.on('double-click', openMain);
      tray.setContextMenu(Menu.buildFromTemplate([
        { label: 'Abrir ReversaShip', click: openMain },
        { label: 'Encerrar ReversaShip', click: async () => {
          if (sessions.running.size) {
            const result = await dialog.showMessageBox({ type: 'question', buttons: ['Continuar trabalhando', 'Encerrar o app'],
              defaultId: 0, cancelId: 0, message: 'Há trabalhos em execução. Encerrar agora interrompe suas conexões.' });
            if (result.response !== 1) return;
          }
          app.quit();
        }}
      ]));
    }
  }).catch(error => { dialog.showErrorBox('ReversaShip', error.message);app.quit(); });
  app.on('activate', openMain);
  app.on('window-all-closed', () => { if (!tray) app.quit(); });
  app.on('before-quit', () => { exiting = true;void mcpServer?.stop();sessions?.close();shutdownProcesses(); });
}
