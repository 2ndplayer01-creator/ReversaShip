// Read-only projection. All destinations come from the current project's existing Markdown keys.
(function(root,build){
  if(typeof module==='object'&&module.exports)module.exports=build();
  else root.reversaSdd=build();
})(globalThis,function(){
  'use strict';
  const levels=new Map([['essencial','Essencial'],['completo','Completa'],['detalhado','Detalhada']]);
  const parts=new Map([['requirements.md','Requisitos'],['design.md','Desenho'],['tasks.md','Tarefas'],
    ['contracts.md','Contratos'],['flows.md','Fluxos'],['edge-cases.md','Casos extremos'],
    ['decisions.md','Decisões'],['tests.md','Testes'],['legacy-mapping.md','Legado'],
    ['questions.md','Perguntas'],['confidence-report.md','Confiança']]);
  const core=['requirements.md','design.md','tasks.md'];
  const globals=new Map([['architecture.md','Arquitetura'],['domain.md','Regras de negócio'],
    ['inventory.md','Inventário'],['questions.md','Perguntas'],['confidence-report.md','Confiança'],['gaps.md','Lacunas']]);
  const fold=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const fileLabel=t=>t.replace(/\.md$/i,'').replace(/[-_]/g,' ');
  const title=(text,fallback)=>text.match(/^#[ \t]+([^\r\n]+)/m)?.[1].trim()||fallback;

  function build(docs,meta={},links=()=>[]){
    const keys=Object.keys(docs), byName=new Map(), sources=new Map(),groups=new Map();
    const prefix=(meta.folder||'_reversa_sdd').replace(/\\/g,'/').replace(/\/+$/,'')+'/';
    for(const file of keys){
      const name=file.startsWith(prefix)?file.slice(prefix.length):file;
      byName.set(name.toLowerCase(),file);
      sources.set(file,name);
      const i=name.lastIndexOf('/'),folder=name.slice(0,i),part=name.slice(i+1).toLowerCase();
      if(i<1||!parts.has(part))continue;
      if(!groups.has(folder))groups.set(folder,new Map());
      groups.get(folder).set(part,file);
    }
    const index=['index.md','readme.md','prd.md'].map(x=>byName.get(x)).find(Boolean);
    const overview=[];
    if(index)overview.push({file:index,label:'Visão geral'});
    for(const [name,label] of globals){
      const file=byName.get(name);
      if(file)overview.push({file,label});
    }
    const order=new Map(),related=new Map();
    if(index)for(const {file} of links(docs[index],index)){
      const target=sources.get(file);
      if(!target?.toLowerCase().endsWith('/requirements.md'))continue;
      const folder=target.slice(0,target.lastIndexOf('/'));
      if(!order.has(folder))order.set(folder,order.size);
    }
    for(const id of meta.order||[])if(groups.has(id)&&!order.has(id))order.set(id,order.size);
    const questions=byName.get('questions.md');
    if(questions)for(const {file,line,label} of links(docs[questions],questions)){
      const target=sources.get(file);
      if(!target?.includes('/')||!line||!label)continue;
      const folder=target.slice(0,target.lastIndexOf('/'));
      if(!related.has(folder))related.set(folder,new Map());
      related.get(folder).set(line,{file:questions,line,label});
    }
    const areas=[],missing=[];
    for(const [folder,files] of groups){
      if(!core.some(name=>files.has(name)))continue;
      const items=[];
      for(const [name,label] of parts)if(files.has(name))items.push({label,file:files.get(name)});
      const first=items[0].file, fallback=fileLabel(folder.split('/').at(-1));
      const name=title(docs[first],fallback).replace(/\s+[·|—–-]\s+(?:requisitos|requirements|desenho|design|tarefas|tasks)\s*$/i,'');
      const absent=core.filter(k=>!files.has(k)||!docs[files.get(k)].trim()).map(k=>parts.get(k));
      if(absent.length)missing.push({name,absent});
      const parent=folder.split('/').slice(0,-1).map(fileLabel).join(' / ');
      areas.push({folder,name:parent?parent+' / '+name:name,items,absent,related:[...related.get(folder)?.values()||[]]});
    }
    areas.sort((a,b)=>(order.get(a.folder)??Infinity)-(order.get(b.folder)??Infinity)||a.folder.localeCompare(b.folder,'pt-BR'));
    const evidence=[];
    if(meta.writing)evidence.push('O Reversa registrou '+meta.writing.done+' de '+meta.writing.total+' arquivos da geração.');
    if(meta.pending?.length)evidence.push('Etapas pendentes no Reversa: '+meta.pending.map(x=>({
      reconhecimento:'reconhecimento',escavacao:'escavação',interpretacao:'interpretação',geracao:'geração',revisao:'revisão'
    })[x]).join(', ')+'.');
    if(meta.omitted)evidence.push('Arquivos fora da leitura por tamanho, limite ou indisponibilidade: '+meta.omitted+'.');
    for(const {name,absent} of missing)evidence.push(name+' · Sem conteúdo disponível em '+absent.join(', ')+'.');
    const known=new Set(areas.map(a=>a.folder.toLowerCase()));
    for(const folder of meta.recorded||[]){
      if(!known.has(folder.toLowerCase()))
        evidence.push('O Reversa registrou a área '+folder+', mas os documentos principais não estão disponíveis.');
    }
    const partial=evidence.length>0;
    const coverage=partial?'Cobertura parcial':!keys.length?'Sem documentos':
      meta.complete?'Etapas concluídas':'Cobertura não confirmada';
    if(!evidence.length&&meta.complete&&keys.length)evidence.push('O Reversa registrou as cinco etapas concluídas, sem etapas pendentes.'+
      (byName.has('confidence-report.md')?' Consulte o relatório de confiança para avaliar as lacunas.':''));
    else if(!evidence.length&&keys.length)evidence.push('Não há confirmação das cinco etapas nos metadados desta documentação.');
    return {index,areas,overview,sources,coverage,evidence,level:levels.get(meta.level)||'Não identificado',partial};
  }

  // Folder rules are generic to Reversa and common Markdown projects. A valid
  // link under an index section wins; the same file belongs to one category.
  function catalog(docs,map,references=[]){
    const groups=new Map(),subjects=new Map();
    const knownAreas=new Set(map.areas.map(area=>fold(area.folder)));
    function category(label){
      const key=fold(label);
      if(!groups.has(key))groups.set(key,{label,entries:[]});
      return groups.get(key);
    }
    for(const ref of references){
      const subject=ref.subject?.trim().replace(/[*_`]/g,'');
      if(!subject||ref.file===map.index||!map.sources.has(ref.file)||subjects.has(ref.file))continue;
      subjects.set(ref.file,category(subject));
    }
    const typed=[
      ['Fluxogramas',/^(?:flowcharts?|fluxogramas?|sequence-diagrams?|diagrams?|diagramas?)(?:[-_\s]|$)/],
      ['Hist\u00f3rico',/^(?:addenda|adendos?|adrs?|historico|history|changes?|changelogs?|decisions?|decisoes?|records?|registros?)(?:[-_\s]|$)/],
      ['Interface e experi\u00eancia',/^(?:ui|ux|screens?|telas?|design[-_\s]system|acessibilidade|accessibility)(?:[-_\s]|$)/],
      ['Dados e integra\u00e7\u00f5es',/^(?:db|database|dados|openapi|apis?|integrations?|integracoes?|schema|erd|data[-_\s]dictionary)(?:[-_\s]|$)/],
      ['Guias de uso',/^(?:user[-_\s]stories|historias[-_\s]de[-_\s]usuario|guias?|guides?|manual|tutoriais?|tutorials?)(?:[-_\s]|$)/],
      ['Testes e verifica\u00e7\u00f5es',/^(?:qa|tests?|testes?|verification|validation|traceability|rastreabilidade|confidence|gaps|lacunas)(?:[-_\s]|$)/],
      ['Refer\u00eancia t\u00e9cnica',/^(?:architecture|arquitetura|c4|code[-_\s]analysis|dependencies|dependencias|deployment|deploy|install|permissions|permissoes|state[-_\s]machines|inventory|inventario|contracts?|contratos?|security|seguranca|infra|reference|referencia)(?:[-_\s]|$)/]
    ];
    for(const [file,path] of map.sources){
      const parts=path.split('/'),leaf=parts.pop(),fileKey=fold(leaf).replace(/\.md$/,'');
      const folder=fold(parts.join('/'));
      const first=parts[0];
      const knownType=typed.find(([,rule])=>parts.some(part=>rule.test(fold(part)))||rule.test(fileKey));
      const label=knownType?.[0]||
        (parts.some(part=>/^(?:modules?|modulos?|specs?|especificacoes|features?)$/i.test(part))||knownAreas.has(folder)?'M\u00f3dulos e especifica\u00e7\u00f5es':null)||
        (file===map.index||/^(?:readme|index|prd|overview|domain|questions|soul)$/.test(fileKey)?'Vis\u00e3o geral':null)||
        (first?fileLabel(first).replace(/^./,ch=>ch.toLocaleUpperCase('pt-BR')):'Documentos gerais');
      (subjects.get(file)||category(label)).entries.push({file,path,title:title(docs[file],fileLabel(leaf))});
    }
    const compare=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'});
    return [...groups.values()].filter(group=>group.entries.length).map(group=>{
      group.entries.sort((a,b)=>compare.compare(a.title,b.title)||compare.compare(a.path,b.path));
      return group;
    });
  }

  function search(docs,query){
    const words=[...new Set(fold(query).trim().split(/\s+/).filter(Boolean))];
    if(!words.length)return [];
    const result=[];
    for(const [file,text] of Object.entries(docs)){
      const lines=text.split(/\r?\n/);
      let hit=null;
      for(const [i,line] of lines.entries()){
        const str=fold(line);
        if(!words.every(word=>str.includes(word)))continue;
        const start=Math.max(0,str.indexOf(words[0])-45);
        const excerpt=line.slice(start,start+170).trim().replace(/^#{1,6}\s+|^[-*]\s+|^\|\s*|\s*\|$/g,'')
          .replace(/\*\*|\x60/g,'').replace(/\[([^\]]{1,170})\]\([^)]+\)/g,'$1');
        const label=(start?'…':'')+excerpt+(line.length>start+170?'…':'');
        const heading=/^#{1,6} /.test(line);
        if(!hit||heading)hit={file,line:i+1,label,heading};
        if(heading)break;
      }
      const slug=fold(file),prettyPath=slug.replace(/[-_./]/g,' ');
      if(!hit&&words.every(word=>slug.includes(word)||prettyPath.includes(word)))
        hit={file,line:1,label:title(text,fileLabel(file.split('/').at(-1))),heading:true};
      if(hit)result.push(hit);
    }
    return result.sort((a,b)=>Number(b.heading)-Number(a.heading));
  }
  return {build,search,catalog};
});
