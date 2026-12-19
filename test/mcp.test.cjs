'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { randomBytes, randomUUID } = require('node:crypto');
const { execFile } = require('node:child_process');
const run= require('node:util').promisify(execFile);
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const { readInstalledMcp } = require('../desktop/mcp-install.cjs');
const setupPath=path.join(__dirname,'..','desktop','mcp-install.cjs');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');
const { mcpConfiguration, startMcp, documentationStatus } = require('../desktop/mcp-server.cjs');
const { createMcpDesktop } = require('../desktop/mcp-desktop.cjs');
const { answerHelpTarget } = require('../desktop/mcp-handoff.cjs');

test('MCP is disabled by default and bearer token is removed from child environment', () => {
  const token=randomBytes(32).toString('base64url');
  for (const env of [{REVERSASHIP_MCP_TOKEN:token},{REVERSASHIP_MCP:'0',REVERSASHIP_MCP_TOKEN:token}]) {
    assert.equal(mcpConfiguration(env),null);
    assert.equal(env.REVERSASHIP_MCP_TOKEN,undefined);
  }
  const env={REVERSASHIP_MCP:'1',REVERSASHIP_MCP_TOKEN:token,REVERSASHIP_MCP_PROJECT:os.tmpdir()};
  assert.deepEqual(mcpConfiguration(env),{token,port:38760,project:os.tmpdir()});
  assert.equal(env.REVERSASHIP_MCP_TOKEN,undefined);
  assert.throws(()=>mcpConfiguration({REVERSASHIP_MCP:'1',REVERSASHIP_MCP_TOKEN:'test',REVERSASHIP_MCP_PROJECT:'.'}),/MCP/);
});

test('local protocol authenticates, limits scope and asks in app before starting documentation', async t => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'rs-mcp-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const folder=path.join(root,'calculadora'), otherFolder=path.join(root,'privado');
  await fs.mkdir(folder);
  await fs.mkdir(otherFolder);
  await fs.writeFile(path.join(folder,'index.js'),'module.exports = (a, b) => a + b;');
  const calculator={key:'private-folder-key',name:'Calculadora',folder};
  const other={key:'never-expose',name:'Projeto privado',folder:otherFolder};
  const projects=[calculator,other], jobs=new Map();
  const token=randomBytes(32).toString('base64url');
  const session=randomUUID();
  let approved=false, executions=0, prompts=0, drafts=0;
  const scopedExisting={project:calculator.key,task:'private-native-name',skill:'reversa-forward',events:[
    {type:'busy',scope:'session',seq:1,title:'never-expose-title'},
    {type:'message',phase:'commentary',seq:2,text:'never-expose-transcript'},
    {type:'question',seq:3,id:'protected-token',detail:'never-expose-question'}
  ]};
  const otherExisting={project:other.key,task:'other-task',skill:'reversa',events:[{type:'busy'}]};
  const unsupported={project:calculator.key,task:'custom',skill:'reversa-custom',events:[{type:'busy'}]};
  const seenRoutes=[];
  const bridge=createMcpDesktop({
    eligible:p=>p===calculator,
    confirm:async p=>{assert.equal(p,calculator);prompts++;return approved;},
    notify:({id,project,kind,route})=>{
      assert.equal(kind,'mcp-documentation');
      assert.equal(bridge.receipt({id,project:other.key,session}),false);
      assert.equal(bridge.receipt({id,project,claim:true}),true);
      assert.equal(bridge.receipt({id,project,claim:true}),false);
      if(route)seenRoutes.push(route);
      if(route?.action==='draft'){
        drafts++;
        assert.equal(bridge.receipt({id,project,draft:true}),true);
        return;
      }
      executions++;
      jobs.set(session,{project,task:'documentar',skill:'reversa',running:true,events:[{type:'busy'}]});
      assert.equal(bridge.receipt({id,project,session}),true);
    },
  });
  const server=await startMcp({port:0,token,project:folder},{
    projects:()=>projects,dispatch:bridge.dispatch,requestDocumentation:bridge.requestDocumentation,job:id=>jobs.get(id),
    draftStatus:bridge.draftStatus,jobs:()=>[scopedExisting,otherExisting,unsupported,...jobs.values()]
  });
  t.after(()=>server.stop());
  const endpoint=new URL('http://127.0.0.1:'+server.port+'/mcp');
  const headers={Authorization:'Bearer '+token,'Content-Type':'application/json',Accept:'application/json, text/event-stream'};
  const raw=(supplied=headers, body='{}')=>new Promise((resolve,reject)=>{
    const req=http.request(endpoint,{method:'POST',headers:supplied},res=>{res.resume();resolve(res.statusCode);});
    req.on('error',reject);req.end(body);
  });
  assert.equal(await raw({'Content-Type':'application/json'}),401);
  assert.equal(await raw({...headers,Authorization:'Bearer wrong'}),401);
  assert.equal(await raw({...headers,Origin:'https://other.example'}),403);
  assert.equal(await raw({...headers,Host:'other.example'}),403);
  assert.equal(await raw({...headers,'Content-Length':17000}),413);
  assert.equal(await raw({...headers,'Transfer-Encoding':'chunked'},'['+' '.repeat(17000)+']'),413);
  const client=new Client({name:'reversaship-test',version:'1'});
  t.after(()=>client.close());
  await client.connect(new StreamableHTTPClientTransport(endpoint,{requestInit:{headers:{Authorization:headers.Authorization}}}));
  const {tools}=await client.listTools();
  assert.deepEqual(tools.map(x=>x.name).sort(),['reversaship_ajuda_resposta','reversaship_documentar','reversaship_encaminhar','reversaship_fluxos','reversaship_projeto','reversaship_status','reversaship_tarefa','reversaship_tarefas']);
  const call=(name,args)=>client.callTool({name,arguments:args});
  assert.deepEqual((await call('reversaship_projeto',{})).structuredContent,{projeto:'Calculadora'});
  assert.equal((await call('reversaship_documentar',{project:otherFolder,prompt:'unexpected'})).isError,true);
  assert.equal(prompts,0);
  assert.equal((await call('reversaship_documentar',{})).isError,true);
  assert.equal(prompts,1);
  assert.equal(executions,0);
  approved=true;
  const discovered=(await call('reversaship_fluxos',{})).structuredContent.fluxos;
  assert.deepEqual(discovered.map(route=>route.fluxo), ['documentar','revisar_documentacao','corrigir','criar_funcao']);
  assert.equal(discovered.find(route=>route.fluxo==='corrigir').operacao,'abrir_rascunho_no_app');
  assert.equal((await call('reversaship_encaminhar',{fluxo:'deploy'})).isError,true);
  assert.equal((await call('reversaship_encaminhar',{fluxo:'corrigir',profundidade:'essencial'})).isError,true);
  assert.equal((await call('reversaship_encaminhar',{fluxo:'documentar',prompt:'texto não admitido'})).isError,true);
  assert.equal(prompts,1);
  assert.equal((await call('reversaship_encaminhar',{fluxo:'documentar',contexto:'Não encaminhar ao executor'})).isError,true);
  assert.equal((await call('reversaship_encaminhar',{fluxo:'criar_funcao',contexto:'x'.repeat(601)})).isError,true);
  const draft=(await call('reversaship_encaminhar',{fluxo:'corrigir',contexto:'Soma de 2 e 3 mostra 6.'})).structuredContent;
  assert.equal(draft.status,'rascunho_aberto');
  assert.match(draft.id,/^[a-f0-9-]{36}$/);
  assert.equal((await call('reversaship_status',{id:draft.id})).structuredContent.status,'rascunho_aberto');
  assert.equal(bridge.receipt({id:draft.id,project:other.key,draftState:'starting'}),false);
  assert.equal(bridge.receipt({id:draft.id,project:calculator.key,draftState:'cancel'}),true);
  assert.equal((await call('reversaship_status',{id:draft.id})).structuredContent.status,'cancelado_no_app');
  assert.equal(drafts,1);
  assert.equal(executions,0);
  assert.equal(seenRoutes[0].kind,'bug');
  assert.equal(seenRoutes[0].contexto,'Soma de 2 e 3 mostra 6.');
  assert.doesNotMatch(JSON.stringify(draft),/mostra 6/);
  const existing=(await call('reversaship_tarefas',{})).structuredContent;
  assert.equal(existing.proximo_inicio,null);
  assert.equal(existing.tarefas.length,1);
  const task=(await call('reversaship_tarefa',{id:existing.tarefas[0].id})).structuredContent;
  assert.deepEqual(task,{
    id:existing.tarefas[0].id,fluxo:'funcionalidade',status:'aguarda_resposta_no_app',pendencia:'resposta_no_app',
    historico:[{evento:'turno_iniciado',ordem:1},{evento:'decisao_solicitada',ordem:3}]
  });
  assert.doesNotMatch(JSON.stringify(task),/never-expose|protected-token|private-native-name/);
  const started=(await call('reversaship_encaminhar',{fluxo:'documentar',profundidade:'completa',organizacao:'partes'})).structuredContent;
  assert.deepEqual(seenRoutes[1].options,{mode:'guided',depth:'Completa',layout:'Parte do sistema'});
  assert.equal(executions,1);
  assert.equal(started.status,'iniciado_no_app');
  assert.equal((await call('reversaship_status',{id:started.id})).structuredContent.status,'em_andamento');
  jobs.get(session).events.push({type:'question',id:'private-question',detail:'Nunca expor'});
  assert.deepEqual((await call('reversaship_status',{id:started.id})).structuredContent,{id:started.id,status:'aguarda_resposta_no_app'});
  jobs.get(session).events.push({type:'question_closed',id:'private-question'},
    {type:'completed',scope:'work',documented:true,documents:{'internal.md':'Never expose'}});
  assert.equal((await call('reversaship_status',{id:started.id})).structuredContent.status,'documentado');
  assert.equal((await call('reversaship_status',{id:session})).isError,true);
  projects.shift();
  assert.equal((await call('reversaship_projeto',{})).isError,true);
  assert.equal((await call('reversaship_status',{id:started.id})).isError,true);
  assert.equal((await call('reversaship_tarefa',{id:task.id})).isError,true);
});

test('closed consent or lost client approval cannot start the local workflow', async () => {
  const project={key:'calc'};
  const controller=new AbortController();
  let notifications=0;
  const bridge=createMcpDesktop({
    eligible:()=>true,confirm:async()=>{controller.abort();return true;},notify:()=>notifications++
  });
  const result=await bridge.requestDocumentation(project,controller.signal,async()=>!controller.signal.aborted);
  assert.deepEqual(result,{status:'canceled'});
  assert.equal(notifications,0);
  assert.equal(documentationStatus({running:true,awaitingApproval:true,events:[]}),'aguarda_aprovacao_no_app');
  assert.equal(documentationStatus({running:false,events:[{type:'completed',scope:'work',documented:false}]}),'sem_resultado_confirmado');
});

test('MCP help never exposes protected text, stale, file, command, or approval questions', () => {
  const safe={type:'question',id:'fixture-intake',seq:5,title:'Descrever o defeito',
    fields:[{id:'report',type:'text',label:'O que aconteceu?'}]};
  const state=(question=safe)=>({events:[question]});
  assert.deepEqual(answerHelpTarget(state()),{question:'fixture-intake',sequence:5,field:'report'});
  for(const event of [
    {...safe,detail:'Informe sua chave privada SSH'},
    {...safe,id:'publicacao-fixture'},
    {...safe,reviewFile:'protected.md'},
    {...safe,fields:[{id:'decision',label:'Confirmar',type:'text',approval:true}]},
    {...safe,fields:[{id:'proof',label:'Evidência',type:'files'}]},
    {...safe,interaction:{type:'command'}},
    {...safe,interaction:{type:'choices'}}
  ]) assert.equal(answerHelpTarget(state(event)),null);
  assert.equal(answerHelpTarget({events:[safe,{type:'question_closed',id:safe.id}]}),null);
  assert.equal(answerHelpTarget({events:[safe],running:true}),null);
  assert.equal(answerHelpTarget({events:[safe],awaitingApproval:true}),null);
});

test('owner confirms one project; installer connects through STDIO without putting token in client config', async t=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'rs-mcp-install-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const profile=path.join(root,'perfil'), folder=path.join(root,'app com espaços'), other=path.join(root,'outro');
  const p={key:'app',name:'Calculadora',folder}, q={key:'other',name:'Privado',folder:other};
  await Promise.all([profile,folder,other].map(dir=>fs.mkdir(dir)));
  await fs.writeFile(path.join(profile,'workspace.json'),JSON.stringify({projects:{app:p,other:q}}));
  const probe=http.createServer();
  await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));
  const port=probe.address().port;
  await new Promise((resolve,reject)=>probe.close(err=>err?reject(err):resolve()));
  const cli=(...args)=>run(process.execPath,[setupPath,...args,'--profile',profile],{windowsHide:true});
  const options=['install','--project',folder,'--port',String(port)];
  assert.equal(await readInstalledMcp(profile),null);
  await assert.rejects(cli(...options,'--confirm-project',other),/mesmo caminho/);
  assert.equal(await readInstalledMcp(profile),null);
  const output=await cli(...options,'--confirm-project',folder);
  const install=JSON.parse(output.stdout), config=await readInstalledMcp(profile);
  assert.equal(install.status,'instalado');
  assert.equal(install.client.transport,'stdio');
  assert.equal(config.project,folder);
  assert(!output.stdout.includes(config.token));
  if(process.platform!=='win32') assert.equal((await fs.stat(path.join(profile,'mcp-local.json'))).mode&0o077,0);
  const repeat=JSON.parse((await cli(...options,'--confirm-project',folder)).stdout);
  assert.equal(repeat.status,'ja_instalado');
  await assert.rejects(cli('install','--project',other,'--confirm-project',other,'--port',String(port)),/Não foi substituída/);
  assert.equal((await readInstalledMcp(profile)).token,config.token);
  const server=await startMcp(config,{projects:()=>[p,q],job:()=>null});
  t.after(()=>server.stop());
  const client=new Client({name:'reversaship-install-test',version:'1'});
  t.after(()=>client.close());
  await client.connect(new StdioClientTransport({command:install.client.command,args:install.client.args,stderr:'pipe'}));
  assert((await client.listTools()).tools.some(tool=>tool.name==='reversaship_projeto'));
  assert.deepEqual((await client.callTool({name:'reversaship_projeto',arguments:{}})).structuredContent,{projeto:'Calculadora'});
  const codexPackage=require.resolve('@openai/codex/package.json');
  const codex=path.join(path.dirname(codexPackage),require(codexPackage).bin.codex);
  const codexHome=path.join(root,'codex');
  await fs.mkdir(codexHome);
  const codexEnv={...process.env,CODEX_HOME:codexHome};
  const codexCli=(...args)=>run(process.execPath,[codex,...args],{env:codexEnv,windowsHide:true});
  await codexCli('mcp','add','reversaship','--',install.client.command,...install.client.args);
  const saved=await fs.readFile(path.join(codexHome,'config.toml'),'utf8');
  assert.match(saved,/[mcp_servers.reversaship]/);
  assert(!saved.includes(config.token));
  assert.match((await codexCli('mcp','list')).stdout,/reversaship/);
  await assert.rejects(cli('disable','--confirm-project',other),/caminho exato/);
  assert.equal(JSON.parse((await cli('disable','--confirm-project',folder)).stdout).status,'desligado_no_proximo_inicio');
  assert.equal(await readInstalledMcp(profile),null);
});

test('Windows routes calculator report, keeps approval native, and correlates handoff', {
  timeout:35000,skip:process.platform !== 'win32'
}, async t => {
  const {_electron}=require('playwright-core');
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'rs-mcp-desktop-'));
  const projects=path.join(temp,'projetos'), folder=path.join(projects,'CalculadoraMcp');
  const data=path.join(temp,'profile');
  await fs.mkdir(folder,{recursive:true});
  await fs.mkdir(data);
  await fs.writeFile(path.join(folder,'package.json'),'{"name":"calculadora-mcp"}');
  await fs.writeFile(path.join(folder,'index.js'),'module.exports = (a,b) => a+b+1;');
  assert.equal(require(path.join(folder,'index.js'))(2,3),6);
  const key='local/CalculadoraMcp';
  await fs.writeFile(path.join(data,'workspace.json'),JSON.stringify({
    projects:{[key]:{key,name:'CalculadoraMcp',folder,githubAsked:true}},
    accounts:{mcp_test:{id:'mcp_test',type:'ai',provider:'fixture',name:'Modelo isolado'}}
  }));
  const portProbe=http.createServer();
  await new Promise(resolve=>portProbe.listen(0,'127.0.0.1',resolve));
  const port=portProbe.address().port;
  await new Promise(resolve=>portProbe.close(resolve));
  await fs.writeFile(path.join(data,'mcp-local.json'),JSON.stringify({
    schema:1,project:folder,port,token:randomBytes(32).toString('base64url')
  }),{mode:0o600});
  const appEnv=Object.fromEntries(Object.entries(process.env).filter(([name])=>!name.startsWith('REVERSASHIP_MCP')));
  let app,client;
  t.after(async()=>{
    await client?.close();
    await app?.close();
    // Only the unique directory created for this test is removed.
    if(path.dirname(temp)===os.tmpdir()&&path.basename(temp).startsWith('rs-mcp-desktop-')) {
      await fs.rm(temp,{recursive:true,force:true});
    }
  });
  app=await _electron.launch({
    executablePath:require('electron'),args:[path.join(__dirname,'..')],
    env:{...appEnv,REVERSASHIP_DATA_FOLDER:data,REVERSASHIP_PROJECTS_FOLDER:projects},timeout:15000
  });
  const page=await app.firstWindow();
  await page.waitForFunction(()=>document.querySelector('#rr-sessions')?.inert===false);
  await page.getByRole('button',{name:'Abrir CalculadoraMcp',exact:true}).click();
  await page.waitForFunction(()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    return typeof view?.projects[view.id]?.sessionDocumented==='boolean';
  });
  await page.evaluate(async()=>{
    const view=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));
    view.revision+=100;
    view.projects[view.id].engine.defaultModel={acct:'mcp_test',model:'mock'};
    view.projects[view.id].sessionDocumented=true;
    window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:{privateContent:view}}}}));
    await window.reversaDesktop['save-view'](view);
  });
  await app.evaluate(({app:electron,dialog})=>{
    const load=process.getBuiltinModule('node:module').createRequire(electron.getAppPath()+'/package.json');
    const {Sessions}=load('./desktop/sessions.cjs');
    const {AnswerHelp}=load('./desktop/answer-help.cjs');
    const original=dialog.showMessageBox;
    globalThis.mcpLab={approve:false,prompts:[],launches:[],suggestions:[],leaked:!!process.env.REVERSASHIP_MCP_TOKEN};
    AnswerHelp.prototype.suggest=async function(request){
      const job=this.sessions.store.data.sessions[request.session];
      globalThis.mcpLab.suggestions.push({session:request.session,question:request.question,field:request.field,draft:request.draft,
        matching:job?.project===request.project&&job?.task===request.task,previous:request.previous});
      await new Promise(resolve=>setTimeout(resolve,300));
      if(request.question==='feature-intake')throw Error('Falha privada do modelo fixture');
      return {guidance:'Orientação fixture reservada',suggestion:'Sugestão fixture reservada'};
    };
    dialog.showMessageBox=async (window,opts)=>{
      if(opts?.title!=='Pedido local via MCP')return original(window,opts);
      globalThis.mcpLab.prompts.push({message:opts.message,defaultId:opts.defaultId});
      return {response:globalThis.mcpLab.approve?0:1};
    };
    const baseStatus=Sessions.prototype.status;
    Sessions.prototype.status=async function(project){return {...await baseStatus.call(this,project),documented:true}};
    Sessions.prototype.run=async function(project,job,request,folder){
      globalThis.mcpLab.launches.push({project:project.key,entry:job.entry,opts:job.options,action:request.action,
        ...(request.action==='answer'?{value:request.value}:{})});
      try{
        await this.publish(job,{type:'busy',scope:'session'});
        if(job.skill==='reversa-debugger'&&request.action==='start'){
          await this.publish(job,{type:'question',id:'fixture-intake',title:'Descrever o defeito',fields:[
            {id:'area',type:'text',label:'Em que parte do app?'},
            {id:'report',type:'text',label:'O que aconteceu?'}]});
        }else if(job.skill==='reversa-debugger'){
          await this.publish(job,{type:'question_closed',id:'fixture-intake'});
          await this.publish(job,{type:'completed',scope:'work',title:'Relato fixture recebido'});
        }else if(job.skill==='reversa-forward'&&request.action==='start'){
          await this.publish(job,{type:'question',id:'feature-intake',title:'Definir a função',fields:[
            {id:'feature',type:'text',label:'Qual função você quer adicionar?'}]});
        }else if(job.skill==='reversa-forward'){
          await this.publish(job,{type:'question_closed',id:'feature-intake'});
          await this.publish(job,{type:'completed',scope:'work',title:'Função fixture recebida'});
        }else await this.publish(job,{type:'completed',scope:'work',title:'Documentação fixture pronta',documents:{},documented:true});
      }finally{
        job.running=false;this.running.delete(folder);await this.publish(job,{type:'idle',scope:'session'});
      }
    };
  });
  client=new Client({name:'reversaship-electron-test',version:'1'});
  await client.connect(new StdioClientTransport({command:process.execPath,args:[setupPath,'connect','--profile',data],stderr:'pipe'}));
  const observed=Promise.withResolvers();
  client.setNotificationHandler(ResourceUpdatedNotificationSchema,({params})=>observed.resolve(params));
  const call=(name,args)=>client.callTool({name,arguments:args});
  assert.deepEqual((await call('reversaship_projeto',{})).structuredContent,{projeto:'CalculadoraMcp'});
  const denied=await call('reversaship_documentar',{});
  assert.equal(denied.isError,true);
  const saved=JSON.parse(await fs.readFile(path.join(data,'workspace.json'),'utf8'));
  const canceled=await app.evaluate(()=>globalThis.mcpLab);
  assert.equal(canceled.leaked,false);
  assert.equal(canceled.prompts.length,1,JSON.stringify({denied,current:saved.view?.id,projects:Object.keys(saved.projects),engine:saved.view?.projects?.[saved.view?.id]?.engine?.defaultModel}));
  assert.equal(canceled.prompts[0].defaultId,1);
  assert.deepEqual(canceled.launches,[]);
  const literal='<b>Contexto da função</b> — O total precisa mostrar centavos.';
  const deniedDraft=await call('reversaship_encaminhar',{fluxo:'criar_funcao',contexto:literal});
  assert.equal(deniedDraft.isError,true);
  assert.equal(await page.getByLabel('Contexto do pedido MCP').count(),0);
  await app.evaluate(()=>{globalThis.mcpLab.approve=true;});
  const draft=await call('reversaship_encaminhar',{fluxo:'criar_funcao',contexto:literal});
  assert.equal(draft.structuredContent.status,'rascunho_aberto',JSON.stringify(draft));
  await page.getByRole('button',{name:/^Iniciar criar uma função$/i}).waitFor();
  const note=page.getByLabel('Contexto do pedido MCP');
  assert.equal(await note.inputValue(),literal);
  assert.equal(await note.evaluate(field=>field.readOnly),true);
  assert.equal(await page.locator('.request-editor b').count(),0);
  assert(!((await fs.readFile(path.join(data,'workspace.json'),'utf8')).includes(literal)));
  assert.equal(await page.evaluate(text=>[...Object.values(localStorage)].some(serialized=>serialized.includes(text)),literal),false);
  assert.deepEqual(await app.evaluate(()=>globalThis.mcpLab.launches),[]);
  await page.locator('#rs-back-flows').click();
  assert.equal(await page.getByLabel('Contexto do pedido MCP').count(),0);
  assert.equal((await call('reversaship_status',{id:draft.structuredContent.id})).structuredContent.status,'cancelado_no_app');
  const routes=(await call('reversaship_fluxos',{})).structuredContent.fluxos;
  const bug=routes.find(item=>item.nome==='Consertar algo');
  const context='A calculadora tá somando errado: 2 + 3 devolve 6. O esperado é 5.';
  const calculator=(await call('reversaship_encaminhar',{fluxo:bug.fluxo,contexto:context})).structuredContent;
  assert.equal(calculator.status,'rascunho_aberto');
  assert.equal(await page.getByLabel('Contexto do pedido MCP').inputValue(),context);
  assert.deepEqual(await app.evaluate(()=>globalThis.mcpLab.launches),[]);
  await page.getByRole('button',{name:'Iniciar consertar algo',exact:true}).click();
  const report=page.getByLabel('O que aconteceu?',{exact:true});
  await report.waitFor();
  assert.equal(await report.inputValue(),context);
  assert.equal(await report.evaluate(field=>field.readOnly),false);
  assert.equal(await page.getByLabel('Em que parte do app?',{exact:true}).inputValue(),'');
  assert.deepEqual(await app.evaluate(()=>globalThis.mcpLab.launches),[
    {project:key,entry:{skill:'reversa-debugger',args:[]},opts:{kind:'bug',route:'completo',control:'gated'},action:'start'}
  ]);
  assert(!((await fs.readFile(path.join(data,'workspace.json'),'utf8')).includes(context)));
  const watched=await watchTask({client});
  const waiting=(await call('reversaship_status',{id:calculator.id})).structuredContent;
  assert.equal(waiting.status,'aguarda_resposta_no_app');
  assert.equal(waiting.ajuda.status,'pode_solicitar');
  assert.equal((await call('reversaship_ajuda_resposta',{id:calculator.id,pergunta:randomUUID()})).isError,true);
  assert.equal((await call('reversaship_ajuda_resposta',{id:calculator.id,pergunta:waiting.ajuda.pergunta,prompt:'never'})).isError,true);
  assert.equal((await app.evaluate(()=>globalThis.mcpLab.suggestions.length)),0,'status polling and stale requests never consult the model');
  await report.fill('Rascunho do proprietário não deve sair pelo MCP.');
  assert(await page.getByRole('button',{name:'Me ajude a responder',exact:true}).count()>0);
  const helpCall=()=>call('reversaship_ajuda_resposta',{id:calculator.id,pergunta:waiting.ajuda.pergunta});
  const two=await Promise.all([helpCall(),helpCall()]);
  assert(two.every(outcome=>outcome.structuredContent.ajuda.status==='solicitada_no_app'));
  await page.getByText('Sugestão fixture reservada',{exact:true}).waitFor();
  const shown=(await call('reversaship_status',{id:calculator.id})).structuredContent;
  assert.equal(shown.ajuda.status,'disponivel_no_app');
  assert.doesNotMatch(JSON.stringify(shown),/fixture|reservada|proprietário/);
  assert.equal((await helpCall()).structuredContent.ajuda.status,'disponivel_no_app');
  const lab=await app.evaluate(()=>globalThis.mcpLab);
  assert.equal(lab.prompts.length,4,'consulting suggestion needs no additional confirmation');
  assert.equal(lab.launches.length,1,'help does not submit an answer');
  assert.equal(lab.suggestions.length,1);
  assert.match(lab.suggestions[0].session,/^[a-f0-9-]{36}$/);
  assert.deepEqual(lab.suggestions[0],{session:lab.suggestions[0].session,question:'fixture-intake',field:'report',draft:'',matching:true,previous:undefined});
  assert.equal(await report.inputValue(),'Rascunho do proprietário não deve sair pelo MCP.');
  await page.getByRole('button',{name:'Fechar ajuda',exact:true}).click();
  await page.getByLabel('Em que parte do app?',{exact:true}).fill('Soma');
  await report.fill(context+' Confirmado no teste.');
  await page.getByRole('button',{name:'Enviar resposta',exact:true}).click();
  await page.getByText('Relato fixture recebido',{exact:true}).first().waitFor();
  const completed=await observed.promise;
  assert.equal(completed.uri,watched);
  assert.equal(completed._meta['reversaship/evento'],'concluida');
  await client.unsubscribeResource({uri:watched});
  assert.equal((await call('reversaship_status',{id:calculator.id})).structuredContent.status,'concluida');
  assert.equal((await helpCall()).isError,true);
  const bugLaunches=await app.evaluate(()=>globalThis.mcpLab.launches);
  assert.equal(bugLaunches.length,2);
  assert.deepEqual(bugLaunches[1].entry,{skill:'reversa-debugger',args:[]});
  assert.equal(bugLaunches[1].action,'answer');
  assert.equal(bugLaunches[1].value.report,context+' Confirmado no teste.');
  assert.equal(require(path.join(folder,'index.js'))(2,3),6);
  await page.getByRole('button',{name:'Escolher outro trabalho',exact:true}).click();
  const feature=(await call('reversaship_encaminhar',{fluxo:'criar_funcao',contexto:'Adicionar cálculo de porcentagem.'})).structuredContent;
  assert.match(feature.id,/^[a-f0-9-]{36}$/);
  await page.getByRole('button',{name:'Iniciar criar uma função',exact:true}).click();
  const featureQuestion=page.getByLabel('Qual função você quer adicionar?',{exact:true});
  await featureQuestion.waitFor();
  assert.equal(await featureQuestion.inputValue(),'Adicionar cálculo de porcentagem.');
  const featureWaiting=(await call('reversaship_status',{id:feature.id})).structuredContent;
  assert.equal(featureWaiting.status,'aguarda_resposta_no_app');
  const featureHelp=()=>call('reversaship_ajuda_resposta',{id:feature.id,pergunta:featureWaiting.ajuda.pergunta});
  assert.equal((await featureHelp()).structuredContent.ajuda.status,'solicitada_no_app');
  await page.getByText('Falha privada do modelo fixture',{exact:true}).waitFor();
  const fault=(await featureHelp()).structuredContent.ajuda;
  assert.equal(fault.status,'indisponivel_no_app');
  assert.doesNotMatch(JSON.stringify(fault),/fixture|privada/);
  assert.equal(await app.evaluate(()=>globalThis.mcpLab.suggestions.length),2);
  await page.getByRole('button',{name:'Fechar ajuda',exact:true}).click();
  await page.getByRole('button',{name:'Enviar resposta',exact:true}).click();
  await page.getByText('Função fixture recebida',{exact:true}).first().waitFor();
  const featureLaunches=await app.evaluate(()=>globalThis.mcpLab.launches.slice(-2));
  assert.deepEqual(featureLaunches.map(({entry,action})=>({entry,action})),[
    {entry:{skill:'reversa-forward',args:[]},action:'start'},
    {entry:{skill:'reversa-forward',args:[]},action:'answer'}
  ]);
  assert.equal(featureLaunches[1].value.feature,'Adicionar cálculo de porcentagem.');
  assert.equal((await call('reversaship_status',{id:feature.id})).structuredContent.status,'concluida');
  await page.getByRole('button',{name:'Escolher outro trabalho',exact:true}).click();
  await app.evaluate(()=>{globalThis.mcpLab.launches=[];});
  const started=await call('reversaship_encaminhar',{fluxo:'documentar',profundidade:'completa',organizacao:'uso'});
  assert.equal(started.isError,undefined,JSON.stringify(started));
  assert.equal(await page.getByLabel('Contexto do pedido MCP').count(),0);
  assert.deepEqual(await app.evaluate(()=>globalThis.mcpLab.launches),[
    {project:key,entry:{skill:'reversa',args:[]},opts:{mode:'guided',depth:'Completa',layout:'Uso no dia a dia'},action:'start'}
  ]);
  await page.getByText('Documentação fixture pronta',{exact:true}).first().waitFor();
  assert.equal((await call('reversaship_status',{id:started.structuredContent.id})).structuredContent.status,'documentado');
  // Rotating only this fixture's grant invalidates the already connected bridge.
  await fs.writeFile(path.join(data,'mcp-local.json'),JSON.stringify({
    schema:1,project:folder,port,token:randomBytes(32).toString('base64url')
  }));
  await assert.rejects(client.readResource({uri:watched}));
});

const {ResourceUpdatedNotificationSchema}=require('@modelcontextprotocol/sdk/types.js');
const {setTimeout:wait}=require('node:timers/promises');

async function observationLab(t) {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'rs-observe-'));
  const folder=path.join(root,'project'), other=path.join(root,'other');
  await Promise.all([fs.mkdir(folder),fs.mkdir(other)]);
  const project={key:'private-key',name:'Local',folder}, foreign={key:'foreign',folder:other};
  const token=randomBytes(32).toString('base64url');
  const job={project:project.key,task:'private-task',token:randomUUID(),skill:'reversa',running:true,
    events:[{type:'busy',seq:1,scope:'session'}]};
  const jobs=[job,{...job,project:foreign.key,token:randomUUID()}], clients=[], listeners=new Set();
  const lab={job,jobs,listeners,valid:true,reads:0,effects:0,projects:[project,foreign]};
  const effect=()=>{lab.effects++;throw Error('unexpected business action')};
  const server=await startMcp({project:folder,token,port:0},{
    projects:()=>lab.projects,jobs:()=>{lab.reads++;return jobs},job:id=>jobs.find(j=>j.token===id),
    authorized:async()=>lab.valid,observe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)},
    dispatch:effect,requestDocumentation:effect,askAnswerHelp:effect
  });
  t.after(async()=>{
    await Promise.all(clients.map(c=>c.close()));
    await server.stop();
    await fs.rm(root,{recursive:true,force:true});
    assert.equal(listeners.size,0);
    assert.equal(lab.effects,0);
  });
  const config={schema:1,project:folder,token,port:server.port};
  await fs.writeFile(path.join(root,'mcp-local.json'),JSON.stringify(config),{mode:0o600});
  lab.endpoint=new URL('http://127.0.0.1:'+server.port+'/mcp');
  lab.headers={Authorization:'Bearer '+token};
  lab.connect=async (stdio=false)=>{
    const client=new Client({name:'same-name',version:'1'});
    clients.push(client);
    const notices=[], requests=[];
    let next=Promise.withResolvers(), stream;
    const transport=stdio ? new StdioClientTransport({command:process.execPath,
      args:[setupPath,'connect','--profile',root],stderr:'pipe'}) :
      new StreamableHTTPClientTransport(lab.endpoint,{requestInit:{headers:lab.headers},
        fetch:async(url,init)=>{
          requests.push(init.method);
          if(init.method==='GET'){
            stream=new AbortController();
            init.signal=AbortSignal.any([init.signal,stream.signal]);
          }
          return fetch(url,init);
        }});
    client.setNotificationHandler(ResourceUpdatedNotificationSchema,({params})=>{
      notices.push(params);next.resolve(params);next=Promise.withResolvers();
    });
    await client.connect(transport);
    return {client,notices,requests,transport,disconnect:()=>stream.abort(),next:()=>next.promise};
  };
  lab.emit=(event,target=job)=>{
    const report={seq:target.events.length+1,detail:'private-prompt',...event};
    target.events.push(report);
    for(const fn of listeners)fn(target,report);
    return report;
  };
  return lab;
}

async function watchTask(peer,previous) {
  const {client}=peer;
  assert.equal(client.getServerCapabilities().resources.subscribe,true);
  const {resources}=await client.listResources();
  assert.equal(resources.length,1);
  const {uri}=resources[0];
  if(previous)assert.equal(uri,previous);
  assert.doesNotMatch(JSON.stringify(resources),/private-|foreign/);
  await client.subscribeResource({uri});
  return uri;
}

async function observedSession(t) {
  const {Sessions}=require('../desktop/sessions.cjs');
  const lab=await observationLab(t), {job}=lab, project=lab.projects[0];
  job.sequence=job.events.at(-1).seq;
  const store={data:{projects:{[project.key]:project},sessions:{[job.token]:job}},save:async()=>{}};
  const service=new Sessions(store,()=>{},async()=>assert.fail('Conta real inesperada'));
  const detach=service.observeWork((task,event)=>{for(const fn of lab.listeners)fn(task,event)});
  t.after(()=>{detach();service.close()});
  const peer=await lab.connect(), uri=await watchTask(peer);
  const snapshot=async()=>JSON.parse((await peer.client.readResource({uri})).contents[0].text);
  const request={session:job.token,project:job.project,task:job.task};
  const signals=service.signals(job);
  function ask() {
    const pending=signals.ask('Confirmar?','Exemplo',[{id:'decision',approval:true,
      options:[{value:'decline',label:'Recusar'}]}]);
    const question=job.activeApprovals.at(-1);
    return async()=>{
      await service.dispatch({...request,action:'answer',question,answerId:randomUUID(),value:{decision:'decline'}});
      assert.deepEqual(await pending,{decision:'decline'});
    };
  }
  return {job,project,service,store,peer,uri,snapshot,request,ask};
}

for(const reverse of [false,true])test('MCP 013 · duas aprovações no mesmo turno, gravação '+
    (reverse?'invertida':'normal'),{timeout:10000},async t=>{
  const {ask,job,store,peer,service,snapshot}=await observedSession(t);
  const firstSave=Promise.withResolvers();
  if(reverse)t.mock.method(store,'save',()=>firstSave.promise,{times:1});
  const answerA=ask(), answerB=ask();
  assert.equal(job.activeApprovals.length,2);
  await new Promise(resolve=>setImmediate(resolve));
  firstSave.resolve();
  for(let i=0;i<200 && peer.notices.length<2;i++)await wait(10);
  const events=()=>peer.notices.map(n=>n._meta['reversaship/evento']);
  assert.deepEqual(events(),['pergunta','pergunta']);
  const [a,b]=peer.notices.map(n=>n._meta['reversaship/versao']);
  assert.ok(a && b && a!==b);
  assert.equal((await snapshot()).versao,b);
  await service.publish(job,{type:'question',id:job.activeApprovals[1]});
  await wait(100);
  assert.deepEqual(events(),['pergunta','pergunta']);
  await answerB();
  assert.equal((await snapshot()).versao,a);
  await answerA();
  const end=peer.next();
  await service.publish(job,{type:'completed',scope:'work'});
  await end;
  assert.deepEqual(events(),['pergunta','pergunta','concluida']);
  assert.equal(job.answerReceipts.length,2);
});

test('MCP 013 · cliente stdio recebe mudanças reais pelo HTTP sem consultar ou agir', {timeout:15000},async t=>{
  const lab=await observationLab(t), peer=await lab.connect(true), passive=await lab.connect();
  const uri=await watchTask(peer);
  await peer.client.subscribeResource({uri});
  const reads=lab.reads;
  await wait(250);
  assert.equal(lab.reads,reads);
  const original=structuredClone(lab.job);
  const first=peer.next();
  const question=lab.emit({type:'question',id:'private-one'});
  for(const fn of lab.listeners)fn(lab.job,question);
  assert.equal((await first).uri,uri);
  lab.emit({type:'question_closed',id:question.id});
  const second=peer.next();
  lab.emit({type:'question',id:'private-two'});
  await second;
  const state=await peer.client.readResource({uri});
  assert.deepEqual(peer.notices.map(n=>n._meta['reversaship/evento']),['pergunta','pergunta']);
  assert.equal(new Set(peer.notices.map(n=>n._meta['reversaship/versao'])).size,2);
  assert.equal(JSON.parse(state.contents[0].text).versao,peer.notices[1]._meta['reversaship/versao']);
  assert.doesNotMatch(JSON.stringify([state,peer.notices]),/private-|foreign/);
  assert.deepEqual(passive.notices,[]);
  assert.deepEqual({...lab.job,events:lab.job.events.slice(0,1)},original);
  assert.equal(lab.job.events.length,4);
});

for(const count of [1,2])test('MCP 013 · recibos removem só as decisões respondidas, total '+count,
  {timeout:10000},async t=>{
    const {job,ask,snapshot,service}=await observedSession(t);
    async function check(status) {
      const state=await snapshot();
      assert.deepEqual([state.status,documentationStatus(job)],[status,status]);
      return state.versao;
    }
    const pending='aguarda_aprovacao_no_app';
    const answerA=ask(), a=await check(pending);
    assert.ok(a);
    if(count===2){
      const answerB=ask(), b=await check(pending);
      assert.ok(b && b!==a);
      await answerB();
      assert.equal(await check(pending),a);
    }
    await answerA();
    assert.equal(job.running,true);
    assert.equal(job.answerReceipts.length,count);
    assert.equal(await check('em_andamento'),null);
    await service.publish(job,{type:'question',id:'pergunta-comum'});
    assert.ok(await check('aguarda_resposta_no_app'));
  });

test('MCP 013 · só resultados de trabalho geram aviso terminal', {timeout:10000},async t=>{
  const lab=await observationLab(t), peer=await lab.connect();
  await watchTask(peer);
  const before=peer.requests.length;
  for(const event of [{type:'paused',scope:'work'},{type:'idle'},{type:'completed',scope:'step'},
    {type:'failed',scope:'work',recoveryOnly:true},{type:'blocked',scope:'work'}])lab.emit(event);
  for(const [type,interrupted] of [['failed',true],['failed',false],['completed',false]]){
    lab.emit({type:'busy'});
    const pending=peer.next();
    lab.emit({scope:'work',type,interrupted});
    await pending;
    lab.emit({scope:'work',type,interrupted});
  }
  await wait(100);
  assert.deepEqual(peer.notices.map(n=>n._meta['reversaship/evento']),['interrompida','falhou','concluida']);
  assert.equal(peer.requests.length,before);
});

test('MCP 013 · queda do GET reconcilia pendência e nova ponte reata sem repetir', {timeout:15000},async t=>{
  const lab=await observationLab(t), peer=await lab.connect();
  const uri=await watchTask(peer), session=peer.transport.sessionId;
  const pending=peer.next();
  lab.emit({type:'question',id:'q'});
  await pending;
  peer.disconnect();
  await wait(100);
  const during=peer.next();
  lab.emit({type:'question_closed',id:'q'});
  lab.emit({type:'question',id:'q2'});
  const second=await during;
  assert.equal(peer.requests.filter(x=>x==='GET').length,2);
  assert.equal(session,peer.transport.sessionId);
  assert.notEqual(second._meta['reversaship/versao'],peer.notices[0]._meta['reversaship/versao']);
  await peer.transport.terminateSession();
  const fresh=await lab.connect(true);
  await watchTask(fresh,uri);
  const {contents}=await fresh.client.readResource({uri});
  assert.equal(JSON.parse(contents[0].text).versao,second._meta['reversaship/versao']);
  const end=fresh.next();
  lab.emit({type:'question_closed',id:'q2'});
  lab.emit({type:'completed',scope:'work'});
  assert.equal((await end)._meta['reversaship/evento'],'concluida');
  assert.equal(fresh.notices.length,1);
  assert.equal(peer.notices.length,2);
});

test('MCP 013 · mesmo nome não transfere inscrição entre execuções ou projetos', {timeout:10000},async t=>{
  const lab=await observationLab(t), peer=await lab.connect();
  lab.jobs.push({...lab.job,task:'draft',token:randomUUID(),events:[],running:false});
  const uri=await watchTask(peer);
  await assert.rejects(peer.client.subscribeResource({uri:uri+'?extra=1'}));
  lab.emit({type:'question',id:'other'},lab.jobs[1]);
  const replacement={...lab.job,token:randomUUID(),events:[...lab.job.events]};
  lab.jobs.push(replacement);
  lab.emit({type:'question',id:'replacement'},replacement);
  await assert.rejects(peer.client.readResource({uri}));
  lab.projects.shift();
  await assert.rejects(peer.client.subscribeResource({uri}));
  await wait(100);
  assert.deepEqual(peer.notices,[]);
});

test('MCP 013 · desinscrição e revogação impedem entrega e leitura obsoleta', {timeout:10000},async t=>{
  const lab=await observationLab(t), a=await lab.connect(), b=await lab.connect();
  const uri=await watchTask(a);
  await watchTask(b,uri);
  await a.client.unsubscribeResource({uri});
  const next=b.next();
  lab.emit({type:'question',id:'q'});
  await next;
  lab.emit({type:'failed',scope:'work'});
  lab.valid=false;
  await assert.rejects(b.client.readResource({uri}));
  await assert.rejects(b.client.subscribeResource({uri}));
  await wait(120);
  assert.deepEqual(a.notices,[]);
  assert.equal(b.notices.length,1);
});

test('MCP 013 · POST legado só conserva ferramentas, sessão inválida não usa esse caminho', {timeout:8000},async t=>{
  const lab=await observationLab(t);
  const call=(method,headers={})=>fetch(lab.endpoint,{method:'POST',
    headers:{...lab.headers,...headers,Accept:'application/json, text/event-stream','Content-Type':'application/json'},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method})});
  assert.equal((await (await call('tools/list')).json()).result.tools.length,8);
  assert.ok((await (await call('resources/list')).json()).error);
  assert.equal((await call('tools/list',{'mcp-session-id':randomUUID()})).status,404);
  const peers=await Promise.all(Array.from({length:5},()=>lab.connect()));
  assert.equal((await peers[0].client.listTools()).tools.length,8);
  const {client}=peers[0];
  const uri=await watchTask(peers[0]);
  for(let i=0;i<64;i++)lab.jobs.push({...lab.job,task:'task'+i,token:randomUUID()});
  const page=await client.listResources();
  assert.equal(page.resources.length,64);
  assert.ok(page.nextCursor);
  const last=await client.listResources({cursor:page.nextCursor});
  assert.deepEqual(last.resources.map(r=>r.uri),[uri]);
  await client.readResource({uri});
});

test('MCP 013 · queda do Antigravity durante o prompt preserva a retomada',{timeout:15000},async t=>{
  const {Antigravity}=require('../desktop/antigravity.cjs');
  const {antigravity}=require('../desktop/antigravity-cli.cjs');
  const {JsonRpc}=require('../desktop/process.cjs');
  const {job,project,service,peer,uri,snapshot,request}=await observedSession(t);
  const settings={acct:antigravity.id,provider:'google',model:'chosen',approvalsReviewer:'user'};
  Object.assign(job,{version:'1',skill:'reversa-brainstorm',running:false,settings:{...settings},
    dispatched:true,providerSession:'one',answers:[],messages:[],entry:{skill:'reversa-brainstorm'}});

  // Local ACP over stdio. Only a prompt in the loaded session causes the expected exit.
  function server() {
    const configOptions=['mode','model'].map((id,i)=>({id,type:'select',currentValue:'other',
      options:[{value:i?'chosen':'default'}]}));
    require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
      const {id,method,params}=JSON.parse(line);
      const reply=result=>console.log(JSON.stringify({jsonrpc:'2.0',id,result}));
      if(method==='initialize')return reply({protocolVersion:1,agentCapabilities:{loadSession:true}});
      if(params.sessionId!=='one')process.exit(2);
      if(method==='session/load')return reply({configOptions});
      if(method==='session/set_config_option'){
        configOptions.find(o=>o.id===params.configId).currentValue=params.value;
        return reply({configOptions});
      }
      process.exit(method==='session/prompt' && configOptions[1].currentValue==='chosen'?1:2);
    });
  }
  const driver=new Antigravity(project,service.signals(job),antigravity,null,async()=>({
    home:project.folder,verify:async()=>{},
    open:()=>new JsonRpc(process.execPath,['-e','('+server.toString()+')()'],{cwd:project.folder,env:{}})
  }));
  service.live.set(job.token,driver);
  await driver.connect();
  await driver.start(settings,'one');
  const notice=peer.next();
  await service.dispatch({...request,action:'resume'});
  const update=await notice, last=job.events.findLast(e=>e.scope==='work');
  assert.equal(update.uri,uri);
  assert.equal(last.type,'failed');
  assert.match(last.detail,/encerrou a conexão \(1\)/);
  assert.equal(job.providerSession,'one');
  assert.deepEqual(job.settings,settings);
  assert.deepEqual([last.interrupted,update._meta['reversaship/evento'],(await snapshot()).status],
    [true,'interrompida','interrompida']);
  assert.equal(peer.notices.length,1);
});

test('MCP 013 · perda do processo no turno chega à ponte com a mesma tarefa', {timeout:15000},async t=>{
  const {Sessions}=require('../desktop/sessions.cjs');
  const {JsonRpc}=require('../desktop/process.cjs');
  const lab=await observationLab(t), {job}=lab, project=lab.projects[0];
  Object.assign(job,{version:'1',skill:'reversa-brainstorm',running:false,sequence:1,
    settings:{acct:'fixture',model:'fixture'},dispatched:true,providerSession:'fixture',
    answers:[],messages:[],entry:{skill:'reversa-brainstorm'}});
  const store={data:{projects:{[project.key]:project},sessions:{[job.token]:job}},save:async()=>{}};
  const service=new Sessions(store,()=>{},async()=>({provider:'fixture'}));
  const detach=service.observeWork((task,event)=>{for(const fn of lab.listeners)fn(task,event)});
  t.after(()=>{detach();service.close()});
  const peer=await lab.connect(true);
  const uri=await watchTask(peer);
  let turns=0;
  service.live.set(job.token,{
    async turn(){
      turns++;
      await service.publish(job,{type:'step',title:'private-stage',id:'step'});
      const rpc=new JsonRpc(process.execPath,['-e','process.exit(1)'],{cwd:project.folder,env:{}});
      return new Promise((resolve,reject)=>{rpc.onClose=reject});
    },
    close(){}
  });
  const notice=peer.next();
  await service.dispatch({session:job.token,task:job.task,project:job.project,action:'resume'});
  const update=await notice;
  assert.equal(update._meta['reversaship/evento'],'interrompida');
  assert.equal(update.uri,uri);
  assert.equal(job.events.find(e=>e.interrupted).stage,'private-stage');
  assert.doesNotMatch(JSON.stringify(update),/private-|executor/);
  assert.equal(turns,1);
  assert.equal(peer.notices.length,1);
});
