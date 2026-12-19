const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../app/workspace.js'), 'utf8');
function section(start, end) {
  const from = source.indexOf(start), to = source.indexOf(end, from);
  assert(from >= 0 && to > from, start);
  return source.slice(from, to);
}

// Run the actual form and sidebar callbacks with a small DOM and desktop bridge.
function screen(page) {
  const calls = [], fields = {}, noop = () => {};
  const s = {page, projects:{}, formDrafts:{}};
  const element = () => ({dataset:{}, isConnected:true, focus:noop, append:noop, setAttribute:noop,
    removeAttribute:noop, addEventListener:noop, parentElement:{append:noop}});
  const ctx = {
    s, window:{}, content:element(), defaultProjectFolder:'C:\\Apps', selectedDirectories:new Map(), discoveredFolders:[],
    h(tag) { const el=element(); if(tag==='input')ctx.checkbox=el; return el; },
    field(label) { return fields[label]={...element(), value:'', getAttribute:()=>label}; },
    primary(label, click) { ctx.submit=click; return element(); },
    btn(parent,label,click,style) { if(style==='rail-project')ctx.click=click; return element(); },
    flowNames:{}, pageHead:noop, save:noop, show:noop, flowPreview:noop, detectedNotice:noop,
    icon:element, validFolderName:Boolean, absoluteFolder:value=>value, localFolders:()=>new Map(),
    usableScan:()=>false, scanKey:path=>path, persistScan:noop,
    currentDirectorySnapshot:()=>[{name:'App',hasFiles:true}],
    projectList:{join:(base,name)=>base+'\\'+name, external:()=>false, expandParents:noop, selection:()=>({id:'app'})},
    sidebarTree:()=>({groups:new Set()}), desktopBindings:new Set(), isProjectPage:()=>true,
    active:()=>s.projects[s.id], project:(name,path,kind)=>({name,path,kind}), projectKey:()=>s.id,
    desktop:{'resolve-folder':async p=>p, 'open-edit-policy':async key=>{
      calls.push(key); return {mode:'project'};
    }},
    startNew:(name,path,key,allow)=>calls.push(allow), bindProject:async()=>{},
    updateNativeProject:noop, offerGithub:noop, beginCreatedProject:noop, refreshProjectStatus:noop,
    note:(_,message)=>assert.fail(message)
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(require.resolve('../app/edit-policy.js'),'utf8'),ctx);
  vm.runInContext('let creatingFolder=false;\n'+
    section('function runFolderScan()', 'const root=document.getElementById(')+
    section('function localProjectForm()', 'const questionPrompts=')+
    section('function addProjectRow(', 'function sidebarTree(')+
    section('function openApp(', 'async function prepareDeploy('),ctx);
  return {ctx,calls,fields,s};
}
const settle = () => new Promise(resolve=>setImmediate(resolve));

test('formulário encaminha a escolha de criação', async () => {
  for(const allow of [true,false]) {
    const {ctx,fields,calls}=screen('Criar');
    ctx.localProjectForm();
    fields['Nome do app'].value='App';
    assert.equal(ctx.checkbox.checked,true);
    if(!allow){ctx.checkbox.checked=false;ctx.checkbox.onchange();}
    await ctx.submit();
    assert.deepEqual(calls,[allow]);
  }
});

test('formulário e clique na lateral aplicam a política inclusive com vínculo em cache', async () => {
  const {ctx,fields,calls}=screen('Abrir');
  ctx.localProjectForm();
  fields['Pasta do projeto'].value='C:\\Apps\\App';
  await ctx.submit();
  await settle();
  ctx.desktopBindings.add('app');
  ctx.addProjectRow(null,'app','App','C:\\Apps\\App');
  ctx.click();
  await settle();
  assert.deepEqual(calls,['app','app']);
});

test('descoberta, restauração e clique superado não concedem edição', async () => {
  const {ctx,calls,s}=screen('Projeto');
  ctx.runFolderScan();
  assert.deepEqual([...s.folderScan.order],['App']);
  ctx.addProjectRow(null,'scan','App','C:\\Apps\\App');
  assert.deepEqual(calls,[]);
  ctx.openApp('scan','C:\\Apps\\App');
  await settle();
  ctx.click();
  s.id='outro';
  await settle();
  assert.deepEqual(calls,[]);
});

test('ponte usa a pasta cadastrada e preserva aprovações em andamento', async () => {
  const main=fs.readFileSync(require.resolve('../desktop/main.cjs'),'utf8');
  const handlers={}, calls=[];
  const projects={app:{folder:'A'},other:{folder:'B'}}, sessions={};
  const code=main.slice(main.indexOf('  function changeEditPolicy('),main.indexOf("  handle('project',"));
  vm.runInNewContext(code,{
    handle:(name,callback)=>{handlers[name]=callback;},
    projectAt:key=>{if(!Object.hasOwn(projects,key))throw Error('cadastro');return projects[key];},
    store:{data:{projects,sessions}}, sessions:{exclusive:async (project,fn)=>fn()},
    openEditPolicy:folder=>calls.push(folder)
  });
  const open=handlers['open-edit-policy'];
  assert.throws(()=>open('scan'),/cadastro/);
  await open('app');
  sessions.job={project:'app',awaitingApproval:true};
  await assert.rejects(open('app'),/operação/);
  assert.deepEqual(calls,['A']);
});
