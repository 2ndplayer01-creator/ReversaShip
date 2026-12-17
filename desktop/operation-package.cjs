'use strict';
const crypto=require('node:crypto');
const fs=require('node:fs/promises');
const path=require('node:path');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const json=JSON.stringify;
const name=/^[a-z][a-z0-9-]{0,47}$/;
const hash=/^[a-f0-9]{64}$/;
const invalid='O pacote não corresponde ao projeto, à revisão, ao servidor ou ao executor atual. Nada enviado.';
const operations=['preflight','backup','restore','activate','verify','rollback','verifyRollback'];
function check(ok){if(!ok)throw Error(invalid);}
function validate(m,plan,server,run,previous) {
  const {test,preflight}=run.completed;
  const keys=['format','action','project','environment','adapter','plan','commit','endpoint','test','preflight','previous',
    'prior','priorEntry','priorPlay','hash','entry','play','size','root','current','generation','modules','state','mode','operations','archivePrefix','sealFile'];
  check(m && json(Object.keys(m))===json(keys) && m.format===1 && m.action==='replace');
  check(m.project===plan.project && m.environment===plan.environment && m.adapter===plan.adapter && m.plan===plan.id &&
    m.commit===plan.commit && m.endpoint===sha(server) && run.server===server && m.test===test?.proof &&
    m.preflight===preflight?.proof && m.previous===preflight.previous && m.prior===previous.hash);
  check(['plan','endpoint','test','preflight','prior','priorEntry','priorPlay','hash','entry','play'].every(k=>typeof m[k]==='string' && hash.test(m[k])));
  check(['commit','previous'].every(k=>/^[a-f0-9]{40}$/.test(m[k])) && m.previous!==m.commit);
  check(['root','generation','modules','state'].every(k=>typeof m[k]==='string'&&name.test(m[k])) &&
    m.root.startsWith('reversaship-') && (m.current===''||typeof m.current==='string'&&name.test(m.current)) &&
    new Set([m.generation,m.modules,m.state,m.current,'anterior']).size===5);
  check(Number.isSafeInteger(m.size)&&m.size>0&&m.size<=524288&&m.hash!==m.prior && m.entry!==m.priorEntry && m.play!==m.priorPlay);
  check(typeof m.archivePrefix==='string' && name.test(m.archivePrefix) && typeof m.sealFile==='string' &&
    /^[a-z][a-z0-9_-]{0,47}\.json$/.test(m.sealFile));
  check(['deploy','rehearsal'].includes(m.mode) && json(m.operations)===json(m.mode==='deploy'?operations:operations.slice(0,3)));
  const prior=previous.manifest;
  if(prior)check(prior.mode===m.mode&&prior.root===m.root&&prior.generation===m.current&&prior.modules===m.modules&&
    prior.state===m.state && prior.archivePrefix===m.archivePrefix && prior.sealFile===m.sealFile && prior.entry===m.priorEntry&&prior.play===m.priorPlay);
  else check(m.current==='');
}
function verify(raw,sig,der,plan,server,run,previous) {
  try {
    const key=crypto.createPublicKey({key:der,format:'der',type:'spki'});
    if(key.asymmetricKeyType!=='ed25519'||der.length!==44||sig.length!==64||!crypto.verify(null,raw,key,sig))throw Error();
    if(previous.reviewer && previous.reviewer!==der.toString('base64'))throw Error();
  } catch {throw Error('A chave pública do revisor não confirma a assinatura do pacote. Nada enviado.');}
  let doc;
  try{doc=JSON.parse(raw);}catch{throw Error(invalid);}
  check(doc&&raw.equals(Buffer.from(json({manifest:doc.manifest,archive:doc.archive})))&&typeof doc.archive==='string');
  const manifest=doc.manifest,zip=Buffer.from(doc.archive,'base64');
  validate(manifest,plan,server,run,previous);
  check(zip.length===manifest.size&&zip.toString('base64')===doc.archive&&sha(zip)===manifest.hash);
  return {zip,manifest,reviewer:der.toString('base64'),fingerprint:sha(der),artifact:sha(raw)};
}

function under(parent,file){
  const rel=path.relative(parent,file);
  return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep);
}
async function read(file,max,project) {
  try{
    const st=await fs.lstat(file);
    if(!st.isFile()||st.nlink!==1||st.size>max||st.size===0||path.relative(file,await fs.realpath(file))||
        under(project.folder,file)||under(path.resolve(__dirname,'..'),file))throw Error();
    const bytes=await fs.readFile(file);
    if(bytes.length===st.size)return bytes;
  }catch{}
  throw Error('Selecione arquivos locais regulares fora do projeto e do aplicativo.');
}
async function choose(project,plan,server,run) {
  const {dialog,BrowserWindow}=require('electron');
  const win=BrowserWindow.getFocusedWindow();
  if(!win)throw Error('Abra a janela do ReversaShip para revisar o pacote.');
  async function pick(title,ext) {
    const r=await dialog.showOpenDialog(win,{title,properties:['openFile','dontAddToRecent'],filters:[{name:title,extensions:[ext]}]});
    if(r.canceled || r.filePaths.length!==1)return null;
    const file=r.filePaths[0];
    if(!/^[a-z]:\\/i.test(file)||file.slice(2).includes(':')||path.extname(file).toLowerCase()!=='.'+ext)throw Error('Selecione um arquivo local.');
    return file;
  }
  const file=await pick('Selecionar pacote operacional assinado','rsop');
  if(!file)return null;
  const raw=await read(file,710000,project);
  const sig=await read(file+'.sig',64,project).catch(()=>{throw Error('Falta a assinatura válida .rsop.sig ao lado do pacote. Nada enviado.');});
  const previous=run.registration;
  let der;
  if(previous.reviewer)der=Buffer.from(previous.reviewer,'base64');
  else{
    const fileKey=await pick('Escolher chave pública do revisor obtida por canal independente','der');
    if(!fileKey)return null;
    if(under(path.dirname(file),fileKey))throw Error('Use a chave pública obtida separadamente do pacote.');
    der=await read(fileKey,44,project);
  }
  const pkg=verify(raw,sig,der,plan,server,run,previous);
  const {manifest:m}=pkg;
  const answer=await dialog.showMessageBox(win,{
    type:'warning',title:'Troca do executor',message:'Substituir somente o executor deste projeto?',
    detail:[project.name+' · '+plan.environment,server+' · '+plan.target.folder,'Revisão '+plan.commit,
      'Anterior '+m.prior,'Novo '+m.hash,'Arquivo assinado '+pkg.artifact,'Chave do revisor '+pkg.fingerprint,
      previous.reviewer?'Assinatura da origem vinculada.':'Confira a impressão da chave com o revisor por um canal independente. A primeira confirmação vincula a origem a este registro.',
      'O executor revisado roda com o acesso administrativo já cadastrado. Confirme somente se revisou e confia no código.',
      m.mode==='deploy'?'O pacote admite atualização e retorno em etapas separadas.':'Permite apenas ensaio.',
      'Esta troca preserva o serviço ativo. Uma nova pré-checagem será obrigatória.'].join('\n\n'),
    buttons:['Cancelar',previous.reviewer?'Confirmar troca':'Confiar na origem e confirmar troca'],defaultId:0,cancelId:0,noLink:true});
  return answer.response===1?pkg:null;
}
module.exports={sha,verify,validate,choose};
