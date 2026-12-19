const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const profile = require('../desktop/update-profile.cjs');
const { Updates } = require('../desktop/updates.cjs');
const { git } = require('../desktop/delivery.cjs');

const target = {host:'deploy@lab.invalid', port:2222, folder:'/srv/lab'};
const steps = {test:'compose',preflight:'ssh',backup:'recipe',restore:'recipe',activate:'recipe',verify:'recipe',rollback:'recipe'};
const documentFor = (overrides={})=>JSON.stringify({version:1,project:'sample',environments:{
  test:{...target,adapter:'sample-v1',steps,...overrides}
}});
const proof='a'.repeat(64);

test('parseRecipe aceita os métodos de teste e ativação dos dois exemplos sintéticos',async()=>{
  const guide=await fs.readFile(path.join(__dirname,'contratos-sinteticos.md'),'utf8');
  const samples=Array.from(guide.matchAll(/```json\r?\n([\s\S]+?)\r?\n```/g),m=>profile.parseRecipe(m[1])[0]);
  assert.deepEqual(samples.map(p=>p.methods.test),['compose','manual']);
  assert.deepEqual(samples.map(p=>p.methods.activate),['recipe','manual']);
});

test('OpenSSH recebe comando constante e JSON separado, nunca o texto da receita no shell',async t=>{
  const id=require.resolve('../desktop/update-profile.cjs');
  const cache=require.cache[id];
  const child=require('node:child_process');
  const transport=require('../desktop/process.cjs');
  const calls=[];
  t.mock.method(transport,'available',async()=> 'ssh-lab');
  t.mock.method(child,'execFile',(exe,args,options,cb)=>{
    const call={exe,args,options};calls.push(call);
    return {stdin:{on(){},end(body){
      call.body=body;
      if(calls.length===1)cb(null,'{"ok":true}');
      else cb(Error('texto privado'),'', 'saída privada');
    }}};
  });
  delete require.cache[id];
  const fresh=require(id);
  require.cache[id]=cache;
  const request={step:'probe',folder:'/srv/pasta com espaço',action:'probe'};
  assert.deepEqual(await fresh.adapterCall(target,request),{ok:true});
  assert.equal(calls[0].exe,'ssh-lab');
  assert.equal(calls[0].args.at(-1),'reversaship-ops v1');
  assert.ok(calls[0].args.includes('StrictHostKeyChecking=yes'));
  assert.ok(calls[0].args.includes('BatchMode=yes'));
  assert.equal(calls[0].options.shell,undefined);
  assert.ok(!calls[0].args.join(' ').includes(request.folder));
  assert.deepEqual(JSON.parse(calls[0].body),request);
  await assert.rejects(fresh.adapterCall(target,request),error=>!error.message.includes('privad'));
});

function lab() {
  const project={folder:'local',key:'sample',production:{...target}};
  const plan={...profile.parseRecipe(documentFor())[0],id:'one',commit:'1'.repeat(40),destination:'ssh://deploy@lab.invalid:2222/srv/lab'};
  const logs=[];
  const control = {project,plan,logs,available:true,server:'deploy@lab.invalid:2222',supported:true,staged:false};
  const store={save:async()=>{if (control.noSave)throw Error('error');control.saved=structuredClone(project)}};
  const ops = {
    plans:async()=>[structuredClone(plan)], endpoint:async()=>control.server,
    confirmRemote:async()=>{if (!control.available)throw Error('private details');return target.folder},
    testEnvironment:async()=>({commit:control.testFailed?null:plan.commit,at:1,output:'never expose'}),
    reviewDelivery:async()=>({commit:plan.commit}), stagedRevision:async()=>control.staged,
    deliverRevision:async()=>{
      assert.equal(control.saved.updateRuns.one.pending,'stage');
      logs.push('git');control.staged=true;
      if(control.lost==='stage')throw Error('private details');
    },
    adapterCall:async(_,request)=>{
      if(request.action==='probe')return {...request,status:true,idempotent:true,capabilities:control.supported?profile.stages:[]};
      logs.push(request.action+':'+request.step);
      if(request.action==='run' && ['backup','restore','activate','rollback'].includes(request.step)) {
        assert.equal(control.saved.updateRuns[request.plan].pending,request.step);
      }
      if(control.lost===request.step && request.action==='run')throw Error('private details');
      if(control.corrupt)return {...request,environment:'other',state:'done',proof};
      return {...request,state:'done',proof};
    }
  };
  control.service=new Updates(store,ops);
  control.restart=()=>{
    project.updateRuns=JSON.parse(JSON.stringify(control.saved.updateRuns));
    control.service=new Updates(store,ops);
  };
  control.run=async(step,extra={})=>{
    const review=await control.service.review(project);
    return control.service.perform(project,{ticket:review.ticket,id:'one',confirmed:true,step,...extra});
  };
  control.through=async last=>{
    for(const step of ['approve',...profile.stages]){
      await control.run(step);
      if(step===last)return;
    }
  };
  return control;
}

function automatic() {
  const l=lab();
  l.plan.automatic=true;
  l.plan.methods.preflight='recipe';
  const ops=l.service.ops,call=ops.adapterCall;
  ops.adapterCall=async(remote,request)=>{
    const response=await call(remote,request);
    const previous='2'.repeat(40);
    const back=['rollback','verifyRollback'].includes(request.step);
    return {...response,protection:'guarded-v1',mode:'deploy',restoreProof:proof,previous,snapshot:'a'.repeat(64),isolated:true,
      preserved:true,active:back?previous:request.commit,healthy:true,...l.replies?.[request.step]};
  };
  return l;
}

test('ensaio, perfil antigo, prova divergente ou ausência de retorno não liberam publicação após reabrir',async()=>{
  for(const probe of [{mode:'rehearsal',capabilities:['preflight','backup','restore']},
     {mode:undefined},{restoreProof:'b'.repeat(64)},{capabilities:profile.stages.filter(k=>k!=='verifyRollback')}]) {
    const l=automatic();
    l.replies={capabilities:probe};
    await l.run('prepare');
    l.restart();
    const {options}=await l.service.review(l.project);
    assert.ok(options[0].publicationBlock);
    await assert.rejects(l.run('apply'),/liberada/);
    assert.deepEqual(l.logs,['run:preflight','run:backup','run:restore']);
    assert.equal(l.staged,false);
  }
});

test('revalida o destino no aceite e novamente antes de ativar, inclusive em retomada',async()=>{
  for (const afterStage of [false,true]) {
    const l=automatic();
    await l.run('prepare');
    l.restart();
    const review=await l.service.review(l.project);
    assert.equal(review.options[0].publicationBlock,null);
    const revoke=()=>{l.replies={capabilities:{mode:'rehearsal'}}};
    if(afterStage) {
      const send=l.service.ops.deliverRevision;
      l.service.ops.deliverRevision=async(...args)=>{await send(...args);revoke()};
    } else revoke();
    await assert.rejects(l.service.perform(l.project,{ticket:review.ticket,id:'one',step:'apply',confirmed:true}),/apenas ensaio/);
    assert.equal(l.staged,afterStage);
    assert.ok(!l.logs.includes('run:activate'));
    assert.ok(!l.project.updateRuns.one.pending);
    l.restart();
    await assert.rejects(l.run('apply'),/liberada/);
    l.available=false;
    assert.match((await l.service.review(l.project)).options[0].publicationBlock,/SSH indisponível/);
  }
});

test('modo automático exige verificação de dados no servidor e não aceita atestados em seu lugar',async()=>{
  assert.throws(()=>profile.parseRecipe(documentFor({automatic:true})),/adaptador/);
  assert.throws(()=>profile.parseRecipe(documentFor({automatic:true,steps:{...steps,preflight:'recipe',verify:'manual'}})),/adaptador/);
  assert.equal(profile.parseRecipe(documentFor({automatic:true,steps:{...steps,preflight:'recipe'}}))[0].automatic,true);
  const l=automatic();
  l.replies={capabilities:{protection:undefined}};
  await assert.rejects(l.run('prepare'),/adaptador/);
  assert.deepEqual(l.logs,[]);
  await assert.rejects(l.run('apply'),/liberada/);
});

test('duas decisões vinculadas a uma revisão, sem envio antes do aceite e sem repetição',async()=>{
  const l=automatic();
  await assert.rejects(l.run('apply'),/liberada/);
  await l.run('prepare');
  assert.deepEqual(l.logs,['run:preflight','run:backup','run:restore']);
  await assert.rejects(l.run('activate'),/liberada/);
  await assert.rejects(l.run('apply',{confirmed:false}),/confirme/);
  assert.equal(l.staged,false);
  l.restart();
  await l.run('apply');
  await assert.rejects(l.run('apply'),/liberada/);
  assert.deepEqual(l.logs.slice(3),['git','run:activate','run:verify']);
});

test('falha local, cópia alterada, restauração sem isolamento e versão anterior divergente impedem envio',async()=>{
  const failed=automatic();
  failed.testFailed=true;
  await assert.rejects(failed.run('prepare'),/testes locais/);
  assert.deepEqual(failed.logs,[]);
  for(const change of [{isolated:false},{snapshot:'3'.repeat(64)},{previous:'5'.repeat(40)}]){
    const l=automatic();
    l.replies={restore:change};
    await assert.rejects(l.run('prepare'),/sem confirmação/);
    await assert.rejects(l.run('apply'),/liberada/);
    assert.equal(l.staged,false);
  }
});

test('a perda de confirmação da ativação exige consulta e nunca provoca novo envio',async()=>{
  const l=automatic();
  await l.run('prepare');
  l.lost='activate';
  await assert.rejects(l.run('apply'),/sem confirmação/);
  l.restart();
  await assert.rejects(l.run('apply'),/liberada/);
  await l.run('status');
  assert.equal(l.logs.at(-1),'status:activate');
  await l.run('health');
  assert.equal(l.logs.filter(k=>k==='run:activate').length,1);
});

test('saúde inconclusiva não aciona retorno automático e prova de perda de dados não é sucesso',async()=>{
  for(const replies of [{verify:{healthy:false}},{verify:{preserved:false,safeReturn:true}},{activate:{active:'0'.repeat(40)}}]) {
    const l=automatic();l.replies=replies;
    await l.run('prepare');
    await assert.rejects(l.run('apply'));
    assert.ok(!l.saved.updateRuns.one.completed.verify);
    assert.ok(!l.logs.includes('run:rollback'));
  }
});

test('falha explícita com retorno seguro volta e confere a versão anterior',async()=>{
  const l=automatic();
  l.replies={verify:{healthy:false,safeReturn:true}};
  await l.run('prepare');
  assert.equal((await l.run('apply')).returned,true);
  assert.deepEqual(l.logs.slice(-2),['run:rollback','run:verifyRollback']);
  assert.ok(l.saved.updateRuns.one.completed.verifyRollback);
});

test('uma chave protegida abre apenas um diálogo nativo por vez e nunca é lida pelo app',{skip:process.platform!=='win32'},async()=>{
  const {rememberKey}=require('../desktop/ssh-agent.cjs');
  let count=0;
  const fake=async(binary,args,opts)=>{
    count++;
    assert.ok(binary.endsWith('powershell.exe'));
    assert.equal(opts.env.REVERSASHIP_IDENTITY,__filename);
    assert.ok(!args.join(' ').includes(__filename));
    assert.match(args.at(-1),/ssh-add\.exe/);
    await new Promise(r=>setTimeout(r,100));
  };
  await Promise.all([rememberKey(__filename,fake),rememberKey(__filename,fake)]);
  assert.equal(count,1);
  await assert.rejects(rememberKey(__filename,async()=>{throw Error('privado')}),e=>!e.message.includes('privado'));
  await assert.rejects(rememberKey('..',fake),/arquivo/);
});

test('uma receita separada não pode enviar o commit operacional, outra árvore ou código diferente',async t=>{
  const folder=await fs.mkdtemp(path.join(os.tmpdir(),'rs-product-'));
  t.after(()=>fs.rm(folder,{recursive:true,force:true}));
  const p={key:'unit',folder,production:target};
  const repo=async(...args)=>(await git(p,args)).stdout.trim();
  const save=async()=>{
    await repo('add','.');
    await repo('-c','user.name=Teste','-c','user.email=lab@example.invalid','commit','-qm','Exemplo');
    return repo('rev-parse','HEAD');
  };
  await repo('init','-q');
  await fs.writeFile(path.join(folder,'app.txt'),'anterior');
  const commit=await save(), tree=await repo('rev-parse','HEAD^{tree}');
  const dir=path.join(folder,'.reversaship');
  await fs.mkdir(dir);
  await fs.writeFile(path.join(dir,'compose.yaml'),'services: {}');
  const pin=async hash=>{
    await fs.writeFile(path.join(dir,'delivery.json'),documentFor({automatic:true,steps:{...steps,preflight:'recipe'},release:{commit,tree:hash}}));
    return save();
  };
  await pin('5'.repeat(40));
  await assert.rejects(profile.plans(p),/não corresponde/);
  const checkout=await pin(tree);
  const [plan]=await profile.plans(p);
  assert.equal(plan.commit,commit);
  assert.equal(plan.checkout,checkout);
  const {reviewDelivery}=require('../desktop/delivery.cjs');
  assert.equal((await reviewDelivery(p,{commit},plan)).commit,commit);
  await fs.writeFile(path.join(folder,'app.txt'),'posterior');
  await save();
  await assert.rejects(profile.plans(p),/não corresponde/);
  await assert.rejects(reviewDelivery(p,{commit},plan),/revisão local mudou/);
});

test('receita fechada rejeita comandos, nomes livres, campos extras e etapas incompletas',()=>{
  for(const edit of [{command:'anything'},{adapter:'x;other'},{host:'op bad'},{folder:'/srv/../other'},
    {steps:{...steps,test:'npm test'}},{steps:{...steps,restore:undefined}},{steps:{...steps,stage:'manual'}}]){
    assert.throws(()=>profile.parseRecipe(documentFor(edit)));
  }
});

test('o plano vem da receita do commit limpo e exige correspondência exata do ambiente',async t=>{
  const folder=await fs.mkdtemp(path.join(os.tmpdir(),'rs-profile-'));
  t.after(()=>fs.rm(folder,{recursive:true,force:true}));
  const project={key:'app',folder,production:{...target}};
  const dir=path.join(folder,'.reversaship');
  await fs.mkdir(dir);
  await git(project,['init','-q']);
  await fs.writeFile(path.join(dir,'delivery.json'),documentFor());
  await fs.writeFile(path.join(dir,'compose.yaml'),'services: {}');
  await git(project,['add','.']);
  await git(project,['-c','user.name=Teste','-c','user.email=lab@example.invalid','commit','-qm','Test']);
  const [plan]=await profile.plans(project);
  assert.equal(plan.environment,'test');
  assert.notEqual((await profile.plans({...project,key:'other'}))[0].id,plan.id);
  await assert.rejects(profile.plans({...project,production:{...target,port:22}}),/não correspondem/);
  const pending=path.join(folder,'pendente.txt');
  await fs.writeFile(pending,'versão local',{flag:'wx'});
  await assert.rejects(profile.plans(project),/pasta limpa/);
  assert.equal(await fs.readFile(pending,'utf8'),'versão local');
  await fs.unlink(pending);
  assert.equal((await profile.plans(project))[0].id,plan.id);
  await fs.rm(path.join(dir,'delivery.json'));
  assert.ok(await profile.configured(project));
  await assert.rejects(profile.plans(project),/pasta limpa/);
});

test('sem aprovação, com outra identidade, SSH indisponível ou adaptador incompatível o plano não avança',async()=>{
  for(const flag of ['available','supported']){
    const l=lab(); l[flag]=false;
    await assert.rejects(l.run('approve'),/SSH indisponível|não confirmou/);
    assert.equal(l.project.updateRuns,undefined);
    assert.deepEqual(l.logs,[]);
  }
  const l=lab();
  await assert.rejects(l.run('approve',{confirmed:false}),/confirme/);
  await assert.rejects(l.run('activate'),/liberada/);
  await l.run('approve');
  await assert.rejects(l.run('stage'),/liberada/);
  const r=await l.service.review(l.project);
  l.server='other';
  await assert.rejects(l.service.perform(l.project,{ticket:r.ticket,id:'one',confirmed:true,step:'test'}),/SSH indisponível/);
  assert.deepEqual(l.logs,[]);
});

test('uma falha nos testes, falta de comprovante ou ponto de retomada não salvo bloqueia escrita',async()=>{
  const l=lab();
  await l.run('approve');
  l.testFailed=true;
  await assert.rejects(l.run('test'),/não foi confirmada/);
  await assert.rejects(l.run('preflight'),/liberada/);
  l.testFailed=false;
  await l.run('test');await l.run('preflight');
  l.noSave=true;
  await assert.rejects(l.run('backup'),/Nenhuma ação/);
  assert.deepEqual(l.logs,[]);
  l.noSave=false;l.corrupt=true;
  await assert.rejects(l.run('backup'),/sem confirmação/);
  await assert.rejects(l.run('restore'),/liberada/);
  await assert.rejects(l.run('status'),/sem confirmação/);
  assert.deepEqual(l.logs,['run:backup','status:backup']);
});

test('retoma perda de resposta sem repetir backup, ensaio, transferência, ativação ou retorno',async()=>{
  for(const [before,step] of [['preflight','backup'],['backup','restore'],['restore','stage'],['stage','activate'],['verify','rollback']]){
    const l=lab();
    await l.through(before);
    l.lost=step;
    await assert.rejects(l.run(step),/sem confirmação/);
    assert.equal(l.saved.updateRuns.one.pending,step);
    l.restart();
    await assert.rejects(l.run(step),/liberada/);
    await l.run('status');
    assert.equal(l.logs.filter(item=>item===(step==='stage'?'git':'run:'+step)).length,1);
    assert.ok(l.saved.updateRuns.one.completed[step].proof);
    assert.doesNotMatch(JSON.stringify(l.saved),/never expose|private details/);
  }
});

test('verificação malsucedida mantém o retorno explícito mesmo após mudar a revisão local',async()=>{
  const l=lab();
  await l.through('stage');
  l.staged=false;
  await assert.rejects(l.run('activate'),/não foi encontrada/);
  l.staged=true;await l.run('activate');
  l.lost='verify';
  await assert.rejects(l.run('verify'),/não foi confirmada/);
  l.plan.id='changed';
  await l.run('rollback');
  await l.run('verifyRollback');
  assert.ok(l.saved.updateRuns.one.completed.verifyRollback);
  assert.equal(l.saved.updateRuns.one.completed.verify,undefined);
});

test('confirmações antigas, cruzadas e repetidas não liberam outra operação',async()=>{
  const l=lab();
  const other={...l.project,key:'other'};
  const original=await l.service.review(l.project);
  const request={step:'approve',id:'one',confirmed:true,ticket:original.ticket};
  await assert.rejects(l.service.perform(other,request),/confirme/);
  await l.service.review(l.project);
  await assert.rejects(l.service.perform(l.project,request),/confirme/);
  const current=await l.service.review(l.project);
  request.ticket=current.ticket;
  await l.service.perform(l.project,request);
  await assert.rejects(l.service.perform(l.project,request),/confirme/);
  assert.equal(other.updateRuns,undefined);
  assert.deepEqual(l.logs,[]);
});

test('etapas manuais exigem declaração e resumo do comprovante, sem executar adaptador',async()=>{
  const l=lab();
  delete l.plan.adapter;
  for(const step of profile.stages)if(step!=='stage')l.plan.methods[step]='manual';
  await l.run('approve');
  await assert.rejects(l.run('test',{attested:false,proof}),/comprovante/);
  await assert.rejects(l.run('test',{attested:true,proof:'texto'}),/comprovante/);
  for(const step of profile.stages)await l.run(step,{attested:true,proof});
  assert.deepEqual(l.logs,['git']);
  assert.equal(l.saved.updateRuns.one.completed.activate.method,'manual');
});


const {requestUpdate}=require('../desktop/work-update.cjs');
function privateLab(){
  const l=automatic();
  l.plan.privateRehearsal=true;
  const pin=l.plan.release={commit:l.plan.commit,tree:'c'.repeat(40)};
  l.replies={capabilities:{mode:'rehearsal',capabilities:['preflight','backup','restore'],
    privateRelease:{...pin,ref:'refs/reversaship/releases/'+pin.commit}}};
  return l;
}
test('envio privado exige destino e versão aprovados, sem possibilidade de promover o ensaio',async()=>{
  const l=privateLab(),accepted=[];
  assert.match(await chat(l,'atualizar',allowAction(accepted)),/Ensaio privado aprovado/);
  assert.deepEqual(accepted,['prepare']);
  assert.deepEqual(l.logs,['git','run:preflight','run:backup','run:restore']);
  assert.equal(l.project.lastDelivery,undefined);
  l.restart();
  l.replies.capabilities.mode='deploy';
  for (const step of ['apply','rollback','activate','stage','prepare'])await assert.rejects(l.run(step));
  assert.match(await chat(l,'atualizar',allowAction(accepted)),/Ensaio privado aprovado/);
  assert.deepEqual(accepted,['prepare']);
  assert.equal(l.logs.length,4);
});
test('ensaio privado recusa permissão ausente, alteração de alvo e capacidade de ativação',async()=>{
  for (const modify of [p=>delete p.privateRelease, p=>p.mode='deploy',p=>p.capabilities.push('activate'),
    p=>p.privateRelease.commit='f'.repeat(40),p=>p.privateRelease.tree='0'.repeat(40),p=>p.privateRelease.ref='refs/heads/main']){
    const l=privateLab();modify(l.replies.capabilities);
    await assert.rejects(l.run('prepare'));assert.deepEqual(l.logs,[]);
  }
  const a=privateLab();
  a.service.ops.stagedRevision=async()=>{a.replies.capabilities.mode='deploy';return false};
  await assert.rejects(a.run('prepare'));assert.deepEqual(a.logs,[]);
  const b=privateLab();await chat(b,'testar');assert.deepEqual(b.logs,[]);
  assert.throws(()=>profile.parseRecipe(documentFor({privateRehearsal:true})));
});
test('ensaio privado com resposta de envio perdida consulta a referência e não duplica',async()=>{
  const l=privateLab();l.lost='stage';
  await assert.rejects(l.run('prepare'),/confirmação/);
  l.restart();await assert.rejects(l.run('prepare'));await l.run('status');
  await l.run('prepare');
  assert.deepEqual(l.logs,['git','run:preflight','run:backup','run:restore']);
});
const {Sessions}=require('../desktop/sessions.cjs');
const {driverFor}=require('../desktop/providers.cjs');
const {TurnControl}=require('../desktop/turn-control.cjs');
function chat(l,acao,ask=async()=>({decision:'cancel'}),check=()=>{}){
  return requestUpdate(l.service,l.project,{acao},ask,check);
}
function allowAction(calls){
  return async(title,detail,[field])=>{
    assert.equal(field.approval,true);
    assert.match(detail,/Revisão [0-9a-f]{40}/);
    calls.push(field.options[1].value);
    return {decision:field.options[1].value};
  };
}
test('Trabalho usa aprovações do app em dois projetos independentes e devolve o resultado',async()=>{
  const one=automatic(),two=automatic();
  two.project.key='outro';two.project.name='Outro';
  two.server='dois@laboratorio.invalid:2223';
  two.plan.target={...two.plan.target,host:'dois@laboratorio.invalid',port:2223};
  two.project.production=two.plan.target;
  two.plan.id='outra';
  two.service.ops.deliverRevision=async()=>{two.logs.push('git');two.staged=true};
  two.plan.methods.test='node';
  const accepted=[],accepted2=[];
  const result=await Promise.all([chat(one,'atualizar',allowAction(accepted)),chat(two,'testar',allowAction(accepted2))]);
  assert.match(result[0],/saúde verificadas/);
  assert.match(result[1],/aguarda autorização/);
  assert.deepEqual(accepted,['prepare','apply']);assert.deepEqual(accepted2,['prepare']);
  assert.equal(one.logs.filter(v=>v==='git').length,1);
  assert.ok(!two.logs.includes('git'));
  await chat(one,'atualizar',allowAction(accepted));assert.equal(accepted.length,2);
  await chat(two,'atualizar',allowAction(accepted2));assert.deepEqual(accepted2,['prepare','apply']);
  assert.equal(two.logs.filter(v=>v==='git').length,1);
});
test('ensaio apenas, cancelamento e recusa de comprovante impedem publicação',async()=>{
  const l=automatic();l.replies={capabilities:{mode:'rehearsal',capabilities:['preflight','backup','restore']}};
  const accepted=[];
  assert.match(await chat(l,'atualizar',allowAction(accepted)),/apenas ensaio/);
  assert.deepEqual(accepted,['prepare']);assert.equal(l.staged,false);
  const other=automatic();
  assert.match(await chat(other,'atualizar'),/não autorizou/);
  assert.deepEqual(other.logs,[]);
  await assert.rejects(requestUpdate(other.service,other.project,{acao:'testar',command:'anything'},null,()=>{}),/inválido/);
  assert.equal(other.logs.length,0);
});
test('confirmação perdida não repete backup e recusa não envia revisão',async()=>{
  const a=automatic();a.lost='backup';
  assert.match(await chat(a,'atualizar',allowAction([])),/sem confirmação/);
  assert.match(await chat(a,'atualizar',allowAction([])),/sem confirmação/);
  assert.equal(a.logs.filter(k=>k==='run:backup').length,1);
  const b=automatic();
  await chat(b,'testar',allowAction([]));
  await chat(b,'atualizar');assert.equal(b.staged,false);
});
test('mudança de servidor, interrupção e divergência de ambiente não autorizam ação',async()=>{
  const a=automatic();
  await chat(a,'testar',allowAction([]));
  await chat(a,'atualizar',async()=>{a.server='outro';return {decision:'apply'}});
  assert.equal(a.staged,false);
  const b=automatic(),ctrl=new TurnControl(1);
  await assert.rejects(chat(b,'atualizar',async()=>{await ctrl.request(1);return {decision:'prepare'}},()=>ctrl.check()),/Interrompido/);
  assert.equal(b.logs.length,0);
  const c=automatic();
  c.service.ops.plans=async()=>[c.plan,{...c.plan,id:'outro',environment:'outro'}];
  assert.match(await chat(c,'atualizar',allowAction([])),/Escolha o ambiente/);
  assert.equal(c.logs.length,0);
});
test('uma atualização anterior permite testar a próxima revisão e retornar à versão anterior',async()=>{
  const l=automatic(),accepted=[];
  await chat(l,'atualizar',allowAction(accepted));
  l.plan.id='two';
  l.plan.commit='3'.repeat(40);
  assert.match(await chat(l,'testar',allowAction(accepted)),/aguarda autorização/);
  assert.equal(l.project.updateRuns.two.completed.restore.proof,proof);
  assert.equal(l.project.updateRuns.two.completed.stage,undefined);
  assert.match(await chat(l,'retornar',allowAction(accepted)),/Retorno verificado/);
  assert.deepEqual(accepted,['prepare','apply','prepare','rollback']);
  assert.equal(l.project.updateRuns.one.completed.verifyRollback.proof,proof);
  assert.equal(l.logs.filter(k=>k==='git').length,1);
});
test('sessão do projeto recebe exclusivamente o turno atual e uma decisão real no canal de Trabalho',async()=>{
  const l=automatic(),job={token:require('node:crypto').randomUUID(),task:'tarefa',project:l.project.key,running:true,events:[]};
  const store={data:{projects:{[job.project]:l.project},sessions:{[job.token]:job}},save:async()=>{}};
  const sessions=new Sessions(store,()=>{});
  sessions.updates=l.service;sessions.controls.set(job.token,new TurnControl(1));
  sessions.running.set(l.project.folder,job.token);
  let signal;
  sessions.publish=async(_,q)=>{signal=q};
  const driver=new driverFor.openai(l.project,sessions.signals(job),{},'');
  driver.session='s';driver.pending={id:'t'};
  const request={threadId:'s',turnId:'t',tool:'reversaship_atualizacao',callId:'c',arguments:{acao:'testar'}};
  await assert.rejects(driver.serverRequest('item/tool/call',{...request,threadId:'outra'}));
  const promise=driver.serverRequest('item/tool/call',request);
  await new Promise(r=>setImmediate(r));
  assert.equal(signal.type,'question');
  assert.equal(job.awaitingApproval,true);
  assert.equal((await driver.serverRequest('item/tool/call',request)).success,false);
  const answer=sessions.requests.get(signal.id);
  assert.deepEqual([...answer.decisions],['cancel','prepare']);
  const event={action:'answer',project:job.project,session:job.token,task:job.task,question:signal.id,answerId:'resposta'};
  await assert.rejects(sessions.dispatch({...event,value:{decision:'apply'}}),/opção disponível/);
  assert.equal(l.logs.length,0);
  await sessions.dispatch({...event,value:{decision:'prepare'}});
  assert.equal(job.awaitingApproval,false);
  assert.equal(job.answerReceipts[0].question,signal.id);
  assert.match((await promise).contentItems[0].text,/aguarda autorização/);
  assert.deepEqual(l.logs,['run:preflight','run:backup','run:restore']);
});

test('status do adaptador distingue etapa nao iniciada e exige nova confirmacao',async()=>{
  const l=automatic(), count=()=>l.logs.filter(x=>x==='run:backup').length;
  l.lost='backup';
  await assert.rejects(l.run('prepare'),/sem confirma/);
  l.restart();
  const call=l.service.ops.adapterCall;
  for(const response of ['404','missing-proof','wrong-scope','not-started-unsure','proved']) {
    l.service.ops.adapterCall=async(remote,request)=>{
      if(request.action!=='status') return call(remote,request);
      if(response==='404') throw Object.assign(Error('unavailable'),{code:404});
      if(response==='missing-proof')return {...request,state:'missing'};
      if(response==='wrong-scope')return {...request,operation:'other',state:'not-started',unchanged:true};
      return {...request,state:'not-started',unchanged:response==='proved'};
    };
    if(response==='proved') assert.deepEqual(await l.run('status'),{notStarted:true});
    else {await assert.rejects(l.run('status'),/sem confirma/);assert.equal(l.saved.updateRuns.one.pending,'backup');}
    assert.equal(count(),1);
  }
  l.restart();
  assert.equal(l.project.updateRuns.one.pending,undefined);
  assert.equal(l.project.updateRuns.one.completed.backup,undefined);
  l.service.ops.adapterCall=call;l.lost=null;
  await l.run('prepare');
  assert.equal(count(),2);
});

test('se nao salva a reconciliacao, a escrita fica pendente tambem em memoria',async()=>{
  const l=automatic();
  l.lost='backup';
  await assert.rejects(l.run('prepare'),/sem confirma/);
  const call=l.service.ops.adapterCall;
  l.service.ops.adapterCall=async(remote,request)=>{
    if(request.action==='status') {l.noSave=true;return {...request,state:'not-started',unchanged:true};}
    return call(remote,request);
  };
  await assert.rejects(l.run('status'),/sem confirma/);
  assert.equal(l.project.updateRuns.one.pending,'backup');
  assert.equal(l.saved.updateRuns.one.pending,'backup');
  assert.equal(l.logs.filter(x=>x==='run:backup').length,1);
});
