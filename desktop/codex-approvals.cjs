// Only the label and an opaque choice go to the renderer. Policy amendments
// stay bound to the live server callback and are returned exactly as received.
const command = 'item/commandExecution/requestApproval';
const files = 'item/fileChange/requestApproval';
const permission = 'item/permissions/requestApproval';
const methods = new Set([command, files, permission, 'execCommandApproval', 'applyPatchApproval']);
const labels = new Map([
  ['accept','Aprovar esta vez'], ['acceptForSession','Aprovar nesta sessão'],
  ['decline','Recusar'], ['cancel','Cancelar a execução']
]);

function commandChoices(data) {
  if (Array.isArray(data.availableDecisions)) return data.availableDecisions;
  const decisions = ['accept', 'acceptForSession'];
  if (data.proposedExecpolicyAmendment) {
    decisions.push({acceptWithExecpolicyAmendment:{execpolicy_amendment:data.proposedExecpolicyAmendment}});
  }
  for (const amendment of data.proposedNetworkPolicyAmendments || []) {
    decisions.push({applyNetworkPolicyAmendment:{network_policy_amendment:amendment}});
  }
  return [...decisions,'decline','cancel'];
}

function describe(decision, index, isCommand) {
  if (labels.has(decision)) return { value:decision, label:labels.get(decision), response:{decision} };
  if (!isCommand) return null;
  const prefix = decision?.acceptWithExecpolicyAmendment?.execpolicy_amendment;
  const network = decision?.applyNetworkPolicyAmendment?.network_policy_amendment;
  const value = 'rule-' + index;
  if (Array.isArray(prefix) && prefix.length && prefix.every(part => typeof part === 'string' && part.length)) {
    return { value, label:'Aprovar e salvar regra no Codex', response:{decision},
      detail:'Vale também para comandos futuros que comecem com estes argumentos, inclusive fora deste projeto.\n' +
        prefix.map(part => /^[\w./:-]+$/.test(part) ? part : JSON.stringify(part)).join(' ') };
  }
  if (network?.host && ['allow','deny'].includes(network.action)) {
    return { value, label:(network.action==='allow'?'Permitir':'Bloquear')+' e salvar regra de rede', response:{decision},
      detail:'A regra fica salva no Codex para este destino.\n'+network.host };
  }
  return null;
}

function permissionChoices(profile) {
  const permissions = {};
  if (profile?.network) permissions.network = profile.network;
  if (profile?.fileSystem) permissions.fileSystem = profile.fileSystem;
  return [
    {value:'turn',label:'Permitir neste turno',response:{permissions,scope:'turn'}},
    {value:'session',label:'Permitir nesta sessão',response:{permissions,scope:'session'}},
    {value:'decline',label:'Recusar',response:{permissions:{},scope:'turn'}}
  ];
}

function permissionText(profile) {
  if (!profile) return '';
  const rows = [];
  if (profile.network?.enabled) rows.push('Acesso à rede');
  const fs = profile.fileSystem;
  for (const file of fs?.read || []) rows.push('Ler · '+file);
  for (const file of fs?.write || []) rows.push('Gravar · '+file);
  for (const {access,path} of fs?.entries || []) {
    const label = ({read:'Ler',write:'Gravar',deny:'Negar'})[access] || access;
    rows.push(label + ' · ' + (path.path || path.pattern || JSON.stringify(path.value)));
  }
  return rows.join('\n') || JSON.stringify(profile);
}

function optionsFor(method, data) {
  if (method===permission) return permissionChoices(data.permissions);
  if (method==='execCommandApproval' || method==='applyPatchApproval') {
    const legacy = ['approved','approved_for_session',{denied:{rejection:'Recusado pela pessoa.'}},'abort'];
    return [...labels].map(([value,label],i)=>({value,label,response:{decision:legacy[i]}}));
  }
  const decisions = method===command ? commandChoices(data) : data.availableDecisions ?? [...labels.keys()];
  return decisions.map((item,i)=>describe(item,i,method===command)).filter(Boolean);
}

async function askApproval(ask, method, data) {
  const choices = optionsFor(method, data);
  if (!choices.length) throw Error('O Codex não ofereceu uma decisão compatível. Nenhuma permissão foi concedida.');
  const multiple = choices.filter(c=>c.detail).length > 1;
  const detail = [data.reason, Array.isArray(data.command) ? JSON.stringify(data.command) : data.command,
    data.cwd, data.grantRoot, ...Object.keys(data.fileChanges || {}),
    data.networkApprovalContext?.host, permissionText(data.permissions || data.additionalPermissions)]
    .filter(Boolean).join('\n') || 'Confira a solicitação do Codex antes de decidir.';
  const options = choices.map(({value,label,detail},i)=>({value,label:multiple && detail ? label+' ('+(i+1)+')' : label}));
  const field = {id:'decision',label:'Decisão',type:'choice',approval:true,options,
    descriptions:choices.map(choice=>choice.detail || '')};
  const answer = await ask('Aprovar esta operação?', detail, [field]);
  const selected = choices.find(choice=>choice.value===answer?.decision);
  if (!selected) throw Error('Pedido encerrado sem conceder acesso.');
  return selected.response;
}

module.exports = { isApproval: method=>methods.has(method), askApproval };
