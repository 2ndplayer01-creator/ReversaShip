const test=require('node:test');
const assert=require('node:assert/strict');
const {tree,visible,roomFilter,selection,expandParents,join}=require('../app/project-list.js');
const manager=require('../app/work-manager.js');
const base='C:\\Projetos';
const registered=(p)=>({path:p,name:p.split('\\').at(-1),openedManually:true});
const folders=['Oficinas','OficinasNova','Oficinas 2','Oficinas 2\\Acervo'].map(path=>({
  path,name:path.split('\\').at(-1),group:path==='Oficinas 2'
}));
const projects={mother:registered(base+'\\Oficinas'),local:registered(base+'\\OFICINAS\\Catálogo'),
  copy:registered('D:\\Operações\\Cópia local'),other:registered(base+'\\OficinasNova')};
const scan={known:{},decisions:{}};
test('grupo descoberto é só pasta e filhos imediatos ficam soltos',()=>{
  const {mother,...registeredChildren}=projects;
  const {rows}=tree(base,folders,registeredChildren,'local',scan);
  assert.deepEqual(rows.map(i=>i.name),['Oficinas','OficinasNova','Oficinas 2','Cópia local']);
  assert.deepEqual(rows[0].children.map(i=>i.id),['local']);
  assert.equal(rows[1].id,'other');
  assert.deepEqual(rows[2].children.map(i=>i.name),['Acervo']);
  const hidden=new Set(['copy','local']);
  assert.deepEqual(visible(rows,hidden).map(r=>r.name),['OficinasNova','Oficinas 2']);
  assert.deepEqual(visible(rows,new Set()),rows);
});

test('pasta-mãe aberta explicitamente continua um projeto separado do grupo',()=>{
  const before=structuredClone(projects);
  for(const inventory of [scan,{...scan,known:{'dir/oficinas':{hasEntry:true}}}]){
    const {rows}=tree(base,folders,projects,'local',inventory);
    assert.equal(rows[0].id,'mother');
    assert.equal(rows[0].children,undefined);
    assert.equal(rows[1].name,'Oficinas');
    assert.deepEqual(rows[1].children.map(i=>i.id),['local']);
    assert.equal(rows[2].id,'other');
    const expanded={};
    assert.ok(expandParents(rows,'mother',expanded));
    assert.deepEqual(expanded,{});
    assert.ok(expandParents(rows,'local',expanded));
    assert.deepEqual(expanded,{oficinas:true});
    assert.equal(visible(rows,new Set(['local']))[0].id,'mother');
    assert.equal(visible(rows,new Set(['mother']))[0].children[0].id,'local');
  }
  assert.deepEqual(projects,before);
});

test('escolha manual ignora a classificação da varredura e reutiliza só a pasta exata',()=>{
  const saved=structuredClone(scan);
  saved.decisions['dir/oficinas 2']='group';
  saved.decisions['dir/oficinas 2\\src']='part';
  const group=base+'\\Oficinas 2', child=group+'\\src';
  const manual=selection(base,group,{},folders);
  assert.equal(manual.id,'local/Oficinas 2');
  const opened={[manual.id]:registered(group)};
  const part=selection(base,child,opened,folders);
  assert.notEqual(part.id,manual.id);
  opened[part.id]=registered(child);
  assert.equal(selection(base,child.toUpperCase()+'\\',opened,folders).id,part.id);
  const {rows}=tree(base,folders,opened,manual.id,saved);
  assert.equal(rows[2].id,manual.id);
  assert.deepEqual(rows[3].children.map(i=>i.id),['local/Oficinas 2\\Acervo',part.id]);
  assert.equal(saved.decisions['dir/oficinas 2\\src'],'part');
  assert.equal(selection(base,base,{},folders).id,'pasta/c:\\projetos');
});

test('um cadastro antigo com a mesma chave nunca redireciona a abertura',()=>{
  const saved={'local/Oficinas':registered('E:\\Desativado\\Oficinas')};
  const exact=base+'\\Oficinas';
  const chosen=selection(base,exact,saved,folders);
  assert.notEqual(chosen.id,'local/Oficinas');
  assert.equal(tree(base,folders,saved,null,scan).rows[0].id,chosen.id);
  assert.equal(saved['local/Oficinas'].path,'E:\\Desativado\\Oficinas');
});
test('subpastas intermediárias sem cadastro e caminhos com prefixos parecidos',()=>{
  const item=base+'\\Equipe\\Área\\Aplicativo';
  const {rows}=tree(base,[],{a:registered(item),b:registered('C:\\Projetos2\\Equipe\\Área\\Outro')},'a',scan);
  assert.equal(rows[0].name,'Equipe');
  assert.equal(rows[0].children[0].name,'Área');
  assert.equal(rows[0].children[0].children[0].id,'a');
  assert.equal(rows[1].id,'b');
  const expanded={};
  expandParents(rows,'a',expanded);
  assert.deepEqual(expanded,{'equipe\\área':true,equipe:true});
  assert.equal(join('D:\\','App'),'D:\\App');
});

test('externos soltos por padrão e agrupamento opcional limitado à base selecionada',()=>{
  const external={a:registered('D:\\Apps'),b:registered('D:\\Apps\\Equipe\\dois'),c:registered('D:\\AppsNovos')};
  assert.deepEqual(tree(base,[],external,'b',scan).rows.map(i=>i.id),['a','b','c']);
  const {id,groupBase}=selection(base,external.b.path,external,[],'D:\\APPS');
  assert.equal(id,'b');
  external[id].groupBase=groupBase;
  const {rows}=tree(base,[],structuredClone(external),'b',scan);
  assert.deepEqual(rows.map(i=>i.name),['Apps','Equipe','AppsNovos']);
  assert.equal(rows[1].children[0].id,'b');
  assert.equal(rows[1].key,'d:\\apps\\equipe');
  assert.deepEqual(visible(rows,new Set(['b'])).map(i=>i.id),['a','c']);
  assert.throws(()=>selection(base,external.c.path,external,[],'D:\\Apps'),/contenha/);
  assert.throws(()=>selection(base,external.b.path,external,[],external.b.path),/contenha/);
  assert.equal(selection(base,external.b.path,external,[]).groupBase,'');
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
