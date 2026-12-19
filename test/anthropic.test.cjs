const test=require('node:test');
const assert=require('node:assert/strict');
const { randomUUID }=require('node:crypto');
const { createAnthropic }=require('../desktop/anthropic.cjs');
const { Sessions }=require('../desktop/sessions.cjs');
const { resolveAssistant,saveAssistantModel }=require('../desktop/assistant-models.cjs');
const { isolatedTurn }=require('../desktop/interpreter/isolated-turn.cjs');

async function fixture(t) {
  const key='sk-ant-'+randomUUID(), vault=new Map(), calls=[], events=[], snapshots=[];
  const project={key:'p',folder:__dirname};
  const store={data:{accounts:{},projects:{p:project},sessions:{}},async save(change){
    change?.(this.data);
    snapshots.push(JSON.stringify(this.data));
  }};
  const fail=()=>assert.fail('Transporte externo ou shell');
  t.mock.method(global,'fetch',fail);
  for (const method of ['spawn','execFile','exec']) t.mock.method(require('node:child_process'),method,fail);
  const f={key,calls,events,store,queue:[],available:true};
  const storage={
    isAsyncEncryptionAvailable:async()=>f.available,
    async encryptStringAsync(plain){const id=randomUUID();vault.set(id,plain);return Buffer.from(id);},
    async decryptStringAsync(bytes){return {result:vault.get(bytes.toString())};}
  };
  async function transport(url,{headers,body,signal,redirect}){
    const auth=headers['x-api-key'];
    calls.push({url,body:body&&JSON.parse(body),account:auth===key?'A':'B',redirect});
    if(f.error) return Response.json({error:{message:key}},{status:f.error});
    if(url==='https://api.anthropic.com/v1/models')return Response.json({data:[{id:'claude-test'}],has_more:false});
    if(url!=='https://api.anthropic.com/v1/messages')return fail();
    if(f.wait)return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error(key)),{once:true}));
    const block=f.queue.shift();
    if(!block)throw Error('sem resposta');
    return Response.json({model:f.model||'claude-test',id:randomUUID(),content:[block],stop_reason:block.type==='tool_use'?'tool_use':'end_turn'});
  }
  f.api=createAnthropic(store,storage,transport,'win32');
  const a=await f.api.register({name:'A',key});
  const b=await f.api.register({name:'B',key:'sk-ant-'+randomUUID()});
  const choice=id=>({provider:'anthropic',acct:id,model:'claude-test'});
  f.a=choice(a.id);f.b=choice(b.id);
  f.sessions=new Sessions(store,e=>events.push(e),async id=>{
    if(![a.id,b.id].includes(id))return fail();
    return id===a.id?a:b;
  });
  f.sessions.anthropic=f.api;
  f.job={token:randomUUID(),project:'p',task:'demo',settings:f.a,version:'1',entry:{type:'custom'},
    events:[],sequence:0,answers:[],messages:[],checkpoints:[],options:{prompt:'Teste'}};
  store.data.sessions[f.job.token]=f.job;
  f.send=(action,extra={})=>f.sessions.dispatch({project:'p',session:f.job.token,task:'demo',action,...extra});
  calls.length=0;
  t.after(()=>{
    f.sessions.close();
    assert.ok(vault.size>0);
    assert.ok(!JSON.stringify([a,b,snapshots,events,calls,process.argv,process.env]).includes(key));
    assert.ok(calls.every(c=>c.redirect==='error'));
  });
  return f;
}
const result=kind=>({type:'text',text:JSON.stringify({kind,title:'Teste',text:'Mensagem'})});
const tool=(name,input)=>({type:'tool_use',id:randomUUID(),name,input});
async function until(predicate){
  for(let i=0;i<500;i++){if(predicate())return;await new Promise(resolve=>setTimeout(resolve,5));}
  assert.fail('Prazo esgotado');
}

test('Claude exige cofre, conta e modelo exatos, sem usar B ou perfis legados',async t=>{
  const f=await fixture(t);
  f.available=false;
  await assert.rejects(f.api.verify(f.a),/cofre/);
  f.available=true;
  await assert.rejects(f.api.verify({...f.a,model:'claude-outro'}),/modelo/i);
  for(const choice of [{...f.a,provider:'openai'},{...f.a,acct:'claude-native'},{...f.a,profile:'anterior'}]){
    await assert.rejects(saveAssistantModel(f.sessions,{role:'answers',model:choice}));
    assert.throws(()=>f.sessions.checkExecutor(choice));
  }
  await f.api.disconnect(f.a.acct);
  await assert.rejects(f.send('resume',{models:{project:f.b}}));
  await assert.rejects(resolveAssistant(f.sessions,'answers',f.job));
  assert.ok(f.calls.every(c=>c.account==='A'&&!c.body));
});
test('Claude e histórico das APIs recusam backend Linux sem proteção antes de salvar ou enviar',async()=>{
  const data={accounts:{}};
  let calls=0;
  const unexpected=()=>{calls++;throw Error('operação indevida');};
  const storage={isEncryptionAvailable:()=>true,encryptString:unexpected,decryptString:unexpected,
    encryptStringAsync:unexpected,decryptStringAsync:unexpected};
  for(const backend of ['basic_text','unknown',undefined]){
    storage.getSelectedStorageBackend=()=>backend;
    const api=createAnthropic({data,save:unexpected},storage,unexpected,'linux');
    await assert.rejects(api.register({name:'A',key:'sk-ant-'+randomUUID()}),/cofre/);
    await assert.rejects(api.vault.seal('sessão',[]),/cofre/);
    await assert.rejects(api.vault.open('sessão','AA=='),/cofre/);
  }
  assert.equal(calls,0);
  assert.deepEqual(data.accounts,{});
});

test('Claude trata chave, cota, modelo e eco da chave sem vazar dados',async t=>{
  const f=await fixture(t);
  for(const [status,pattern] of [[401,/chave/i],[402,/saldo/i],[429,/limite/i],[404,/modelo/i]]){
    f.error=status;
    await assert.rejects(f.api.verify(f.a),e=>pattern.test(e.message)&&!e.message.includes(f.key));
  }
  f.error=null;
  const a=await resolveAssistant(f.sessions,'answers',f.job);
  const options={...a,input:{q:'a'},instructions:'teste',schema:{type:'object',properties:{ok:{type:'string'}},required:['ok']}};
  f.queue.push({type:'text',text:JSON.stringify({ok:f.key})});
  await assert.rejects(isolatedTurn(options),e=>!e.message.includes(f.key));
  f.model='claude-outro';
  f.queue.push({type:'text',text:'{"ok":"teste"}'});
  await assert.rejects(isolatedTurn(options),/modelo/i);
  f.model=null;
  await saveAssistantModel(f.sessions,{role:'interpreter',model:f.b});
  f.queue.push({type:'text',text:'{"ok":"teste"}'},{type:'text',text:'{"ok":"teste"}'});
  for(const role of ['interpreter','answers']){
    assert.deepEqual(await isolatedTurn({...options,...await resolveAssistant(f.sessions,role,f.job)}),{ok:'teste'});
    assert.equal(f.calls.at(-1).account,role==='answers'?'A':'B');
  }
});

test('Sessions Claude mantém aprovação, etapa, pergunta, resposta, pausa e retomada cifrada',async t=>{
  const f=await fixture(t);
  const stage=state=>tool('reversaship_etapa',{agent:'reversa-scout',title:'Inventário',detail:'Arquivos',state});
  f.queue.push(stage('start'),tool('reversaship_arquivos',{operation:'write',file:'negado.txt',text:'não executar'}),stage('done'),result('question'));
  await f.send('resume');
  await until(()=>f.job.awaitingApproval||!f.job.running);
  const approval=f.job.events.find(e=>e.type==='question');
  assert.ok(approval?.fields[0].approval,JSON.stringify(f.job.events));
  await f.send('answer',{question:approval.id,value:{decision:'decline'},answerId:randomUUID()});
  await until(()=>!f.job.running);
  const question=f.job.events.find(e=>e.id?.startsWith('pergunta-'));
  assert.ok(question,JSON.stringify(f.job.events));
  assert.ok(f.job.events.some(e=>e.type==='step')&&f.job.events.some(e=>e.state==='done'));
  const session=f.job.providerSession;
  f.queue.push(result('paused'));
  await f.send('answer',{question:question.id,answerId:randomUUID(),value:{texto:'Sim'}});
  await until(()=>!f.job.running);
  assert.ok(f.job.events.some(e=>e.type==='paused'));
  f.sessions.live.get(f.job.token)?.close();
  f.queue.push(result('completed'));
  await f.send('resume',{models:{project:f.b}});
  await until(()=>!f.job.running);
  assert.equal(f.job.providerSession,session);
  assert.ok(f.job.events.some(e=>e.type==='completed'),JSON.stringify(f.job.events));
  assert.ok(f.calls.every(c=>c.account==='A'&&(!c.body||c.body.model===f.a.model)));
  assert.match(JSON.stringify(f.calls.at(-1).body.messages),/Sim/);
  assert.match(JSON.stringify(f.calls.at(-1).body.messages),/recusad/i);
});
test('Claude interrompe a requisição ativa e preserva a sessão',async t=>{
  const f=await fixture(t);
  f.wait=true;
  const {turnStartsAt}=await f.send('resume');
  await until(()=>f.calls.some(c=>c.body));
  const id=f.job.providerSession;
  await f.send('interrupt',{turn:turnStartsAt});
  await until(()=>!f.job.running);
  assert.ok(f.job.events.some(e=>e.type==='paused'));
  f.wait=false;
  f.queue.push(result('completed'));
  await f.send('resume');
  await until(()=>!f.job.running);
  assert.equal(f.job.providerSession,id);
  assert.ok(f.job.events.some(e=>e.type==='completed'));
});

test('retomada recusa histórico de outra conta e cofre trocado antes do transporte',async t=>{
  const f=await fixture(t);
  f.queue.push(result('paused'));
  await f.send('resume');
  await until(()=>!f.job.running);
  const session=f.job.providerSession;
  assert.ok(session);
  f.sessions.live.get(f.job.token).close();
  f.calls.length=0;
  f.job.settings=f.b;
  await f.send('resume');
  await until(()=>!f.job.running);
  assert.ok(f.job.events.some(e=>e.type==='failed'));
  assert.equal(f.calls.length,0);
  const accounts=f.store.data.accounts;
  accounts[f.a.acct].secret=accounts[f.b.acct].secret;
  await assert.rejects(f.api.verify(f.a),/cofre/);
  assert.equal(f.calls.length,0);
});

test('interrupção durante aprovação não permite resposta atrasada nem gravação',async t=>{
  const f=await fixture(t);
  f.queue.push(tool('reversaship_arquivos',{operation:'write',file:'negado.txt',text:'não executar'}));
  const {turnStartsAt}=await f.send('resume');
  await until(()=>f.job.awaitingApproval);
  const question=f.job.events.find(e=>e.type==='question').id;
  await f.send('interrupt',{turn:turnStartsAt});
  await until(()=>!f.job.running);
  await assert.rejects(f.send('answer',{question,answerId:randomUUID(),value:{decision:'accept'}}));
  assert.equal(f.calls.filter(c=>c.body).length,1);
  assert.equal(f.job.awaitingApproval,false);
});

test('Claude · disco, argumentos, ambiente, interface e logs não recebem a chave',async t=>{
  const fs=require('node:fs/promises'),path=require('node:path');
  const {Store}=require('../desktop/store.cjs');
  const {ChildProcess}=require('node:child_process');
  const f=await fixture(t);
  const root=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'rs-api-lab-'));
  t.after(()=>fs.rm(root,{force:true,recursive:true}));
  const disk=await new Store(path.join(root,'private')).open();
  const project=f.store.data.projects.p;
  project.folder=path.join(root,'project');
  await fs.mkdir(project.folder);
  disk.data=f.store.data;
  f.store.save=disk.save.bind(disk);
  const log=[];
  for(const method of ['debug','log','info','warn','error'])t.mock.method(console,method,(...args)=>log.push(args));
  const children=[],spawn=ChildProcess.prototype.spawn;
  t.mock.method(ChildProcess.prototype,'spawn',function(options){
    children.push({args:options.args,env:options.envPairs});
    if(!options.args.some(arg=>arg.endsWith('check-legacy-policy.mjs')))throw Error('Processo inesperado');
    return spawn.call(this,options);
  });
  const file='_reversa_sdd/prova.md';
  f.queue.push(tool('reversaship_arquivos',{operation:'write',file,text:'CONTEUDO_INTERNO_DO_TESTE'}),
    tool('reversaship_arquivos',{operation:'read',file,text:''}),result('paused'));
  await f.send('resume');
  await until(()=>f.job.awaitingApproval);
  const question=f.job.events.find(e=>e.type==='question').id;
  await f.send('answer',{question,answerId:randomUUID(),value:{decision:'accept'}});
  await until(()=>f.job.events.at(-1)?.type==='idle');
  await disk.writes;
  assert.equal(children.length,1);
  assert.equal(await fs.readFile(path.join(project.folder,file),'utf8'),'CONTEUDO_INTERNO_DO_TESTE');
  const raw=await fs.readFile(disk.file,'utf8');
  assert.ok(!raw.includes(f.key)&&!JSON.stringify([children,log]).includes(f.key));
  // Collected Markdown is visible in the paused event. The private API transcript is not.
  assert.equal(f.job.events.find(e=>e.type==='paused').documents[file],'CONTEUDO_INTERNO_DO_TESTE');
  assert.ok(!JSON.stringify(JSON.parse(raw).apiHistory).includes('CONTEUDO_INTERNO_DO_TESTE'));
  assert.ok(f.calls.at(-1).body.messages.at(-1).content.some(b=>b.content==='CONTEUDO_INTERNO_DO_TESTE'));
  const id=f.job.providerSession;
  f.sessions.live.get(f.job.token).close();
  await disk.open();
  f.store.data=disk.data;
  f.job=disk.data.sessions[f.job.token];
  f.queue.push(result('completed'));
  await f.send('resume');
  await until(()=>f.job.events.at(-1)?.type==='idle'&&!f.job.running);
  await disk.writes;
  assert.equal(f.job.providerSession,id);
  assert.ok(f.job.events.some(e=>e.type==='completed'));
  assert.ok(JSON.stringify(f.calls.at(-1).body.messages).includes('CONTEUDO_INTERNO_DO_TESTE'));
});

test('falha ao salvar o envio preserva a resposta para a mesma sessão',async t=>{
  const f=await fixture(t);
  f.queue.push(result('question'));
  await f.send('resume');
  await until(()=>!f.job.running);
  const question=f.job.events.find(e=>e.id?.startsWith('pergunta-')).id;
  const original=f.store.save.bind(f.store),id=f.job.providerSession;
  let fail=true;
  f.store.save=async change=>{
    if(fail&&change){fail=false;throw Error('disco indisponível');}
    await original(change);
  };
  f.calls.length=0;
  await f.send('answer',{question,answerId:randomUUID(),value:{reply:'Minha resposta'}});
  await until(()=>!f.job.running);
  assert.equal(f.job.retryInput.value.reply,'Minha resposta');
  assert.ok(!f.calls.some(c=>c.body));
  f.queue.push(result('completed'));
  await f.send('resume');
  await until(()=>!f.job.running);
  assert.equal(f.job.providerSession,id);
  assert.equal(f.calls.at(-1).body.messages.filter(m=>m.content==='Minha resposta').length,1);
});

test('não aceita uma ferramenta de shell nem encaminha metadados do cofre ao projeto',async t=>{
  const f=await fixture(t);
  f.queue.push(tool('shell',{command:'inexistente'}),result('completed'));
  await f.send('resume');
  await until(()=>!f.job.running);
  const {tools,messages}=f.calls.at(-1).body;
  assert.deepEqual(tools.map(t=>t.name),['reversaship_etapa','reversaship_arquivos','reversaship_teste']);
  assert.equal(messages.at(-1).content[0].is_error,true);
  assert.ok(!JSON.stringify(f.calls).includes(f.store.data.accounts[f.a.acct].secret));
});

test('teste Node exige autorização única, tarefa ativa e o mesmo teste e commit limpos',async t=>{
  const fs=require('node:fs/promises'),path=require('node:path');
  const {execFileSync}=require('node:child_process');
  const {ApiSession}=require('../desktop/api-session.cjs');
  const root=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'rs-node-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true}).trim();
  const commit=()=>{
    git('add','-f','.reversaship/test.cjs');
    git('-c','user.name=Teste','-c','user.email=teste@example.invalid','-c','commit.gpgsign=false','commit','-qm','Teste');
    return git('rev-parse','HEAD');
  };
  git('init','-q');
  const source=path.join(root,'.reversaship','test.cjs');
  await fs.mkdir(path.dirname(source));
  const suite=body=>fs.writeFile(source,"const test=require('node:test');\n"+body);
  await suite("test('falha',()=>{throw Error('privado')});");
  const red=commit();
  const project={key:'p',folder:root};
  const account={provider:'anthropic',type:'ai',id:'A',auth:'api',secret:'simulado'};
  const store={data:{projects:{p:project},accounts:{A:account}},async save(fn){fn(this.data);}};
  const settings={provider:'anthropic',acct:'A',model:'claude-test',approvalsReviewer:'user'};
  const sessions=new Sessions(store,()=>{});
  const job={project:'p',token:'t',settings,running:true};
  const signals=sessions.signals(job);
  let decisions=0,decide;
  signals.ask=async(title,detail,fields)=>{
    decisions++;
    assert.ok(detail.includes(git('rev-parse','HEAD')));
    assert.deepEqual(fields[0].options.map(o=>o.value),['accept','decline','cancel']);
    return {decision:await decide()};
  };
  const api={vault:{seal:async()=>randomUUID()}};
  const driver=new ApiSession(project,signals,{id:'A',provider:'anthropic'},null,{api,store,task:'demo'});
  await driver.start(settings);
  const run=(input={},signal=new AbortController().signal)=>driver.execute({id:'1',name:'reversaship_teste',input},signal);
  for(const arg of ['command','args','file','path','method','cwd','__proto__'])
    await assert.rejects(run({[arg]:'x'}),/argumentos/);
  await assert.rejects(run());
  sessions.controls.set(job.token,{check(){}});
  sessions.running.set(sessions.reservedFolder(project),job.token);
  await assert.rejects(run(),/documentação/);
  await fs.mkdir(path.join(root,'.reversa'));
  await fs.writeFile(path.join(root,'.reversa','state.json'),JSON.stringify({
    pending:[],completed:['reconhecimento','escavacao','interpretacao','geracao','revisao']
  }));
  await fs.writeFile(path.join(root,'.git','info','exclude'),'\n.reversa/\n',{flag:'a'});
  job.awaitingApproval=true;
  await assert.rejects(run());
  job.awaitingApproval=false;
  assert.equal(decisions,0);
  decide=()=> 'decline';
  await assert.rejects(run(),/recusado/);
  decide=()=> 'cancel';
  await assert.rejects(run(),{code:'TURN_INTERRUPTED'});
  decide=()=>{account.disconnected=true;return 'accept';};
  await assert.rejects(run(),/indisponível/);
  account.disconnected=false;
  const abort=new AbortController();
  decide=()=>{abort.abort();return 'accept';};
  await assert.rejects(run({},abort.signal),e=>e.code==='TURN_INTERRUPTED'||e.name==='AbortError');
  decide=()=> 'accept';
  await assert.rejects(run(),e=>e.code==='NODE_TEST_FAILED'&&e.message.includes(red)&&!e.message.includes('privado'));
  const pass="test('ok',()=>{});";
  decide=async()=>{await suite(pass);commit();return 'accept';};
  await assert.rejects(run(),/identidade/);
  decide=()=> 'accept';
  const result=JSON.parse(await run());
  assert.equal(result.commit,git('rev-parse','HEAD'));
  assert.match(result.report,/^[0-9a-f]{64}$/);
  await suite("test.skip('incompleto',()=>{});"+pass);
  commit();
  await assert.rejects(run(),/incompletos/);
  await suite("test('altera a pasta',()=>require('fs').writeFileSync('mudou','1'));");
  commit();
  await assert.rejects(run(),/limpa/);
  await fs.unlink(path.join(root,'mudou'));
  const before=decisions;
  await suite(pass);
  await assert.rejects(run(),/limpa/);
  git('update-index','--assume-unchanged','.reversaship/test.cjs');
  await assert.rejects(run(),/diverge/);
  assert.equal(decisions,before);
  git('update-index','--no-assume-unchanged','.reversaship/test.cjs');
  git('rm','--cached','-f','.reversaship/test.cjs');
  git('-c','user.name=Teste','-c','user.email=teste@example.invalid','-c','commit.gpgsign=false','commit','-qm','Sem teste');
  await fs.appendFile(path.join(root,'.git','info','exclude'),'.reversaship/\n');
  await assert.rejects(run(),/arquivo comum/);
  assert.equal(decisions,before);
});

test('roteamento rejeita provedores misturados em tarefas e auxiliares',async t=>{
  const f=await fixture(t);
  const {accounts}=f.store.data;
  const id=randomUUID();
  accounts[id]={id,provider:'openai',type:'ai'};
  f.sessions.accountAt=async key=>accounts[key];
  for(const provider of ['google','anthropic','ollama','openrouter']){
    const settings={acct:id,provider,model:'claude-test'};
    assert.throws(()=>f.sessions.checkExecutor(settings));
    await assert.rejects(resolveAssistant(f.sessions,'answers',{settings}));
    await assert.rejects(saveAssistantModel(f.sessions,{role:'interpreter',model:settings}));
  }
  assert.throws(()=>f.sessions.checkExecutor({...f.a,provider:'google'}));
  assert.throws(()=>f.sessions.checkExecutor({...f.a,provider:'openrouter'}));
  assert.equal(f.calls.length,0);
});

test('nenhum executor alternativo assume uma tarefa Claude com sessão ausente ou em conflito',async t=>{
  const f=await fixture(t);
  f.job.providerSession=randomUUID();
  f.job.dispatched=true;
  let turns=0;
  f.sessions.live.set(f.job.token,{session:f.job.providerSession,account:{id:f.a.acct,provider:'openai'},
    close(){},async turn(){turns++;}});
  await f.send('resume');
  await until(()=>!f.job.running);
  assert.equal(turns,0);
  assert.equal(f.job.events.at(-2).type,'failed');
  f.job.providerSession=null;
  await f.send('resume');
  await until(()=>!f.job.running);
  assert.equal(f.job.events.at(-2).type,'failed');
  assert.equal(f.calls.length,0);
});
