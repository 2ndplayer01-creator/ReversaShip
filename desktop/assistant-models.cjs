// Global preferences for the two isolated calls. The work session keeps its own settings.
const roles = new Set(['answers','interpreter']);
function claudeChoice(sessions,settings) {
  return settings?.acct==='claude-native'||settings?.provider==='anthropic'||
    sessions.store.data.accounts?.[settings?.acct]?.provider==='anthropic';
}
const ollama=require('./ollama.cjs');
const disconnected = () => Error('Confira a conta em Contas conectadas → IA do ReversaShip.');
function routerChoice(sessions,settings) {
  return settings?.provider==='openrouter' || sessions.store.data.accounts?.[settings?.acct]?.provider==='openrouter';
}

async function resolveAssistant(sessions, role, job) {
  if (job.settings?.acct===require('./antigravity-cli.cjs').antigravity.id) {
    throw Error('Esta consulta auxiliar não está disponível no Antigravity.');
  }
  const settings = sessions.store.data.assistantModels?.[role] ?? job.settings;
  ollama.checkSelection(settings);
  if (routerChoice(sessions,settings)) {
    if (job.settings?.acct===ollama.local.id) throw Error('Esta tarefa é local. Escolha Ollama ou use o modelo da tarefa nas preferências auxiliares.');
    return sessions.openrouter.selection(settings);
  }
  const claude=claudeChoice(sessions,settings);
  if (!claude && settings?.acct===ollama.local.id) return {account:ollama.local,model:settings.model};
  if (job.settings?.acct===ollama.local.id) throw Error('Esta tarefa é local. Escolha Ollama ou use o modelo da tarefa nas preferências auxiliares.');
  if (claude) return sessions.anthropic.selection(settings);
  const account = settings && await sessions.accountAt(settings.acct);
  if (!settings?.model || settings.provider!=null && settings.provider!=='openai' || account?.provider !== 'openai') throw disconnected();
  return { account, model:settings.model, effort:settings.reasoningEffort, serviceTier:settings.serviceTier };
}

async function saveAssistantModel(sessions, {role, model}) {
  if (!roles.has(role)) throw Error('Escolha uma função do ReversaShip.');
  let choice = null;
  ollama.checkSelection(model);
  if (routerChoice(sessions,model)) {
    choice=await sessions.openrouter.verify(model);
  } else if (claudeChoice(sessions,model)) {
    choice=await sessions.anthropic.verify(model);
  } else if (model !== null) {
    const account = model?.acct===ollama.local.id ? ollama.local : await sessions.accountAt(model?.acct);
    if (account===ollama.local) await ollama.check(model.model,false);
    else if (model?.provider!=null && model.provider!=='openai' || account?.provider !== 'openai') throw disconnected();
    const text = value => typeof value === 'string' && value.trim() && !/[\r\n\0]/.test(value);
    if (!text(model.model) || model.reasoningEffort != null && !text(model.reasoningEffort) || model.serviceTier != null && !text(model.serviceTier)) {
      throw Error('Escolha um modelo e um nível disponíveis na conta.');
    }
    choice = {acct:account.id, model:model.model};
    for (const key of ['modelLabel','reasoningEffort','reasoningLabel','serviceTier','speedLabel']) if (text(model[key])) choice[key]=model[key];
  }
  const store = sessions.store;
  const previous = store.data.assistantModels;
  const next = {...previous,[role]:choice};
  store.data.assistantModels = next;
  try { await store.save(); }
  catch(error) {
    if (store.data.assistantModels===next) store.data.assistantModels=previous;
    throw error;
  }
  return next;
}
module.exports = {resolveAssistant,saveAssistantModel};
