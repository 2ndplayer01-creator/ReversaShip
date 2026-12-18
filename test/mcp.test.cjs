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
  const install=JSON.parse((await run(process.execPath,[setupPath,'install','--profile',data,'--project',folder,
    '--confirm-project',folder,'--port',String(port)],{windowsHide:true})).stdout);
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
  await client.connect(new StdioClientTransport({command:install.client.command,args:install.client.args,stderr:'pipe'}));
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
});
