'use strict';

// Local preparation never grants permission to run a plan. The update service owns
// all approvals, tests, transfers, recovery and activation.
const fs = require('node:fs/promises');
const path = require('node:path');
const {localProjectFile, remoteSpec, projectFiles} = require('./projects.cjs');
const {productionUrl,git} = require('./delivery.cjs');
const profile = require('./update-profile.cjs');

const executor=require('./project-executor.cjs');
const file = '.reversaship/delivery.json';
const testFiles = {node:'.reversaship/test.cjs', compose:'.reversaship/compose.yaml'};
const changed = 'A configuração ou a revisão mudou. Confira novamente antes de continuar.';
const uncertain = 'Há uma operação sem confirmação. Consulte o resultado em Ambiente e produção antes de continuar.';

async function regular(folder, name) {
  const full = await localProjectFile(folder,name,true);
  const stat = await fs.lstat(full).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (!stat) return null;
  if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1 || stat.size > 131072) {
    throw Error('Confira se '+name+' é um arquivo comum do projeto com até 128 KiB.');
  }
  return full;
}

function hasPending(project) {
  return Object.values(project.updateRuns || {}).some(run => {
    const done = run.completed || {};
    return run.pending || run.registration?.state==='pending' ||
      done.activate && !done.verify && !done.verifyRollback || done.rollback && !done.verifyRollback;
  });
}

async function inspect(project) {
  const {folder,production} = project;
  const result = {status:'partial', existing:true, destination:production ? productionUrl(production) : null};
  const issue = reason => ({...result, reason});
  try {
    if (!folder || path.relative(folder,await fs.realpath(folder))) return issue('Abra novamente a pasta local do projeto.');
    if (hasPending(project)) return issue(uncertain);
    const source = await regular(folder,file);
    if (!source) {
      if (await profile.configured(project)) return issue('Há uma receita no Git ou um histórico de atualização. Confira a ausência de '+file+' na pasta antes de continuar.');
      const tests = [];
      for (const [method,name] of Object.entries(testFiles)) if (await regular(folder,name)) tests.push(method);
      return {...result,status:'absent',existing:false,tests,
        revision:profile.digest([project.key,folder,production,tests]),
        reason:production?'Este projeto ainda não tem uma receita de atualização.':'Vincule o destino SSH antes de preparar a receita.'};
    }
    const body = await fs.readFile(source,'utf8');
    const recipes = profile.parseRecipe(body);
    if (!production) return issue('A receita existe. Configure o destino SSH para compará-lo com o projeto.');
    const matches = recipes.filter(plan => productionUrl(plan.target)===result.destination);
    if (!matches.length) return issue('O servidor, a porta ou a pasta da receita não correspondem ao destino SSH deste projeto.');
    for (const {methods} of matches) {
      const test = testFiles[methods.test];
      if (test && !await regular(folder,test)) return issue('A receita exige '+test+'. Prepare o teste local e inclua o arquivo no commit.');
    }
    const tracked = await git(project,['ls-tree','HEAD','--',file]).catch(()=>null);
    if (!tracked?.stdout.trim()) return issue('Inclua .reversaship/delivery.json e os testes em um commit do Git neste projeto. Depois, confira novamente.');
    const plans = await profile.plans(project);
    if (plans.some(plan=>plan.recipe!==profile.digest(body))) return issue(changed);
    return {...result, status:'reviewed', plans:plans.map(plan => ({
      id:plan.id, environment:plan.environment, commit:plan.commit, test:plan.methods.test,
      adapter:plan.adapter, ...(plan.executorSha256 && {executorSha256:plan.executorSha256}), mode:plan.privateRehearsal?'rehearsal':plan.automatic?'automatic':'manual',
      previous:Object.values(project.updateRuns || {}).some(run=>run.plan?.environment===plan.environment && run.plan.id!==plan.id),
      attempted:!!project.updateRuns?.[plan.id]
    }))};
  } catch (error) {
    if (error.message.includes('pasta limpa')) return issue('Há alterações pendentes ou não foi possível confirmar o commit. Confira o Git e registre as alterações antes de revisar novamente.');
    return issue(error.code || error.cmd ? 'Confira a leitura dos arquivos locais e se a receita e os testes estão no commit.' : error.message);
  }
}

async function prepare(project, input, store) {
  const state = await inspect(project);
  if (state.status!=='absent' || !state.destination || state.revision!==input.revision) throw Error(changed);
  const remote = project.production;
  const target = remoteSpec(remote.host,remote.folder,remote.port);
  const {environment,projectId,test,adapter,mode} = input;
  if (![projectId,environment].every(v=>typeof v==='string' && /^[a-z][a-z0-9-]{0,47}$/.test(v))) {
    throw Error('Use identificadores de até 48 caracteres. Comece com uma letra minúscula e use apenas letras minúsculas, números e hífen.');
  }
  const automatic = mode==='automatic'||mode==='project';
  if (!automatic && mode!=='manual') throw Error('Escolha como a atualização será conduzida.');
  if (!state.tests.includes(test) && !(test==='manual' && !automatic)) throw Error('Escolha um teste local disponível para este projeto.');
  if (automatic && (typeof adapter!=='string' || !adapter)) throw Error('Informe o identificador do adaptador do servidor.');
  const method = automatic?'recipe':'manual';
  const steps = {test,preflight:automatic?'recipe':'ssh',backup:method,restore:method,activate:method,verify:method,rollback:method};
  const config = {...target,steps,...(automatic ? {automatic,adapter} : {})};
  if (mode==='project') {
    if (!executor.valid(input.executorSha256)||!store) throw Error('Informe os 64 caracteres do SHA-256 conferido fora do repositório.');
    config.executorSha256=input.executorSha256;
  }
  const body = JSON.stringify({version:1,project:projectId,environments:{[environment]:config}},null,2)+'\n';
  const [plan]=profile.parseRecipe(body);
  const approval=plan.executorSha256 && executor.binding(project,plan,await profile.endpoint(remote));
  await projectFiles(project,{operation:'write',file,text:body},null);
  if(approval)await savePin(store,project,approval);
  return inspect(project);
}

async function savePin(store,project,approval){
  const before=project.executorApproval;
  project.executorApproval=approval;
  try {await store.save()} catch(error){ project.executorApproval=before;throw error }
}

// Only an explicit request may check SSH. No tickets, receipts or update steps.
async function probe(project, id, updates, confirmedHash) {
  if (hasPending(project)) throw Error(uncertain);
  const current = async () => {
    const plans = await profile.plans(project).catch(()=>[]);
    const plan = plans.find(item=>item.id===id);
    if (!plan) throw Error(changed);
    return plan;
  };
  const plan = await current();
  const server = await updates.ops.endpoint(project.production).catch(()=>null);
  const run = project.updateRuns?.[id];
  if (!server || (run && run.server!==server)) throw Error('Confira o destino efetivo no OpenSSH antes de seguir.');
  const pin=plan.executorSha256 && executor.binding(project,plan,server);
  const needsTrust=pin && project.executorApproval!==pin;
  if(needsTrust&&confirmedHash!==plan.executorSha256)throw Error(executor.message);
  const checked=needsTrust?{...project,executorApproval:pin}:project;
  const result = await updates.checkServer(checked,plan,server);
  await current();
  if(needsTrust)await savePin(updates.store,project,pin);
  if (!plan.automatic) return 'Destino conferido. Este plano exige etapas manuais com comprovantes.';
  if (plan.privateRehearsal || result?.mode==='rehearsal') return 'Destino exclusivo para ensaio. A ativação está bloqueada.';
  if (result?.mode!=='deploy' || !result.full) throw Error('O servidor não confirmou ativação, verificação e retorno.');
  return 'Destino e executor conferidos. A autorização de publicação depende dos testes e da restauração desta revisão em Ambiente e produção.';
}

module.exports = {inspect,prepare,probe,hasPending};
