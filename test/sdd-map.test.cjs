'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const {build,search} = require('../app/sdd-map.js');
const {documentMetadata} = require('../desktop/document-metadata.cjs');
const {documentComplete} = require('../desktop/sessions.cjs');
const {outputFolder,collectDocuments} = require('../desktop/projects.cjs');

const complete={doc_level:'completo',output_folder:'guias/atuais',pending:[],
  completed:['reconhecimento','escavacao','interpretacao','geracao','revisao']};
function area(folder='tarefas'){
  return Object.fromEntries(['design','tasks','requirements'].map(name=>['guias/atuais/'+folder+'/'+name+'.md','# '+folder+' · '+name]));
}
async function fixture(t){
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'sdd-map-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const project={key:'local',folder:path.join(root,'raiz')};
  async function write(name,body){
    const f=path.join(project.folder,name);
    await fs.mkdir(path.dirname(f),{recursive:true});await fs.writeFile(f,body);
  }
  async function load(state){
    const collection=await collectDocuments(project,outputFolder(state),path.join(root,'perfil'));
    const info=await documentMetadata(project,state,collection,documentComplete(state));
    return {info,map:build(collection.documents,info)};
  }
  return {project,root,write,load};
}
test('nível declarado e cobertura têm evidências independentes',async t=>{
  const {write,load}=await fixture(t);
  for(const [name,text] of Object.entries(area()))await write(name,text);
  for(const [doc_level,level] of [['essencial','Essencial'],['completo','Completa'],['detalhado','Detalhada'],[null,'Não identificado'],['outra','Não identificado']]){
    const {map}=await load({...complete,doc_level});
    assert.equal(map.level,level);assert.equal(map.partial,false);
    assert.deepEqual(map.areas[0].items.map(i=>i.label),['Requisitos','Desenho','Tarefas']);
  }
  const {map}=await load({...complete,pending:['revisao'],redator_progress:{completed:2,total:4}});
  assert.equal(map.level,'Completa');assert.equal(map.coverage,'Cobertura parcial');
  assert.match(map.evidence.join(' '),/2 de 4.+revisão/);
});
test('a ausência de um arquivo canônico aponta a área, sem criar link indisponível',()=>{
  const docs=area();delete docs['guias/atuais/tarefas/design.md'];
  const map=build(docs,{level:'completo',complete:true,folder:'guias/atuais'});
  assert.equal(map.partial,true);assert.deepEqual(map.areas[0].absent,['Desenho']);
  assert.ok(map.areas[0].items.every(item=>Object.hasOwn(docs,item.file)));
  assert.match(map.evidence[0],/tarefas.*Desenho/);
});
test('uma área inteira registrada e indisponível continua explicada, opcionais não geram lacuna',async t=>{
  const {load,write}=await fixture(t);
  await write('guias/atuais/README.md','# Guia');
  const {map}=await load({...complete,created_files:['guias/atuais/gaps.md','guias/atuais/acesso/tasks.md','outro/projeto/requirements.md']});
  assert.equal(map.evidence.length,1);assert.match(map.evidence[0],/acesso/);
  assert.equal(map.areas.length,0);assert.equal(map.sources.size,1);
});
test('a ordem do índice nativo só se aplica a arquivos presentes na saída certa',async t=>{
  const {write,load}=await fixture(t);
  for(const [f,body] of Object.entries({...area('a'),...area('b')}))await write(f,body);
  const file='_reversa_docs/assets/data/features-index.json';
  const specs=['b','fantasma','a'].map(id=>({id,path:'guias/atuais/'+id,files:{requirements:true}}));
  await write(file,JSON.stringify({schemaVersion:1,sddRoot:'guias/atuais',specs}));
  assert.deepEqual((await load(complete)).map.areas.map(a=>a.folder),['b','a']);
  for(const value of ['{',JSON.stringify({schemaVersion:1,sddRoot:'outro',specs})]){
    await write(file,value);
    assert.deepEqual((await load(complete)).map.areas.map(a=>a.folder),['a','b']);
  }
});
test('sem metadados, um mini-site não determina nível ou cobertura',async t=>{
  const {write,load}=await fixture(t);
  await write('_reversa_docs/index.html','<title>Visual</title>');
  assert.equal((await load(null)).map.coverage,'Sem documentos');
  await write('_reversa_sdd/Notas.md','# Notas');
  const {map}=await load(null);
  assert.equal(map.level,'Não identificado');assert.equal(map.coverage,'Cobertura não confirmada');
  assert.deepEqual([...map.sources.values()],['Notas.md']);
});
test('arquivos Markdown grandes demais para o leitor são informados',async t=>{
  const {write,load}=await fixture(t);
  await write('guias/atuais/longa.md','a'.repeat(512*1024+1));
  const {map,info}=await load(complete);
  assert.equal(info.omitted,1);assert.equal(map.partial,true);assert.equal(map.sources.size,0);
});
test('perguntas com vínculo explícito, pasta aninhada e seções homônimas não cruzam áreas',()=>{
  const folder='guias/atuais',file=folder+'/perguntas/entrada/requirements.md';
  const docs={...area('perguntas/entrada'),...area('atendimento/entrada'),[folder+'/questions.md']:'# Perguntas'};
  const map=build(docs,{folder},()=>[{file,line:5,label:'Q01'},{file:'desconhecido',line:2,label:'Q02'}]);
  const a=map.areas.find(a=>a.folder==='perguntas/entrada');
  assert.deepEqual(a.related,[{file:folder+'/questions.md',line:5,label:'Q01'}]);
  assert.equal(map.areas.find(other=>other!==a).related.length,0);
});
test('a busca encontra por assunto, preserva o arquivo original e oferece a linha certa',()=>{
  const docs={'a/README.md':'# Visão geral\n\nA tarefa arquivada deixa o painel.','b/questions.md':'# Perguntas\n\n## Q01 · Pastas de rede no Windows'};
  assert.equal(search(docs,'tarefa arquivada')[0].line,3);
  const [record]=search(docs,'pástas de REDE');
  assert.equal(record.file,'b/questions.md');assert.equal(record.label,'Q01 · Pastas de rede no Windows');
  assert.deepEqual(search({},'rede'),[]);assert.deepEqual(search(docs,' '),[]);
});


test('a busca encontra pelo nome de arquivo ou pasta, mesmo quando o texto usa outro título', () => {
  const file='_reversa_sdd/recepção/grade-agenda.md';
  const docs={[file]:'# Disponibilidade de horários\n\nConsulte a operação antes de reservar.'};
  const expected=[{file,line:1,label:'Disponibilidade de horários',heading:true}];
  assert.deepEqual(search(docs,'recepcao grade agenda'),expected);
  assert.deepEqual(search(docs,'GRADE-AGENDA.MD'),expected);
});


test('o acervo aplica o primeiro assunto do indice, ignora destinos externos e preserva cada arquivo uma vez',()=>{
  const {build,catalog}=require('../app/sdd-map.js');
  const docs={
    'manual/index.md':'# Roteiro',
    'manual/guias/entrada.md':'# Entrada',
    'manual/guias/regras.md':'# Regras',
    'manual/historico/2023.md':'# Versao 2023',
    'manual/diagrams/a.md':'# Topologia',
  };
  const map=build(docs,{folder:'manual'});
  const refs=[
    {subject:'Uso diario',file:'manual/guias/entrada.md',fragment:'inicio'},
    {subject:'Segundo assunto',file:'manual/guias/entrada.md',fragment:'fim'},
    {subject:'Fora do acervo',file:'https://docs.example.invalid/index.md'},
    {subject:'Uso diario',file:'manual/guias/regras.md'},
    {subject:'Indice',file:'manual/index.md'}
  ];
  const groups=catalog(docs,map,refs);
  assert.deepEqual(groups.map(x=>x.label),['Uso diario','Visão geral','Histórico','Fluxogramas']);
  assert.deepEqual(groups[0].entries.map(item=>item.path),['guias/entrada.md','guias/regras.md']);
  assert.deepEqual(groups.flatMap(x=>x.entries.map(item=>item.file)).sort(),Object.keys(docs).sort());
});

test('sem indice, tipos conhecidos e pastas livres agrupam arquivos sem configuracao por projeto',()=>{
  const {build,catalog}=require('../app/sdd-map.js');
  const docs={
    '_reversa_sdd/robotica/requirements.md':'# Paletizador',
    '_reversa_sdd/robotica/diagram.md':'# Eixos',
    '_reversa_sdd/playbooks/triagem.md':'# Alertas',
    '_reversa_sdd/api/auth.md':'# Autenticacao',
    '_reversa_sdd/architecture.md':'# Plataforma',
    '_reversa_sdd/ideias.md':'# Ideias futuras'
  };
  const map=build(docs);
  assert.equal(map.index,undefined);
  const byTitle=Object.fromEntries(catalog(docs,map).flatMap(group=>group.entries.map(item=>[item.title,group.label])));
  assert.deepEqual(byTitle,{Paletizador:'Módulos e especificações',Eixos:'Fluxogramas',Alertas:'Playbooks',
    Autenticacao:'Dados e integrações',Plataforma:'Referência técnica','Ideias futuras':'Documentos gerais'});
});
