const { contextBridge, ipcRenderer } = require('electron');
const updateMethods = ['app-update-check','app-update-notes','app-update-install'];
let installClick=false, routerClick=false, claudeClick=false;
document.addEventListener('click',event=>{
  claudeClick=event.isTrusted && event.target?.id==='rs-register-anthropic';
  if (claudeClick) setTimeout(()=>{claudeClick=false;},0);
  routerClick=event.isTrusted && event.target?.id==='rs-register-openrouter';
  if (routerClick) setTimeout(()=>{routerClick=false;},0);
  installClick=event.isTrusted && event.target?.id==='rs-install-update';
  if (installClick) setTimeout(()=>{ installClick=false; },0);
},true);

const methods = ['boot', 'storage', 'storage-review', 'save-view', 'scan', 'resolve-folder', 'pick-folder', 'pick-ssh-key', 'register', 'project', 'review-feature-docs', 'session', 'work-files', 'mcp-route-receipt', 'connect-account', 'cancel-account-login', 'account-state', 'catalog',
  'edit-policy', 'open-edit-policy', 'save-edit-policy', 'answer-help', 'cancel-answer-help', 'assistant-model',
  'github-repos', 'github-preview', 'github-confirm', 'github-cancel',
  'production-save', 'production-check', 'environment', 'environment-start', 'environment-test', 'production-review', 'production-send',
  'local-production', 'local-prepare', 'local-web', 'local-access', 'local-switch', 'deploy-inspect', 'deploy-prepare', 'deploy-probe', 'update-review', 'update-step', 'ssh-remember',
  'disconnect-account', 'github-link', 'github-code', 'github-info', 'github-select', 'github-first', 'github-push', 'site', 'docs-link', 'work-result', 'clipboard', 'open-source'];
const api = Object.fromEntries([...methods,...updateMethods].map(method => [method, async (payload) => {
  if (method==='app-update-install') {
    if (!installClick) throw Error('Clique em Atualizar para autorizar.');
    installClick=false;
  }
  const result = await ipcRenderer.invoke('reversaship:' + method, payload);
  if (result?.error) throw Error(result.error);
  return result?.value;
}]));
// Only this trusted submit crosses IPC with the password. No credential getter.
api.registerAnthropic = async ({name,attempt})=>{
  const field=document.getElementById('rs-anthropic-key');
  if(!claudeClick||field?.type!=='password')throw Error('Clique em Conectar conta.');
  claudeClick=false;
  const key=field.value.trim();
  field.value='';
  const result=await ipcRenderer.invoke('reversaship:register-anthropic',{name,attempt,key})
    .catch(()=>{throw Error('Não foi possível registrar a conta Claude.');});
  if(result?.error)throw Error(result.error);
  return result.value;
};
api.registerOpenRouter = async ({name,attempt}) => {
  const field=document.getElementById('rs-openrouter-key');
  if (!routerClick || field?.type!=='password') throw Error('Clique em Conectar conta.');
  routerClick=false;
  const key=field.value.trim();
  field.value='';
  const result=await ipcRenderer.invoke('reversaship:register-openrouter',{name,attempt,key})
    .catch(()=>{throw Error('Não foi possível registrar a conta OpenRouter.');});
  if (result?.error) throw Error(result.error);
  return result.value;
};
api.onEvent = callback => {
  const listener = (_, message) => callback(message);
  ipcRenderer.on('reversaship:event', listener);
  return () => ipcRenderer.removeListener('reversaship:event', listener);
};
contextBridge.exposeInMainWorld('reversaDesktop', Object.freeze(api));
