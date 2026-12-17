// Read-only projections of native records. A checkpoint is evidence, never a command.
const { createHash } = require('node:crypto');
const { posix } = require('node:path');
const { load, JSON_SCHEMA } = require('js-yaml');
const { readProject, projectFile, projectFilesNamed, readState } = require('./projects.cjs');

const paths = {
  queue: '.reversa/forward-autonomous.json',
  idea: '.reversa/active-ideation.json',
  feature: '.reversa/active-requirements.json'
};
const hash = text => createHash('sha256').update(text).digest('hex');
const nonempty = value => typeof value === 'string' && !!value.trim();
const safePath = value => nonempty(value) && !/[:\\\0]/.test(value) && value.split('/').every(x=>x && x!=='.' && x!=='..');
const warning = (reference, reason, kind='feature', path='standard') => ({
  id:'reversa-warning/'+reference, kind, path, reference, status:'Conferir registro',
  title:'Conferir '+posix.basename(reference), detail:reason, warning:true
});

async function jsonRecord(project, reference) {
  const text = await readProject(project, reference);
  if (text === null && !await projectFile(project, reference)) return null;
  try {
    const data = JSON.parse(text.replace(/^\uFEFF/, ''));
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch { /* The caller exposes unreadable records in Tasks. */ }
  return false;
}

async function bugs(project) {
  const files = await projectFilesNamed(project, '_reversa_bugs', 'bug.md', 4);
  return Promise.all(files.filter(file => /^_reversa_bugs\/[^/]+\/bugs\/[^/]+\/bug\.md$/.test(file)).map(async file => {
    const content = await readProject(project,file);
    const header = content?.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)?.[1];
    let bug;
    try { if (header) bug = load(header, { schema:JSON_SCHEMA }); } catch { /* Keep the file visible. */ }
    const done = await projectFile(project,posix.join(posix.dirname(file),'DONE.md'));
    if (!/^BUG-(?:\d+|\d{8}-[A-Z0-9]{4})$/.test(bug?.id || '') || !nonempty(bug?.title) ||
        !['open','active','resolved'].includes(bug.status)) {
      return warning(file, 'Não foi possível validar o registro do defeito. ' +
        (done ? 'Há um arquivo de encerramento. Confira o registro antes de prosseguir.' : 'O arquivo original foi preservado.'), 'bug');
    }
    const closed = bug.status==='resolved' && !!done && bug.closure?.satisfied===true && nonempty(bug.resolution_kind);
    return {
      id:'reversa-bug/'+bug.id, bugId:bug.id, kind:'bug', path:'standard', title:bug.title, reference:file,
      priority:/^P[0-3]$/.test(bug.priority) ? bug.priority : undefined,
      status:closed ? 'Encerrada' : done ? 'Conferir registro' : bug.status==='open' ? 'Pendente' : 'Para continuar',
      warning:!!done && !closed,
      detail:[bug.id,bug.origin?.type,bug.phase,done && !closed && 'O arquivo de encerramento diverge do registro.'].filter(Boolean).join(' · '),
      ...(closed ? {result:{title:bug.title,detail:bug.resolution_kind,documents:[file]}} : {})
    };
  }));
}

const itemLabels = {done:'Concluída',skipped:'Pulada',blocked:'Bloqueada',running:'Em curso',pending:'Pendente'};
function queueRecord(queue) {
  if (queue===null) return null;
  const id=queue?.['started-at'];
  if (!nonempty(id) || !['running','paused','blocked','done'].includes(queue.status) ||
      !Array.isArray(queue.queue) || !queue.queue.length ||
      !queue.queue.every(x=>nonempty(x?.item) && Object.hasOwn(itemLabels,x.status))) {
    return warning(paths.queue,'Não foi possível confirmar a ordem ou o estado da fila automática.');
  }
  const items=queue.queue.map((entry,index)=>({
    number:index+1, title:entry.item, state:entry.status, label:itemLabels[entry.status],
    folder:entry['feature-dir'], stage:entry['last-stage'], note:nonempty(entry.note)?entry.note:''
  }));
  const count = state => items.filter(x=>x.state===state).length;
  const blocked=count('blocked'), skipped=count('skipped');
  const summary=[count('done')+' de '+items.length+(items.length===1?' concluída':' concluídas'),
    blocked && blocked+(blocked===1?' bloqueada':' bloqueadas'),
    skipped && skipped+(skipped===1?' pulada':' puladas')].filter(Boolean).join(' · ');
  const finished=queue.status==='done';
  const review=finished && items.some(x=>!['done','skipped'].includes(x.state));
  return {
    id:'reversa-batch/'+id,kind:'feature',path:'standard',title:'Fila automática de funções',
    family:'queue',reference:paths.queue,items,detail:summary,checkpoint:queue.status,
    status:review?'Conferir registro':finished?'Encerrada':queue.status==='blocked'||blocked?'Bloqueada':'Para continuar',
    options:{mode:'auto'}, warning:review,
    ...(finished&&!review?{result:{title:'Fila processada',detail:summary,documents:[]}}:{})
  };
}

function featureRecords(active, queue) {
  if (active===null) return [];
  if (active===false || (active['paused-features']!=null && !Array.isArray(active['paused-features']))) {
    return [warning(paths.feature,'Não foi possível validar o ponto de retomada das funções.')];
  }
  const records=[];
  const owned=new Set(queue?.items?.map(item=>item.folder).filter(Boolean));
  for (const feature of active['paused-features']||[]) {
    const folder=feature?.['feature-dir'];
    if (owned.has(folder)) continue;
    if (!safePath(folder) || !nonempty(feature['short-name'])) {
      records.push(warning(paths.feature,'Há uma função pausada sem identificação suficiente.'));
      continue;
    }
    records.push({
      id:'reversa-feature/'+folder,kind:'feature',path:'resume',
      title:[feature['feature-id'],feature['short-name']].filter(Boolean).join('-'),
      reference:paths.feature,detail:feature['paused-from-stage']||'',status:'Para continuar',family:'paused'
    });
  }
  const folder=active['feature-dir'], stage=active['current-stage'];
  if (safePath(folder) && nonempty(stage) && !['done','vazio'].includes(stage) && !owned.has(folder) && !queue?.warning) {
    // Completing a planning request does not imply an obligation to implement it.
    records.push({id:'reversa-active/'+folder,kind:'feature',path:'standard',family:'feature',
      title:active['short-name']||posix.basename(folder),reference:paths.feature,detail:'Etapa salva · '+stage,
      checkpoint:stage,status:'Sugerida',options:{mode:'guided'}});
  }
  return records;
}

function ideaRecord(idea) {
  if (idea===null || idea?.['current-stage']==='done') return null;
  const stage=idea?.['current-stage'], id=idea?.['session-id'];
  if (!nonempty(stage) || !nonempty(String(id??'')) || !nonempty(idea['short-name'])) {
    return warning(paths.idea,'Não foi possível validar a sessão de ideias.','brainstorm','idea');
  }
  return {id:'reversa-idea/'+id+'/'+idea['short-name'],kind:'brainstorm',path:'idea',family:'idea',
    checkpoint:stage,title:'Brainstorm · '+idea['short-name'],detail:'Etapa salva · '+stage,
    reference:paths.idea,status:'Para continuar'};
}

async function assumptions(project, state) {
  const base=state?.forward_folder || '_reversa_forward';
  if (!safePath(base)) return [];
  const files=await projectFilesNamed(project,base,'questions.md',3);
  const reviews=[];
  for (const file of files) {
    const text=await readProject(project,file);
    if (!text || !/premissa(?:s)?\s+(?:adotada|assumida)|dúvidas (?:adiadas|para revisão)/i.test(text)) continue;
    reviews.push({id:'reversa-assumptions/'+file,kind:'feature',path:'standard',family:'assumptions',
      reference:file, revision:hash(text),title:'Revisar premissas · '+posix.basename(posix.dirname(file)),
      status:'Revisão disponível',detail:'Confira as decisões que o Reversa adotou nesta função. A revisão não inicia a implementação.'});
  }
  return reviews;
}

async function readRecords(project) {
  const [records,queue,active,idea,reviews]=await Promise.all([
    bugs(project),jsonRecord(project,paths.queue),jsonRecord(project,paths.feature),jsonRecord(project,paths.idea),
    readState(project).then(state=>assumptions(project,state))
  ]);
  const batch=queueRecord(queue);
  const entries=[...records,batch,...featureRecords(active,batch),ideaRecord(idea),...reviews].filter(Boolean);
  return [...new Map(entries.map(x=>[x.id,x])).values()];
}

// Only associate a desktop session with a checkpoint it actually changed or opened.
const families = {queue:'reversa-forward-autonomous',idea:'reversa-brainstorm',feature:'reversa-forward'};
function checkpointKey(record) {
  return hash(JSON.stringify([record.id,record.checkpoint,record.items]));
}
function bindings(before, after, job) {
  const old=new Map(before.map(x=>[x.id,checkpointKey(x)]));
  return after.filter(x=>!x.warning && families[x.family]===job.skill &&
    (job.nativeTask===x.id || old.get(x.id)!==checkpointKey(x))).map(x=>x.id);
}
function attachOwners(records, jobs) {
  return records.map(record=>{
    const job=jobs.findLast(j=>j.nativeTask===record.id || j.workRefs?.includes(record.id));
    return job ? {...record,owner:job.task} : record;
  });
}

async function validateStart(project, id, skill) {
  const record=(await readRecords(project)).find(item=>item.id===id);
  const expected=record && (record.bugId?'reversa-debugger-fix':record.family==='paused'?'reversa-resume':families[record.family]);
  if (!expected || record.warning || record.result || expected!==skill) {
    throw Error('O registro do Reversa mudou. Confira a situação atual em Tarefas antes de continuar.');
  }
}

module.exports={ readRecords, bindings, attachOwners, queueRecord, paths, jsonRecord, validateStart };
