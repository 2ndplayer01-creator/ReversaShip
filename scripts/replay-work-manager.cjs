// node scripts/replay-work-manager.cjs <laboratory> <report> [baseline desktop/native-tasks.cjs]
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const manager=require('../app/work-manager.js');
const {readRecords}=require('../desktop/work-records.cjs');
const {readState}=require('../desktop/projects.cjs');
const {readDocumentationReview}=require('../desktop/documentation-review.cjs');
const {documentComplete}=require('../desktop/sessions.cjs');
const {interpret}=require('../desktop/interpreter/index.cjs');
const [root,output,baseline]=process.argv.slice(2);
const prior=baseline && require(path.resolve(baseline));
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const file=(...args)=>path.join(root,...args);
const digest=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');

async function main(){
  const catalog=read(file('catalogo.json'));
  const counters={transcripts:0,turns:0,typed:0,untyped:0,intermediate:0,queues:0,ideas:0,warnings:0,
    reviews:0,assumptions:0,priorRecords:0,records:0,exact:0};
  const coverage=new Set(), receipts=[];
  for(const name of fs.readdirSync(file('evidencias')).filter(x=>x.endsWith('.json'))){
    const data=read(file('evidencias',name));
    assert.equal(path.dirname(path.resolve(data.sandbox)),path.resolve(root));
    const project={folder:data.sandbox};
    const [state,records,legacy]=await Promise.all([readState(project),readRecords(project),prior?.nativeTasks(project)]);
    const review=(await readDocumentationReview(project,state))?.publicData;
    const complete=documentComplete(state);
    const key=[data.flow,...data.args||[]].join(' ');
    coverage.add(key);
    const p={taskLedger:[]};
    const input=digest([data,records,state,review]);
    manager.reconcile(p.taskLedger,records,null,null,1);
    const hash=digest(p);
    manager.reconcile(p.taskLedger,records,null,null,1);
    assert.equal(digest(p),hash,name);
    const v=manager.view(p);
    assert.equal(new Set(v.pending.map(x=>x.id)).size,v.pending.length);
    assert(!v.busy && !v.current && !v.executing);
    counters.priorRecords+=legacy?.length||0;
    counters.records+=records.length;
    for(const row of records){
      if(row.warning){counters.warnings++;assert(v.pending.some(t=>t.native?.id===row.id))}
      if(row.family==='idea')counters.ideas++;
      if(row.family==='assumptions')counters.assumptions++;
      if(row.family!=='queue')continue;
      counters.queues++;
      const native=read(path.join(project.folder,row.reference));
      assert.deepEqual(row.items.map(x=>[x.title,x.state]),native.queue.map(x=>[x.item,x.status]));
      assert.equal(row.options.mode,'auto');
      assert.equal(v.pending.filter(t=>t.native?.family==='queue').length,native.status!=='done'||row.warning?1:0);
      assert(!records.some(r=>r.family==='paused' && row.items.some(x=>x.folder && r.id==='reversa-feature/'+x.folder)));
    }
    if(complete && state?.answer_mode==='file' && review?.questions.some(q=>q.status!=='applied')){
      // An open review binds only to a known owner. Test that rule separately from execution.
      counters.reviews++;
      const t={id:'doc',status:'Encerrada',result:{title:'Entrega'}};
      const owned=manager.view({taskLedger:[t],documentationReview:{...review,task:t.id}});
      assert.deepEqual(owned.pending,[t]);assert.deepEqual(owned.history,[t]);assert.equal(owned.current,null);
    }
    const turns=[];
    let previous;
    for(const [i,t] of data.results.entries()){
      for(const m of [...t.messages||[],...t.events||[]]){
        if(m.phase!=='commentary'&&m.type!=='message') continue;
        counters.intermediate++;
        assert.equal(manager.assess({kind:'commentary',text:m.text}).attention,null);
      }
      const text=t.messages?.findLast(m=>m.phase==='final_answer')?.text||t.messages?.findLast(m=>!m.phase)?.text||t.text||'';
      assert(text,name);
      const result={kind:t.kind||'unknown',title:t.title,text};
      const context={skill:data.flow,previous};
      // Only the last turn can use the final state on disk. Untyped transcripts cannot certify a delivery.
      if(i===data.results.length-1)Object.assign(context,{state,complete,questions:review?.questions});
      const projection=interpret({...result,kind:t.kind||'question'},context);
      const assessment=manager.assess(result,projection,context.complete);
      assert.deepEqual(manager.assess(result,projection,context.complete),assessment);
      if(!t.kind)assert(!assessment.delivery);
      if(name==='integrado-reversa-autonomous-mesma-sessao.json' && i===1){
        assert(assessment.delivery && assessment.attention==='review');
      }
      if(name==='nativo-reversa-forward-autonomous.json' && text.includes('INICIAR até o to-do')){
        assert.equal(assessment.interaction?.command,'INICIAR até o to-do');
        counters.exact++;
      }
      if(assessment.attention==='suggestion')assert.equal(t.kind,'completed');
      if(t.kind==='question' && !projection.reviewFile)assert.equal(assessment.attention,'request');
      turns.push([t.kind||'unknown',assessment.attention,assessment.interaction?.type||null]);
      counters.turns++; counters[t.kind?'typed':'untyped']++;
      previous=projection;
    }
    assert.equal(digest([data,records,state,review]),input);
    assert.deepEqual(await readRecords(project),records);
    counters.transcripts++;
    receipts.push({name,turns,before:legacy?.length,after:records.length});
  }
  const missing=catalog.filter(e=>!coverage.has([e.skill,...e.args].join(' ')));
  assert.deepEqual(missing,[]);
  assert(counters.exact && counters.queues && counters.ideas && counters.warnings && counters.reviews);
  const summary={...counters,commands:catalog.length};
  console.log(summary);
  fs.writeFileSync(output,JSON.stringify({summary,receipts},null,2));
}
main().catch(error=>{console.error(error);process.exitCode=1});
