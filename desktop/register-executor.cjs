'use strict';
const {execFile}=require('node:child_process');
const fs=require('node:fs/promises');
const path=require('node:path');
const {available}=require('./process.cjs');
const {sshOptions,shellQuote}=require('./projects.cjs');
const profile=require('./update-profile.cjs');
const bundle=require('./operation-package.cjs');
const {sha}=bundle;
const denied='O vínculo com o executor mudou. Confira o plano novamente.';
const unknown='Troca sem confirmação. Consulte o registro antes de continuar. O pacote não será reenviado.';
const receiver='7e7feb545940a106cddc8dac94b41ef02ac1ff32e116202e647a7d03edb3f082';
function binding(run){return run?.registration?.artifact||run?.registration?.hash||null;}
function offer(project,plan,server) {
  const run=project.updateRuns?.[plan.id],reg=run?.registration;
  if(!reg)return null;
  const checking=reg.state==='pending';
  if(checking&&!reg.manifest)throw Error('Há um registro anterior sem confirmação. Consulte a origem antes de continuar.');
  const previous=checking?reg.previous:reg;
  const {test,preflight}=run.completed;
  if(!plan.automatic||plan.recovery||plan.privateRehearsal||run.pending||run.server!==server||
     previous?.state!=='ready'||run.fault?.step!=='backup'||Object.keys(run.completed).length!==2||
     test?.commit!==plan.commit||preflight?.commit!==plan.commit||!preflight.proof||!test.proof){
    if(checking)throw Error(unknown);
    return null;
  }
  return {hash:previous.hash,checking};
}
function guard(run) {
  const stored=run?.registration;
  // Pending keeps the old checkpoint until the receipt positively identifies the new executor.
  const reg=stored?.state==='pending'?stored.previous:stored;
  if(!reg?.manifest)return;
  for(const [k,v] of Object.entries(run.completed)){
    if(k!=='test' && v.executor!==reg.artifact)throw Error('Este comprovante pertence a outro pacote operacional.');
  }
}
async function frame(m,payload) {
  const code=await fs.readFile(path.join(__dirname,'replace-v1.py'));
  if(sha(code)!==receiver)throw Error('O receptor do aplicativo não passou na verificação local.');
  const bytes=Buffer.concat([Buffer.from(JSON.stringify(m)+'\n'),payload]);
  const program=code.toString('utf8').replace('__REQUEST_SHA256__',sha(bytes));
  return {bytes,command:'/usr/bin/python3 -IB -c '+shellQuote(program)};
}
async function transfer(remote,manifest,data) {
  const {bytes,command}=await frame(manifest,data);
  const ssh=await available('ssh');
  return new Promise((resolve,reject)=>{
    const child=execFile(ssh,[...sshOptions(remote),'-T',remote.host,command],{windowsHide:true,timeout:180000,maxBuffer:4096},(error,out)=>{
      const state=out.trim();
      if(error||!['ready','refused','conflict'].includes(state))return reject(Error(unknown));
      resolve(state);
    });
    child.stdin.on('error',()=>{});
    child.stdin.end(bytes);
  });
}
async function active(project,plan,server) {
  const run=project.updateRuns?.[plan.id],reg=run?.registration;
  if(!reg?.manifest)return;
  guard(run);
  if(reg.state!=='ready'||reg.manifest.hash!==reg.hash||reg.manifest.plan!==plan.id||
    reg.manifest.endpoint!==sha(server)||reg.manifest.commit!==plan.commit||
    await transfer(project.production,reg.manifest,Buffer.from('!'))!=='ready')
    throw Error('O executor em uso não corresponde ao pacote autorizado. Etapa bloqueada.');
}
async function perform(service,project,review,option,step) {
  const {ops,store}=service,{plan}=option;
  const gate=offer(project,plan,review.server);
  if(!gate||!option.registration||gate.checking!==option.registration.checking||gate.hash!==option.registration.hash||
    step!==(gate.checking?'registration-status':'replace-executor')||option.next!=='backup')throw Error(denied);
  const run=project.updateRuns[plan.id],before=run.registration;
  const previous=gate.checking?before.previous:before;
  let record=before,raw=Buffer.from('?');
  if(!gate.checking) {
    const pkg=await bundle.choose(project,plan,review.server,run);
    if(!pkg)return {cancelled:true};
    const {zip,manifest,reviewer,artifact}=pkg;
    raw=zip;
    record={state:'pending',hash:manifest.hash,manifest,reviewer,artifact,previous};
  }
  const remote={...project.production};
  if(Date.now()>review.expires||run.registration!==before||profile.digest([project.key,project.folder,remote])!==review.scope||
    !(await ops.plans(project)).some(p=>p.id===plan.id&&p.commit===plan.commit)||
    await ops.endpoint(remote)!==review.server||await ops.confirmRemote(remote)!==plan.target.folder)throw Error(denied);
  bundle.validate(record.manifest,plan,review.server,run,previous);
  if(!gate.checking) {
    const prior=await profile.call(ops,{production:remote},plan,'probe','capabilities',{});
    if(prior.mode!==record.manifest.mode||prior.restoreProof||prior.full!==(prior.mode==='deploy'))throw Error(denied);
    run.registration=record;
    try{await store.save();}catch{run.registration=before;throw Error('Não foi possível guardar a aprovação. Nada enviado.');}
  }
  const status=await transfer(remote,record.manifest,raw);
  if(status==='refused') {
    run.registration=previous;
    try{await store.save();}catch{run.registration=record;throw Error(unknown);}
    throw Error('A troca não ocorreu. O executor anterior permanece no servidor.');
  }
  if(status!=='ready')throw Error('Origem, arquivos ou estado do servidor não confirmados. Consulte o registro. Nenhum reenvio automático.');
  const probe=await profile.call(ops,{production:remote},plan,'probe','capabilities',{}).catch(()=>null);
  if(!probe||probe.mode!==record.manifest.mode||probe.full!==(probe.mode==='deploy')||probe.restoreProof)throw Error(unknown);
  const {completed,fault}=run;
  run.registration={...record,state:'ready',at:Date.now(),previous:{...previous,preflight:completed.preflight,fault}};
  run.completed={test:completed.test};
  delete run.fault;
  try{await store.save();}catch{Object.assign(run,{registration:record,completed,fault});throw Error(unknown);}
  return {registered:true};
}
module.exports={offer,binding,guard,active,perform,frame};
