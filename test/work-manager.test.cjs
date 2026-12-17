const test=require('node:test');
const assert=require('node:assert/strict');
const manager=require('../app/work-manager.js');
const {queueRecord,bindings,attachOwners}=require('../desktop/work-records.cjs');
const {interpret}=require('../desktop/interpreter/index.cjs');

test('bloqueio da fila pede decisão em texto ou opções condicionais, sem presumir autorização',()=>{
  const context={skill:'reversa-forward-autonomous'};
  const first='A edição foi recusada. A fila está bloqueada.\n\n1. **Retomar até o sync.** Acrescente o arquivo em allowedPaths e me avise.\n2. **Limitar ao planejamento.** Confirme o encerramento no to-do.';
  const second='Codificação bloqueada. Acrescente o arquivo a allowedPaths e confirme aqui.\n\nVocê pode deixar a fila bloqueada ou autorizar explicitamente o pulo do item.';
  for(const text of [first,second]){
    const result={kind:'question',text};
    const event=manager.assess(result,interpret(result,context));
    assert.equal(event.delivery,false);
    assert.equal(event.attention,'request');
    assert(!event.interaction.command && !event.interaction.value);
    assert.deepEqual(interpret({...result,kind:'commentary'},context),{});
    assert.deepEqual(interpret({...result,fields:['nativo']},context),{});
    if(text===first){
      assert.deepEqual(event.interaction.groups[0].options.map(o=>o[0]),['1','2']);
      assert(event.interaction.requireContext);
    }else{
      assert.equal(event.interaction.type,'fields');
      assert(event.interaction.guidance);
    }
  }
});

test('comandos explícitos de retomada e de planejamento conservam o texto e o limite do pedido',()=>{
  const text='A edição foi recusada. Acrescente o arquivo a allowedPaths e responda **RETOMAR**. Se preferir, pode escolher **ATÉ O TO-DO**.';
  const ctx={skill:'reversa-forward-autonomous',batch:batch()};
  const controls=body=>interpret({kind:'question',text:body},ctx).interaction;
  assert.deepEqual(controls(text).groups[0].options.map(o=>o[0]),['RETOMAR','ATÉ O TO-DO']);
  assert.notEqual(controls('Exemplo. '+text)?.type,'choices');
});

const batch=()=>queueRecord({'started-at':'2026-12-11',status:'blocked',queue:[
  {item:'Primeira',status:'done','feature-dir':'_reversa_forward/001'},
  {item:'Segunda',status:'blocked',note:'Permissão necessária'},
  {item:'Terceira',status:'pending'}]});

test('uma entrega parcial pode estar no histórico e exigir uma decisão sem executar outro trabalho',()=>{
  const task={id:'doc',status:'Encerrada',result:{title:'Extração pronta'}};
  const review={task:'doc',session:'a',sequence:7,questions:[{status:'applied'},{status:'pending'},{status:'saved'}]};
  const p={taskLedger:[task],documentationReview:review};
  const {pending,history,current,busy,byId}=manager.view(p);
  assert.deepEqual(pending,[task]);assert.deepEqual(history,[task]);assert.equal(current,null);assert(!busy);
  assert.match(byId.get('doc').label,/1 pergunta.*1 resposta/);
  const run={token:'a',id:'doc',current:{type:'result'},outcome:true,idle:true,reviewAfter:{session:'a',seq:8}};
  assert.equal(manager.view({...p,journey:run}).review,null);
  review.sequence++;
  assert.equal(manager.view({...p,journey:run}).review,review);
  assert(manager.view({...p,journey:run}).busy);
  assert.equal(manager.view({...p,journey:{...run,token:'b'}}).review,null);
  review.questions.forEach(q=>q.status='applied');
  assert.equal(manager.view(p).pending.length,0);
});

test('uma fila automática é um único trabalho com ordem e motivo de bloqueio preservados',()=>{
  const record=batch(), p={taskLedger:[]};
  assert.equal(record.status,'Bloqueada');
  const first={task:'origem',skill:'reversa-forward-autonomous'};
  first.workRefs=bindings([], [record],first);
  assert.deepEqual(bindings([record],[record],first),[]);
  assert.deepEqual(bindings([],[record],{skill:'reversa'}),[]);
  p.taskLedger.push({id:first.task,name:'Meu pedido',status:'Para continuar',savedSession:'abc'});
  const records=attachOwners([record],[first]);
  manager.reconcile(p.taskLedger,records,null,first.task,3);
  const saved=structuredClone(p);
  manager.reconcile(p.taskLedger,records,null,null,4);
  assert.deepEqual(p,saved);
  const {pending}=manager.view(p);
  assert.equal(pending.length,1);
  assert.equal(pending[0].native.options.mode,'auto');
  assert.equal(pending[0].savedSession,'abc');
  assert.deepEqual(pending[0].native.items.map(i=>i.state),['done','blocked','pending']);
  assert.equal(pending[0].native.items[1].note,'Permissão necessária');
  assert.equal(manager.view({taskLedger:[]}).pending.length,0);
});

test('fila antiga não cria tarefas individuais ao reaparecer e item pulado não vira entrega',()=>{
  const rows=[{id:'arquivo/reversa-feature/_reversa_forward/001',externalId:'reversa-feature/_reversa_forward/001',status:'Para continuar'},
    {id:'arquivo/reversa-queue/2026-12-11/1',externalId:'reversa-queue/2026-12-11/1',status:'Pendente'}];
  manager.reconcile(rows,[batch()],null,null,1);
  assert.equal(manager.view({taskLedger:rows}).pending.length,1);
  const done=queueRecord({'started-at':'2026-12-11',status:'done',queue:[{item:'Primeira',status:'done'},{item:'Segunda',status:'skipped'}]});
  assert.match(done.detail,/1 de 2 concluídas.*1 pulada/);
  manager.reconcile(rows,[done],null,null,2);
  assert.equal(manager.view({taskLedger:rows}).pending.length,0);
  assert.equal(manager.view({taskLedger:rows}).history.length,1);
});

test('avisos e revisões não viram ações de execução e uma mudança reabre a revisão local',()=>{
  const note={id:'note',title:'Premissas',family:'assumptions',revision:'1',status:'Revisão disponível'};
  const rows=[], p={taskLedger:rows};
  const invalid=queueRecord({status:'running',queue:[]});
  manager.reconcile(rows,[note,invalid],null,null,1);
  assert.equal(manager.view(p).pending.length,2);
  assert.equal(manager.view(p).byId.get('arquivo/'+invalid.id).kind,'warning');
  rows[0].seenRevision='1';
  manager.reconcile(rows,[note],null,null,2);
  assert.equal(manager.view(p).pending.length,0);
  manager.reconcile(rows,[{...note,revision:'2'}],null,null,3);
  assert.equal(manager.view(p).pending.length,1);
});

test('pontos de retomada e convites não se tornam aprovações nem entradas automáticas',()=>{
  const command={interaction:{type:'command',command:'CONTINUAR'}};
  assert.equal(manager.assess({kind:'completed'},command).attention,'suggestion');
  assert.equal(manager.assess({kind:'question'},command).attention,'request');
  assert.equal(manager.assess({kind:'unknown'},command).delivery,false);
  const text='Para confirmar, responda **INICIAR até o to-do**.';
  assert.equal(manager.assess({kind:'question',text},{interaction:{type:'command',command:'INICIAR'}}).interaction.command,'INICIAR até o to-do');
  assert.equal(manager.assess({kind:'commentary',text}).interaction,undefined);
  assert.equal(manager.assess({kind:'question',text:'Responda RETOMAR.'}).interaction.command,'RETOMAR');
  const rows=[{id:'a',status:'Encerrada',result:{},followup:{kind:'suggestion'}},{id:'b',status:'Em andamento'},
    {id:'c',status:'Pendente',priority:'P2'},{id:'d',status:'Pendente',priority:'P0'}];
  const w=manager.view({taskLedger:rows,journey:{id:'b',idle:false,current:{type:'work'}}});
  assert.equal(w.current.id,'b');assert(w.busy && w.executing);
  assert.deepEqual(w.pending.map(t=>t.id),['d','c']);
  assert.deepEqual(w.suggestions,[rows[0]]);
});

test('a fila só transmite mudanças do trabalho proprietário, sem executar itens nem sobrescrever arquivos',async t=>{
  const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
  const {Sessions}=require('../desktop/sessions.cjs');
  const {validateStart}=require('../desktop/work-records.cjs');
  const folder=await fs.mkdtemp(path.join(os.tmpdir(),'rs-batch-'));
  t.after(()=>fs.rm(folder,{recursive:true,force:true}));
  await fs.mkdir(path.join(folder,'.reversa'));
  const file=path.join(folder,'.reversa','forward-autonomous.json');
  const raw={'started-at':'lote',status:'blocked',queue:[{item:'Reserva',status:'blocked',note:'Configuração pendente'}]};
  const events=[],job={skill:'reversa-forward-autonomous',task:'lote',sequence:0,events:[]};
  const service=new Sessions({save:async()=>{}},m=>events.push(m.event));
  const state={initial:[queueRecord(raw)]};
  await fs.writeFile(file,JSON.stringify(raw));
  await service.nativeProgress({folder},job,state);
  assert.equal(events.length,0);
  const id=queueRecord(raw).id;
  await assert.rejects(validateStart({folder},id,'reversa-forward'));
  await validateStart({folder},id,job.skill);
  job.nativeTask=id;
  await service.nativeProgress({folder},job,state);
  await service.nativeProgress({folder},job,state);
  assert.deepEqual(events.map(e=>e.type),['batch','progress']);
  raw.queue[0].note='Falta a permissão';
  await fs.writeFile(file,JSON.stringify(raw));
  await service.nativeProgress({folder},job,state);
  assert.equal(events.at(-1).batch.items[0].note,raw.queue[0].note);
  assert.equal(await fs.readFile(file,'utf8'),JSON.stringify(raw));
  raw.status='done';
  const inconsistent=queueRecord(raw);
  assert(inconsistent.warning&&!inconsistent.result);
  assert(!manager.canStart({native:inconsistent,status:'Para continuar'}));
  raw.queue[0].status='done';
  await fs.writeFile(file,JSON.stringify(raw));
  await assert.rejects(validateStart({folder},id,job.skill));
});
