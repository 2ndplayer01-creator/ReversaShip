const test=require('node:test');
const assert=require('node:assert/strict');
const {tree,visible,roomFilter}=require('../app/project-list.js');
const manager=require('../app/work-manager.js');
const base='C:\\Projetos';
const registered=(p)=>({path:p,name:p.split('\\').at(-1),openedManually:true});
const folders=['Oficinas','OficinasNova','Oficinas 2','Oficinas 2\\Acervo'].map(path=>({
  path,name:path.split('\\').at(-1),group:path==='Oficinas 2'
}));
const projects={mother:registered(base+'\\Oficinas'),local:registered(base+'\\OFICINAS\\Catálogo'),
  copy:registered('D:\\Operações\\Cópia local'),other:registered(base+'\\OficinasNova')};
const scan={known:{},decisions:{}};
test('hierarquia por componentes e cadastros sem promover a pasta-mãe',()=>{
  const before=structuredClone(projects);
  const {rows}=tree(base,folders,projects,'local',scan);
  assert.deepEqual(rows.map(i=>i.name),['Oficinas','OficinasNova','Oficinas 2','Cópia local']);
  assert.deepEqual(rows[0].children.map(i=>i.id),['local']);
  assert.deepEqual(rows[2].children.map(i=>i.name),['Acervo']);
  const hidden=new Set(['copy']);
  const next=visible(rows,hidden);
  assert.equal(next.length,3);assert.equal(next[1].id,'other');
  hidden.add('local');assert.deepEqual(visible(rows,hidden).map(r=>r.name),['OficinasNova','Oficinas 2']);
  assert.deepEqual(visible(rows,new Set()),rows);
  assert.deepEqual(projects,before);
});
test('projeto real com filho próprio continua operável e não duplica por diferença de caixa',()=>{
  const {rows}=tree(base,folders,projects,'local',{...scan,known:{'dir/oficinas':{hasEntry:true}}});
  assert.deepEqual(rows[0].children.map(i=>i.id),['mother','local']);
});
test('pastas externas aninhadas e grupos vazios não geram cadastros ou caminhos estranhos',()=>{
  const {rows}=tree(base,[],{a:registered('D:\\Apps'),b:registered('D:\\Apps\\dois'),c:registered('D:\\AppsNovos')},'b',scan);
  assert.equal(rows.length,2);assert.equal(rows[0].children[0].id,'b');
  assert.equal(visible(rows,new Set(['b']))[0].id,'c');
});
test('arquivamento e encerramento ocultam somente o ramo correspondente na Casa de Máquinas',()=>{
 const rows=[{id:'old',archivedAt:1,status:'Para continuar'},{id:'done',status:'Encerrada',result:{title:'OK'}},
   {id:'child',parent:'old'},{id:'grand',parent:'child'},{id:'d',parent:'done'},{id:'active',status:'Em andamento'},
   {id:'active/item/aaa',archivedAt:3},{id:'pause',status:'Pausada'},{id:'error',status:'Interrompida'}];
 const copy=structuredClone(rows);
 const filter=roomFilter(rows);
 assert.deepEqual(rows.filter(row=>filter.task({runId:row.id})).map(row=>row.id),['active','pause','error']);
 assert.equal(filter.task({steps:[['done',3]]}),false);
 assert.equal(filter.step({id:'aaa',traceOwner:'active',state:'wait'}),false);
 assert.equal(filter.step({id:'aaa',traceOwner:'pause',state:'wait'}),true);
 assert.equal(filter.step({traceOwner:'grand',state:'live'}),false);
 assert.equal(filter.step({id:'other',state:'done'}),false);
 assert.equal(filter.step({id:'other',state:'wait'}),true);
 assert.equal(filter.step({id:'other',state:'live'}),true);
 const work=manager.view({taskLedger:rows});
 assert.deepEqual(work.history.map(row=>row.id),['done']);
 assert.deepEqual(work.archived.map(row=>row.id),['active/item/aaa','old']);
 assert.deepEqual(rows,copy);
 delete rows[0].archivedAt;
 assert.equal(roomFilter(rows).task({runId:'grand'}),true);
});
