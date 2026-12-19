const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFile } = require('node:child_process');
const { available, execute } = require('./process.cjs');
const { sshOptions, remoteSpec, confirmRemote } = require('./projects.cjs');
const { git, cleanRevision, productionUrl } = require('./delivery.cjs');

const executor = require('./project-executor.cjs');
const file = '.reversaship/delivery.json';
const name = /^[a-z][a-z0-9-]{0,47}$/;
const stages = ['test','preflight','backup','restore','stage','activate','verify','rollback','verifyRollback'];
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
function fields(value, keys) {
  if (!object(value) || Object.keys(value).some(k=>!keys.includes(k))) throw Error('Campo desconhecido na receita de atualização.');
}

function parseRecipe(body) {
  let doc;
  try { doc = JSON.parse(body); } catch { throw Error('Confira o JSON da receita de atualização.'); }
  fields(doc, ['version','project','environments']);
  if (doc.version !== 1 || typeof doc.project !== 'string' || !name.test(doc.project) ||
      !object(doc.environments) || !Object.keys(doc.environments).length) throw Error('Informe versão 1, projeto e ambientes na receita.');
  return Object.entries(doc.environments).map(([environment, profile])=>{
    fields(profile, ['host','folder','port','adapter','steps','automatic','release','privateRehearsal','executorSha256']);
    const target = remoteSpec(profile.host, profile.folder, profile.port);
    if (!name.test(environment) || /[\x00-\x1f\x7f]/.test(target.folder) || target.folder.split('/').some(s=>s==='..'||s==='.')) {
      throw Error('Confira o identificador do ambiente e o caminho canônico.');
    }
    const { steps, adapter } = profile;
    fields(steps, ['test','preflight','backup','restore','activate','verify','rollback']);
    for (const step of ['test','preflight','backup','restore','activate','verify','rollback']) {
      const allowed = step === 'test' ? ['manual','compose','node'] : step === 'preflight' ? ['ssh','recipe','manual'] : ['recipe','manual'];
      if (!allowed.includes(steps[step])) throw Error('Etapa ausente ou método inválido na receita de atualização.');
    }
    const scripted = Object.values(steps).includes('recipe');
    if (scripted ? typeof adapter !== 'string' || !name.test(adapter) : adapter !== undefined) {
      throw Error('Use um identificador de adaptador versionado somente para etapas de receita.');
    }
    const { automatic, release, executorSha256 } = profile;
    if (executorSha256!==undefined && (!automatic || !executor.valid(executorSha256))) throw Error(executor.message);
    if (automatic !== undefined && (automatic !== true || !['compose','node'].includes(steps.test) ||
        Object.entries(steps).some(([key,value])=>key!=='test' && value!=='recipe'))) {
      throw Error('Para atualizar automaticamente, configure testes locais e todas as etapas do adaptador.');
    }
    if (release !== undefined) {
      fields(release, ['commit','tree']);
      if (!automatic || ![release.commit,release.tree].every(v=>typeof v==='string' && /^[0-9a-f]{40}$/.test(v))) {
        throw Error('Confira o commit e a árvore da versão escolhida.');
      }
    }
    const methods = { ...steps, stage:'git', verifyRollback:steps.verify };
    if (profile.privateRehearsal!==undefined && (profile.privateRehearsal!==true || !automatic || !release)) {
      throw Error('O envio privado exige um ensaio automático com commit e árvore definidos.');
    }
    return { project:doc.project, environment, target, adapter, methods, ...(executorSha256 && {executorSha256}), ...(automatic && {automatic,release}),
      ...(profile.privateRehearsal && {privateRehearsal:true}) };
  });
}

async function configured(project) {
  if (project.updateRuns && Object.keys(project.updateRuns).length) return true;
  if (!project.folder) return false;
  try { await fs.lstat(path.join(project.folder,file)); return true; }
  catch (error) { if (error.code !== 'ENOENT') throw Error('Não foi possível conferir a receita de atualização.'); }
  try { return !!(await git(project,['ls-tree','HEAD','--',file])).stdout.trim(); }
  catch { return false; }
}

async function tracked(project, commit, relative) {
  const meta = (await git(project,['ls-tree',commit,'--',relative])).stdout;
  if (!/^100(?:644|755) blob /.test(meta)) throw Error('Registre ' + relative + ' no commit como arquivo comum.');
  const local = path.join(project.folder,relative);
  if (path.relative(local,await fs.realpath(local)) || (await fs.stat(local)).size > 131072) throw Error('Confira o tamanho e o caminho de ' + relative + '.');
  const version = (await git(project,['show',commit+':'+relative],{maxBuffer:150000})).stdout;
  if ((await fs.readFile(local,'utf8')).replaceAll('\r\n','\n') !== version.replaceAll('\r\n','\n')) {
    throw Error('A receita local diverge do commit. Confira a versão.');
  }
  return version;
}

// A local test must belong to this project, never to a parent repository.
async function reviewNodeTest(project) {
  const commit = await cleanRevision(project);
  if (!commit) throw Error('Registre as alterações e mantenha a pasta limpa antes de testar.');
  const {stdout} = await git(project,['rev-parse','--show-toplevel']);
  if (path.relative(project.folder,stdout.trimEnd())) throw Error('Confira a raiz Git do projeto.');
  await tracked(project,commit,'.reversaship/test.cjs');
  return commit;
}

async function plans(project) {
  if (!project.production) throw Error('Configure o destino SSH para selecionar um ambiente.');
  const commit = await cleanRevision(project);
  if (!commit) {
    const policy = '.reversa/reversa-config.json';
    const untracked = await git(project, ['ls-files','--others','--exclude-standard','-z','--',policy])
      .then(({stdout}) => stdout === policy+'\0', () => false);
    const hint = untracked ? ' O Git lista '+policy+' como não rastreado. Confira a origem e as permissões com o responsável antes de decidir como tratar esse arquivo.' : '';
    throw Error('Registre as alterações e mantenha a pasta limpa para revisar esta versão.'+hint);
  }
  const body = await tracked(project,commit,file);
  const destination = productionUrl(project.production);
  const matches = parseRecipe(body).filter(p=>productionUrl(p.target)===destination);
  if (!matches.length) throw Error('O servidor, a porta ou a pasta não correspondem a um ambiente da receita.');
  if (matches.some(p=>p.methods.test==='compose')) await tracked(project,commit,'.reversaship/compose.yaml');
  if (matches.some(p=>p.methods.test==='node')) await tracked(project,commit,'.reversaship/test.cjs');
  return Promise.all(matches.map(async profile=>{
    const id = digest([project.key,project.folder,project.production,commit,body,profile.environment]);
    // The operational commit may add the recipe to an already audited release.
    // Never send that extra commit or an unrelated checkout to the server.
    if (profile.release) {
      const release = profile.release;
      const read = async args=>(await git(project,['--no-replace-objects',...args])).stdout.trim();
      if (profile.privateRehearsal && /^parent /m.test((await read(['cat-file','commit',release.commit])).split(/\r?\n\r?\n/,1)[0])) {
        throw Error('O ensaio privado exige uma revisão isolada, sem histórico anterior.');
      }
      if (await read(['cat-file','-t',release.commit])!=='commit' ||
          await read(['rev-parse',release.commit+'^{tree}'])!==release.tree ||
          await read(['diff','--no-ext-diff','--no-textconv','--name-only',release.commit,commit,'--','.',':(exclude).reversaship/'])) {
        throw Error('O código local não corresponde à versão escolhida. Separe a receita dos arquivos do produto.');
      }
    }
    return { ...profile, id, commit:profile.release?.commit || commit, checkout:commit, destination, recipe:digest(body) };
  }));
}

async function endpoint(remote) {
  const host = remote.host.replace(/\[([a-f\d:]+)\]$/i,'$1');
  const { stdout } = await execute(await available('ssh'),[...sshOptions(remote),'-G',host],{windowsHide:true,timeout:6000});
  const read = key => stdout.match(new RegExp('^'+key+' (.+)$','mi'))?.[1]?.trim();
  const [user,server,port] = ['user','hostname','port'].map(read);
  if (!user || !server || !port) throw Error('Não foi possível identificar o servidor.');
  return user+'@'+server+':'+port;
}

// The remote side is provisioned independently. Only a constant command reaches
// the remote shell. The selected adapter receives one bounded JSON request on stdin.
async function adapterCall(remote, request, pin) {
  const command=pin===undefined?'reversaship-ops v1':executor.command(remote.folder,pin);
  const binary = await available('ssh');
  const host = remote.host.replace(/\[([a-f\d:]+)\]$/i,'$1');
  return new Promise((resolve,reject)=>{
    const child = execFile(binary,[...sshOptions(remote),'-T',host,command],{
      timeout:request.action==='run'?900000:20000,windowsHide:true,maxBuffer:16384
    },(error,stdout)=>{
      if (!error) {
        try { return resolve(JSON.parse(stdout)); } catch {}
      }
      reject(Error('O adaptador SSH não confirmou a operação.'));
    });
    child.stdin.on('error',()=>{});
    child.stdin.end(JSON.stringify(request)+'\n');
  });
}

async function call(ops, project, plan, action, step, completed) {
  const request = { version:1, project:plan.project, environment:plan.environment, adapter:plan.adapter,
    folder:plan.target.folder, commit:plan.commit, plan:plan.id, action, step,
    operation:digest([plan.id,step]), evidence:Object.fromEntries(Object.entries(completed).map(([k,v])=>[k,v.proof])) };
  if (plan.executorSha256!==undefined) {
    const server=await ops.endpoint(project.production);
    if (plan.target.folder!==project.production.folder || productionUrl(plan.target)!==productionUrl(project.production) ||
        project.executorApproval!==executor.binding(project,plan,server)) throw Error(executor.message);
  }
  const result = await ops.adapterCall(project.production,request,plan.executorSha256);
  if (!object(result) || !['version','project','environment','adapter','folder','commit','plan','operation','action','step']
    .every(k=>request[k]===result[k])) throw Error('A resposta do adaptador não corresponde a este pedido.');
  if (action === 'probe') {
    const required = (plan.automatic ? ['preflight','backup','restore'] : stages).filter(k=>plan.methods[k]==='recipe');
    if (!Array.isArray(result.capabilities) || !required.every(k=>result.capabilities.includes(k)) ||
        result.idempotent!==true || result.status!==true || (plan.automatic && result.protection!=='guarded-v1'))
      throw Error('O servidor não confirmou as capacidades exigidas.');
    if (plan.automatic) {
      const full=['activate','verify','rollback','verifyRollback'].every(k=>result.capabilities.includes(k));
      if (plan.privateRehearsal) {
        const pin=result.privateRelease;
        if (result.mode!=='rehearsal' || result.capabilities.some(k=>!required.includes(k)) ||
            !pin || pin.commit!==plan.commit || pin.tree!==plan.release.tree ||
            pin.ref!=='refs/reversaship/releases/'+plan.commit) {
          throw Error('O destino não confirmou o recebimento privado desta revisão.');
        }
      } else if (result.privateRelease!=null) throw Error('O destino é exclusivo para ensaio privado.');
      return {mode:result.mode,full,restoreProof:result.restoreProof};
    }
  } else if (plan.automatic && action==='status' && result.state==='not-started' && result.unchanged===true) {
    return {notStarted:true};
  } else if (plan.automatic && result.state==='blocked' && result.unchanged===true && action!=='status') {
    throw Object.assign(Error('O servidor bloqueou a operação antes da troca.'),{unchanged:true});
  } else if (result.state!=='done' || typeof result.proof!=='string' || !/^[a-f0-9]{64}$/.test(result.proof)) {
    throw Error('Falta o comprovante da operação.');
  }
  if (!plan.automatic || action==='probe') return result.proof;
  const {previous,snapshot,healthy,preserved,proof} = result;
  if (typeof previous!=='string' || !/^[0-9a-f]{40}$/.test(previous) || previous===plan.commit ||
      (completed.preflight && completed.preflight.previous!==previous)) throw Error('Versão anterior divergente.');
  if (step==='preflight') return {previous,proof};
  if (typeof snapshot!=='string' || !/^[0-9a-f]{64}$/.test(snapshot) ||
      (completed.backup && completed.backup.snapshot!==snapshot)) throw Error('Cópia divergente.');
  if (step==='restore' && result.isolated!==true) throw Error('Ensaio isolado ausente.');
  if (['activate','verify','rollback','verifyRollback'].includes(step)) {
    const expected = ['rollback','verifyRollback'].includes(step) ? previous : plan.commit;
    if (result.active!==expected || preserved!==true) throw Error('Proteção dos dados não comprovada.');
    if (step.startsWith('verify') && healthy!==true) {
      throw Object.assign(Error('Saúde não confirmada.'),{canReturn: step==='verify' && healthy===false && result.safeReturn===true});
    }
  }
  return {previous,snapshot,proof};
}

module.exports = { configured, plans, reviewNodeTest, parseRecipe, stages, digest, call, endpoint, adapterCall, confirmRemote };
