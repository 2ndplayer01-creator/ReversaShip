const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { driverFor } = require('../desktop/providers.cjs');
const { Sessions } = require('../desktop/sessions.cjs');
const { snapshot, observeExecutor, estimateProgress, reviewCounts } = require('../desktop/progress.cjs');
const { observe, frame } = require('../app/progress.js');

async function fixture(t) {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'rs-progress-'));
  t.after(() => fs.rm(folder,{recursive:true,force:true}));
  await fs.mkdir(path.join(folder,'.reversa'));
  await fs.mkdir(path.join(folder,'_reversa_sdd'));
  const plan = '- [x] Extração\n- [x] Revisão';
  await fs.writeFile(path.join(folder,'.reversa','plan.md'),plan);
  const file = path.join(folder,'_reversa_sdd','questions.md');
  const write = (...rows) => fs.writeFile(file,rows.map(([title,status]) =>
    '## '+title+'\n'+(status==='applied'?'✅ Respondida':'Contexto')+'\n**Resposta:**\n'+
    (status==='pending'?'':'> Exemplo')).join('\n\n'));
  const service = new Sessions({save:async()=>{}},()=>{});
  const job = {skill:'reversa-autonomous',task:'documentar',sequence:0,events:[],checkpoints:[]};
  return { project:{folder}, write, plan, job, service };
}

test('a revisão ignora o plano entregue e só mede as respostas da rodada confirmadas pelo Reversa',async t=>{
  const {project,write,job,service}=await fixture(t);
  const turn={review:true}, measure=async()=>{
    await service.nativeProgress(project,job,turn);
    return job.events.at(-1).progress;
  };
  await write(['A','applied'],['B','saved'],['C','saved'],['D','saved'],['E','pending']);
  assert.deepEqual((await measure()).counts,{done:0,total:3});
  await write(['D','saved'],['B','applied'],['C','saved'],['A','applied'],['E','pending']);
  assert.equal((await measure()).total,33);
  await measure();
  assert.equal(job.events.length,2);
  await write(['B','applied'],['C','applied'],['D','applied'],['A','applied'],['E','pending']);
  assert.deepEqual((await measure()).counts,{done:3,total:3});
  assert(job.events.every(e=>e.type==='progress' && e.progress.source==='review'));
  assert(!JSON.stringify(job.events).includes('Exemplo'));
  await write(['B','applied'],['D','applied']);
  assert.equal((await measure()).total,null);
  await write(['B','saved'],['B','applied']);
  assert.equal(await reviewCounts(project,{},{}),null);
});

test('um plano herdado fica de fora até o Reversa gravar uma alteração observável', async t=>{
  const {project,plan,job,service}=await fixture(t);
  const turn={priorPlan:plan};
  await service.nativeProgress(project,job,turn);
  assert.equal(job.events.length,0);
  await fs.writeFile(path.join(project.folder,'.reversa','plan.md'),plan+'\n- [ ] Validação');
  await service.nativeProgress(project,job,turn);
  assert.deepEqual(job.events.at(-1).progress.counts,{done:2,total:3});
  await fs.rm(path.join(project.folder,'.reversa','plan.md'));
  await service.nativeProgress(project,job,turn);
  assert.equal(job.events.at(-1).progress.total,null);
});

test('a projeção some na espera, reconexão e entrega. Uma rodada nova começa sem percentuais antigos',()=>{
  const run={current:{type:'work',agent:'reversa-reviewer'},progress:{total:100}};
  const show=(suspended=false)=>frame(run,'Em andamento',suspended,9000,String);
  assert.equal(show().pct,null);
  observe(run,{type:'busy',at:1000});
  observe(run,{type:'progress',progress:{total:45,totalEnd:11000,stage:20}});
  assert.equal(show().stagePct,20);
  observe(run,{type:'step',at:2000});
  assert.equal(show().stagePct,null);
  assert.equal(show().pct,45);
  assert.equal(show(true).cells.length,0);
  for(const name of ['idle','waitingForTurn','sendingAnswer','pendingMessage','outcome']){
    run[name]=true;
    assert.equal(show().cells.length,0);
    delete run[name];
  }
  for(const type of ['idle','busy','paused','failed','blocked','question','resumed','completed']){
    observe(run,{type:'progress',progress:{total:45,totalEnd:10000}});
    observe(run,{type,at:6000});
    assert.equal(show().pct,null);
    assert(!JSON.stringify(show()).includes('10000'));
  }
});

test('o relógio não aumenta o percentual, retira previsões vencidas e não arredonda 299 de 300 para 100%',()=>{
  const run={current:{type:'work',agent:'reversa-archaeologist'}};
  observe(run,{type:'busy',at:500});
  const progress=snapshot({},'documentation',{done:299,total:300},{done:1,total:3});
  observe(run,{type:'progress',at:1200,progress:{...progress,totalEnd:3000}});
  const show=now=>frame(run,'Em andamento',false,now,String);
  assert.equal(show(1800).pct,99);
  assert.match(show(1800).cells[0].hint,/3000/);
  assert.equal(show(4000).cells[0].hint,'');
  assert.equal(show(1800).stagePct,33);
  run.current.agent='reversa-reviewer';
  assert.equal(show(4000).stagePct,null);
  const m={};
  for (const done of [0,1,2]) estimateProgress(m,'total',{done,total:10},1000+done*1000);
  assert.equal(estimateProgress(m,'total',{done:2,total:10},4000),11000);
  assert.equal(estimateProgress(m,'total',{done:2,total:10},5100),null);
});

test('plano e atividade do executor são filtrados por conversa e rodada, inclusive antes da confirmação de início',async()=>{
  const driver=new driverFor.openai({}, {message:()=>{}});
  driver.requireAccount=async()=>{};
  driver.session='teste';
  const turn={}, plan=[{step:'A',status:'completed'},{step:'B',status:'inProgress'}];
  const send=(threadId,turnId)=>driver.event('turn/plan/updated',{threadId,turnId,plan});
  driver.rpc={call:async()=>{send('teste','agora');return {turn:{id:'agora'}}}};
  const result=driver.turn({text:'Teste',onProgress:(method,data)=>observeExecutor(turn,method,data)});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(snapshot(turn).total,50);
  plan.pop();
  send('outra','agora');send('teste','velha');send('teste',null);
  assert.equal(snapshot(turn).total,50);
  driver.event('item/completed',{threadId:'teste',turnId:'agora',item:{type:'commandExecution',command:'não copiar'}});
  const report=snapshot(turn);
  assert.equal(report.activity.kind,'command');
  assert(!JSON.stringify(report).includes('copiar'));
  assert.equal(snapshot(turn,'review',{done:1,total:4}).total,25);
  send('teste','agora');
  assert.equal(snapshot(turn).total,100);
  driver.event('turn/completed',{threadId:'teste',turn:{id:'agora',status:'interrupted'}});
  await assert.rejects(result,/interrompida/);
});
