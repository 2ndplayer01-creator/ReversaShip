'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {git} = require('../desktop/delivery.cjs');
const {inspect,prepare,probe} = require('../desktop/deploy.cjs');
const {Updates} = require('../desktop/updates.cjs');
const profile = require('../desktop/update-profile.cjs');

async function fixture(t, allow=true) {
  const folder=await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(),'rs-prep-')));
  t.after(async()=>{
    if(path.dirname(folder)===await fs.realpath(os.tmpdir()) && path.basename(folder).startsWith('rs-prep-'))
      await fs.rm(folder,{force:true,recursive:true});
  });
  const project={folder,key:'calc',production:{host:'demo@servidor-exemplo.invalid',folder:'/srv/calc',port:2222,identityFile:path.join(folder,'nao-incluir')}};
  const save=async(name,text)=>{
    const file=path.join(folder,name);
    await fs.mkdir(path.dirname(file),{recursive:true});
    await fs.writeFile(file,text);
  };
  if (allow) await save('.reversa/reversa-config.json',JSON.stringify({version:1,allowLegacyEdits:true,allowedPaths:[]}));
  await save('.reversaship/test.cjs',"throw Error('não executar');\n");
  const file=path.join(folder,'.reversaship/delivery.json');
  const data={mode:'automatic',projectId:'calc',environment:'producao',adapter:'calc-v1',test:'node'};
  const create=async(extra={})=>prepare(project,{...data,revision:(await inspect(project)).revision,...extra});
  const commit=async()=>{
    await git(project,['init','-q']);
    await git(project,['add','.']);
    await git(project,['-c','user.name=Teste','-c','user.email=lab@example.invalid','commit','-qm','Revisão local']);
  };
  return {project,file,save,create,commit};
}

test('prepara localmente só a receita, preserva o destino, exige commit e não executa o teste', async t=>{
  const {project,file,create,commit}=await fixture(t);
  assert.equal((await inspect(project)).status,'absent');
  assert.equal((await create()).status,'partial');
  const content=await fs.readFile(file,'utf8');
  assert.doesNotMatch(content,/nao-incluir|identityFile|password|token/);
  assert.equal(profile.parseRecipe(content)[0].adapter,'calc-v1');
  await assert.rejects(create(),/mudou/);
  await commit();
  const {status,plans}=await inspect(project);
  assert.equal(status,'reviewed');
  assert.equal(plans[0].id,(await profile.plans(project))[0].id);
  assert.equal(plans[0].mode,'automatic');
  assert.equal(await fs.readFile(file,'utf8'),content);
  assert(!project.updateRuns);
});

test('não substitui uma receita parcial, inválida, apagada no checkout ou de outro destino', async t=>{
  const {project,file,create,save,commit}=await fixture(t);
  await create();await commit();
  const original=project.production.folder;
  project.production.folder='/srv/outro';
  assert.match((await inspect(project)).reason,/porta/);
  project.production.folder=original;
  await save('.reversaship/delivery.json','{');
  assert.match((await inspect(project)).reason,/JSON/);
  await assert.rejects(create());
  assert.equal(await fs.readFile(file,'utf8'),'{');
  await fs.unlink(file);
  assert.equal((await inspect(project)).existing,true);
  await assert.rejects(create());
  await assert.rejects(fs.stat(file),{code:'ENOENT'});
});

test('preparação respeita permissão nativa, alteração de destino, ausência de teste e links', async t=>{
  const {project,file,create,save}=await fixture(t,false);
  const {revision}=await inspect(project);
  await assert.rejects(create());
  await save('.reversa/reversa-config.json',JSON.stringify({version:1,allowLegacyEdits:true,allowedPaths:[]}));
  project.production.port=42;
  await assert.rejects(create({revision}),/mudou/);
  await assert.rejects(create({test:'compose'}),/teste local/);
  await assert.rejects(create({adapter:'!'}),/adaptador/);
  await assert.rejects(fs.stat(file),{code:'ENOENT'});
  const dir=path.dirname(file), other=dir+'-other';
  await fs.rename(dir,other);
  await fs.symlink(other,dir,'junction');
  assert.match((await inspect(project)).reason,/atalho/);
  await assert.rejects(create());
  await assert.rejects(fs.stat(path.join(other,path.basename(file))),{code:'ENOENT'});
});

test('revisão e conferência não emitem ticket nem aplicam, distinguem ensaio, erro, revisão nova e operação incerta', async t=>{
  const {project,create,commit,save}=await fixture(t);
  await create();await commit();
  const id=(await inspect(project)).plans[0].id;
  const calls=[];
  let mode='rehearsal';
  const updates=new Updates({},{
    endpoint:async()=> 'demo@servidor-exemplo.invalid:2222',confirmRemote:async()=>project.production.folder,
    adapterCall:async(remote,request)=>{
      calls.push(request.action);
      if(mode==='offline')throw Error('detalhe reservado');
      return {...request,mode,idempotent:true,status:true,protection:'guarded-v1',
        capabilities:['preflight','backup','restore','activate','verify','rollback','verifyRollback']};
    }
  });
  assert.match(await probe(project,id,updates),/ensaio/);
  mode='deploy';
  assert.match(await probe(project,id,updates),/depende dos testes/);
  mode='offline';
  await assert.rejects(probe(project,id,updates),/não confirmou o adaptador/);
  assert.equal(updates.reviews.has(project),false);
  assert(!project.updateRuns);
  project.updateRuns={[id]:{plan:{id,environment:'producao'},completed:{},pending:'backup'}};
  assert.match((await inspect(project)).reason,/sem confirmação/);
  await assert.rejects(probe(project,id,updates));
  delete project.updateRuns[id].pending;
  await save('alterado.js','// novo');
  assert.match((await inspect(project)).reason,/alterações pendentes/);
  await commit();
  const next=(await inspect(project)).plans[0];
  assert.notEqual(next.id,id);
  assert(next.previous&&!next.attempted);
  await assert.rejects(probe(project,id,updates),/mudou/);
  assert.deepEqual(calls,['probe','probe','probe']);
});

test('sem destino não prepara e modo manual só existe por opção explícita',async t=>{
  const {project,create,file}=await fixture(t);
  const target=project.production;
  delete project.production;
  assert.match((await inspect(project)).reason,/SSH/);
  await assert.rejects(create());
  project.production=target;
  await assert.rejects(create({test:'manual'}));
  await create({mode:'manual',test:'manual'});
  const plan=profile.parseRecipe(await fs.readFile(file,'utf8'))[0];
  assert.equal(plan.adapter,undefined);
  assert.equal(plan.methods.backup,'manual');
  assert.equal(plan.methods.preflight,'ssh');
});

test('executor na pasta exige opt-in por destino e SHA-256, sem alterar o padrão do servidor',async t=>{
  const pin='3'.repeat(64);
  const approval=require('../desktop/project-executor.cjs');
  const {project,create,commit}=await fixture(t);
  const server='demo@servidor-exemplo.invalid:2222';
  const {revision}=await inspect(project);
  let commits=0;
  const store={save:async()=>{commits++}};
  const form={revision,mode:'project',projectId:'calc',environment:'teste',adapter:'web',test:'node'};
  await assert.rejects(prepare(project,{...form,executorSha256:'curto'},store),/SHA/);
  await prepare(project,{...form,executorSha256:pin},store);
  assert.equal(commits,1);
  await commit();
  const [plan]=await profile.plans(project);
  assert.equal(plan.executorSha256,pin);
  assert.equal(project.executorApproval,approval.binding(project,plan,server));
  assert.match(approval.command(plan.target.folder,pin),/^\/usr\/bin\/python3 -IBS/);
  for (const folder of ['/','relativa','/srv/../teste','/srv//teste'])assert.throws(()=>approval.command(folder,pin));
  let calls=0;
  const ops={endpoint:async()=>server,adapterCall:async(remote,request,value)=>{
    calls++;
    assert.equal(value,pin);
    return {...request,capabilities:profile.stages,status:true,idempotent:true,protection:'guarded-v1',mode:'deploy'};
  }};
  const probePlan=(p,version)=>profile.call(ops,p,version,'probe','capabilities',{});
  await assert.rejects(probePlan({...project,executorApproval:null},plan));
  await assert.rejects(probePlan({...project,key:'outro'},plan));
  await assert.rejects(probePlan(project,{...plan,executorSha256:'a'.repeat(64)}));
  await assert.rejects(probePlan(project,{...plan,target:{...plan.target,folder:'/srv/outro'}}));
  assert.equal(calls,0);
  assert.equal((await probePlan(project,plan)).mode,'deploy');
  assert.equal(calls,1);
  const other=await fixture(t);
  await other.create();await other.commit();
  assert.equal((await profile.plans(other.project))[0].executorSha256,undefined);
});
