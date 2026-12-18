const { contextBridge, ipcRenderer } = require('electron');

const methods = ['boot', 'storage', 'storage-review', 'save-view', 'scan', 'resolve-folder', 'pick-folder', 'pick-ssh-key', 'register', 'project', 'session', 'work-files', 'mcp-route-receipt', 'connect-account', 'cancel-account-login', 'account-state', 'catalog',
  'edit-policy', 'save-edit-policy', 'answer-help', 'cancel-answer-help', 'assistant-model',
  'production-save', 'production-check', 'environment', 'environment-start', 'environment-test', 'production-review', 'production-send',
  'local-production', 'local-prepare', 'local-web', 'local-access', 'local-switch', 'deploy-inspect', 'deploy-prepare', 'deploy-probe', 'update-review', 'update-step', 'ssh-remember',
  'disconnect-account', 'github-link', 'github-code', 'github-info', 'github-select', 'github-first', 'github-push', 'site', 'docs-link', 'work-result', 'clipboard', 'open-source'];
const api = Object.fromEntries(methods.map(method => [method, async (payload) => {
  const result = await ipcRenderer.invoke('reversaship:' + method, payload);
  if (result?.error) throw Error(result.error);
  return result?.value;
}]));
api.onEvent = callback => {
  const listener = (_, message) => callback(message);
  ipcRenderer.on('reversaship:event', listener);
  return () => ipcRenderer.removeListener('reversaship:event', listener);
};
contextBridge.exposeInMainWorld('reversaDesktop', Object.freeze(api));
