// Usage: node scripts/replay-bronze.cjs <laboratory> <report.json>
// Replay the adapter itself. No account, process, live RPC or project writes.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { driverFor } = require('../desktop/providers.cjs');
const { captureTurn, resolveTurn, lastDecision } = require('../desktop/interpreter/index.cjs');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));

async function replay(r,summary) {
  const job={skill:r.flow,events:[]};
  const driver=new driverFor.openai({},{
    message(text,phase){job.events.push({type:'message',text,phase});}
  });
  driver.requireAccount=async()=>{};
  driver.session='offline';
  let previous;
  for (const [i,t] of r.results.entries()) {
    const typed=!!t.kind;
    const id=String(i+1);
    const parts=typed ? [
      ...(t.events||[]).filter(e=>e.type==='message').map(e=>({phase:'commentary',text:e.text})),
      {phase:'final_answer',text:JSON.stringify({kind:t.kind,title:t.title,text:t.text})}
    ] : t.messages;
    const answers=parts.filter(m=>m.phase==='final_answer');
    const notes=parts.filter(m=>m.phase==='commentary');
    assert(answers.length);
    const items=parts.map((m,n)=>({type:'agentMessage',id:id+'-'+n,phase:m.phase,text:m.text}));
    const before=job.events.length;
    driver.rpc={call:async method=>{
      assert.equal(method,'turn/start');
      const event=(method,data)=>driver.event(method,{threadId:driver.session,...data});
      // Synthetic delayed data, duplicate notification and early completion on the same thread.
      event('item/completed',{turnId:'old',item:{type:'agentMessage',phase:'commentary',text:'old'}});
      event('turn/completed',{turn:{id:'old',status:'completed'}});
      for (const item of items) event('item/completed',{turnId:id,item});
      event('item/completed',{turnId:id,item:items.at(-1)});
      event('item/completed',{turnId:id,item:{type:'agentMessage',phase:'commentary',text:'Digite INICIAR.'}});
      event('turn/completed',{turn:{id,status:'completed',items}});
      return {turn:{id}};
    }};
    const result=await driver.turn({text:'offline'});
    assert.equal(result.kind,typed?t.kind:'message');
    assert.equal(result.text,typed?t.text:answers.at(-1).text);
    assert.equal(result.source.answers,answers.length);
    assert.equal(result.source.turnId,id);
    const passive=job.events.slice(before);
    assert.deepEqual(passive.filter(e=>e.phase==='commentary').map(e=>e.text),[...notes.map(m=>m.text),'Digite INICIAR.']);
    assert.deepEqual(passive.filter(e=>e.phase==='context').map(e=>e.text),answers.slice(0,-1).map(m=>m.text));
    assert.equal(lastDecision(job),previous);
    const receipt=captureTurn(job,result);
    assert.equal(receipt.number,i+1);
    const decision=resolveTurn(receipt,{state:{answer_mode:r.mode}});
    assert.equal(decision.delivery,t.kind==='completed');
    assert.notEqual(receipt.interpretation.rule,'unrecognized');
    previous={type:result.kind};
    job.events.push(previous);
    summary.turns++;
    summary.typed+=Number(typed);
    summary.comments+=notes.length;
    summary.extraFinals+=answers.length-1;
  }
  assert.equal(job.turnLog.length,r.results.length);
  assert.deepEqual(JSON.parse(JSON.stringify(job.turnLog)).map(t=>t.source.turnId),r.results.map((_,n)=>String(n+1)));
}

async function main() {
  const [root,output]=process.argv.slice(2);
  const folder=path.join(root,'evidencias');
  const catalog=read(path.join(root,'catalogo.json'));
  const commandFor=(skill,args=[])=>{
    assert(typeof skill==='string' && skill.trim() && Array.isArray(args) && args.every(arg=>typeof arg==='string'),'Entrada de catálogo inválida');
    return [skill,...args].join(' ');
  };
  assert(Array.isArray(catalog) && catalog.length>0,'Catálogo sem comandos');
  const expected=new Set(catalog.map(item=>commandFor(item.skill,item.args)));
  assert.equal(expected.size,catalog.length,'Comandos duplicados no catálogo');
  const commands=new Set();
  const summary={turns:0,typed:0,comments:0,extraFinals:0};
  const receipts=[];
  for(const file of fs.readdirSync(folder).filter(file=>file.endsWith('.json')).sort()) {
    const r=read(path.join(folder,file));
    const command=commandFor(r.flow,r.args);
    assert(expected.has(command),'Transcrição fora do catálogo: '+file);
    assert(Array.isArray(r.results) && r.results.length>0,'Transcrição sem turnos: '+file);
    try {await replay(r,summary);} catch(e) {console.error(file);throw e;}
    commands.add(command);
    receipts.push({file,command,turns:r.results.length});
  }
  const missing=[...expected].filter(command=>!commands.has(command));
  assert(missing.length===0,'Sem turnos verificados: '+missing.join(', '));
  Object.assign(summary,{commands:commands.size,transcripts:receipts.length});
  fs.writeFileSync(output,JSON.stringify({summary,receipts},null,2));
  console.log(summary);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
