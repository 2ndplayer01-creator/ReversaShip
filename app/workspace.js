
(()=>{
const catalog=[
  ["Entender e documentar um sistema","Como ele funciona hoje, onde estão as regras e o que ainda precisa de confirmação.",0,0,[
    ["reversa","Conduzir a descoberta do sistema passo a passo"],
    ["reversa-autonomous","Fazer a descoberta após uma entrevista inicial"],
    ["reversa-scout","Levantar as partes do projeto e suas dependências"],
    ["reversa-extract-soul","Resumir o propósito, os conceitos centrais e as decisões que definem o produto"],
    ["reversa-archaeologist","Examinar a lógica de cada parte do sistema"],
    ["reversa-detective","Encontrar regras de negócio, permissões e exceções"],
    ["reversa-architect","Desenhar como as partes do sistema se conectam"],
    ["reversa-writer","Escrever o comportamento esperado e indicar a evidência no código"],
    ["reversa-reviewer","Revisar contradições e levar dúvidas a quem conhece o negócio"],
    ["reversa-visor","Documentar telas e caminhos a partir de capturas de tela"],
    ["reversa-data-master","Entender tabelas, relações e regras guardadas no banco"],
    ["reversa-design-system","Catalogar cores, fontes, espaçamentos e componentes existentes"],
    ["reversa-reconstructor","Reconstruir o sistema por tarefas a partir do que foi documentado"],
    ["reversa-agents-help","Explicar o papel de cada especialista com analogias"]
  ]],
  ["Decidir se uma ideia vale a pena","Antes de investir, compare alternativas e descubra o que precisaria ser verdade para a ideia funcionar.",1,0,[
    ["reversa-brainstorm","Conduzir uma discussão sobre uma ideia nova ou uma mudança"],
    ["reversa-framer","Identificar o problema e o custo de deixá-lo como está"],
    ["reversa-explorer","Comparar caminhos, inclusive aproveitar algo pronto"],
    ["reversa-challenger","Levantar motivos pelos quais cada opção poderia falhar e como testá-los"],
    ["reversa-arbiter","Pesar riscos e benefícios antes de escolher"],
    ["reversa-pre-spec","Registrar a escolha, o escopo e o que conta como sucesso"]
  ]],
  ["Criar um produto do zero","Transformar uma ideia em uma descrição que a equipe consiga implementar.",1,1,[
    ["reversa-new","Conduzir o projeto novo da ideia até suas especificações"],
    ["reversa-ideator","Dar forma à proposta do produto"],
    ["reversa-researcher","Estudar o problema e descrever perfis de usuários"],
    ["reversa-drafter","Escrever os requisitos do produto"],
    ["reversa-spec-sdd","Descrever cada parte que será construída e revisar a qualidade da especificação"]
  ]],
  ["Construir e evoluir funcionalidades","Definir, executar e conferir uma mudança, com registro do que ela afetou.",2,0,[
    ["reversa-forward","Descobrir em que etapa a mudança está e orientar a próxima"],
    ["reversa-forward-autonomous","Percorrer uma fila de funcionalidades após combinar as decisões iniciais"],
    ["reversa-requirements","Transformar um pedido em requisitos verificáveis"],
    ["reversa-clarify","Esclarecer dúvidas que impedem o planejamento"],
    ["reversa-quality","Revisar se o pedido está claro o suficiente para ser implementado"],
    ["reversa-plan","Planejar a mudança considerando o que já existe"],
    ["reversa-to-do","Dividir o trabalho em tarefas e dependências"],
    ["reversa-audit","Conferir se o pedido, o plano e as tarefas estão de acordo"],
    ["reversa-coding","Executar as tarefas e registrar impactos e pontos a testar"],
    ["reversa-code-express","Entregar uma mudança pequena com um fluxo abreviado"],
    ["reversa-add","Acrescentar uma pequena emenda a uma funcionalidade já entregue"],
    ["reversa-sync","Registrar na documentação o que mudou após a entrega"],
    ["reversa-principles","Definir regras duradouras do projeto e avaliar o impacto de alterá-las"],
    ["reversa-resume","Retomar uma funcionalidade que ficou pausada"]
  ]],
  ["Modernizar um sistema antigo","Escolher o que preservar e como verificar se a nova versão continua atendendo à operação.",4,0,[
    ["reversa-migrate","Conduzir o planejamento da migração"],
    ["reversa-paradigm-advisor","Explicar como a nova tecnologia muda o jeito de construir o sistema"],
    ["reversa-curator","Decidir regra por regra o que manter, substituir ou descartar"],
    ["reversa-strategist","Comparar a troca por etapas, a troca de uma vez e outras estratégias"],
    ["reversa-designer","Planejar a nova estrutura do sistema e a mudança dos dados"],
    ["reversa-screen-translator","Descrever as telas antigas para orientar suas substitutas"],
    ["reversa-inspector","Definir cenários para comparar o comportamento antigo com o novo"]
  ]],
  ["Apresentar o projeto para outras pessoas","Gerar um site de documentação, materiais para reuniões e mapas visuais.",0,0,[
    ["reversa-docs","Organizar um site de documentação para o público escolhido"],
    ["reversa-docs-mapper","Montar mapas das partes do sistema e suas conexões"],
    ["reversa-docs-analyst","Organizar métricas e, quando houver histórico, uma linha do tempo"],
    ["reversa-docs-storyteller","Preparar apresentação, glossário e páginas por funcionalidade"],
    ["reversa-docs-publisher","Montar a navegação e conferir as páginas do site"],
    ["reversa-arquitetura-3d","Visualizar a arquitetura como um mapa tridimensional"],
    ["reversa-especialista-d3","Criar visualizações interativas de relações e estruturas"],
    ["reversa-highcharts-visualizer","Construir gráficos para explorar os dados do projeto"],
    ["reversa-image-prompt-json","Preparar instruções estruturadas para gerar uma imagem"],
    ["reversa-selo-generativo","Criar uma identidade gráfica para a documentação"]
  ]],
  ["Investigar e corrigir defeitos","Relacionar o que falhou à regra esperada e às evidências da correção.",3,0,[
    ["reversa-debugger","Registrar e classificar um defeito com as evidências disponíveis"],
    ["reversa-depth-inspection","Examinar a fundo uma função que vive dando problema"],
    ["reversa-debugger-debate","Comparar explicações ou correções concorrentes"],
    ["reversa-debugger-fix","Conduzir a correção e verificar se o sistema se recuperou"],
    ["reversa-debugger-graph","Ver quais defeitos, áreas e especificações estão relacionados"]
  ]],
  ["Melhorar desempenho e manutenção","Medir gargalos e tornar o código mais simples, preservando o comportamento esperado.",2,2,[
    ["reversa-refactor","Encontrar e priorizar melhorias internas"],
    ["reversa-restructure","Reorganizar trechos difíceis de manter"],
    ["reversa-modularize","Dividir uma parte grande em partes menores"],
    ["reversa-decouple","Reduzir a dependência entre áreas do sistema"],
    ["reversa-optimize","Medir e reduzir tempo de execução ou uso de memória"],
    ["reversa-simplify","Simplificar uma lógica complicada e comparar os resultados"],
    ["reversa-standardize","Uniformizar nomes e convenções"],
    ["reversa-prune","Identificar e remover trechos comprovadamente sem uso"]
  ]],
  ["Desenhar e revisar interfaces","Usar o Impeccable para criar telas, revisar a experiência, adaptar para celular, melhorar mensagens e conferir acessibilidade.",2,1,[
    ["impeccable","Usar o conjunto de 24 comandos de design para criar, avaliar e melhorar interfaces"]
  ]],
  ["Calcular preços e orçamentos","Comparar modelos de venda, estimar serviços e calcular quantos clientes sustentam o produto.",5,1,[
    ["reversa-pricing","Conferir o que já foi definido e indicar a próxima etapa para precificar o app ou um serviço"],
    ["reversa-pricing-advisor","Comparar formas de cobrar pelo software"],
    ["reversa-pricing-profile","Definir a forma de cobrança e registrar os custos informados"],
    ["reversa-pricing-research","Pesquisar referências de mercado com fontes e datas"],
    ["reversa-pricing-size","Dimensionar uma funcionalidade já planejada"],
    ["reversa-pricing-estimate","Comparar cenários de preço por serviço"],
    ["reversa-pricing-product","Calcular quantos clientes ou licenças cobrem os custos em cada faixa de preço"]
  ]],
  ["Entender uma automação n8n","Explicar o que um fluxo exportado faz e orientar sua reimplementação fora do n8n.",4,1,[
    ["reversa-n8n","Ler gatilhos, decisões e integrações da automação e sugerir equivalentes em Python"]
  ]]
];

const directorySnapshot=[];
const desktop=window.reversaDesktop;
let discoveredFolders=[],nativeTree=[];
const projectList=window.reversaList;
let startingDesktop=Boolean(desktop),scanning=false,scanFailure='';
let githubProfiles=[],githubAuth=null;
const desktopReports=new Map(),desktopBindings=new Map(),desktopOpening=new Map();
function currentDirectorySnapshot(){
 if(desktop)return nativeTree;
 const tree=structuredClone(directorySnapshot),prefix=defaultProjectFolder+'\\';
 if(s.folderScan?.exampleAdded){
  const example=tree.find(node=>node.name==='Laboratório de exemplo');
  example.files=['notas.txt'];example.hasFiles=true;
  example.children.push({name:'Cronômetro',hasFiles:true,files:['README.md']});
 }
 for(const [id,p] of Object.entries(s.projects)){
  if(!id.startsWith('novo-')||!p.path?.toLowerCase().startsWith(prefix.toLowerCase()))continue;
  let siblings=tree;
  for(const name of p.path.slice(prefix.length).split('\\')){
   let node=siblings.find(n=>n.name.toLowerCase()===name.toLowerCase());
   if(!node){node={name,hasFiles:false,children:[]};siblings.push(node)}
   siblings=node.children??=[];
  }
 }
 return tree;
}
const scanStorage='reversaship.scan.v1';
const scanKey=path=>'dir/'+path.toLowerCase();
function usableScan(scan){return scan?.version===1&&scan.known&&Array.isArray(scan.order)&&scan.latest&&scan.decisions&&scan.questions}
function loadScan(){
 try{
  const stored=JSON.parse(localStorage.getItem(scanStorage)||'null');
  if(usableScan(stored)&&(!usableScan(s.folderScan)||stored.at>s.folderScan.at))s.folderScan=stored;
 }catch{}
}
function persistScan(){
 const scan=s.folderScan;scan.at=Math.max(Date.now(),(scan.at||0)+1);
 try{localStorage.setItem(scanStorage,JSON.stringify(scan))}catch{}
}
function resolvedScanFolders(scan){
 const folders=[],roles=new Map(),containers=new Map();
 for(const key of scan.order){
  const entry=scan.known[key],parent=entry.parent,upper=parent?roles.get(scanKey(parent)):'group';
  const role=scan.decisions[key]||(upper==='group'?(entry.base==='group'?'group':'project'):'part');
  const container=parent?(upper==='group'?parent:containers.get(scanKey(parent))):'';
  roles.set(key,role);containers.set(key,container);
  if(role!=='part')folders.push({name:entry.path.split('\\').at(-1),path:entry.path,parent:container,group:role==='group'});
 }
 return folders;
}
function runFolderScan(){
 const first=!usableScan(s.folderScan)||s.folderScan.incomplete===true;
 const scan=first?{version:1,known:{},decisions:{},questions:{}}:s.folderScan;
 const latest={first,dirs:[],files:[]},order=[];
 // A newly created project may have only subfolders until the first code is written.
 const created=new Set(Object.entries(s.projects).filter(([id,p])=>id.startsWith('novo-')&&p.path)
  .map(([,p])=>p.path.toLowerCase()));
 function walk(entries,parent='',parentRole='group'){
  for(const node of entries){
   const path=parent?parent+'\\'+node.name:node.name,key=scanKey(path),children=node.children||[],files=node.files||[];
   const base=node.hasFiles||files.length?'project':children.length?'group':'empty';
   const previous=scan.known[key],entry=previous||{path,parent,base,files:[]};
   const oldFiles=new Set(entry.files.map(f=>f.toLowerCase()));
   const additions=files.filter(f=>!oldFiles.has(f.toLowerCase()));
   if(!previous)latest.dirs.push(path);
   for(const file of additions){entry.files.push(file);latest.files.push(path+'\\'+file)}
   if(entry.base==='empty')entry.base=base;
   const createdHere=created.has(projectList.join(defaultProjectFolder,path).toLowerCase());
   if(createdHere&&!scan.decisions[key])entry.base='project';
   const possibleContainer=!createdHere&&!previous&&parentRole==='group'&&!node.entryFile&&files.length>0&&files.every(f=>/\.(md|txt|pdf)$/i.test(f))&&children.filter(child=>child.entryFile).length>=2;
   if(possibleContainer)entry.base='group';
   const question=scan.questions[key];
   if(!scan.decisions[key]&&question?.type==='group')question.files.push(...additions);
   if(!scan.decisions[key]&&!scan.questions[key]){
    if(possibleContainer||previous&&entry.base==='group'&&additions.length){
     scan.questions[key]={type:'group',files:additions.slice(),reason:possibleContainer?'Na pasta principal há documentos. Duas ou mais subpastas têm comandos próprios para iniciar.':'Esta pasta já reunia projetos. Agora também há arquivos diretamente nela.'};
    }else if(parentRole!=='group'&&node.entryFile&&(!previous||additions.some(f=>f.toLowerCase()===node.entryFile.toLowerCase()))){
     scan.questions[key]={type:'nested',files:[node.entryFile],reason:node.signal||'Esta subpasta tem um ponto de entrada próprio dentro de outro projeto.'};
    }
   }
   entry.hasEntry=Boolean(node.entryFile);
   scan.known[key]=entry;order.push(key);
   const role=scan.decisions[key]||(parentRole==='group'?(entry.base==='group'?'group':'project'):'part');
   walk(children,path,role);
  }
 }
 walk(currentDirectorySnapshot());scan.order=order;scan.latest=latest;s.folderScan=scan;
 persistScan();
}

const root=document.getElementById('rr-sessions'), el=id=>root.querySelector('#'+id);
const nav=el('rs-nav'), title=el('rr-title'), intro=el('rr-intro'), content=el('rr-content'), actions=el('rr-actions');
const paceNames=['Assistido','Automático'];
const bugRoutes={
 completo:'Para um defeito grave, pouco claro ou que afeta várias partes do app. O Reversa faz a triagem, investiga a causa e apresenta um plano detalhado. Você revisa os testes e a correção separadamente.',
 expresso:'O Reversa registra o essencial, apresenta um plano curto e reúne testes e correção numa aprovação.'
};
function expressNotice(){
 const note=h('p',undefined,'express-notice');note.setAttribute('role','note');
 note.append(h('strong','Quando o Expresso se aplica. '),'O Reversa avalia se há um único defeito localizado e de baixo risco. Se o risco aumentar, houver suspeita de falha de segurança ou um defeito já encerrado voltar, a correção segue pelo Completo.');
 return note;
}
const bugControls={
 supervised:['Assistido','Você acompanha a investigação e confirma o avanço com mais frequência.'],
 gated:['Aprovar mudanças (padrão)','O Reversa investiga por conta própria e pede sua aprovação antes de aplicar mudanças no projeto.'],
 autonomous:['Automático','O Reversa avança nas etapas permitidas pelo projeto. Decisões como mudar o comportamento especificado ou reparar dados exigem sua aprovação.']
};
const antigravityAccount={id:'antigravity-personal',name:'Conta gerida pelo Antigravity',provider:'google'};
const ollamaAccount={id:'ollama-local',name:'Neste computador',provider:'ollama'};
const accountProviders={
 ollama:{name:'Ollama',billing:'Apenas modelos locais instalados · sem download automático',projectOnly:true},
 openai:{name:'OpenAI',billing:'Cota da conta ChatGPT no Codex'},
 google:{name:'Google',billing:'O Antigravity gerencia o login, a conta ativa e a cota.',projectOnly:true},
 openrouter:{name:'OpenRouter',billing:'Cobrança separada pelo OpenRouter · modelos gratuitos e pagos'},
 anthropic:{name:'Claude',billing:'API da Anthropic'}
};
const effortNames={none:'Sem raciocínio extra',minimal:'Mínimo',low:'Baixo',medium:'Médio',high:'Alto',xhigh:'Extra alto',max:'Máximo'};
const demoCatalogs={
 openai:[
  ['gpt-6.2-sol','GPT-6.2 Sol',['low','medium','high','xhigh']],
  ['gpt-6.2-astra','GPT-6.2 Astra',['low','medium','high','xhigh']]
 ],
 google:[
  ['gemini-4-neon','Gemini 4 Neon',['low','medium','high','xhigh']],
  ['gemini-4-hydrogen','Gemini 4 Hydrogen',['low','medium','high','xhigh']]
 ],
 openrouter:[
  ['particle-ai/particle-1:free','Particle-1 · gratuito',['low','medium','high','xhigh']],
  ['openai/gpt-5.4-mini','GPT-5.4 Mini · pago',['none','low','medium','high','xhigh']],
  ['google/gemini-3.1-pro-preview','Gemini 3.1 Pro Preview · pago',['low','medium','high']]
 ]
};
function storedProvider(value){
 const provider=value===0||value==='0'?'openai':value===1||value==='1'?'google':value;
 if(!Object.hasOwn(accountProviders,provider)||desktop&&(accountProviders[provider].planned||accountProviders[provider].projectOnly))return null;
 return provider;
}
const inventory=Object.fromEntries(catalog.flatMap(a=>a[4]));
function engine(defaultModel=null,agent='reversa'){
 return {defaultModel:defaultModel?{...defaultModel}:null,agent,run:null,queue:[],drafts:{}};
}
function project(name,path,kind,parts=[],coverage=[],verified=false){
 return {engine:engine(),name,path,kind,parts,coverage,verified,docs:{},sitePages:{},siteRev:0,copied:0,rev:0,stage:null,pending:null,purpose:null,depth:''};
}
function defaults(){
 if(desktop)return {v:3,revision:0,formDrafts:{},page:'Novo',id:null,projects:{},accounts:[],provider:'openai',github:false,area:null,section:null};
 const id='local/ReversaShip',p=project('ReversaShip','C:\\Projetos\\ReversaShip','local');
 return {v:3,revision:0,formDrafts:{},page:'Projeto',id,projects:{[id]:p},accounts:[],provider:'openai',github:false,area:null,section:null};
}
const noProject=project('','','local');
let s=defaults();
const active=()=>s.id===null?noProject:s.projects[s.id];
const complete=p=>typeof p.sessionDocumented==='boolean'?p.sessionDocumented:p.verified&&p.parts.length>0&&p.parts.every(x=>p.coverage.includes(x));
const h=(t,v,cls)=>{const n=document.createElement(t);if(v!==undefined)n.textContent=v;if(cls)n.className=cls;return n};
const btn=(par,label,fn,cls='rr-back')=>{const b=h('button',label,cls);b.type='button';b.onclick=fn;par.append(b);return b};
const primary=(label,fn)=>btn(actions,label,fn,'rr-primary');
const secondary=(label,fn)=>btn(actions,label,fn);
let saveDesktopTimer;
function recoveryNotice(id,message,action,retry){
 const existing=el(id);
 if(!message){existing?.remove();return}
 const box=existing||h('div',undefined,'recovery-notice');
 box.id=id;box.setAttribute('role','alert');
 box.replaceChildren(h('span',message));
 btn(box,action,retry);
 if(!existing)root.querySelector('.shell-main').prepend(box);
}
async function persistView(){
 const revision=s.revision;
 try{
  await desktop['save-view'](structuredClone(s));
  if(s.revision===revision)recoveryNotice('rs-save-warning');
 }catch(error){
  if(s.revision!==revision)return;
  recoveryNotice('rs-save-warning','Não foi possível salvar o estado da tela. Mantenha a janela aberta. '+error.message,
   'Tentar salvar novamente',persistView);
 }
}
function save(){
 s.revision=Math.max(Date.now(),s.revision+1);
 try{localStorage.setItem('rs-workspace:'+location.pathname,JSON.stringify(s))}catch{}
 if(desktop){
  clearTimeout(saveDesktopTimer);
  saveDesktopTimer=setTimeout(persistView,125);
 }
 window.openai?.setWidgetState?.({modelContent:{tela:({'Modelo':'Casa de máquinas','Modelos':'Casa de máquinas','Projeto':'Trabalho','Sessão':'Trabalho','Conexões':'Contas conectadas'})[s.page]||s.page,projeto:active().name},privateContent:structuredClone(s)}).catch(()=>{});
}
function show(page){if(mcpDraftContext&&(page!=='Projeto'||active()!==mcpDraftContext.project))discardMcpDraft();
 if(s.page==='Criar'&&page!=='Criar')delete s.pendingCreation;
 if(Object.hasOwn(projectEntryLinks,page)&&!Object.hasOwn(projectEntryLinks,s.page))s.launchReturn=s.page;
 if(s.page==='Conexões'&&page!=='Conexões'&&s.roomReturn){
  const p=s.projects[s.roomReturn.project];
  if(p)delete p.pendingDesktopStart;
  delete s.roomReturn;s.addAccount=false;
 }
 if(page==='SSH'&&['Novo','Criar','Abrir','Varredura'].includes(s.page))s.sshReturnTo=s.page;
 if(page==='Projetos')page='Projeto';
 if(!s.id&&isProjectPage(page))page='Novo';
 if(page==='Projeto'&&(active().journey||active().stage))page='Sessão';
 if(page==='Sessão'&&!active().stage&&!active().journey)page='Projeto';
 if(page==='Catálogo')page='Modelos';
 if(page==='Modelos'&&s.page!=='Modelos')followCurrentRoom(s.id);
 s.page=page;
 if(page==='Sessão')recordMachineStage(active());
 if(isProjectPage(page))active().view=page;
 root.dataset.rail='closed';el('rs-mobile-nav').setAttribute('aria-expanded','false');draw();save();
 root.querySelector('.shell-main').scrollTop=0;
 if(desktop&&['Documentação','Tarefas'].includes(page)&&desktopBindings.has(s.id)){
  const p=active();
  void updateNativeProject(p).catch(error=>{if(active()===p&&s.page===page)note('Atualizar projeto',error.message)});
 }
 try{
  if(isProjectPage(page))history.replaceState(null,'','#projeto/'+encodeURIComponent(s.id)+'/'+encodeURIComponent(page));
  else if(projectEntryLinks[page])history.replaceState(null,'','#'+projectEntryLinks[page]);
  else history.replaceState(null,'',location.href.split('#')[0]);
 }catch{}
}
function note(name,txt){const n=h('div',undefined,'rr-note');n.append(h('strong',name),h('p',txt));content.append(n)}
function info(txt){content.append(h('p',txt,'rr-minor'))}
function detail(label,txt){const d=h('details');d.append(h('summary',label),h('p',txt));content.append(d)}
function link(parent,label,fn){const a=h('a',label);a.href='#rs-documentacao';a.onclick=e=>{e.preventDefault();fn()};parent.append(a)}
function grid(labels,fn){const g=h('div',undefined,'rr-grid');labels.forEach((label,i)=>btn(g,label,()=>fn(i),'rr-choice'));content.append(g)}
function field(label,tag='input'){const l=h('label',undefined,'rr-label');l.append(h('span',label));const x=h(tag);x.setAttribute('aria-label',label);if(tag==='input')x.type='text';l.append(x);content.append(l);return x}
function select(label,list,value,onchange){const x=field(label,'select');for(const [key,name] of list){const o=h('option',name);o.value=key;x.append(o)}x.value=String(value);x.onchange=()=>onchange(x.value);return x}
function pageHead(a,b){title.textContent=a;intro.textContent=b}
function icon(name){const i=h('i');i.dataset.lucide=name;i.setAttribute('aria-hidden','true');return i}
function isProjectPage(x){return ['Projeto','Sessão','Tarefas','Documentação','Site','Modelos'].includes(x)}
function refreshIcons(){globalThis.lucide?.createIcons({attrs:{width:16,height:16,'stroke-width':1.65}})}
function sessionMenu(){
 const p=active(),foot=el('rr-session-foot');
 const waiting=orderedQueue(p);
 if(p.pending!=null&&p.pending!==workMode(p)&&!waiting.some(item=>item.mode===p.pending))waiting.unshift(queueInfo(p,p.pending));
 waiting.sort((a,b)=>priorityRank(a)-priorityRank(b));
 if(waiting.length){
  const list=h('ul',undefined,'wait-list');list.setAttribute('aria-label','Pedidos na fila');
  for(const item of waiting){const state=needsCoverage(item.mode,item.path)&&!complete(p)?'aguarda a documentação completa':'na fila';list.append(h('li',item.name+' · '+state))}
  foot.append(list);
 }
 if(p.stage&&!p.preparing)btn(foot,'Ver em Tarefas',()=>show('Tarefas'));
}
function eventList(events){const list=h('ul',undefined,'rr-event');events.forEach(v=>list.append(h('li',v)));content.append(list)}
const routeSteps={
 docPlan:['reversa','Combinar o plano','O Reversa verifica o estado salvo, prepara o plano de exploração e pede sua aprovação. Uma sessão existente retoma o plano da etapa pendente.','.reversa/plan.md'],
 scoutPreview:['reversa-scout','Mapear o projeto','O Scout inventaria as partes do app e sugere como organizar a documentação. No modo Assistido, você escolhe a profundidade depois desse levantamento.','.reversa/context/surface.json'],
 docScan:['reversa-archaeologist','Examinar módulo por módulo','O agente lê o código e registra o que cada parte faz e quais evidências sustentam a descrição.','code-analysis.md'],
 docRules:['reversa-detective','Identificar regras e exceções','O Detetive investiga comportamentos e permissões. Se faltar contexto, a dúvida fica associada à regra.','domain.md'],
 docArchitecture:['reversa-architect','Descrever as conexões','O Arquiteto descreve como as partes se comunicam e de quais serviços dependem.','architecture.md'],
 docWrite:['reversa-writer','Escrever as especificações','O Redator descreve o comportamento de cada unidade. No modo Assistido, apresenta uma especificação por vez para sua revisão.','requirements.md · design.md · tasks.md'],
 docCheck:['reversa-reviewer','Revisar as especificações','Quando faz parte do plano, o Revisor procura contradições e separa o que foi confirmado, inferido ou ficou em aberto.','questions.md · confidence-report.md'],
 docClosure:['reversa','Conferir o encerramento','Ao final do plano, o Reversa confere possíveis regressões se houver histórico de mudanças. O ReversaShip compara o inventário com as especificações para liberar alterações neste app.','plan.md · inventário e especificações'],
 docSite:['reversa-docs','Abrir o site da documentação','O gerador de site usa o conhecimento já extraído. O link do site fica na página do projeto.','_reversa_docs/index.html'],
 bug:['reversa-debugger','Registrar e classificar o defeito','Você informa a área, o problema e as evidências. O agente procura duplicatas e relaciona o registro ao comportamento esperado.','bug.md'],
 bugFix:['reversa-debugger-fix','Reproduzir o problema','O corretor tenta repetir o defeito e registra em quais condições ele aparece. Se houver dano em curso, pode propor mitigação primeiro.','evidence/reproduction.md'],
 bugCause:['reversa-debugger-fix','Investigar a causa','O corretor distingue uma hipótese de uma causa confirmada. Se não conseguir repetir o defeito, pode propor instrumentação para capturar a próxima ocorrência.','Evidências de reprodução e causa'],
 bugPlan:['reversa-debugger-fix','Avaliar e aprovar o plano','Você vê o risco, os arquivos afetados e os testes propostos. Pode pedir ajuste ao plano. Um debate entre agentes entra quando fizer sentido.','fix/plan.html'],
 bugTests:['reversa-debugger-fix','Aprovar e demonstrar os testes','No controle padrão, o Reversa mostra as alterações nos testes para aprovação. Depois registra a falha antes de aplicar a correção.','Alterações nos testes e saída antes da correção'],
 bugPatch:['reversa-debugger-fix','Aprovar e verificar a correção','Você examina as alterações propostas. Depois de aplicadas, o agente repete os testes e registra o resultado.','Alterações na correção e saída dos testes'],
 bugVerdict:['reversa-debugger-fix','Conferir o comportamento esperado','Você decide se a correção está de acordo com a especificação, se ela precisa de um adendo ou se o caso exige outra decisão.','Veredito sobre a especificação'],
 bugClose:['reversa-debugger-fix','Verificar se o defeito pode ser fechado','O caso só fecha com a evidência exigida pela política do projeto. Em alguns ambientes, isso inclui validação fora da máquina local.','bug.md · DONE.md quando encerrado'],
 bugRegister:['reversa-debugger','Conferir o registro do problema','O agente identifica o contexto, confere se já existe um caso e associa o relato à regra esperada. O corretor recebe um bug já registrado.','bug.md'],
 bugObserve:['reversa-debugger-fix','Coletar evidência da próxima ocorrência','Se o defeito não se repetir, o corretor pode propor registros e métricas. A causa continua em aberto.','Proposta de instrumentação'],
 feature:['reversa-forward','Localizar o ponto de partida','O Reversa identifica se o pedido é novo ou se já há uma função em andamento. Uma retomada segue dos arquivos que já existem.','Estado da função ativa'],
 featurePreflight:['reversa-forward-autonomous','Combinar a fila e verificar as permissões','O modo Automático verifica o contexto e as permissões. Você confirma a fila e escolhe até onde ir.','.reversa/forward-autonomous.json'],
 featureReq:['reversa-requirements','Definir o que a função precisa fazer','O pedido vira requisitos verificáveis. Dúvidas identificadas ficam marcadas no documento.','requirements.md'],
 featureClarify:['reversa-clarify','Esclarecer o que ficou ambíguo','Entra quando há dúvidas nos requisitos. No modo Automático, as dúvidas que podem esperar ficam registradas com as premissas usadas para seguir.','requirements.md · questions.md quando aplicável'],
 featureBuild:['reversa-plan','Planejar a mudança','O planejador usa os requisitos e o que já existe no app para identificar impactos, dependências e decisões que precisam ser verificadas.','roadmap.md'],
 featureTasks:['reversa-to-do','Dividir o plano em tarefas','O agente organiza a mudança em ações verificáveis. Auditoria de consistência e revisão de qualidade podem entrar antes de alterar o código.','actions.md'],
 featureAudit:['reversa-audit','Conferir a consistência','O agente procura divergências entre os requisitos, o plano e as tarefas antes de iniciar a implementação.','Requisitos, plano e lista de ações'],
 featureQuality:['reversa-quality','Revisar a qualidade','O agente verifica se os requisitos têm qualidade suficiente para orientar a implementação.','Revisão dos requisitos'],
 featureCode:['reversa-coding','Implementar e verificar','O agente executa as ações permitidas, registra o resultado e verifica os critérios previstos. Uma ação bloqueada continua pendente.','actions.md · progress.jsonl · legacy-impact.md'],
 featureSync:['reversa-sync','Atualizar a documentação da entrega','Depois de conferir as ações concluídas, o agente registra a mudança num adendo. Uma pequena emenda à função pode entrar antes da sincronização.','Adendo versionado da especificação']
};
const paths={
 docs:['docPlan','scoutPreview','docScan','docRules','docArchitecture','docWrite','docCheck','docClosure','docSite'],
 bug:['bug','bugFix','bugCause','bugPlan','bugTests','bugPatch','bugVerdict','bugClose'],
 feature:['feature','featureReq','featureClarify','featureBuild','featureTasks','featureCode','featureSync']
};
// Numeric ids are persisted in older workspaces. Display order is independent.
const flowKinds=[null,'docs','bug','feature','brainstorm','optimize','migrate','extra','custom'];
const flowOrder=['new',...flowKinds.slice(1).filter(kind=>kind!=='extra'),'extra'];
const projectFlowIds=flowOrder.slice(1).map(kind=>flowKinds.indexOf(kind));
const flowNames={new:'Criar um projeto novo',docs:'Documentar projeto',bug:'Consertar algo',feature:'Criar uma função',brainstorm:'Brainstorm',optimize:'Otimizar',migrate:'Migrar/reconstruir',custom:'Pedido personalizado',extra:'Mais fluxos'};
const workNames=flowKinds.map(kind=>flowNames[kind??'new']);
const workPaths={
 new:[['greenfield','Criar a partir de uma ideia']],
 custom:[['request','Pedido personalizado']],
 docs:[['standard','Documentar o app'],['reviewer','Revisar documentação'],['site','Gerar site da documentação'],['n8n','Documentar automação n8n']],
 bug:[['standard','Corrigir um defeito'],['inspect','Investigar uma área com problemas']],
 feature:[['standard','Ciclo completo'],['quick','Expresso'],['amend','Ajustar função já entregue']],
 brainstorm:[['idea','Pensar numa ideia']],
 optimize:[['improve','Desempenho e manutenção'],['interface','Revisar/redesenhar interface']],
 migrate:[['migration','Planejar migração'],['rebuild','Reconstruir pelas especificações']],
 extra:[]
};
function pathFor(kind,choice){return workPaths[kind].some(([key])=>key===choice?.path)?choice.path:workPaths[kind][0][0]}
const branchLabels={docs:'Tipo de documentação',bug:'Objetivo da investigação',feature:'Tipo de mudança',optimize:'O que você quer otimizar?',migrate:'Objetivo do trabalho',extra:'Escolher outro fluxo'};
const prepareLabels={idea:'Preparar brainstorm',improve:'Preparar melhoria',interface:'Preparar revisão da interface',migration:'Preparar migração',rebuild:'Preparar reconstrução',inspect:'Descrever a área',quick:'Descrever a função',amend:'Descrever o ajuste',site:'Preparar site',n8n:'Escolher automação'};
const specialistRoutes={
 request:{
  agent:null,about:'Escreva o que você quer fazer neste projeto. Você pode melhorar o texto com a IA antes de enviar.',steps:[]
 },
 reviewer:{
  agent:'reversa-reviewer',about:'O Revisor confere as especificações, procura contradições e atualiza o relatório de confiança. Se a revisão cruzada estiver disponível, ele pedirá sua autorização em Trabalho.',steps:[]
 },
 idea:{
  agent:'reversa-brainstorm',about:'Pense numa ideia antes de construir. Explore alternativas, avalie os riscos e decida o que vale levar adiante.',prompt:'Que problema você gostaria de resolver?',result:'Uma decisão registrada, o escopo inicial e um critério para saber se a ideia deu certo.',
  steps:[
   ['reversa-framer','Entender o problema','Identificar quem enfrenta o problema e o que acontece hoje.','framing.md','Confirmar o problema'],
   ['reversa-explorer','Explorar alternativas','Comparar caminhos, inclusive aproveitar algo pronto ou deixar o app como está.','options.md','Examinar os riscos'],
   ['reversa-challenger','Testar as suposições','Identificar o que pode dar errado em cada caminho e propor um teste barato.','risks.md','Comparar as opções'],
   ['reversa-arbiter','Escolher um caminho','Pesar as vantagens e os riscos. A decisão final é sua.','decision.md','Registrar minha decisão'],
   ['reversa-pre-spec','Definir o primeiro escopo','Registrar o que entra, o que fica de fora e como verificar o resultado.','pre-spec.md']]
 },
 improve:{
  agent:'reversa-refactor',about:'Melhore uma parte do app que já funciona. O Reversa identifica onde vale mexer e verifica se o resultado para o usuário continua correto.',prompt:'Que parte do app você quer melhorar?',result:'Uma melhoria priorizada, com a comparação antes e depois e as verificações de comportamento.',
  steps:[
   ['reversa-refactor','Localizar oportunidades','Examinar o trecho escolhido e identificar o custo de desempenho ou manutenção.','Inventário de oportunidades'],
   ['reversa-refactor','Escolher a melhoria','Priorizar as oportunidades pelas evidências e escolher qual especialista vai trabalhar.','Oportunidade selecionada','Escolher a melhoria'],
   ['reversa-optimize','Conferir a proposta','O especialista apresenta a mudança e como demonstrar que o comportamento será preservado.','Proposta e prova de preservação','Aprovar a mudança de exemplo'],
   ['reversa-optimize','Comparar antes e depois','Comparar o comportamento original com o resultado da mudança. Para desempenho, comparar também as medições.','Evidências e resultado']]
 },
 interface:{
  agent:'impeccable',about:'Revise as telas que já existem ou redesenhe a experiência. Você pode trabalhar na navegação, na consistência visual, na acessibilidade ou no uso pelo celular.',prompt:'Qual tela você quer revisar e o que está difícil de usar?',result:'Uma revisão de interface com ajustes priorizados ou uma proposta de redesenho da tela escolhida.',
  steps:[
   ['impeccable','Entender a tela e seu público','Identificar quem usa a tela, o que precisa fazer e quais padrões visuais o app já segue.','Contexto da interface'],
   ['impeccable','Revisar a experiência','Examinar hierarquia, navegação, legibilidade, acessibilidade e adaptação ao celular.','Pontos de melhoria','Escolher o resultado'],
   ['impeccable','Preparar a entrega visual','Organizar os achados da revisão ou desenvolver a proposta de redesenho escolhida.','Revisão ou proposta de interface']]
 },
 migration:{
  agent:'reversa-migrate',modes:true,about:'Planeje a mudança para outra tecnologia a partir das especificações do app. Escolha o que preservar e como testar a equivalência.',prompt:'Para onde você quer migrar e por quê?',result:'Um plano de migração com arquitetura, dados, telas e critérios de equivalência, pronto para orientar a reconstrução.',
  steps:[
   ['reversa-paradigm-advisor','Comparar as tecnologias','Identificar diferenças entre a tecnologia atual e a pretendida.','Decisão de paradigma','Confirmar a direção'],
   ['reversa-curator','Decidir o que preservar','Separar regras essenciais, mudanças desejadas e partes a retirar.','Regras de destino','Confirmar as regras'],
   ['reversa-strategist','Escolher a estratégia','Avaliar a troca por partes, a convivência temporária ou a substituição completa.','Estratégia de migração','Confirmar a estratégia'],
   ['reversa-designer','Planejar arquitetura e dados','Descrever a estrutura nova e a passagem dos dados.','Projeto de arquitetura','Conferir o desenho'],
   ['reversa-screen-translator','Planejar as telas de destino','Decidir quais telas devem reproduzir o original e quais podem ser modernizadas.','Especificações das telas','Conferir as telas'],
   ['reversa-inspector','Definir provas de equivalência','Descrever cenários que permitem comparar o comportamento das duas versões.','Critérios de equivalência'],
   ['reversa-migrate','Reunir o plano de migração','Entregar as decisões e especificações ao responsável pela implementação.','handoff.md']]
 },
 rebuild:{
  agent:'reversa-reconstructor',about:'Reimplemente o app em tarefas pequenas a partir das especificações originais ou de um plano de migração concluído.',prompt:'Que parte do app você quer reconstruir?',result:'Um plano de reconstrução e o registro da tarefa escolhida. As demais tarefas podem ser retomadas depois.',
  steps:[
   ['reversa-reconstructor','Organizar o plano','Ordenar as tarefas pelas dependências a partir da fonte escolhida.','reconstruction-plan.md','Escolher uma tarefa'],
   ['reversa-reconstructor','Reconstruir a tarefa escolhida','Implementar uma tarefa por vez, com referência à especificação correspondente.','Tarefa do plano'],
   ['reversa-reconstructor','Verificar a tarefa','Registrar a verificação e a posição de retomada no plano.','Plano atualizado']]
 },
 inspect:{
  agent:'reversa-depth-inspection',about:'Use quando uma área vive dando problema e você ainda não sabe apontar o defeito. O Reversa investiga e registra os achados confirmados.',prompt:'Qual área do app precisa de uma investigação?',result:'Um relatório de inspeção com evidências e defeitos confirmados que podem seguir para correção.',
  steps:[
   ['reversa-depth-inspection','Mapear a área','Relacionar o comportamento esperado, o código, os testes e os dados envolvidos.','Mapa da área'],
   ['reversa-depth-inspection','Procurar falhas','Examinar regras, dados, contratos, estados de erro, cobertura dos testes e concorrência.','Achados por tipo de verificação'],
   ['reversa-debugger','Registrar os achados confirmados','Escolha quais defeitos do exemplo devem ganhar um registro próprio.','Registros de defeitos','Confirmar seleção'],
   ['reversa-depth-inspection','Reunir as evidências','Mostrar o que foi verificado e o que merece uma correção.','Relatório de inspeção']]
 },
 quick:{
  agent:'reversa-code-express',about:'Para uma função pequena em uma base conhecida. Uma entrevista curta reúne o necessário para especificar, implementar e registrar o impacto.',prompt:'Qual pequena função você quer acrescentar?',result:'Uma especificação curta, a implementação e o registro do impacto da mudança.',
  warning:'O Expresso cabe em mudanças pequenas. Alterações em dados existentes, contratos públicos, autenticação ou pagamentos seguem pelo ciclo completo.',
  steps:[
   ['reversa-code-express','Conferir o tamanho da mudança','Verificar o alcance, os módulos e os contratos afetados antes de escrever.','Escopo do pedido'],
   ['reversa-code-express','Registrar a especificação curta','Descrever a entrega e suas condições de aceite.','Requisitos, plano e ações'],
   ['reversa-code-express','Implementar e verificar','Executar as ações permitidas e registrar os testes e o impacto da mudança.','Registro de impacto e regressão']]
 },
 amend:{
  agent:'reversa-add',about:'Faça um ajuste pequeno na função ativa que já passou pela implementação. Por exemplo, ajustar o título ou a indicação de carregamento daquela tela.',prompt:'O que deseja ajustar na função entregue?',result:'Uma emenda ligada à entrega original, com o ajuste e seu registro nos requisitos.',
  steps:[
   ['reversa-add','Conferir a entrega e o escopo','Verificar a função ativa, seu registro de impacto e se o ajuste pertence àquela entrega.','Registro da entrega'],
   ['reversa-add','Registrar e aplicar a emenda','Acrescentar a emenda aos requisitos e executar o ajuste permitido.','Emenda nos requisitos'],
   ['reversa-add','Verificar e encerrar a ação','Conferir o ajuste e fechar sua ação na lista da função.','Ação e impacto atualizados']]
 },
 site:{
  agent:'reversa-docs',modes:true,about:'Transforme a documentação existente em um site consultável com páginas por função, mapas, glossário e apresentação.',prompt:'Para quem é o site da documentação?',result:'Um minissite consultável pela página do projeto, com navegação entre as fontes disponíveis.',
  steps:[
   ['reversa-docs','Conferir o plano de páginas','Conferir as fontes e quais páginas o site pode gerar.','Plano do site','Aprovar o plano do site'],
   ['reversa-docs-mapper','Mapear o projeto','Usar as fontes disponíveis para construir mapas da arquitetura e das relações.','Mapas do projeto','Continuar para os indicadores'],
   ['reversa-docs-analyst','Organizar dados e histórico','Preparar indicadores e a linha do tempo quando houver fontes para tanto.','Indicadores e histórico','Continuar para as páginas'],
   ['reversa-docs-storyteller','Escrever para o público escolhido','Preparar páginas por função, glossário e apresentação.','Conteúdo do site','Continuar para a montagem do site'],
   ['reversa-docs-publisher','Montar o site','Reunir as páginas e conferir a navegação do minissite.','_reversa_docs/index.html']]
 },
 n8n:{
  agent:'reversa-n8n',about:'Use o JSON exportado do n8n para entender os gatilhos, decisões e integrações da automação.',prompt:'Automação do n8n',result:'Uma visão geral da automação e especificações de requisitos e desenho do fluxo.',
  steps:[
   ['reversa-n8n','Ler a automação','Identificar os gatilhos, os nós e suas conexões no fluxo exportado.','Mapa da automação'],
   ['reversa-n8n','Descrever decisões e integrações','Relacionar cada etapa à sua finalidade e às integrações usadas.','Requisitos do fluxo'],
   ['reversa-n8n','Preparar a especificação','Descrever a automação e os pontos relevantes para uma futura reimplementação.','Especificação do fluxo']]
 }
};
const qualityControls=[
 ['gated','Aprovar mudanças (padrão)'],['supervised','Assistido'],['autonomous','Automático']
];
const qualityHelp={gated:'Você aprova a proposta antes de aplicar a mudança.',supervised:'O especialista pode aplicar uma melhoria de baixo risco já comprovada e avisar você.',autonomous:'Melhorias comprovadas e liberadas pelas regras do projeto avançam sozinhas. Remover código exige aprovação.'};
const qualityOptions=[['reversa-optimize','Melhorar desempenho'],['reversa-restructure','Reorganizar código'],['reversa-modularize','Separar módulos'],['reversa-decouple','Reduzir dependências'],['reversa-simplify','Simplificar lógica'],['reversa-standardize','Uniformizar convenções'],['reversa-prune','Remover código sem uso comprovado']];
const extraSections=[
 ['Precificação',[
  ['pricing','Leitura completa','O que você quer precificar?','O Reversa confere o que já foi definido e indica o próximo passo para precificar o app, um serviço ou ambos.'],
  ['pricing-advisor','Escolher como cobrar','Que software ou serviço você pretende oferecer?','Modelos de venda adequados ao projeto.'],
  ['pricing-profile','Definir o perfil de cobrança','Como você cobra pelo seu trabalho?','Perfil com custos e critérios de cobrança.'],
  ['pricing-research','Pesquisar preços de referência','Qual referência de mercado precisa encontrar?','Referências de mercado com fontes e datas.'],
  ['pricing-product','Simular preços do app','Quais preços você quer comparar para o seu app?','Quantidade de clientes necessária para cobrir os custos e atingir sua meta em cada preço.'],
  ['pricing-size','Dimensionar uma função','Qual função já tem planejamento e lista de tarefas?','Estimativa do tamanho da função a partir do planejamento.'],
  ['pricing-estimate','Orçar uma função','Qual função já foi dimensionada?','Três cenários de orçamento para o serviço.']
 ]],
 ['Conhecer o projeto',[
  ['extract-soul','Resumir a essência do app','Qual app você quer entender?','Síntese do propósito, dos conceitos e das decisões que definem o projeto.'],
  ['visor','Documentar telas por capturas','Quais telas e caminhos você quer documentar?','Descrição das telas, estados e caminhos observados nas capturas.'],
  ['data-master','Mapear o banco de dados','Qual banco ou conjunto de tabelas quer examinar?','Mapa de tabelas, relacionamentos e regras do banco.'],
  ['design-system','Catalogar o sistema de design','Qual interface quer catalogar?','Catálogo de componentes, cores, fontes e espaçamentos do app.']
 ],'docs'],
 ['Princípios do projeto',[
  ['principles','Definir princípios do projeto','Qual decisão deve orientar os próximos trabalhos?','Princípios registrados e indicação dos documentos afetados.']
 ]],
 ['Funções em andamento e entregas',[
  ['resume','Retomar uma função pausada','Qual função pausada quer retomar?','A função escolhida volta a ser a ativa, com a etapa de retomada indicada.'],
  ['sync','Atualizar a documentação de uma entrega','Qual função foi entregue?','Adendo que incorpora a entrega à documentação do projeto.']
 ],'feature'],
 ['Investigação de defeitos',[
  ['debugger-debate','Comparar hipóteses de um defeito','Qual defeito registrado e quais hipóteses quer comparar?','Recomendação para o diagnóstico ou a estratégia de correção.'],
  ['debugger-graph','Ver relações entre defeitos','Qual área ou conjunto de defeitos quer consultar?','Mapa dos defeitos relacionados e de suas especificações.']
 ],'bug'],
 ['Mapas e gráficos',[
  ['arquitetura-3d','Explorar a arquitetura em 3D','Quais módulos e dependências quer visualizar?','Mapa tridimensional navegável da arquitetura.'],
  ['especialista-d3','Visualizar relações entre dados','Que relações você quer explorar?','Visualização interativa dos dados e suas conexões.'],
  ['highcharts-visualizer','Criar gráficos interativos','Quais dados quer comparar?','Gráfico interativo a partir dos dados informados.']
 ]],
 ['Imagens e identidade visual',[
  ['selo-generativo','Criar um selo visual','Que identificador servirá de base ao selo?','Selo visual reproduzível a partir do identificador.'],
  ['image-prompt-json','Preparar instruções para uma imagem','Que imagem você quer descrever?','Instruções estruturadas em JSON para geração de imagem.']
 ]],
 ['Ajuda',[
  ['agents-help','Entender os agentes','O que você quer entender sobre a equipe do Reversa?','Explicação do papel de cada especialista e de quando ele participa.']
 ]]
];
for(const [,entries] of extraSections)for(const [path,name,prompt,result] of entries){
 const agent='reversa-'+path,about=inventory[agent]+'.';
 workPaths.extra.push([path,name]);prepareLabels[path]='Preparar trabalho';
 specialistRoutes[path]={agent,about,prompt,result,steps:[[agent,name,about,result]]};
}
const specialistSteps={};
const familyByPath=new Map(extraSections.flatMap(group=>group[1].map(([path])=>[path,group])));
const catalogFamilies=extraSections.filter(([,items,owner])=>!owner);
function flowCategory(kind,path){return kind==='extra'?(familyByPath.get(path)?.[2]||'extra'):kind}
function flowOptions(category){
 if(category==='extra')return catalogFamilies.map(([name,items])=>[items[0][0],items.length===1?items[0][1]:name]);
 return workPaths[category].concat(extraSections.filter(([,items,owner])=>owner===category).flatMap(([,items])=>items));
}
function familyForMenu(path){const group=familyByPath.get(path);return group&&!group[2]&&group[1].length>1?group:null}
const priceModels=[
 ['service','Serviço sob medida','O cliente paga pelo trabalho de construir uma função.'],
 ['license','Licença perpétua','O cliente paga uma vez pelo direito de uso.'],
 ['rent','Aluguel','O cliente paga pelo uso durante um período.'],
 ['subscription','Assinatura','O cliente paga de forma recorrente pelo acesso.'],
 ['store','Loja de aplicativos','A distribuição usa uma loja e pode ter comissão.']
];
const advisorStep=['reversa-pricing-advisor','Comparar modelos de venda','Veja quais modelos podem se aplicar ao seu software e quem pagaria em cada caso.','Modelos e trilhas','Confirmar modelos','models'];
specialistRoutes.pricing.steps=[
 ['reversa-pricing','Localizar o ponto de partida','O orquestrador consulta os modelos de venda, o perfil de cobrança e as avaliações registrados neste projeto.','Próximo especialista'],
 advisorStep,
 ['reversa-pricing-profile','Definir o perfil de cobrança','Informe se conhece seus valores. Uma referência pesquisada precisa da sua confirmação.','Perfil de cobrança','Confirmar forma de obter os valores','rate'],
 ['reversa-pricing-product','Simular preços do app','Com os custos e a meta de renda, compare quantos clientes cada preço exige.','Ponto de equilíbrio','Confirmar comparação','prices'],
 ['reversa-pricing-size','Dimensionar uma função','O exemplo usa uma função com requisitos, plano e tarefas disponíveis.','Tamanho da função'],
 ['reversa-pricing-estimate','Orçar uma função','Cruzar o tamanho da função com o perfil de cobrança.','Cenários de esforço, valor e mercado']
];
specialistRoutes['pricing-advisor'].steps=[advisorStep];
specialistRoutes['pricing-product'].steps=[specialistRoutes.pricing.steps[3]];
const visualGates={'arquitetura-3d':['architecture'],'especialista-d3':['d3'],'highcharts-visualizer':['chartGoal'],'selo-generativo':['palette','pattern']};
for(const [path,keys] of Object.entries(visualGates)){
 const route=specialistRoutes[path];
 route.steps.unshift([route.agent,path==='selo-generativo'?'Conferir a referência do selo':'Conferir os dados disponíveis',path==='selo-generativo'?'A referência determina a identidade reproduzível do selo.':'Os dados recebidos orientam o formato da apresentação.','Entrada de exemplo','Confirmar apresentação',keys]);
}
specialistRoutes.migration.steps[2][5]='strategy';
specialistRoutes.migration.steps[3][5]='topology';
specialistRoutes.migration.steps[4][5]='migrationUi';
specialistRoutes.migration.steps[0][5]='paradigm';
specialistRoutes.migration.steps[1][5]='legacyRule';
specialistRoutes.migration.steps.splice(4,0,['reversa-designer','Conferir a arquitetura proposta','O Designer detalhou a organização escolhida. Confira as fronteiras e os dados antes de avançar.','Proposta de arquitetura','Aprovar arquitetura']);
specialistRoutes.migration.steps.splice(6,0,['reversa-screen-translator','Conferir a tradução das telas','Revise as mudanças visuais propostas e as diferenças em relação ao app original.','Registro de diferenças','Confirmar revisão das telas']);
specialistRoutes.idea.steps[3][5]='ideaDecision';
specialistRoutes.improve.steps[1][5]='specialist';
specialistRoutes.rebuild.steps[0][5]='workItem';
specialistRoutes['image-prompt-json'].steps=[
 ['reversa-image-prompt-json','Definir a cena','Parta da descrição do produto e da cena para orientar a composição.','Produto e cena','Continuar com a composição','composition'],
 ['reversa-image-prompt-json','Definir luz e cores','Use a composição escolhida como referência para a iluminação, as cores e o enquadramento.','Direção visual','Revisar as escolhas','lighting'],
 ['reversa-image-prompt-json','Revisar as instruções','Confira o conjunto de escolhas antes de aprovar o JSON.','Resumo da entrevista','Aprovar instruções'],
 ['reversa-image-prompt-json','Preparar o JSON','Organizar as decisões aprovadas para o gerador de imagens.','Instruções em JSON']
];
specialistRoutes['debugger-debate'].steps.unshift(['reversa-debugger-debate','Conferir a composição do debate','No exemplo, três debatedores locais em duas rodadas e um juiz fazem sete intervenções.','Estimativa do debate simulado','Autorizar debate de exemplo']);
specialistRoutes.resume.steps.unshift(['reversa-resume','Conferir as funções pausadas','O agente verifica a função atual e as que podem ser retomadas.','Lista de funções pausadas','Retomar a função escolhida','resumeFeature']);
for(const [id,route] of Object.entries(specialistRoutes)){
 route.keys=route.steps.map((step,i)=>{const key='sp_'+id+'_'+i;specialistSteps[key]=step;return key});
}
function needsCoverage(mode,path){return mode===3||mode===2&&path!=='inspect'}

const flowCopy={
 optimize:['Melhore uma parte do app que já funciona, da velocidade de uma rotina à experiência de quem usa as telas.'],
 migrate:['Escolha entre planejar a mudança de tecnologia e reconstruir o app a partir das especificações.'],
 docs:['O Reversa percorre o app, rastreia regras pelo código e mostra quais partes dependem umas das outras. Contradições e dúvidas ficam registradas no projeto.','Você revisa o plano e as especificações enquanto os agentes mapeiam o projeto.','Você combina a profundidade e a organização no início. Depois de aprovar o plano, os agentes seguem com a documentação.'],
 feature:['O Reversa usa a documentação para transformar um pedido em requisitos, tarefas e código.','Você acompanha os requisitos e o plano antes de seguir para as tarefas e a implementação.','Você escolhe até onde ir. O Reversa pode parar na lista de tarefas, concluir o código ou também atualizar a documentação.'],
 bug:['O Reversa registra o defeito, reproduz o problema e verifica a correção com testes.']
};
const featureTargets=[['sync','Atualizar a documentação'],['code','Concluir o código'],['tasks','Somente planejar as tarefas']];
const depthNames=['Essencial','Completa','Detalhada'];
const specLayouts=['Usar a sugestão do Scout','Parte do sistema','Uso no dia a dia','Endpoint ou contrato','Parte e uso','Funcionalidade','Organização personalizada'];
const optionsFrom=names=>names.map(name=>[name,name]);
const interfaceActions=[
 ['critique','Revisar a experiência'],['shape','Planejar um redesenho'],['audit','Auditar acessibilidade, desempenho e adaptação'],['polish','Dar acabamento à tela'],
 ['init','Registrar o contexto do produto'],['document','Documentar o design existente'],['extract','Extrair componentes reutilizáveis'],
 ['bolder','Dar mais destaque'],['quieter','Suavizar o visual'],['distill','Simplificar a tela'],['harden','Tratar erros e casos de borda'],['onboard','Melhorar os primeiros passos'],
 ['animate','Trabalhar os movimentos'],['colorize','Aplicar cores'],['typeset','Melhorar a tipografia'],['layout','Ajustar a disposição'],['delight','Adicionar detalhes de interação'],['overdrive','Explorar uma direção visual ousada'],
 ['clarify','Clarear textos e mensagens'],['adapt','Adaptar a outros dispositivos'],['optimize','Melhorar o desempenho da tela'],['live','Explorar alternativas ao vivo'],['generate','Gerar variações'],['craft','Criar uma interface (atalho legado)']
];
const guideOptions={
 depth:['Profundidade da documentação',optionsFrom(depthNames)],layout:['Organizar por',optionsFrom(specLayouts)],
 specialist:['Qual melhoria explorar?',qualityOptions],design:['Trabalho de interface',interfaceActions],
 reviews:['Revisões antes do código',[['off','Seguir com as etapas principais'],['on','Incluir auditoria e qualidade']]],
 onFailure:['Se uma função ficar bloqueada',[['stop','Parar a fila'],['skip','Guardar a função bloqueada e seguir']]],
 ideaDecision:['Na hora de decidir',[['accept','Aceitar a recomendação'],['another','Escolher outra proposta'],['explore','Voltar a explorar alternativas'],['defer','Adiar a decisão'],['other','Descrever outra saída']]],
 priceTrack:['O que precificar?',[['service','Um serviço por função'],['product','Um produto de software'],['both','Produto e serviços por função']]],
 rate:['Valores de cobrança',[['manual','Informar meus valores'],['research','Pesquisar valores de referência']]],
 research:['O que pesquisar?',[['hour','Valor da hora de trabalho'],['products','Preço de produtos comparáveis'],['stores','Comissão de lojas de aplicativos']]],
 principle:['Situação dos princípios',[['create','Criar os primeiros princípios'],['update','Revisar princípios existentes']]],
 debate:['Objetivo do debate',[['diagnosis','Investigar a causa'],['repair','Comparar correções'],['spec','Esclarecer a regra esperada']]],
 scope:['Conteúdo do site',optionsFrom(['Sistema completo','Visão geral','Somente funções escolhidas','Outro conteúdo'])],
 style:['Estilo do site',optionsFrom(['Sóbrio técnico','Premium cinematográfico','Denso com dados','Exploratório com 3D','Outro estilo'])],
 reader:['Público do site',optionsFrom(['Novo integrante da equipe','Quem acompanha o projeto','Equipe externa de auditoria','Outro público'])],
 reconstruction:['Origem das especificações',[['original','Projeto original'],['migration','Migração concluída']]],
 migrationUi:['Tratamento das telas',[['literal','Preservar as telas'],['modern','Modernizar as telas'],['hybrid','Preservar algumas e modernizar outras'],['none','Sistema sem interface']]],
 architecture:['Vista da arquitetura',optionsFrom(['Cidade de código','Rede de dependências','Camadas do sistema','Árvore de chamadas','Visita guiada'])],
 chartGoal:['O que o gráfico deve mostrar?',optionsFrom(['Tendência no tempo','Comparação','Proporção','Distribuição','Correlação','Fluxo','Hierarquia','Geografia','Série financeira','Indicador de progresso','Planejamento','Conversão'])],
 d3:['Como visualizar os dados?',optionsFrom(['Rede de relações','Hierarquia','Fluxos entre grupos','Mapa de áreas','Comparação','Dispersão'])],
 pattern:['Padrão do selo',[['seed','Definir pela referência do selo'],...optionsFrom(['Traços orgânicos','Partículas em órbita','Geometria cristalina','Ondas circulares','Camadas de ruído'])]],
 palette:['Paleta do selo',optionsFrom(['Sóbria','Premium','Cores saturadas','Pastéis luminosos','Paleta própria'])],
 prices:['Preços a comparar',[['manual','Informar preços'],['research','Pesquisar referências']]],
 inspection:['Depois da investigação',[['all','Registrar todos os defeitos confirmados'],['some','Escolher quais registrar'],['other','Descrever outra decisão']]]
};
const choiceDetails={
 'pricing-advisor':'O especialista pergunta sobre o software, quem paga, a hospedagem, os custos e a renda desejada. Você pode escolher mais de um dos modelos considerados viáveis.',
 'pricing-size':'Você indica a função já planejada. Se ela já tiver uma estimativa de tamanho, o agente oferece recalcular.',
 'pricing-estimate':'Com o perfil e o tamanho da função, os três cenários são apresentados juntos. Você decide qual faz sentido para a proposta.',
 'extract-soul':'Se já existir uma síntese, você pode preservar a atual ou pedir uma nova versão.',
 visor:'Você fornece uma ou mais capturas. O agente identifica telas, componentes, navegação e estados a partir delas.',
 'data-master':'O agente usa as fontes disponíveis, como estrutura do banco, migrações e modelos do código, para conferir tabelas, relações e regras.',
 'design-system':'As fontes podem incluir estilos, temas e capturas. O agente extrai cores, tipografia, espaçamentos e componentes.',
 resume:'A lista de funções disponíveis depende das que estão pausadas neste projeto. Você escolhe qual retomar.',
 sync:'O agente confere a entrega e as ações concluídas antes de produzir o adendo.',
 'debugger-debate':'Você pode ajustar o número de debatedores e rodadas. O Reversa apresenta o custo e pede sua confirmação antes do debate.',
 'debugger-graph':'A partir dos registros de defeitos, o agente gera em conjunto o índice, o grafo e as matrizes de relações.',
 'image-prompt-json':'A entrevista cobre produto e cena, composição e ação, iluminação e cores. Você revisa as escolhas antes de gerar o JSON.',
 'agents-help':'Você escolhe o que quer entender. O guia explica o papel dos agentes e a sequência sugerida.',
 migration:'Se já houver uma migração, o Reversa pode oferecer retomada ou regeneração de uma parte. Em sistemas sem telas, a tradução da interface é pulada.',
 rebuild:'A opção de usar a migração exige o plano de migração concluído. Quando já existe um plano de reconstrução, você pode continuá-lo ou recriá-lo.',
 site:'Se o site já existir, o Reversa oferece mantê-lo ou regenerar tudo, uma página ou a parte de um especialista.',
 n8n:'Você fornece o fluxo exportado em JSON. O resultado inclui uma visão geral, os requisitos e o desenho da automação.'
};
function activeGuideFields(kind,path,c){
 if(kind==='docs'&&path==='standard')return ['depth','layout'];
 if(path==='site'&&c.mode!=='auto')return ['reader','scope','style'];
 if(kind==='feature'&&path==='standard'&&c.mode==='auto')return c.target==='tasks'?['onFailure']:['reviews','onFailure'];
 return ({improve:['specialist'],interface:['design'],idea:['ideaDecision'],inspect:['inspection'],pricing:['priceTrack'],'pricing-profile':['rate'],'pricing-product':['prices'],'pricing-research':['research'],principles:['principle'],'debugger-debate':['debate'],rebuild:['reconstruction'],migration:c.mode==='auto'?[]:['migrationUi'],'arquitetura-3d':['architecture'],'especialista-d3':['d3'],'highcharts-visualizer':['chartGoal'],'selo-generativo':['palette','pattern']})[path]||[];
}
function guideSetting(key,c){
 const options=guideOptions[key][1];return options.find(([id])=>id===c[key])||options[0];
}
function laterChoices(kind,path,c){
 if(kind==='docs'&&path==='standard')return c.mode==='auto'?{}:{depth:'Depois do inventário do Scout',layout:'Depois do inventário do Scout'};
 return ({
  idea:{ideaDecision:'Depois de comparar as alternativas e os riscos'},
  improve:{specialist:'Depois de receber as oportunidades priorizadas'},
  inspect:{inspection:'Depois de ver os achados confirmados'},
  migration:c.mode==='auto'?{}:{migrationUi:'Ao revisar a proposta para as telas'},
  pricing:{priceTrack:'Depois de comparar os modelos de venda viáveis'},
  'pricing-product':{prices:'Depois de informar os custos e a meta de renda'},
  'arquitetura-3d':{architecture:'Depois de verificar os dados de arquitetura'},
  'especialista-d3':{d3:'Depois de conhecer os dados disponíveis'},
  'highcharts-visualizer':{chartGoal:'Depois de analisar os dados'},
  'selo-generativo':{palette:'Depois de receber a referência do selo',pattern:'Depois de receber a referência do selo'},
  principles:{principle:'O Reversa verifica se o projeto já tem princípios registrados'}
 })[path]||{};
}
function initialSelection(kind,c){
 const path=pathFor(kind,c),later=laterChoices(kind,path,c);
 return Object.fromEntries(Object.entries(c).filter(([key])=>!Object.hasOwn(later,key)));
}
function nextDecisionHint(kind,path,c){
 if(kind==='bug'&&path==='standard')return 'Depois da reprodução, você vê a causa, o plano e as provas antes de decidir sobre a correção. Se o risco aumentar, o Reversa reavalia o Expresso.';
 if(kind==='feature'&&path==='standard')return 'Dúvidas sobre os requisitos aparecem quando a análise as encontra. Bloqueios e aprovações dependem da etapa e da política do projeto.';
 if(kind==='new')return c.mode==='auto'?'Depois da entrevista inicial, o Reversa segue até o código dentro das permissões do projeto.':'Você confere a ideia, o público, os requisitos e as especificações à medida que ficam prontos.';
 if(path==='rebuild')return 'A fonte depende das especificações disponíveis. Você escolhe uma tarefa depois de ver o plano de reconstrução.';
 if(path==='site')return c.mode==='auto'?'O site usa as preferências do modo Automático.':'Você confere o plano de páginas antes da geração.';
 if(path==='migration'&&c.mode==='auto')return 'Antes de iniciar, você confirma os padrões que o Reversa vai aplicar na migração.';
 if(kind==='docs'&&path==='standard')return 'O Reversa apresenta as dúvidas de leitura conforme a preferência deste projeto.';
 return ({'debugger-debate':'Você vê a composição e o custo estimado antes de autorizar o debate.','image-prompt-json':'Você define a composição, escolhe a iluminação e revisa o resumo antes de aprovar o JSON.',resume:'A escolha da função aparece depois da leitura das funções pausadas.',interface:'A revisão da tela usa o trabalho de interface escolhido na preparação.'})[path]||'';
}
const extraExamples={
 pricing:[['normal','Começar ou continuar a precificação'],['unplanned','Serviço sem uma função planejada'],['done','Todos os cálculos já existem']],
 'pricing-advisor':[['normal','Definir o modelo de venda'],['keep','Manter a avaliação que já existe'],['store','Escolher venda por loja de aplicativos']],
 'pricing-profile':[['normal','Preparar o perfil'],['keep','Conservar o perfil existente']],
 'pricing-research':[['normal','A pesquisa encontra referências'],['empty','Busca indisponível ou sem fontes aceitas']],
 'pricing-size':[['normal','Avaliar uma função planejada'],['missing','Faltam requisitos, plano ou tarefas'],['keep','Manter o dimensionamento existente']],
 'pricing-estimate':[['normal','Orçar uma função dimensionada'],['limited','Faltam dados de retorno e de mercado'],['missing','Falta o perfil ou o dimensionamento'],['keep','Manter o orçamento existente']],
 'pricing-product':[['normal','Calcular o ponto de equilíbrio'],['missing','Falta a trilha de produto ou o perfil'],['keep','Manter o cálculo existente']],
 'extract-soul':[['normal','Criar a síntese'],['missing','O Scout ainda não mapeou o projeto'],['keep','Manter a síntese existente'],['version','Gerar outra versão']],
 visor:[['normal','As telas têm uma área identificável'],['ambiguous','Uma tela pode pertencer a duas áreas']],
 resume:[['normal','Há função ativa e funções pausadas'],['inactive','Não existe função ativa'],['empty','Nenhuma função está pausada'],['orphan','A pasta da função escolhida desapareceu']],
 sync:[['normal','Entrega concluída em um app existente'],['newApp','Entrega concluída em um app criado do zero'],['partial','Registrar o que já foi entregue'],['wait','Aguardar as ações restantes'],['other','Propor outra saída para as ações abertas'],['inactive','Não existe função ativa'],['missing','Ainda não há implementação registrada']],
 'debugger-debate':[['normal','Debate com participação suficiente'],['noBug','O defeito ainda não foi registrado'],['quorum','Faltam propostas para comparar'],['judge','O juiz não completou a avaliação']],
 'debugger-graph':[['normal','Os registros são consistentes'],['invalid','Há registros inconsistentes'],['empty','Ainda não há defeitos registrados']]
};
function extraWalkthrough(path,c,scenario){
 const steps=[],agent='reversa-'+path,label=key=>guideSetting(key,c)[1];
 const add=(title,body,output='',owner=agent)=>steps.push([owner,title,body,output]);
 const end=outcome=>({steps,outcome});
 const keep=(name)=>{add('Consultar a versão existente','O Reversa identifica a avaliação anterior e oferece refazê-la.');add('Manter a versão atual','Ao escolher manter, você encerra a consulta com os registros que já existiam.');return end(name+' continua disponível na versão anterior.')};
 switch(path){
  case 'pricing':{
   const track=guideSetting('priceTrack',c)[0],service=track!=='product',product=track!=='service';
   add('Descobrir onde o projeto parou','O orquestrador procura o modelo de venda, o perfil de cobrança e os cálculos existentes. Indica o primeiro registro que falta e avisa se algum cálculo ficou desatualizado.');
   if(scenario==='done'){add('Consultar o que já está pronto','Você pode encerrar, revisar um cálculo ou escolher outra função para precificar quando houver trilha de serviço.');return end('Você vê os registros existentes e decide qual trabalho abrir em seguida.')}
   add('Escolher como cobrar','Se o modelo ainda estiver em aberto, o especialista entrevista você, compara os modelos viáveis e confirma os escolhidos. Eles determinam se há produto, serviço ou ambos.','advisor.json','reversa-pricing-advisor');
   add('Definir o perfil de cobrança','O perfil registra moeda, valor da hora, custos e critérios de cobrança. Um perfil já preenchido pode ser reutilizado.','profile.json','reversa-pricing-profile');
   if(product)add('Simular preços do app','Com o custo mensal e a renda desejada, o especialista compara preços e calcula quantos clientes pagantes seriam necessários em cada um.','product.md','reversa-pricing-product');
   if(service){
    add('Conferir o planejamento da função','O Reversa precisa de requisitos, plano e lista de tarefas para medir o trabalho.');
    if(scenario==='unplanned'){add('Planejar a função antes do orçamento','Quando você confirma a sugestão, o ciclo de criação da função abre o planejamento. Com as tarefas prontas, a precificação pode ser retomada.','','reversa-forward');return end(product?'O cálculo do produto está disponível. O orçamento do serviço aguarda o planejamento da função.':'O próximo passo é planejar a função. O orçamento poderá ser calculado depois.')}
    add('Dimensionar uma função','O especialista mede as tarefas, a complexidade e os fatores de risco.','size.md','reversa-pricing-size');
    add('Orçar uma função','O especialista cruza o tamanho com o perfil e compara três cenários de preço.','estimate.md','reversa-pricing-estimate');
   }
   add('Conferir a entrega e decidir o próximo passo','A cada encaminhamento o Reversa explica qual especialista seguir. Você pode rever um registro ou voltar para precificar outra função, conforme a trilha disponível.');
   return end(service&&product?'Ponto de equilíbrio do produto e três cenários de orçamento por função.':product?'Para cada preço, quantidade de clientes para cobrir os custos e atingir a renda desejada.':'Tamanho da função e orçamento pelos critérios de esforço, valor e mercado.');
  }
  case 'pricing-advisor':
   if(scenario==='keep')return keep('A avaliação dos modelos de venda');
   add('Conferir se já existe uma avaliação','Se houver modelos salvos, você escolhe entre mantê-los e fazer uma nova avaliação.');
   add('Responder à entrevista sobre o software','São seis perguntas: tipo de software, como surgiu, quem paga, quem hospeda, custo mensal e tipo de renda desejada.');
   add('Comparar os cinco modelos de venda','O agente avalia serviço sob medida, licença, aluguel, assinatura e loja de aplicativos. Para cada um explica a viabilidade, o motivo e os riscos.');
   add('Escolher um ou mais modelos','Você escolhe os modelos que quer adotar. Se escolher um modelo considerado inviável, o Reversa explica a restrição e pede confirmação.');
   if(scenario==='store')add('Informar a loja e o tipo de cobrança','Ao escolher distribuição por loja, você indica a plataforma e como será a cobrança. A comissão entra no cálculo do produto.');
   add('Confirmar os modelos e as trilhas','O agente mostra o resumo para sua confirmação. Serviço sob medida abre a trilha de serviço. As outras escolhas podem abrir a de produto.','advisor.json · advisor.md');
   return end('Modelos de venda escolhidos e indicação da trilha que o perfil de cobrança vai atender.');
  case 'pricing-profile':
   if(scenario==='keep')return keep('O perfil de cobrança');
   add('Verificar o perfil e as trilhas já definidas','Se houver perfil anterior, o agente mostra os valores e pergunta se deve refazê-lo. Os modelos de venda já escolhidos orientam a entrevista.');
   add('Informar onde e como você trabalha','Você indica país, moeda e experiência. A região também é usada quando a taxa horária será pesquisada.');
   if(c.rate==='research')add('Pesquisar e confirmar a referência da hora','O especialista busca uma faixa com fonte e data. Você confirma o valor antes de usá-lo. Sem uma referência utilizável, o agente pede outra base para o valor.','Referência de taxa horária','reversa-pricing-research');
   else add('Informar o valor da hora','Você fornece seus valores de cobrança para compor a base de cálculo.');
   add('Completar os critérios de cobrança','O agente coleta o acréscimo sobre o custo, o regime tributário, os modelos de cobrança, o perfil de cliente e o uso de outra moeda quando aplicável.');
   add('Revisar a origem dos valores e autorizar o salvamento','Você confere quais valores foram informados, pesquisados ou assumidos e decide se o perfil deve ser salvo.','profile.json · profile.md');
   return end('Perfil de cobrança confirmado para os próximos cálculos, com a origem de cada valor.');
  case 'pricing-research':{
   const type=guideSetting('research',c)[0];
   add('Definir o que precisa ser pesquisado',label('research')+'. O agente identifica se há ferramenta de busca e verifica se já existe uma pesquisa pertinente.');
   add('Delimitar a consulta',({hour:'Informar região e experiência. A pesquisa tenta cidade, estado e país, nessa ordem.',products:'Descrever o produto e o público para comparar ofertas equivalentes.',stores:'Identificar a loja e procurar sua política de comissões, incluindo faixas e exceções.'})[type]);
   if(scenario==='empty'){add('Registrar a falta de referência','Se a busca falhar ou nenhuma fonte for aceitável, o agente registra a indisponibilidade e a devolve a quem pediu a pesquisa.');return end('A pesquisa fica marcada como indisponível. O perfil ou o cálculo de produto pode solicitar um valor informado por você.')}
   add('Conferir fontes e tornar os valores comparáveis','O agente registra a data da consulta, verifica a qualidade das referências e normaliza as unidades quando necessário.');
   add('Apresentar a faixa e sua confiança','Você vê os valores, as fontes aceitas e rejeitadas e a data. O agente devolve a referência a quem pediu a pesquisa.','Relatório e dados em _pricing/research/');
   return end(label('research')+' com evidências para você avaliar antes de usar o valor.');
  }
  case 'pricing-size':
   if(scenario==='keep')return keep('O dimensionamento');
   add('Identificar a função que será medida','O agente procura a função ativa ou pede que você escolha uma das funções encontradas.');
   add('Conferir os documentos de entrada','São necessários requisitos, plano e lista de tarefas. Dúvidas registradas também entram na avaliação quando existem.');
   if(scenario==='missing')return end('O dimensionamento para aqui. O agente indica os documentos que precisam ser completados.');
   add('Extrair os sinais de esforço e risco','O agente conta tarefas e requisitos, examina as dúvidas e o detalhamento do plano e identifica princípios afetados.');
   add('Calcular e registrar o tamanho','A quantidade de tarefas forma a base da classe de tamanho. Os fatores de risco ajustam o resultado. Se houver medição anterior, o recálculo exige sua confirmação.','size.json · size.md');
   return end('Tamanho da função, com as métricas que justificam a classificação. É a entrada do orçamento.');
  case 'pricing-estimate':
   if(scenario==='keep')return keep('O orçamento');
   add('Escolher a função e conferir os insumos','O agente precisa do perfil de cobrança e da medição de tamanho da função. Se já existir orçamento, você decide se quer recalcular.');
   if(scenario==='missing')return end('O orçamento aguarda o perfil de cobrança ou o dimensionamento que o agente indicar.');
   add('Calcular o cenário por esforço','O agente estima horas conforme o tamanho e a experiência e aplica o valor da hora, a reserva tributária e o acréscimo do projeto.');
   add('Investigar o valor para o cliente','Você informa quanto a função gera ou economiza por mês, quantas pessoas ela afeta e qual seria o custo de ficar sem ela. Se faltar uma base financeira, o cenário por valor fica indisponível.');
   add('Construir a faixa de mercado','O agente compara as horas estimadas com a referência para o país e a experiência profissional. Sem referência para aquele país, ele indica que esse cenário está indisponível.');
   if(scenario==='limited'){add('Entregar o cenário que pôde ser calculado','O orçamento mostra o cálculo por esforço e explica por que os outros dois cenários ficaram indisponíveis.','estimate.md · estimate.json');return end('Orçamento por esforço, com as lacunas de valor e mercado identificadas.')}
   add('Comparar os três cenários','Você vê esforço, valor e mercado lado a lado, com a confiança dos dados e a conversão de moeda quando aplicável.','estimate.md · estimate.json');
   return end('Três referências de orçamento para você decidir o preço da proposta.');
  case 'pricing-product':
   if(scenario==='keep')return keep('O cálculo do produto');
   add('Conferir a trilha de produto e o perfil','São necessários um modelo de venda que ative a trilha de produto e um perfil de cobrança. Se já existir um cálculo, você decide se quer refazê-lo.');
   if(scenario==='missing')return end('O cálculo aguarda a escolha de um modelo de produto ou o preenchimento do perfil.');
   add('Informar os objetivos financeiros','Você informa custo mensal, renda desejada, investimento a recuperar e o prazo de recuperação.');
   add(c.prices==='research'?'Pesquisar os preços de comparação':'Informar os preços de comparação',c.prices==='research'?'O agente busca referências de produtos comparáveis e você confirma os valores a usar.':'Você informa de três a cinco preços para cada unidade necessária, como mês, ano ou licença.',c.prices==='research'?'Referências de produtos':'',c.prices==='research'?'reversa-pricing-research':agent);
   add('Considerar as regras de cada modelo','O cálculo agrupa os preços pela unidade correta e inclui a comissão aplicável quando houver venda por loja.');
   add('Comparar o ponto de equilíbrio','Para cada preço, o agente mostra quantos clientes pagantes cobrem os custos e quantos atingem sua meta de renda.','product.json · product.md');
   return end('Tabela de preços e quantidade de clientes necessária em cada cenário.');
  case 'extract-soul':
   add('Localizar o levantamento inicial','O agente procura o mapa de superfície gerado pelo Scout para saber que partes do app examinar.','surface.json');
   if(scenario==='missing')return end('A síntese aguarda o levantamento do Scout. O próximo passo é mapear o projeto.');
   if(scenario==='keep'){add('Preservar a síntese existente','Você escolhe manter o documento encontrado.');return end('A síntese atual continua disponível em soul.md.')}
   if(scenario==='version')add('Escolher uma nova versão','O agente encontra uma síntese anterior e pede sua decisão. A nova versão ganha data e hora no nome.');
   add('Identificar o propósito do app','Ler evidências representativas do projeto para explicar o problema que o software resolve e para quem.');
   add('Relacionar os conceitos centrais','Identificar as principais entidades e como elas se relacionam. A profundidade acompanha a configuração da documentação do projeto.');
   add('Explicar as decisões que moldaram o app','Descrever quais escolhas deixaram marcas no código e apontar a evidência de cada uma.');
   add('Registrar as evidências e lacunas','O agente distingue o que conseguiu confirmar do que inferiu e assinala as questões que precisam de mais investigação.');
   add('Entregar a síntese do projeto','O documento reúne propósito, entidades, decisões e lacunas e aponta onde aprofundar cada tema.',scenario==='version'?'soul.<data-hora>.md':'soul.md');
   return end('Uma síntese curta para entender o app e orientar a leitura da documentação detalhada.');
  case 'visor':
   add('Reunir as capturas de tela','Você fornece imagens das telas e dos estados que quer documentar, individualmente ou em lote. O agente consulta a organização das especificações.');
   add('Inventariar telas e componentes','Para cada captura, identificar a finalidade da tela, seus campos, ações, mensagens e elementos visíveis.');
   add('Traçar navegação e estados','Relacionar as telas e distinguir estados observados, como carregamento, vazio, sucesso e erro.');
   add('Ligar cada tela à parte correspondente do app',scenario==='ambiguous'?'Nesta situação há duas áreas possíveis. O agente pergunta a você a qual delas a tela pertence antes de salvar.':'A unidade é definida pela organização do projeto. Quando a associação for ambígua, o agente pede sua decisão.');
   add('Guardar as capturas e o mapa de navegação','Cada unidade recebe as imagens e sua descrição. O inventário e o diagrama mostram o percurso entre as unidades.','screens.md · screenshots/ · ui/inventory.md · ui/flow.md');
   return end('Telas documentadas por área, com as capturas originais e um mapa de navegação do app.');
  case 'data-master':
   add('Reunir as fontes do banco','O agente usa as fontes disponíveis: estrutura do banco, migrações, modelos do código ou consulta ao banco quando houver acesso.');
   add('Inventariar tabelas e colunas','Identificar finalidade, tipos de dados, chaves, restrições e índices a partir das fontes.');
   add('Reconstruir as relações','Examinar chaves estrangeiras, cardinalidades e vínculos implícitos. Relações inferidas recebem indicação de confiança.');
   add('Documentar as regras do banco','Identificar validações, gatilhos, procedimentos e funções que impõem comportamento aos dados, quando existirem.');
   add('Montar o diagrama e o dicionário','Em bases grandes, o agente pode dividir os diagramas por domínio e reunir uma visão geral.','database/erd.md · data-dictionary.md · relationships.md · business-rules.md');
   return end('Dicionário de dados, regras e diagrama das relações, com a documentação dos procedimentos encontrados.');
  case 'design-system':
   add('Localizar as fontes do visual','Ler estilos, temas, configurações e arquivos de tokens. Capturas de tela podem complementar a análise.');
   add('Extrair as cores e a tipografia','Relacionar os valores encontrados aos seus usos, como texto, fundo, ação, títulos e corpo.');
   add('Levantar espaçamentos e padrões','Documentar medidas, grades, pontos de adaptação, bordas e demais valores reutilizados.');
   add('Identificar os componentes','Relacionar elementos recorrentes a seus estilos, variações e estados que estejam evidenciados no projeto.');
   add('Consolidar o catálogo','O agente registra as fontes e o grau de confiança dos padrões identificados.','design-system.md · color-palette.md · typography.md · spacing.md · tokens.md');
   return end('Catálogo dos componentes e dos padrões visuais que o app já utiliza.');
  case 'principles':
   add('Verificar se existem princípios registrados','O agente consulta o documento do projeto. Sua existência determina se a conversa começa pela criação ou pela revisão.','.reversa/principles.md');
   if(c.principle==='update'){
    add('Escolher a operação','Você vê a lista atual e escolhe adicionar um princípio, alterar seu texto ou aposentá-lo.');
    add('Revisar o princípio escolhido','Alterações mantêm a numeração. Aposentadorias ficam datadas no histórico. Um novo princípio recebe o próximo número.');
   }else{
    add('Propor os princípios','Você informa quais decisões devem orientar o projeto a longo prazo.');
    add('Dar um exemplo de aplicação','Para cada princípio, o agente pede um título, uma descrição e um exemplo concreto. Registra a numeração e a data.');
   }
   add('Verificar o impacto nos documentos','Conferir quais modelos de requisitos, planejamento e tarefas seriam afetados pela alteração.');
   add('Salvar os princípios e o relatório','O documento mantém o histórico. As sugestões para os modelos dependentes ficam em relatório datado.','principles.md · principles-impact-<data>.md');
   return end(c.principle==='update'?'Princípios revisados com histórico e impacto documentado.':'Primeira versão dos princípios com exemplos de aplicação e indicação dos documentos afetados.');
  case 'resume':
   add('Conferir o registro da função ativa','O Reversa procura o registro que identifica a função atual e a lista de pausadas.','active-requirements.json');
   if(scenario==='inactive')return end('É preciso criar a primeira função antes de poder trocar a função ativa.');
   add('Verificar as funções pausadas','O agente confere se cada pasta existe e determina o estágio pelos requisitos, pelo plano e pelas ações já executadas.');
   if(scenario==='empty')return end('A lista está vazia. O projeto continua com a função atual.');
   add('Escolher a função a retomar','Você vê os nomes e os estágios. Pode escolher uma função ou cancelar a troca.');
   if(scenario==='orphan'){add('Resolver a entrada sem pasta','O agente explica que a pasta desapareceu e pergunta se você quer remover apenas aquela entrada da lista.');return end('A função ativa é preservada. Só a entrada ausente pode ser removida, com sua confirmação.')}
   add('Trocar a função ativa','Se a função anterior tinha trabalho em andamento, ela entra nas pausadas. Uma função concluída ou vazia sai da posição ativa sem entrar nessa fila.');
   add('Indicar de onde continuar','A escolhida sai das pausadas, vira a ativa e o agente informa o estágio encontrado e o próximo passo sugerido.','active-requirements.json atualizado');
   return end('A função escolhida volta a ser a ativa com seu ponto de retomada identificado.');
  case 'sync':
   if(scenario==='inactive'){add('Procurar a função ativa','O Reversa consulta o registro do projeto para identificar qual entrega deve ser sincronizada.','active-requirements.json');return end('É preciso registrar os requisitos de uma função para que o Reversa saiba qual entrega sincronizar.')}
   add('Localizar a entrega da função ativa','É necessário um registro de implementação que mostre o impacto da mudança. O agente verifica também se restam ações abertas.','legacy-impact.md · actions.md');
   if(scenario==='missing')return end('O agente indica que é preciso implementar e registrar a entrega antes de sincronizar.');
   if(['partial','wait','other'].includes(scenario))add('Decidir sobre as ações abertas','Você pode registrar só o que já foi entregue, aguardar a conclusão ou descrever outra preferência.');
   if(scenario==='wait')return end('A sincronização fica para depois. Nenhum adendo é gerado nesta passagem.');
   if(scenario==='other')return end('O Reversa aguarda sua orientação sobre as ações abertas antes de prosseguir.');
   add('Comparar a entrega com a documentação',scenario==='newApp'?'Em um app criado do zero, o agente relaciona os requisitos implementados ao documento do produto e às especificações dos componentes.':'Em um app existente, o agente relaciona a mudança às regras de negócio e às seções de arquitetura afetadas.');
   add(scenario==='partial'?'Redigir o adendo parcial':'Redigir o adendo da entrega','Descrever a mudança e ligar a entrega aos trechos afetados. Se já houver um adendo para essa função, uma atualização datada registra o novo conteúdo.');
   add('Entregar o adendo e suas referências','O registro fica ao lado da extração e permite consultar o comportamento original e a mudança entregue.','addenda/<função>.md');
   add('Conferir o resumo e escolher como seguir','Você recebe o caminho do adendo e a contagem de impactos. Pode iniciar outra função ou pedir uma nova extração completa da documentação.');
   return end(scenario==='partial'?'Adendo parcial das ações entregues. Uma nova sincronização poderá complementá-lo.':'A documentação passa a incluir um adendo rastreável à função entregue.');
  case 'debugger-debate':
   add('Localizar o defeito e suas evidências','O debate exige um defeito registrado. O agente lê o relato, a especificação envolvida e as evidências existentes.');
   if(scenario==='noBug')return end('O próximo passo é registrar o defeito antes de abrir o debate.');
   add('Definir a pergunta do debate',label('debate')+'. O grupo compara hipóteses sobre a causa, alternativas de correção ou interpretações da regra, conforme o objetivo escolhido.');
   add('Conferir participantes, rodadas e custo','O padrão é de três debatedores e duas rodadas. Você pode ajustar esses números e autorizar o início após ver a estimativa de chamadas. Um participante externo só entra com seu aceite, quando o contexto do defeito permite.');
   add('Comparar propostas por rodada','Cada participante apresenta uma proposta independente. Nas rodadas seguintes, lê as propostas anteriores, faz críticas e revisa a sua. As avaliações ficam registradas.');
   if(scenario==='quorum'){add('Decidir se o debate continua','Com poucas propostas válidas, você pode continuar com menos participantes, repetir os que falharam, cancelar ou sugerir outro caminho.');return end('O debate aguarda a decisão de como tratar a falta de participantes.')}
   add('Submeter as propostas ao juiz','Um avaliador independente compara as propostas finais anonimizadas usando os critérios definidos no início.');
   if(scenario==='judge')return end('A avaliação ficou incompleta. Você pode repetir o julgamento, escolher pessoalmente ou cancelar.');
   add('Receber a recomendação','O relatório apresenta a justificativa e as contribuições das propostas. Você pode voltar à correção ou pedir outro debate. A decisão sobre a regra esperada cabe a você.','debate/resposta-final.md');
   return end('Recomendação fundamentada para '+label('debate').toLowerCase()+', ligada ao registro do defeito.');
  case 'debugger-graph':
   add('Ler os defeitos por contexto','O agente reúne os registros dos defeitos e identifica referências a outros defeitos e às especificações do projeto.');
   if(scenario==='empty')return end('O Reversa indica como registrar o primeiro defeito. O mapa depende desses registros.');
   add('Validar os registros e as ligações','Conferir identificadores, referências, duplicidades, ciclos e coerência entre estado, evidências e encerramento.');
   if(scenario==='invalid')add('Destacar as inconsistências','Cada problema aparece no índice com o registro e o campo afetado. As visualizações usam apenas registros válidos. A decisão de corrigir os demais cabe a você.');
   add('Gerar catálogo, relações e grafo','O catálogo organiza os defeitos. A matriz e o grafo permitem acompanhar dependências e relações dentro de cada contexto e entre contextos.','catalog.jsonl · index.md · matrix.md · graph.md · graph.html');
   add('Ligar os defeitos às especificações','A matriz relaciona seções documentadas e defeitos. O agente gera também uma referência para consulta a partir da documentação.','spec-matrix.md · traceability/bugs.md');
   return end(scenario==='invalid'?'Índice com as inconsistências e visualizações dos registros válidos.':'Grafo navegável e matrizes para investigar como um defeito se relaciona com outros e com a regra esperada.');
  case 'arquitetura-3d':
   add('Receber os dados da arquitetura','Usar o mapa disponível de módulos e dependências. Se os dados não vierem com o pedido, o agente solicita o caminho ou o conteúdo.');
   add('Escolher a vista adequada',label('architecture')+'. A escolha depende do que existe para mostrar: tamanho dos módulos, dependências, camadas, chamadas ou um percurso narrado.');
   add('Construir a cena navegável','O agente aplica o arranjo correspondente à vista, posiciona os módulos e prepara câmera, navegação e interação.');
   add('Entregar o mapa em HTML','Na página, você navega pela arquitetura com a câmera e pode exportar a vista atual como imagem. Quando faz parte do site, o agente usa a pasta de saída indicada.','HTML interativo com cena 3D');
   return end('Mapa de arquitetura em HTML com a vista '+label('architecture').toLowerCase()+'.');
  case 'especialista-d3':
   add('Examinar a estrutura dos dados','O especialista lê os dados fornecidos, como JSON, CSV ou uma imagem com dados, e identifica categorias, medidas, tempo e hierarquias.');
   add('Propor a visualização',label('d3')+'. A estrutura dos dados e a relação que você quer explorar orientam o formato.');
   add('Montar o gráfico interativo','Definir escalas, rótulos, cores e interações. O gráfico usa SVG ou, para conjuntos grandes, pode usar Canvas.');
   add('Entregar a página com os dados','O código da visualização fica em um contêiner na página, com os dados disponíveis no próprio documento ou no site do projeto.','HTML com visualização D3');
   return end('Visualização interativa para explorar os dados no formato '+label('d3').toLowerCase()+'.');
  case 'highcharts-visualizer':
   add('Receber e analisar os dados','O agente examina os dados fornecidos em texto, CSV ou JSON. Identifica séries, categorias, medidas e datas disponíveis.');
   add('Escolher como responder à pergunta',label('chartGoal')+'. Se você ainda não pediu um tipo de gráfico, o especialista sugere duas ou três opções adequadas aos dados.');
   add('Construir o gráfico e seus controles','Configurar eixos, séries, legendas e detalhes interativos. O agente considera acessibilidade, telas menores e os módulos exigidos pelo tipo escolhido.');
   add('Entregar o HTML navegável','Os dados processados e a configuração do gráfico ficam no documento de saída.','HTML com gráfico Highcharts');
   return end('Gráfico interativo para examinar '+label('chartGoal').toLowerCase()+'.');
  case 'selo-generativo':
   add('Receber a referência que identifica o selo','Um texto ou hash fornece a semente do desenho. Sem uma referência estável, o agente pode gerar um selo específico daquele momento.');
   add('Definir as cores',label('palette')+'. A paleta pode acompanhar o estilo do site ou vir de uma escolha sua.');
   add('Definir o padrão do desenho',guideSetting('pattern',c)[0]==='seed'?'O agente usa a referência do selo para escolher entre cinco padrões visuais.':'Você pediu o padrão '+label('pattern').toLowerCase()+'. Ele é aplicado no lugar do padrão calculado pela referência.');
   add('Gerar o selo e preparar os tamanhos','O agente desenha o selo por código. As versões menores usam menos elementos para que os traços continuem legíveis no cabeçalho.');
   add('Entregar o selo','A entrega é uma página em HTML. Conforme o padrão e o uso, pode incluir exportação em PNG ou uma versão para o cabeçalho em SVG.','HTML do selo · variantes para o site');
   return end('Selo com '+(guideSetting('pattern',c)[0]==='seed'?'padrão definido pela referência':label('pattern').toLowerCase())+' e paleta '+label('palette').toLowerCase()+', reproduzível ao reutilizar a mesma referência e configuração.');
  case 'image-prompt-json':
   add('Descrever o produto e a cena','Na primeira rodada você informa o assunto, a marca quando aplicável, a aparência, os elementos de apoio e o clima da cena.');
   add('Escolher composição e ação','Na segunda rodada, definir o que se move, o que ganha destaque e como os elementos aparecem no enquadramento.');
   add('Definir luz, cores e formato','Na terceira rodada, completar iluminação, paleta e especificações técnicas, incluindo a proporção da imagem.');
   add('Conferir o resumo da entrevista','O agente apresenta suas escolhas juntas. Você pode corrigir os detalhes antes de aprovar a geração do JSON.');
   add('Receber o prompt e ajustar se necessário','Depois da aprovação, você recebe o JSON formatado. Pode solicitar uma variação, mudar a proporção ou ajustar um campo.','Prompt de imagem em JSON');
   return end('Instruções prontas para usar no gerador de imagens, com a composição que você aprovou.');
  case 'agents-help':
   add('Escolher o que quer entender','O menu parte da sua intenção, como documentar um sistema, planejar uma ideia, corrigir um problema ou descobrir a função de um agente.');
   add('Conhecer o papel da equipe','O guia explica, com exemplos e analogias, o que os especialistas relevantes fazem e em que momento participam.');
   add('Identificar o comando para seguir','Você recebe a sequência sugerida e o comando de entrada correspondente ao objetivo, para decidir qual trabalho abrir.');
   return end('Orientação na conversa sobre qual agente chamar e como iniciar o percurso indicado.');
 }
}
function flowPreview(...args){return journeyGuide(...args)}
function specialModeText(path,auto){
 if(path==='site')return auto?'O Automático prepara o site completo para quem está chegando à equipe, em estilo técnico.':'No Assistido, você escolhe o público e o estilo e aprova o plano de páginas.';
 return auto?'Você confirma no início os padrões da migração. As decisões automáticas ficam registradas.':'Você revisa as decisões entre as etapas da migração.';
}
function setRouteWarning(node,path){
 if(node.dataset.route===path)return;
 node.dataset.route=path;
 if(path==='quick')node.replaceChildren(h('strong','Quando o Expresso se aplica. '),specialistRoutes.quick.warning);
 else node.replaceChildren(...expressNotice().childNodes);
}
let mcpDraftContext=null;
const mcpRunIntake=new WeakMap();
function reportMcpDraft(draft,draftState,session){
 return desktop['mcp-route-receipt']({id:draft.id,project:draft.key,draftState,session}).catch(()=>false);
}
function discardMcpDraft(){
 const draft=mcpDraftContext;mcpDraftContext=null;
 if(draft)void reportMcpDraft(draft,'cancel');
}
function mcpIntakeValues(run,question,fields,draft){
 const intake=mcpRunIntake.get(run);
 if(!intake?.text||question.type!=='question')return draft;
 const clean=label=>String(label||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const requested=label=>intake.kind==='bug'?
  /^(o que aconteceu|o que deu errado|descreva (o )?(bug|erro|defeito|problema)|relato (do )?(bug|erro|defeito))\b/.test(clean(label)):
  /^(qual (a )?funcao|qual funcionalidade|qual recurso|descreva (a )?(funcao|funcionalidade|feature)|o que (voce )?quer (adicionar|implementar))\b/.test(clean(label));
 const matches=fields.filter(f=>requested(f.label)&&!f.approval&&!f.options);
 if(matches.length!==1||String(draft[matches[0].id]||'').trim())return draft;
 const key=matches[0].id;
 if(!intake.question)intake.question=question;
 if(intake.question!==question)return draft;
 intake.values??={...draft,[key]:intake.text};
 info('Rascunho de um agente externo via MCP. Confira e edite o texto abaixo antes de enviar ao Reversa.');
 return intake.values;
}
function routeGuide(initial='docs',parent=content,available=null,queue=false){
 if(!available){const viewer=flowPreview(parent,initial);const p=active(),mode=flowKinds.indexOf(initial),run=p.specialRun;
  const selection=run?.kind===initial?{...run.preferences,path:run.path,mode:run.mode}:p.questionRun?.kind===initial?p.questionRun:p.flowRequests?.[mode];
  viewer.select(initial,selection||{});return}
 const p=active(),slot=queue?'queueChooser':'workChooser',guide=p[slot]??={};
 const home=!queue,allowedKinds=projectFlowIds.filter(id=>available.includes(id)).map(id=>flowKinds[id]);
 const kinds=queue&&allowedKinds.includes('extra')?projectFlowIds.map(id=>flowKinds[id]).filter(key=>allowedKinds.includes(key)||extraSections.some(group=>group[2]===key)):allowedKinds;
 const selectablePaths=key=>flowOptions(key).filter(([path])=>allowedKinds.includes(key)||familyByPath.has(path));
 let kind=kinds.includes(guide.kind)?guide.kind:kinds[0],preview;
 const controls=h('div',undefined,'flow-picker'),tabs=h('div',undefined,home?'project-actions':'flow-tabs');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label',available?'Escolher fluxo':'Consultar um fluxo');
 const config=h('div',undefined,'flow-settings'),description=h('p',undefined,'rr-minor'),notice=h('p',undefined,'rr-minor'),action=h('div');
 const mcpContext=h('div',undefined,'request-editor');mcpContext.hidden=true;
 const eligibility=expressNotice();eligibility.id='rr-express-'+slot;
 if(home)projectActions(tabs,p,key=>{
  if(key==='extra'){guide.more=true;guide.family=null;guide.picked=false;show('Projeto');return}
  kind=key;guide.kind=key;guide.picked=true;guide.step=null;refresh();preview?.select(kind,pref());save();
  config.querySelector('input:checked,select,textarea')?.focus({preventScroll:true});
 });
 else for(const key of kinds){
  const b=btn(tabs,flowNames[key],()=>{kind=key;guide.kind=key;normalizeQueueChoice(key);guide.picked=true;guide.step=null;refresh();save()},'rr-choice');
  b.dataset.kind=key;
 }
 controls.append(tabs,config,mcpContext,eligibility,description);
 parent.append(controls,notice,action);
 if(home)preview=flowPreview(parent,guide.picked?kind:flowOrder[0]);
 function menu(label,entries,current,onChange,rebuild=false){
  const wrap=h('label',undefined,'rr-label'),sel=h('select');
  wrap.append(h('span',label),sel);sel.setAttribute('aria-label',label);
  for(const [value,name] of entries){const o=h('option',name);o.value=value;sel.append(o)}
  sel.value=current;sel.onchange=()=>{onChange(sel.value);guide.step=null;if(rebuild){refresh();config.querySelector('select')?.focus({preventScroll:true})}else render();preview?.select(kind,pref());save()};config.append(wrap);
 }
 function pref(){
  const preferences=guide.choices??={};
  return preferences[kind]??={mode:p.engine.questionOptions?.[kind]?.mode==='auto'?'auto':'guided',route:'completo',control:p.bugControl||'gated'};
 }
 function normalizeQueueChoice(requested){
  const path=pathFor(kind,pref()),owner=flowCategory(kind,path);
  const category=requested||(kinds.includes(owner)?owner:kinds[0]);
  if(allowedKinds.includes(kind)&&category===owner)return;
  const target=selectablePaths(category)[0][0];
  kind=familyByPath.has(target)?'extra':category;guide.kind=kind;pref().path=target;
 }
 function refresh(){
  config.replaceChildren();const choice=pref(),path=pathFor(kind,choice),special=specialistRoutes[path];
  const category=flowCategory(kind,path),options=selectablePaths(category),family=familyForMenu(path);
  if(!home)for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.kind===category));
  function selectPath(v){
   kind=familyByPath.has(v)?'extra':category;guide.kind=kind;pref().path=v;
   if(home){guide.more=flowCategory(kind,v)==='extra';guide.family=familyForMenu(v)?.[1][0][0]||null}
  }
  if(options.length>1&&!(home&&category==='extra'))menu(branchLabels[category],options,family?family[1][0][0]:path,selectPath,true);
  if(!home&&family)menu('Etapa de '+family[0].toLocaleLowerCase('pt-BR'),family[1],path,selectPath,true);
  if(special){if(special.modes)menu('Modo de acompanhamento',[['guided','Assistido'],['auto','Automático']],choice.mode,v=>choice.mode=v)}
  else if(kind==='bug'){
   // A triagem oferece as rotas depois de ler o relato.
   menu('Modo de acompanhamento',Object.entries(bugControls).map(([id,[name]])=>[id,name]),choice.control,v=>choice.control=v);
  }else if(home)paceCards(config,kind,choice,flowCopy[kind].slice(1),()=>{guide.step=null;refresh();preview?.select(kind,pref())});
  else menu('Modo de acompanhamento',[['guided',paceNames[0]],['auto',paceNames[1]]],choice.mode,v=>choice.mode=v,true);
  if(kind==='feature'&&!special&&choice.mode==='auto')menu('Entrevista da fila',[['ask','Conferir as opções'],['defaults','Usar os padrões']],choice.defaults?'defaults':'ask',v=>choice.defaults=v==='defaults',true);
  render();
 }
 function render(){
  const picking=!!available&&!queue&&!guide.picked;
  if(available&&!queue){
   tabs.hidden=!picking;title.textContent=picking?'O que você quer fazer?':kind==='extra'?specialName(kind,pathFor(kind,pref())):flowNames[kind];
   const last=parent.querySelector(':scope > .last-delivery');
   if(last)last.hidden=!picking;
   const selectedPath=pathFor(kind,pref()),selectedFamily=familyForMenu(selectedPath);
   intro.textContent=picking?'':kind==='extra'?(selectedFamily?selectedFamily[0]+' · ':'')+specialistRoutes[selectedPath].about:flowCopy[kind]?.[0]||specialistRoutes[selectedPath].about;controls.classList.toggle('home-picking',picking);
   el('rs-back-flows').hidden=picking;
  }
  const choice=pref(),path=pathFor(kind,choice),special=specialistRoutes[path],mode=flowKinds.indexOf(kind),alt=kind==='bug'?choice.route==='expresso':choice.mode==='auto';
  const busy=workBusy(p);
  const current=busy?currentWork(p):null;
  const sameWork=current?.mode===mode&&(current.path||pathFor(kind,{}))===path;
  const waiting=!sameWork&&(p.engine.queue.some(item=>{
   const work=queueInfo(p,item);return work.mode===mode&&(work.path||pathFor(kind,{}))===path;
  })||p.pending===mode&&selectedPath(p,mode)===path);
  const existing=busy&&(waiting||sameWork);
  config.hidden=picking;
  if(home&&mcpDraftContext&&(mcpDraftContext.project!==p||picking||mcpDraftContext.kind!==kind||path!=='standard'||kind==='feature'&&choice.mode!=='guided'))discardMcpDraft();
  const handoff=home&&!picking&&mcpDraftContext;
  mcpContext.replaceChildren();mcpContext.hidden=!(handoff?.text&&handoff.kind===kind&&path==='standard');
  if(!mcpContext.hidden){
   const label=h('label',undefined,'rr-label'), box=h('textarea');
   label.append(h('span','Contexto do pedido MCP'),box);box.readOnly=true;box.rows=4;box.value=handoff.text;
   mcpContext.append(label,h('p','Contexto recebido de um agente externo. Ao iniciar, ele vai para o relato editável e só segue ao Reversa se você enviar a resposta.','rr-minor'));
  }
  setRouteWarning(eligibility,path);
  eligibility.hidden=config.hidden||!(path==='quick'||kind==='bug'&&!special&&alt);
  if(kind==='bug'&&!special||path==='quick'){
   const routeSelect=config.querySelector(path==='quick'?'select':'select[aria-label="Tipo de correção"]');
   if(eligibility.hidden)routeSelect?.removeAttribute('aria-describedby');else routeSelect?.setAttribute('aria-describedby',eligibility.id);
  }
  description.textContent=special?special.about+(special.modes?' '+specialModeText(path,choice.mode==='auto'):path==='improve'?' '+qualityHelp[choice.qualityControl||'gated']:''):kind==='bug'?'A triagem do relato indica quando o Expresso está disponível. '+bugControls[choice.control][1]:flowCopy[kind][alt?2:1];
  description.hidden=config.hidden||kind==='custom'||(home&&kind!=='bug'&&!special)||(['brainstorm','extra'].includes(kind)&&home);
  if(available){
   notice.textContent=existing?(waiting?'Esse pedido já está guardado neste projeto.':'Este fluxo já tem uma sessão aberta.'):(needsCoverage(mode,path)&&!complete(p)?'O pedido fica guardado até que toda a documentação do projeto esteja pronta.':'');
   notice.hidden=picking||!notice.textContent;action.hidden=picking;
   const enqueue=queue||(busy&&!existing);
   const cta=existing?(waiting?'Ver pedido em Tarefas':'Acompanhar tarefa atual'):enqueue?'Guardar pedido':'Iniciar '+(special?specialName(kind,path):flowNames[kind]).toLocaleLowerCase('pt-BR');
   const custom=kind==='custom',review=path==='reviewer';
   action.replaceChildren();
   const submit=btn(action,custom?'Enviar pedido':review?'Iniciar revisão':cta,()=>{
    if(!workAvailable(p))return;
    if(existing){show(waiting?'Tarefas':'Sessão');return}
    const selected=special?{kind,path,...(special.modes?{mode:choice.mode}:{})}:kind==='bug'?{kind,route:choice.route,control:choice.control}:{kind,mode:choice.mode};
    if(custom){
     if(!guide.draft?.trim()||window.reversaAnswerHelp.active(config))return;
     selected.prompt=guide.draft;
    }
    if(review&&p.reviewTarget)selected.reviewTarget={...p.reviewTarget};
    const initialValues=initialSelection(kind,choice);
    for(const key of activeGuideFields(kind,path,choice))if(initialValues[key]!=null)selected[key]=initialValues[key];
    if(path==='improve')selected.qualityControl=choice.qualityControl||'gated';
    if(!special&&kind==='feature'&&choice.mode==='auto')selected.defaults=!!choice.defaults;
    if(enqueue){
     if((p.purpose===0||p.purpose===1)&&p.pending==null&&needsCoverage(mode,path)&&!complete(p)){
      p.pending=mode;(p.flowRequests??={})[mode]=selected;
     }else p.engine.queue.push({mode,path,command:special?.agent,name:special?specialName(kind,path):flowNames[kind],request:selected});
     show('Sessão');return;
    }
    if(home&&p.preparing){
     const saved=p.flowRequests?.[mode]||p.questionRun;
     if(p.purpose===mode&&saved&&Object.entries(selected).every(([key,value])=>saved[key]===value)){show('Sessão');return}
     leavePreparation(p);
    }
    const mcpDraft=handoff===mcpDraftContext&&handoff?.kind===kind&&path==='standard'?handoff:null;
    if(mcpDraft&&!p.engine.defaultModel){note('Escolha o modelo deste projeto','Escolha um modelo antes de iniciar este pedido.');return}
    if(mcpDraft){mcpDraftContext=null;void reportMcpDraft(mcpDraft,'starting');}
    (p.flowRequests??={})[mode]=selected;
    if(kind==='bug')p.bugControl=choice.control;
    if(!queue&&!p.stage){p.preparing=true;p.beforePreparation=p.questionRun||null;guide.picked=false;guide.more=false}
    start(mode,null,mcpDraft);
   },'rr-primary');
   if(!picking&&custom)requestEditor(p,guide,config,submit);
   if(!picking&&review){
    intro.textContent='Confira o que está documentado e o que ainda precisa de confirmação.';
    const target=p.reviewTarget;
    const available=desktop?!!target:complete(p);
    const level={essencial:'Essencial',completo:'Completo',detalhado:'Detalhado'}[target?.level];
    notice.hidden=false;
    notice.textContent=available?(level?'Documentação do projeto · Nível '+level:'A revisão usa a documentação atual do projeto.'):'Use Documentar o app para gerar a documentação antes de revisá-la.';
    if(level==='Essencial')description.textContent='O Revisor procura contradições e lacunas na documentação. No nível Essencial, a revisão é local.';
    submit.disabled=!available;
   }
  }
 }
 if(queue)normalizeQueueChoice();
 refresh();
 if(home&&guide.picked)preview.select(kind,pref());
}
function requestEditor(p,guide,config,submit){
 const editor=h('div',undefined,'request-editor'),label=h('label',undefined,'rr-label'),input=h('textarea');
 input.rows=6;
 input.placeholder='Exemplo: confira se as regras de agendamento estão de acordo com a documentação. Mostre as diferenças antes de alterar algo.';
 input.value=guide.draft||'';
 label.append(h('span','Seu pedido'),input);
 editor.append(label);config.append(editor);
 const ready=()=>active()===p&&input.isConnected&&!workBusy(p);
 const update=()=>{submit.disabled=!input.value.trim()||window.reversaAnswerHelp.active(editor)};
 input.oninput=()=>{guide.draft=input.value;update();save()};
 if(desktop)window.reversaAnswerHelp.mount({
  draftOwner:guide,desktop,h,btn,icon,input,ready,update,
  request:{mode:'compose',project:projectKey(p),caption:'Seu pedido',model:p.engine.defaultModel}
 });
 update();refreshIcons();
}
function displayNativeStep(key){
 const [agent,name,explain,artifact]=routeSteps[key];
 pageHead(name,explain);note('O que conferir nesta etapa',artifact);info('Simulação · /'+agent);
}
function writeDoc(p,key,text){if(p.docs[key]!==text){p.docs[key]=text;p.rev++}}
function folder(){return 'ReversaShip/documentacoes/'+encodeURIComponent(s.id)+'/'}
function selectedPath(p,mode){return p.flowRequests?.[mode]?.path||pathFor(flowKinds[mode],{})}
function entryStage(p,mode){
 if(needsCoverage(mode,selectedPath(p,mode))&&!complete(p))return 'gate';
 if(specialistRoutes[selectedPath(p,mode)])return 'specialBrief';
 return mode===1?'discovery':mode===2?'bug':'feature';
}
function specialName(kind,path){return kind==='brainstorm'?flowNames.brainstorm:workPaths[kind].find(([key])=>key===path)[1]}
function projectFeatures(p){
 if(!p.featureBoard){
  const name=p.activeDelivery||p.request;
  p.featureBoard={current:name?{id:1,name,stage:p.activeDelivery?'done':'requirements'}:null,paused:[],nextId:name?2:1};
 }
 return p.featureBoard;
}
function activateFeature(p,item){
 const board=projectFeatures(p);board.current=item;p.request=item.name;
 if(item.stage==='done')p.activeDelivery=item.name;else delete p.activeDelivery;
}
function returnToProject(p){
 leavePreparation(p);if(p.workChooser){p.workChooser.more=false;p.workChooser.picked=false}show('Projeto');
}
function prepareRoute(p,kind,path='standard'){
 if(!workAvailable(p))return;
 const mode=flowKinds.indexOf(kind);leavePreparation(p);p.preparing=true;
 (p.flowRequests??={})[mode]={kind,path,mode:'guided'};start(mode);
}
function pricingInputs(p){
 const book=p.pricingBook??={sizes:{},estimates:{}},board=projectFeatures(p);
 const functions=[board.current,...board.paused].filter(item=>item&&['planned','done'].includes(item.stage));
 return {book,functions};
}
function missingInput(p,message,label,kind,path){
 note('O que falta neste projeto',message);if(label)primary(label,()=>prepareRoute(p,kind,path));
 secondary('Voltar ao projeto',()=>returnToProject(p));
}
function openSiteSetup(p){
 if(!workAvailable(p))return;
 if(journal(p).some(t=>t.path==='site'&&canStartTask(t))||orderedQueue(p).some(item=>item.mode===1&&item.path==='site')){show('Tarefas');return}
 if(p.preparing)leavePreparation(p);
 if(p.stage==='done'){parkPending(p);p.stage=null}
 const menu=p.workChooser??={};Object.assign(menu,{kind:'docs',picked:true,more:false});
 const choices=menu.choices??={};choices.docs={...choices.docs,path:'site',mode:choices.docs?.mode||'guided'};
 show('Projeto');
}
const siteRoles=[['reversa-docs-mapper','Mapas do projeto'],['reversa-docs-analyst','Indicadores e histórico'],['reversa-docs-storyteller','Páginas e glossário'],['reversa-docs-publisher','Índice e navegação']];
function siteSetupMenu(p,request){
 if(request.siteAction)return false;
 if(!p.siteRev&&Object.keys(p.docs).length)return false;
 const setOption=(action,target='')=>{request.siteAction=action;request.siteTarget=target;show('Sessão')};
 if(!p.siteRev){
  note('Nenhuma fonte documentada','Você pode documentar o projeto primeiro ou gerar um índice mínimo.');
  primary('Documentar projeto primeiro',()=>{p.preparing=true;p.flowRequests[1]={kind:'docs',mode:'guided'};p.stage='discovery';show('Sessão')});
  secondary('Gerar somente o índice mínimo',()=>setOption('minimal'));return true;
 }
 note('Já existe um site neste projeto','Escolha o que deseja manter ou atualizar.');
  const action=select('O que fazer com o site?',[['','Escolha uma opção'],['keep','Manter tudo'],['all','Regenerar tudo'],['agent','Regenerar a parte de um especialista'],['page','Regenerar uma página'],['interview','Refazer a entrevista'],['other','Descrever outro pedido']],request.siteDraft?.action||'',()=>adjust(true));
 const target=select('Qual parte atualizar?',[],'',()=>persist()),other=field('Descreva o pedido para o Reversa','textarea');other.dataset.question='1';other.value=request.siteDraft?.text||'';
 const go=primary('Continuar',()=>{
  if(action.value==='keep'){leavePreparation(p);p.siteSection=null;show('Site');return}
  if(action.value==='other'){info('Pedido guardado para o Reversa: '+other.value.trim()+'. A interpretação desse pedido depende da integração.');return}
  setOption(action.value,target.value);
 });
 function persist(changed=true){request.siteDraft={action:action.value,target:target.value,text:other.value};go.disabled=!action.value||(!target.parentElement.hidden&&!target.value)||(action.value==='other'&&!other.value.trim());if(changed)save()}
 function adjust(changed){
  const choices=action.value==='agent'?siteRoles:[['@index','Índice do site'],...Object.keys(p.sitePages||{}).map(k=>[k,k])];
  const was=request.siteDraft?.action===action.value?request.siteDraft.target:'';
  target.replaceChildren();for(const [id,label] of [['','Escolha uma opção'],...choices]){const opt=h('option',label);opt.value=id;target.append(opt)}
  target.value=was||'';target.parentElement.hidden=!['page','agent'].includes(action.value);other.parentElement.hidden=action.value!=='other';
  persist(changed);
 }
 other.oninput=persist;adjust(false);return true;
}
function prepareSpecial(p){
 const kind=flowKinds[p.purpose],path=selectedPath(p,p.purpose),route=specialistRoutes[path],request=p.flowRequests?.[p.purpose]||{};
 const drafts=p.specialDrafts??={},draft=drafts[path]??={};
 pageHead(specialName(kind,path),route.about);
 if(path==='site'&&siteSetupMenu(p,request))return;
 if(path==='resume'){
  const board=projectFeatures(p);
  if(!board.current||!board.paused.length){note('Nenhuma função disponível para retomar',board.current?'O projeto tem uma função ativa e nenhuma função pausada registrada no esboço.':'O esboço ainda não tem uma função ativa registrada neste projeto.');primary('Voltar ao projeto',()=>returnToProject(p));return}
 }
 if((path==='sync'||path==='amend')&&!p.activeDelivery){
  note('Aguardando uma entrega','Esta opção exige uma função ativa com a implementação e o impacto registrados.');primary('Voltar ao projeto',()=>returnToProject(p));return;
 }
 if(path==='extract-soul'&&!p.scoutDone&&!complete(p)){missingInput(p,'O Scout precisa registrar o inventário do projeto antes da síntese.','Documentar projeto','docs','standard');return}
 if(path==='debugger-debate'&&!p.bugReport&&!p.workDivisions?.some(group=>group.jobs?.length)){missingInput(p,'O debate precisa de um defeito registrado para comparar as hipóteses.','Registrar um defeito','bug','standard');return}
 let priceFeature;
 if(path.startsWith('pricing')){
  const {book,functions}=pricingInputs(p);
  if(path==='pricing-product'&&!['product','both'].includes(book.track)){missingInput(p,'Para simular os preços do app, primeiro escolha como ele será vendido.','Escolher como cobrar','extra','pricing-advisor');return}
  if(['pricing-estimate','pricing-product'].includes(path)&&!book.profile){missingInput(p,'Ainda falta o perfil de cobrança deste projeto.','Definir perfil de cobrança','extra','pricing-profile');return}
  if(['pricing-estimate','pricing-size'].includes(path)){
   const items=functions.filter(item=>path==='pricing-size'||book.sizes[item.id]);
   if(!items.length){const needsPlan=!functions.length;missingInput(p,needsPlan?'É preciso ter uma função com requisitos, plano e lista de tarefas.':'Nenhuma função planejada foi dimensionada neste projeto.',needsPlan?'Planejar uma função':'Dimensionar uma função',needsPlan?'feature':'extra',needsPlan?'standard':'pricing-size');return}
   priceFeature=select('Função que será avaliada',items.map(item=>[String(item.id),item.name]),String(request.priceFeature||items[0].id),id=>{request.priceFeature=id;delete request.replacePrice;show('Sessão')});
  }
  const featureId=priceFeature?.value;
  const existing=({'pricing-profile':book.profile,'pricing-advisor':book.track,'pricing-product':book.product,'pricing-size':book.sizes[featureId],'pricing-estimate':book.estimates[featureId]})[path];
  if(existing&&!request.replacePrice){
   note('Já existe um resultado','Você pode conservar o registro deste projeto ou fazer uma nova avaliação.');
   primary('Manter o resultado atual',()=>returnToProject(p));secondary('Refazer a avaliação',()=>{request.replacePrice=true;show('Sessão')});return
  }
 }
 if(path==='extract-soul'&&p.soulDocument&&!request.newVersion){
  note('Já existe uma síntese',p.soulDocument);primary('Manter a síntese atual',()=>returnToProject(p));secondary('Gerar nova versão',()=>{request.newVersion=true;show('Sessão')});return;
 }
 function edit(label,value=''){
  const x=field(label,'textarea');x.dataset.question='1';x.value=draft[label]??value;
  x.oninput=()=>{draft[label]=x.value;save()};return x;
 }
 function option(label,values){
  const key=Object.keys(guideOptions).find(k=>guideOptions[k][0]===label);
  const wanted=draft[label]||request[key],x=select(label,values,values.some(([id])=>id===wanted)?wanted:values[0][0],v=>{draft[label]=v;save()});return x;
 }
 let brief,source,depth,style,siteScope,siteStyle,fileChoice,quickArea,quickCheck,quickScope,exampleOnly=false;
 if(path==='n8n'){
  const input=field('Arquivo JSON exportado do n8n');input.type='file';input.accept='.json,application/json';
  const message=h('p',draft.workflow?'Fluxo selecionado · '+draft.workflow.name:'Selecione uma exportação ou use o exemplo.','rr-minor');message.setAttribute('aria-live','polite');content.append(message);
  let readId=0;
  input.onchange=async()=>{
   const id=++readId,file=input.files[0];delete draft.workflow;save();if(!file)return;
   try{
    const json=JSON.parse(await file.text());if(id!==readId)return;
    if(typeof json.name!=='string'||!json.name.trim()||!Array.isArray(json.nodes)||!json.nodes.length||!json.connections||typeof json.connections!=='object'||Array.isArray(json.connections))throw Error();
    draft.workflow={name:json.name.trim(),nodes:json.nodes.length};message.textContent=draft.workflow.name+' · '+json.nodes.length+(json.nodes.length===1?' nó':' nós');
   }catch{if(id===readId)message.textContent='Escolha uma exportação válida do n8n com nome, nós e conexões.'}save();
  };
  btn(content,'Usar automação de exemplo',()=>{readId++;input.value='';draft.workflow={name:'Receber e organizar um formulário',nodes:3};message.textContent=draft.workflow.name+' · 3 nós de exemplo';save()});
  fileChoice=input;
 }else if(path!=='resume'&&(path!=='site'||(request.mode!=='auto'||request.siteAction==='interview')&&!['minimal','agent','page'].includes(request.siteAction))){
  brief=edit(route.prompt,path==='site'?(request.reader||'Novo integrante da equipe'):'');
 }
 if(path==='resume')info('O Reversa primeiro consulta as funções pausadas. Você escolhe uma delas quando a lista estiver disponível.');
 if(path==='migration'||path==='rebuild'){
  const hasSpecs=complete(p)||p.parts.some(x=>p.coverage.includes(x));exampleOnly=!hasSpecs;
  const sources=[[hasSpecs?'original':'exemplo',hasSpecs?'Especificações originais do app':'Especificações de demonstração']];
  if(path==='rebuild'&&p.migrationExample)sources.push(['migration','Plano de migração do exemplo']);
  source=option('Fonte das especificações',sources);
  if(sources.some(([key])=>key===request.reconstruction))source.value=request.reconstruction;
  if(exampleOnly)info('A execução no projeto exige especificações extraídas. Aqui você pode percorrer as etapas com uma fonte de demonstração.');
 }
 if(path==='amend'){
  exampleOnly=!p.activeDelivery;
  info(p.activeDelivery?'Função ativa de exemplo · '+p.activeDelivery:'A emenda exige uma função ativa com implementação e impacto registrados. O exemplo usa uma entrega fictícia.');
 }
 if(path==='site'){
  if(!Object.keys(p.docs).length)info('Este projeto ainda não tem documentos. O exemplo pode montar um índice mínimo.');
  if(['minimal','agent','page'].includes(request.siteAction))info(request.siteAction==='minimal'?'O site terá apenas o índice.':'Atualização selecionada · '+(siteRoles.find(([id])=>id===request.siteTarget)?.[1]||request.siteTarget.replace('@index','Índice do site')));
  else if(request.mode==='auto'&&request.siteAction!=='interview')info('Site completo em estilo técnico para quem está chegando à equipe do projeto.');
  else{
  depth=option('Conteúdo do site',guideOptions.scope[1]);
  style=option('Estilo do site',guideOptions.style[1]);
  siteScope=edit('Quais funções ou conteúdos incluir?');siteStyle=edit('Descreva o estilo do site');
  const details=()=>{siteScope.parentElement.hidden=!['Somente funções escolhidas','Outro conteúdo'].includes(depth.value);siteStyle.parentElement.hidden=style.value!=='Outro estilo'};
  depth.addEventListener('change',details);style.addEventListener('change',details);details();
  }
 }
 const settings={};
 for(const key of activeGuideFields(kind,path,request)){
  if(['reader','scope','style','reconstruction','principle'].includes(key)||Object.hasOwn(laterChoices(kind,path,request),key))continue;
  const [label,options]=guideOptions[key];settings[key]=option(label,options);
 }
 if(path==='principles')info(p.demoPrinciples?'O exemplo encontrou princípios já registrados. Você pode propor uma revisão.':'O exemplo vai registrar os primeiros princípios deste projeto.');
 if(path==='migration'&&request.mode==='auto')note('Padrões para confirmar','O Reversa usa o paradigma da tecnologia de destino, segue a estratégia recomendada e registra as decisões automáticas e pendências no relatório da migração.');
 if(path==='quick'||path==='amend'){
  if(path==='quick'){
   quickArea=edit('Onde a mudança entra no app?','A identificar pela documentação');
   quickCheck=edit('Como você vai conferir que funcionou?');
   quickScope=option('Resultado da análise de escopo no exemplo',[['small','Mudança pequena e localizada'],['large','Mais de três módulos ou mais de doze ações'],['existing','Alteração de dados, contrato ou acesso já existente']]);
  }
  const limit=h('details');limit.append(h('summary','Quando seguir pelo ciclo completo?'),h('p',path==='quick'?route.warning:'O ajuste deve pertencer à entrega ativa. Uma nova tela, dependência ou mudança de contrato exige o ciclo completo.'));
  const useFull=()=>{p.flowRequests[p.purpose]={kind:'feature',mode:'guided',subject:brief?.value.trim()||''};p.stage='feature';show('Sessão')};
  btn(limit,'Usar o ciclo completo',useFull);content.append(limit);
  if(quickScope){
   const message=h('p','Esta mudança ultrapassa o limite do Expresso. O ciclo completo mantém o pedido para o planejamento.','express-notice');content.append(message);
   const full=secondary('Preparar pelo ciclo completo',useFull);
   const refresh=()=>{const blocked=quickScope.value!=='small';message.hidden=!blocked;full.hidden=!blocked;const run=actions.querySelector('[data-start-special]');if(run)run.hidden=blocked};
   quickScope.addEventListener('change',refresh);refresh();
  }
 }
 const launch=primary(path==='site'&&request.siteAction==='interview'?'Salvar preferências do site':exampleOnly?'Iniciar com dados de exemplo':'Iniciar simulação',()=>{
  if(brief&&!brief.value.trim()){fieldError(brief);return}
  if(quickScope){if(quickScope.value!=='small')return;if(!quickCheck.value.trim()){fieldError(quickCheck);return}}
  for(const x of [siteScope,siteStyle])if(x&&!x.parentElement.hidden&&!x.value.trim()){fieldError(x);return}
  if(fileChoice&&!draft.workflow){fieldError(fileChoice,'Escolha uma exportação do n8n ou use a automação de exemplo.');return}
  if(needsCoverage(p.purpose,path)&&!complete(p)){p.pending=p.purpose;p.stage='gate';show('Sessão');return}
  const run={kind,path,mode:request.mode||'guided',subject:brief?brief.value.trim():path==='n8n'?draft.workflow.name:path==='resume'?'Retomar uma função pausada':'Novo integrante da equipe',notes:[],index:0,waiting:false};
  if(draft.workflow&&path==='n8n')run.notes.push('Automação · '+draft.workflow.name+' ('+draft.workflow.nodes+(draft.workflow.nodes===1?' nó)':' nós)'));
  if(source)run.notes.push('Fonte · '+source.selectedOptions[0].textContent);
  if(path==='site'&&!['minimal','agent','page'].includes(request.siteAction)){
   p.sitePreferences={audience:run.subject,depth:depth?depth.selectedOptions[0].textContent:'Sistema completo',style:style?style.selectedOptions[0].textContent:'Sóbrio técnico'};
   if(siteScope&&!siteScope.parentElement.hidden)p.sitePreferences.depth+=' · '+siteScope.value.trim();
   if(siteStyle&&!siteStyle.parentElement.hidden)p.sitePreferences.style+=' · '+siteStyle.value.trim();
   run.notes.push('Site · '+(p.sitePreferences?.depth||'Sistema completo')+' · '+(p.sitePreferences?.style||'Sóbrio técnico'));
   if(request.siteAction==='interview'){leavePreparation(p);p.siteSection=null;show('Site');return}
  }
  run.preferences=initialSelection(kind,request);run.visited=[];
  if(quickScope)run.notes.push('Área · '+(quickArea.value.trim()||'A identificar pela documentação'),'Critério de aceite · '+quickCheck.value.trim());
  if(path.startsWith('pricing')){
   const {book,functions}=pricingInputs(p);run.priceFeature=priceFeature?.value||functions[0]?.id;
   if(path==='pricing'){
    run.preferences.priceTrack=book.track;run.skipAdvisor=!!book.track;run.skipProfile=!!book.profile;run.skipProduct=!!book.product;
    run.skipSize=!!book.sizes[run.priceFeature];run.skipEstimate=!!book.estimates[run.priceFeature];
   }
  }
  if(path==='migration')run.noScreens=Array.isArray(p.uiScreens)&&p.uiScreens.length===0;
  for(const [key,input] of Object.entries(settings)){run.preferences[key]=input.value;run.notes.push(guideOptions[key][0]+' · '+input.selectedOptions[0].textContent)}
  if(path==='improve')run.qualityControl=request.qualityControl||'gated';
  if(path==='quick')delete p.activeDelivery;
  p.specialRun=run;p.preparing=false;delete p.beforePreparation;if(p.flowRequests)delete p.flowRequests[p.purpose];
  run.index=plannedSpecialSteps(run)[0]??0;runSpecialStep(p);show('Sessão');scheduleEngines();
 });
 launch.dataset.startSpecial='1';if(quickScope)launch.hidden=quickScope.value!=='small';
}
function runSpecialStep(p){
 const r=p.specialRun,route=specialistRoutes[r.path];r.waiting=false;p.stage=route.keys[r.index];
 (r.visited??=[]).push(r.index);
 const agent=actualAgent(p,p.stage);p.engine.run={agent,model:p.engine.defaultModel,until:Date.now()+4800};
}
function plannedSpecialSteps(r){
 const route=specialistRoutes[r.path],track=r.preferences?.priceTrack;
 return route.keys.map((_,i)=>i).filter(i=>{
  if(r.path==='site'){
   const action=r.preferences?.siteAction,target=r.preferences?.siteTarget;
   if(action==='minimal'||action==='page')return route.steps[i][0]==='reversa-docs-publisher';
   if(action==='agent')return route.steps[i][0]===target;
  }
  if(r.path==='pricing'&&((track==='service'&&i===3)||(track==='product'&&i>=4)))return false;
  if(r.path==='pricing'&&((i===1&&r.skipAdvisor)||(i===2&&r.skipProfile)||(i===3&&r.skipProduct)||(i>=4&&!r.priceFeature)||(i===4&&r.skipSize)||(i===5&&r.skipEstimate)))return false;
  return !(r.path==='migration'&&r.noScreens&&route.steps[i][0]==='reversa-screen-translator');
 });
}
function advanceSpecial(p){
 const r=p.specialRun,route=specialistRoutes[r.path];
 if(r.path.startsWith('pricing')){
  const {book}=pricingInputs(p),agent=route.steps[r.index][0];
  if(agent==='reversa-pricing-advisor'&&r.preferences.priceTrack)book.track=r.preferences.priceTrack;
  if(agent==='reversa-pricing-profile')book.profile=true;
  if(agent==='reversa-pricing-product')book.product=true;
  if(agent==='reversa-pricing-size'&&r.priceFeature)book.sizes[r.priceFeature]=true;
  if(agent==='reversa-pricing-estimate'&&r.priceFeature)book.estimates[r.priceFeature]=true;
 }
 const next=plannedSpecialSteps(r).find(i=>i>r.index);
 if(next!==undefined){r.index=next;runSpecialStep(p);return}
 r.finished=true;r.waiting=false;p.stage='done';p.engine.run=null;
 const name=specialName(r.kind,r.path);let title=name,i=2;while(Object.hasOwn(p.docs,title))title=name+' ('+(i++)+')';
 const visited=r.visited?.length?r.visited:route.steps.map((_,i)=>i);
 const lines=['Percurso simulado · '+name,r.subject,...r.notes,'Etapas percorridas',...visited.map(i=>'• '+route.steps[i][1])];
 if(r.path==='pricing'&&r.preferences.priceTrack!=='product'&&!r.priceFeature){r.needsFeaturePlan=true;lines.push('Próximo passo: planejar uma função antes de dimensionar o serviço.')}
 if(r.path==='extract-soul')p.soulDocument=title;
 if(r.path==='principles')p.demoPrinciples=true;
 if(r.path==='quick'){const board=projectFeatures(p);activateFeature(p,{id:board.nextId++,name:r.subject,stage:'done'})}
 if(r.path==='migration')p.migrationExample=true;
 if(r.path==='site'){
  const action=r.preferences?.siteAction,target=r.preferences?.siteTarget;
  if(action==='page'){if(target!=='@index'&&Object.hasOwn(p.docs,target))p.sitePages[target]=p.docs[target]}
  else if(action==='agent'){
   const section=siteRoles.find(([id])=>id===target)?.[1];
   if(section)p.sitePages[section]='Seção atualizada no exemplo a partir de '+Object.keys(p.docs).length+' documentos.';
  }else p.sitePages=action==='minimal'?{}:{...p.docs};
  p.siteSection=null;
 }
 const division=r.inspectionGroup==null?null:p.workDivisions?.[r.inspectionGroup];
 if(division){lines.push('Defeitos registrados',...division.jobs.map(job=>job.document));division.document=title}
 writeDoc(p,title,lines.join('\n'));r.document=title;
 if(r.path==='site')p.siteRev=p.rev;
}
const stageChoices={
 paradigm:['Qual caminho de tecnologia seguir?',optionsFrom(['Adotar o paradigma do destino','Preservar o paradigma atual','Combinar os dois paradigmas'])],
 legacyRule:['O que fazer com a regra ambígua?',optionsFrom(['Preservar a regra','Retirar a regra','Registrar como pendente'])],
 composition:['Como compor a cena?',optionsFrom(['Destacar o produto isolado','Mostrar o produto em uso','Descrever outra composição'])],
 lighting:['Como iluminar a cena?',optionsFrom(['Luz natural suave','Luz de estúdio','Descrever outra iluminação'])],
 resumeFeature:['Qual função retomar?',[]],
 strategy:['Qual estratégia seguir?',optionsFrom(['Migrar por partes','Substituir de uma vez','Rodar as duas versões em paralelo','Trocar por trás de uma interface estável','Propor outra estratégia'])],
 topology:['Como organizar a nova arquitetura?',optionsFrom(['Preservar a organização','Adotar a organização proposta','Combinar as duas organizações'])],
 workItem:['Qual tarefa do plano executar?',[['foundation','Preparar o componente de base'],['custom','Descrever outra tarefa disponível no plano']]],
 specialist:['Qual oportunidade seguir?',[
  ['reversa-optimize','Evitar a leitura repetida dos mesmos dados'],
  ['reversa-simplify','Concentrar uma regra que aparece em dois lugares'],
  ['custom','Descrever outra oportunidade']
 ]]
};
const decisionEvidence={
 paradigm:'No exemplo, o sistema atual organiza as regras em rotinas. A tecnologia de destino também permite agrupá-las em componentes. O esforço de reconstrução depende dessa decisão.',
 legacyRule:'O exemplo contém uma regra de edição sem origem confirmada na documentação. O Curator marcou essa regra para decisão humana.',
 composition:'A descrição inicial já define o assunto da imagem. O próximo passo é decidir o que recebe destaque e onde acontece a cena.',
 lighting:'A composição está registrada. A iluminação e as cores vão completar a descrição antes da sua revisão.',
 resumeFeature:'A lista contém as funções que foram pausadas neste projeto. A função escolhida passa a ser a ativa.',
 ideaDecision:'Recomendação do exemplo: experimentar a ideia com um grupo pequeno. Isso permite observar uma dificuldade real antes de ampliar o escopo. Outra opção é desenvolver a primeira versão completa, com mais trabalho antes da primeira validação.',
 specialist:'O exemplo encontrou uma leitura repetida no caminho mais usado e uma regra duplicada em duas telas. A primeira tem um teste de referência. A segunda exige conferir se as duas telas têm o mesmo comportamento.',
 strategy:'No exemplo, o módulo pode conviver com a versão atual durante a transição. A troca por partes reduz o tamanho de cada entrega. A troca integral concentra a validação em uma única virada.',
 topology:'No exemplo, regras de negócio e acesso a dados compartilham o mesmo módulo. A proposta do Designer separa essas responsabilidades.',
 migrationUi:'O exemplo tem uma tela de consulta e uma de edição. Na opção híbrida, indique quais manter e quais modernizar.',
 workItem:'No plano de exemplo, o componente de base já pode ser reconstruído. A tela de consulta depende dele.',
 rate:'O modelo de venda foi escolhido. O próximo passo é definir o valor da hora e os critérios de cobrança.',
 prices:'No cenário de exemplo, o custo mensal é de R$ 600 e a meta de renda é de R$ 2.000 por mês. A próxima escolha define de onde vêm os preços para comparação.',
 architecture:'O conjunto de exemplo tem módulos, camadas e dependências. Você pode explorar seu tamanho, suas relações ou percorrê-los numa apresentação.',
 d3:'O exemplo contém grupos e relações entre elementos. Escolha que aspecto deseja visualizar.',
 chartGoal:'O exemplo contém valores por data e por categoria. Escolha a comparação que quer fazer.',
 palette:'O selo vai usar a referência informada na preparação como ponto de partida. A paleta e o padrão definem sua aparência.'
};
function completeDecision(p){delete p.specialRun.answerDraft;delete p.specialRun.decisionDraft;advanceSpecial(p);show('Sessão');scheduleEngines()}
function showStageDecision(p,keys,caption){
 const r=p.specialRun,values=Array.isArray(keys)?keys:[keys];
 const draft=r.answerDraft??={};r.preferences??={};
 if(r.deferred){
  note('Decisão adiada',r.deferred);
  primary('Retomar decisão',()=>{delete r.deferred;delete r.answerDraft;show('Sessão')});return;
 }
 note('O que o Reversa encontrou no exemplo',decisionEvidence[values[0]]||'Compare os dados da etapa antes de decidir.');
 const controls=[];
 for(const key of values){
  const [label,allOptions]=stageChoices[key]||guideOptions[key];
  const options=key==='resumeFeature'?projectFeatures(p).paused.map(item=>[String(item.id),item.name]):key==='migrationUi'?allOptions.filter(([v])=>v!=='none'):allOptions;
  const input=select(label,[['','Escolha uma opção'],...options],draft[key]||'',v=>{draft[key]=v;extraFields();go.disabled=!ready();save()});
  controls.push([key,input]);input.dataset.question='1';
 }
 const comment=field('Detalhes da sua decisão','textarea');comment.dataset.question='1';comment.value=draft.comment||'';
 function needsText(){return controls.some(([key,i])=>['custom','other','another','defer','hybrid','Propor outra estratégia','Combinar as duas organizações','Paleta própria','Descrever outra composição','Descrever outra iluminação'].includes(i.value))}
 function ready(){return controls.every(([,i])=>i.value)&&(!needsText()||comment.value.trim())}
 function extraFields(){
  comment.parentElement.hidden=!needsText();
  const question=controls.some(([key,i])=>i.value==='defer')?'O que falta saber para decidir?':controls.some(([key,i])=>i.value==='hybrid')?'Quais telas preservar e quais modernizar?':'Detalhes da sua decisão';
  comment.setAttribute('aria-label',question);comment.parentElement.firstChild.textContent=question;
 }
 const go=primary(caption,()=>{
  if(!ready())return;
  for(const [key,input] of controls){
   const value=input.value;r.preferences[key]=value;r.notes.push(input.getAttribute('aria-label')+' · '+input.selectedOptions[0].textContent+(needsText()?' · '+comment.value.trim():''));
   if(key==='resumeFeature'){
    const board=projectFeatures(p),index=board.paused.findIndex(item=>String(item.id)===value);
    if(index<0||!board.current){show('Sessão');return}
    const [chosen]=board.paused.splice(index,1);if(board.current.stage!=='done')board.paused.push(board.current);
    activateFeature(p,chosen);r.subject=chosen.name;
   }
   if(key==='specialist'){
    if(value==='custom'){r.refineOpportunity=comment.value.trim();delete r.answerDraft;runSpecialStep(p);show('Sessão');scheduleEngines();return}
    r.agent=value;
   }
   if(key==='ideaDecision'){
    if(value==='explore'){r.index=1;r.round=(r.round||1)+1;delete r.answerDraft;runSpecialStep(p);show('Sessão');scheduleEngines();return}
    if(value==='defer'||value==='other'){r.deferred=comment.value.trim();delete r.answerDraft;show('Sessão');return}
   }
  }
  completeDecision(p);
 });
 comment.oninput=()=>{draft.comment=comment.value;go.disabled=!ready();save()};extraFields();go.disabled=!ready();
 if(r.refineOpportunity){
  note('Oportunidade que você pediu para investigar',r.refineOpportunity);
  const choice=select('Especialista para essa oportunidade',[['','Escolha uma opção'],...qualityOptions],draft.customAgent||'',v=>{draft.customAgent=v;save()});choice.dataset.question='1';
  secondary('Encaminhar essa oportunidade',()=>{if(!choice.value){fieldError(choice);return}r.agent=choice.value;r.notes.push('Oportunidade escolhida · '+r.refineOpportunity+' · '+choice.selectedOptions[0].textContent);completeDecision(p)});
 }
}
function choosePriceModels(p){
 const r=p.specialRun,draft=r.answerDraft??={},selected=new Set(draft.models||[]);
 r.preferences??={};
 note('Modelos de venda no exemplo','O app pode ser oferecido como produto e também receber funções por encomenda. Selecione os modelos que quer comparar. O Reversa usa essa escolha para determinar as trilhas de preço.');
 const form=h('div');content.append(form);
 for(const [key,label,reason] of priceModels){
  const row=h('label',undefined,'trace-check'),input=h('input');input.type='checkbox';input.checked=selected.has(key);
  input.onchange=()=>{if(input.checked)selected.add(key);else selected.delete(key);draft.models=[...selected];go.disabled=!selected.size;save()};
  row.append(input,h('span',label+' · '+reason));form.append(row);
 }
 const go=primary('Confirmar modelos',()=>{
  if(!selected.size)return;const service=selected.has('service'),product=[...selected].some(id=>id!=='service');
  r.preferences.priceTrack=product?(service?'both':'product'):'service';
  r.notes.push('Modelos escolhidos · '+priceModels.filter(([id])=>selected.has(id)).map(([,label])=>label).join(', '));completeDecision(p);
 });go.disabled=!selected.size;
}
function showSpecialStep(p){
 const r=p.specialRun,route=specialistRoutes[r.path],step=route.steps[r.index];
 pageHead(step[1],step[2]);note(specialName(r.kind,r.path),r.subject);
 info('Resultado desta etapa · '+step[3]);
 if(!r.waiting)return;
 info(projectAnswerMode(p)==='file'?'Esta decisão define o próximo passo. As dúvidas que puderem esperar ficam para o final.':'Esta etapa aguarda sua decisão.');
 if(step[5]==='models'){choosePriceModels(p);return}
 if(step[5]){showStageDecision(p,step[5],step[4]);return}
 if(r.path==='inspect'&&r.index===2){
  const candidates=[
   ['Alteração perdida ao reabrir a tela','Que informação precisa continuar salva depois de reabrir a tela?'],
   ['Envio duplicado ao tentar novamente','Como identificar que a primeira tentativa já foi recebida?']
  ];
  info('Defeitos fictícios para explorar a inspeção. Cada item escolhido terá seu próprio registro em Tarefas.');
  note('Evidências do exemplo','Ao reabrir a tela, o valor salvo voltou ao anterior. Ao repetir o envio, surgiram dois registros para a mesma ação.');
  const draft=r.answerDraft??={};
  const choose=select('O que fazer com os achados?',[['','Escolha uma opção'],...guideOptions.inspection[1]],draft.inspection||'',v=>{draft.inspection=v;update();save()});
  const form=h('div');
  candidates.forEach(([name],i)=>{
   const label=h('label',undefined,'trace-check'),box=h('input');box.type='checkbox';
   box.checked=!!r.findings?.[i];box.onchange=()=>{(r.findings??={})[i]=box.checked;update();save()};
   label.append(box,h('span',name));form.append(label);
   const priority=h('select');priority.setAttribute('aria-label','Prioridade de '+name);
   for(const value of ['',...bugPriorities]){const opt=h('option',value||'Sem prioridade definida');opt.value=value;priority.append(opt)}
   priority.value=r.priorities?.[name]||'';priority.hidden=!box.checked;
   box.addEventListener('change',()=>{priority.hidden=!box.checked});
   priority.onchange=()=>{(r.priorities??={})[name]=priority.value;save()};form.append(priority);
  });
  content.append(form);
  const comment=field('Como tratar os achados?','textarea');comment.dataset.question='1';comment.value=draft.comment||'';comment.oninput=()=>{draft.comment=comment.value;update();save()};
  function update(){
   form.hidden=choose.value!=='some';comment.parentElement.hidden=choose.value!=='other';
   go.disabled=!choose.value||(choose.value==='some'&&!candidates.some((_,i)=>r.findings?.[i]))||(choose.value==='other'&&!comment.value.trim());
  }
  const go=primary(step[4],()=>{
   const selected=candidates.filter((_,i)=>choose.value==='all'||choose.value==='some'&&r.findings?.[i]);
   if(choose.value==='other')r.notes.push('Decisão sobre os achados · '+comment.value.trim());
   if(selected.length&&r.inspectionGroup==null){
    const groups=p.workDivisions??=[];r.inspectionGroup=groups.length;
    const jobs=selected.map(([name,question],i)=>{
     const document='Defeito '+(groups.length+1)+'.'+(i+1)+' · '+name;
     writeDoc(p,document,'Defeito simulado · '+r.subject+'\n\n'+name+'\n\n'+question);
     return {name,question,document,priority:r.priorities?.[name]||null};
    });
    groups.push({at:Date.now(),from:flowLabel(2,'inspect'),subject:r.subject,jobs});
   }
   completeDecision(p);
  });update();return;
 }
 if(r.path==='interface')note('Trabalho de interface escolhido',guideSetting('design',r.preferences||{})[1]);
 if(r.path==='image-prompt-json'||r.path==='migration'||r.path==='idea'||r.path==='site'||r.path==='improve'){
  const summary=r.notes.slice(-3);
  if(summary.length)note('Decisões desta execução',summary.join(' · '));
 }
 if(r.path==='idea'&&r.round>1)info('Rodada de alternativas '+r.round+'.');
 primary(step[4],()=>completeDecision(p));
 if(['migration','improve','site','image-prompt-json'].includes(r.path)){
  const draft=r.answerDraft??={};
  if(draft.adjusting){
   const input=field('O que deve ser revisto?','textarea');input.dataset.question='1';input.value=draft.adjustment||'';
   input.oninput=()=>{draft.adjustment=input.value;save()};
   secondary('Enviar ajuste da etapa',()=>{if(!input.value.trim()){fieldError(input);return}r.notes.push('Ajuste solicitado · '+input.value.trim());delete r.answerDraft;runSpecialStep(p);show('Sessão');scheduleEngines()});
  }else secondary('Pedir ajuste desta etapa',()=>{draft.adjusting=true;show('Sessão')});
 }
}

function start(mode,finding=null,mcpDraft){const p=active();
 if(!workAvailable(p))return;
 if(mode===0){show('Criar');return}
 if(p.stage==='done'&&p.pending!==mode)parkPending(p);
 p.activeFinding=finding;const opts=p.flowRequests?.[mode]||{};startJourney(p,flowKinds[mode],pathFor(flowKinds[mode],opts),opts,undefined,undefined,mcpDraft);
}
let creatingFolder=false;
async function startNew(name,path=projectList.join(defaultProjectFolder,name),folderKey,allowCode=true){
 const ref=s.pendingCreation,source=ref&&s.projects[ref.project],origin=source&&jTask(source,ref.task);
 if(ref&&(!origin||!canStartTask(origin)||workBusy(source))){if(source){s.id=ref.project;show(workBusy(source)?'Sessão':'Tarefas')}return}
 let i=1;while(s.projects['novo-'+i])i++;
 const id='novo-'+i,owner=s.id,mode=s.creationGuide?.choices?.new?.mode||'guided';
 const p=project(name,path,'local');if(folderKey)p.folderKey=folderKey;p.purpose=0;
 if(desktop){
  const registered=await desktop.register({key:id,folder:path,name,create:true,allowCode});
  p.path=registered.folder;
 }
 const here=s.page==='Criar'&&s.id===owner;
 s.projects[id]=p;
 if(here){
  delete s.formDrafts.Novo;delete s.formDrafts.Criar;delete s.creationGuide;
  delete s.pendingCreation;s.id=id;
 }
 if(!desktop&&path.toLowerCase().startsWith(defaultProjectFolder.toLowerCase()+'\\'))runFolderScan();
 p.engine.questionOptions={new:{mode}};
 let options=p.engine.questionOptions.new,record;
 if(origin){
  record={id:jId(p),type:'Tarefa do Reversa',name:origin.name,kind:'new',path:'greenfield',at:Date.now(),fromProject:ref.project,fromTask:ref.task};
  record.status='Pendente';journal(p).push(record);options={...options,subject:ref.subject};
 }
 if(desktop){
  if(!record){
   record={id:jId(p),source:'session',type:'Fluxo iniciado por você',name:journeyLabel('new','greenfield'),
    kind:'new',path:'greenfield',status:'Pendente',at:Date.now()};
   journal(p).push(record);
  }
  record.source='session';record.launchOptions=options;
  p.pendingProjectCreation={options,record:record.id};
  if(here)show('Projeto');else draw();
  save();
  if(!here)return;
  try{
   await bindProject(p,{registered:true});
   if(active()!==p||s.page!=='Projeto')return;
   const result=await offerGithub(p,true);
   if(result==='link'||s.id!==id)return;
  }catch(error){
   if(active()===p)note('Projeto criado · trabalho pendente',error.message+' Abra o projeto novamente para continuar.');
   return;
  }
  return beginCreatedProject(p);
 }
 show('Projeto');
 if(s.id===id)startJourney(p,'new','greenfield',options,record);
}
function beginCreatedProject(p){
 const pending=p.pendingProjectCreation;if(!pending||active()!==p)return;
 delete p.pendingProjectCreation;
 startJourney(p,'new','greenfield',pending.options,pending.record?jTask(p,pending.record):null);
}
let wakeup=null;
function docFinish(){
 const p=active();p.preparing=false;delete p.beforePreparation;p.stage='scoutPreview';
 p.engine.run={agent:'reversa-scout',model:p.engine.defaultModel,until:Date.now()+7000};
 show('Sessão');scheduleEngines();
}
function armExample(p,stage){
 p.stage=stage;p.engine.run=null;
 if(p.questionRun?.kind==='feature'){
  const item=projectFeatures(p).current;
  if(item){if(stage==='featureTasks')item.stage='plan';if(['featureAudit','featureQuality','featureCode','featureSync','featureEnd'].includes(stage))item.stage='planned'}
 }
 const docAuto=['docScan','docRules','docArchitecture','docCheck'].includes(stage)||(stage==='docWrite'&&p.questionRun?.mode==='auto');
 const forwardAuto=p.questionRun?.kind==='feature'&&p.questionRun.mode==='auto'&&['featureReq','featureBuild','featureTasks','featureAudit','featureQuality','featureCode'].includes(stage);
 const bugDiagnosis=stage==='bugCause'&&p.questionRun?.kind==='bug'&&p.questionRun.control!=='supervised';
 if(docAuto||forwardAuto||bugDiagnosis){
  const agent=stageInfo[stage][0];p.engine.run={agent,model:p.engine.defaultModel,until:Date.now()+4800};
 }
}
function nextFeatureStage(p,stage){
 const target=p.featureTarget||'sync';
 if(stage==='featureReq')return 'featureBuild';
 if(stage==='featureBuild')return 'featureTasks';
 if(stage==='featureTasks')return target==='tasks'?'featureEnd':p.featureChecks?'featureAudit':'featureCode';
 if(stage==='featureAudit')return 'featureQuality';
 if(stage==='featureQuality')return 'featureCode';
 return target==='code'?'featureEnd':'featureSync';
}
function enterExample(p,stage){armExample(p,stage);show('Sessão');scheduleEngines()}
function scheduleEngines(){
 if(wakeup!==null)clearTimeout(wakeup);
 wakeup=null;
 const due=Object.values(s.projects).filter(p=>Number.isFinite(p.engine.run?.until)).map(p=>p.engine.run.until);
 if(due.length)wakeup=setTimeout(advanceEngines,Math.max(0,Math.min(...due)-Date.now()));
}
function advanceEngines(){
 let changed=false,currentChanged=false;
 for(const [id,p] of Object.entries(s.projects)){
  if(Number.isFinite(p.engine.run?.until)&&p.engine.run.until<=Date.now()){
   if(p.journey){
    const run=p.journey;
    if(run.source==='session'||run.hold||run.current?.type!=='work')p.engine.run=null;
    else try{advanceJourney(p,p.stage)}catch(error){
     p.engine.run=null;const affected=p.journey||run;
     affected.hold={type:'failed',status:'Interrompida',title:'A demonstração foi interrompida',detail:error.message};jTask(p,affected.id).status='Interrompida';
    }
    changed=true;if(id===s.id)currentChanged=true;continue;
   }
   p.engine.run=null;
   const r=p.questionRun,reviewExample=r?.kind==='docs';
   if(p.specialRun&&!p.specialRun.finished&&p.stage.startsWith('sp_')){
    const r=p.specialRun,needsDecision=specialistRoutes[r.path].steps[r.index][4];
    const autoPass=(r.path==='migration'||r.path==='site')&&r.mode==='auto'||r.path==='improve'&&r.index===2&&r.qualityControl!=='gated'&&r.agent!=='reversa-prune';
    if(needsDecision&&!autoPass)r.waiting=true;
    else advanceSpecial(p);
   }else if(p.stage==='scoutPreview'){
    p.scoutDone=true;
    armExample(p,!reviewExample?'awaitInventory':r.mode==='guided'?'docDepth':'docScan');
   }else if(p.stage==='docScan')armExample(p,'docRules');
   else if(p.stage==='docRules'){
    questionRecord(p,['rule']);
    r.askKey='rule';armExample(p,r.answers==='chat'?'docAsk':'docArchitecture');
   }else if(p.stage==='docArchitecture')armExample(p,'docWrite');
   else if(p.stage==='docWrite')armExample(p,'docCheck');
   else if(p.stage==='docCheck'){
    questionRecord(p,['reference']);
    r.askKey='reference';p.stage=r.answers==='chat'?'docAsk':'docReview';
    r.released=p.stage==='docReview';
   }else if(r?.kind==='bug'&&p.stage==='bugCause')armExample(p,'bugPlan');
   else if(r?.kind==='feature')armExample(p,nextFeatureStage(p,p.stage));
   recordMachineStage(p);
   changed=true;if(id===s.id)currentChanged=true;
  }
 }
 if(changed){
  if(currentChanged&&['Sessão','Projeto','Modelos','Tarefas'].includes(s.page))draw();else refreshProjectStatus();
  save();
 }
 scheduleEngines();
}
function activity(p){
 if(!p?.stage)return '';
 if(p.journey)return [...new Set([journeyHeading(p,p.journey),journeyStatus(p,p.journey),p.journey.source==='session'?null:'Demonstração'].filter(Boolean))].join(' · ');
 if(p.specialRun?.waiting)return p.specialRun.deferred?'Decisão adiada por você':'Aguardando sua decisão';
 if(p.engine.run?.until===null)return 'Simulação pausada por você';
 if(p.engine.run)return (stageInfo[p.stage]?.[1]||'Executando')+' · simulação em andamento';
 if(p.stage==='awaitInventory')return 'Inventário · aguardando integração com o Reversa';
 if(p.stage==='gate')return 'Aguardando documentação completa';
 if(p.stage==='done')return 'Entrega registrada';
 return (currentWork(p)?.flow||workNames[workMode(p)])+(p.preparing?' · em preparação':' · sessão aberta');
}
function progressPlan(p){
 const stage=p.stage,r=p.questionRun||{},mode=workMode(p);
 if(p.specialRun&&(stage.startsWith('sp_')||stage==='done')){const run=p.specialRun,plan=plannedSpecialSteps(run);return {steps:plan.map(i=>specialistRoutes[run.path].keys[i]),index:plan.indexOf(run.index)}}
 let steps,current=stage;
 if(mode===1){
  const auto=r.mode==='auto';
  steps=auto?['docDepth','docOrg','docPlan','scoutPreview']:['docPlan','scoutPreview','docDepth','docOrg'];
  steps.push('docScan','docRules');
  if(r.answers==='chat')steps.push('ruleAnswer');
  steps.push('docArchitecture','docWrite','docCheck',r.answers==='file'?'docReview':'referenceAnswer','docClosure');
  if(stage==='docAsk')current=r.askKey==='reference'?'referenceAnswer':'ruleAnswer';
  if(stage==='docAdjust')current='docPlan';
  if(stage==='awaitInventory')current='scoutPreview';
 }else if(mode===2){
  steps=['bugRegister','bugFix','bugCause','bugPlan',...(p.bugExpress?[]:['bugTests']),'bugPatch','bugVerdict','bugClose'];
  if(stage==='bugObserve')current='bugFix';
  if(stage==='runQuestions')current='bugRegister';
 }else if(mode===3){
  steps=r.mode==='auto'?['featurePreflight']:[];steps.push('featureReq','featureBuild','featureTasks');
  if(p.featureTarget!=='tasks'){
   if(p.featureChecks||stage==='featureAudit'||stage==='featureQuality')steps.push('featureAudit','featureQuality');
   steps.push('featureCode');
   if(p.featureTarget!=='code')steps.push('featureSync');
  }
  if(stage==='featureBlocked')current='featurePreflight';
  if(stage==='featureClarify'||stage==='runQuestions')current='featureReq';
 }else{
  steps=r.mode==='auto'?['newBrief','newBuild']:['newBrief','newIdeaReview','newPersona','newRequirements','newSpec'];
  if(stage==='runQuestions')current='newSpec';
 }
 return {steps,index:steps.indexOf(current)};
}
function progressFrame(p){
 if(p.journey)return journeyProgress(p);
 const {steps,index}=progressPlan(p),run=p.engine.run,stage=p.stage,now=Date.now();
 const ended=['done','docReady','featureEnd','featureSync'].includes(stage);
 const waitingIntegration=['awaitInventory','docClosure','newBuild','bugClose'].includes(stage);
 const paused=!!run&&run.until===null;
 const length=stage==='scoutPreview'?7000:4800;
 const remaining=run?Math.max(0,paused?run.remaining:run.until-now):0;
 const fraction=run?Math.min(.99,Math.max(0,1-remaining/length)):ended||p.specialRun?.waiting?1:0;
 const pct=ended?100:index<0?null:Math.min(99,Math.floor(100*(index+fraction)/steps.length));
 const stagePct=ended||p.specialRun?.waiting?100:run?Math.floor(100*fraction):waitingIntegration?null:0;
 const eta=ms=>'por volta de '+timeOf(now+ms)+' (em '+Math.ceil(ms/1000)+' s)';
 const timed=run&&!paused;
 let stageEta=ended?'Concluída no exemplo':paused?'Pausada':timed?eta(remaining):waitingIntegration?'Aguardando dados do Reversa':'Aguardando sua decisão';
 let totalEta=ended?'Percurso do exemplo concluído':paused?'Pausado':waitingIntegration?'Aguardando dados do Reversa':'Depende das próximas confirmações';
 if(timed&&p.specialRun&&stage.startsWith('sp_')){
  const spec=p.specialRun,route=specialistRoutes[spec.path],rest=plannedSpecialSteps(spec).filter(i=>i>=spec.index).map(i=>route.steps[i]);
  if(spec.mode==='auto'||!rest.some(step=>step[4]))totalEta=eta(remaining+(rest.length-1)*4800);
 }else if(timed&&p.questionRun?.kind==='feature'&&p.questionRun.mode==='auto'&&index>=0){
  const more=steps.slice(index+1).filter(key=>key!=='featureSync').length;
  totalEta=eta(remaining+more*4800);
 }else if(timed&&index>=0){
  const durations={scoutPreview:7000,docScan:4800,docRules:4800,docArchitecture:4800,docCheck:4800,bugCause:4800};
  if(p.questionRun?.mode==='auto')durations.docWrite=4800;
  let span=remaining;for(const key of steps.slice(index+1)){if(!durations[key])break;span+=durations[key]}
  totalEta='Ao menos '+Math.ceil(span/1000)+' s de execução, mais o tempo de revisão';
 }
 if(p.specialRun?.waiting)stageEta='Análise concluída · aguardando sua decisão';
 if(stage==='gate'){stageEta='Aguardando a documentação';totalEta='Após a documentação completa'}
 return {pct,stagePct,stageEta,totalEta,status:ended?'Percurso concluído':paused?'Etapa pausada':timed?'Etapa em andamento':stage==='gate'?'Aguardando documentação':waitingIntegration?'Aguardando integração':'Aguardando sua participação'};
}
let progressTimer=null;
function paintProgress(){
 clearTimeout(progressTimer);const p=active(),panel=el('rs-progress');
 panel.hidden=s.page!=='Sessão'||!p.stage||p.journey?.current?.type==='result'||!!p.preparing||['newBrief','feature','bug','discovery','specialBrief'].includes(p.stage);
 if(panel.hidden)return;
 const v=progressFrame(p),agent=p.journey?(v.active===false||v.closed||managed(p).betweenSteps||isIdleWork(p,p.journey)?null:p.journey.current?.agent):actualAgent(p,p.stage);
 el('rs-run-state').textContent=v.status+(p.journey?.source==='session'?'':' · demonstração');
 el('rs-run-agent').textContent=[agent?roomName(agent):'',v.elapsed].filter(Boolean).join(' · ');
 const cells=v.cells||[['Progresso total',v.pct,v.totalEta],['Etapa atual',v.stagePct,v.stageEta]].map(([label,pct,eta])=>
  ({label,pct,value:pct===null?'':pct+'%',hint:eta}));
 el('rs-metrics').hidden=!cells.some(Boolean);
 for(const [index,id] of ['total','stage'].entries()){
  const cell=cells[index],bar=el('rs-'+id+'-bar'),hint=el('rs-'+id+'-eta');
  bar.parentElement.hidden=!cell;
  bar.hidden=!Number.isFinite(cell?.pct);
  if(bar.hidden)bar.removeAttribute('value');else bar.value=cell.pct;
  el('rs-'+id+'-label').textContent=cell?.label||'';
  el('rs-'+id+'-value').textContent=cell?.value||'';
  hint.textContent=cell?.hint||'';hint.hidden=!hint.textContent;
 }
 if(v.clock||Number.isFinite(p.engine.run?.until))progressTimer=setTimeout(paintProgress,v.clock?1000:500);
}
function resume(){const p=active();if(!complete(p))return;trackPassage(p,p.pending,'A documentação foi conferida e você retomou o pedido guardado.','Retomada');p.purpose=p.pending;p.pending=null;delete p.specialRun;p.stage=entryStage(p,p.purpose);show('Sessão')}
function accountLabel(account){return accountProviders[account.provider].name+' · '+account.name}
function choice(cfg){
 const account=[ollamaAccount,antigravityAccount,...s.accounts].find(a=>a.id===cfg?.acct);
 if(cfg?.acct==='claude-native'||cfg?.provider==='anthropic'&&(!account||cfg.profile!=null))return 'Claude · conta indisponível';
 if(!account)return 'Sem modelo escolhido';
 if(desktop&&account.provider==='openrouter')return accountLabel(account)+' · '+cfg.model;
 const example=demoCatalogs[account.provider]?.find(([id])=>id===cfg.model);
 const model=cfg.modelLabel||example?.[1]||(cfg.model===0?'Modelo A (exemplo anterior)':cfg.model===1?'Modelo B (exemplo anterior)':String(cfg.model));
 const effort=cfg.reasoningEffort?(cfg.reasoningLabel||effortNames[cfg.reasoningEffort]||cfg.reasoningEffort):'Padrão do modelo';
 return [accountLabel(account),model,effort,cfg.speedLabel&&'Velocidade '+cfg.speedLabel.toLowerCase()].filter(Boolean).join(' · ');
}
function actualAgent(p,stage){
 if(stage.startsWith('sp_improve_')&&Number(stage.split('_').at(-1))>=2&&p.specialRun?.agent)return p.specialRun.agent;
 if(stage==='docAsk'&&p.questionRun?.askKey==='rule')return 'reversa-detective';
 if(stage==='runQuestions')return ({bug:'reversa-debugger',new:'reversa-new',feature:'reversa-clarify'})[p.questionRun?.kind];
 if(['docPlan','docDepth','docOrg','docAdjust'].includes(stage)&&p.questionRun?.mode==='auto')return 'reversa-autonomous';
 return stageInfo[stage]?.[0];
}
const productionConnections=new Map();
function refreshProjectStatus(){
 for(const row of root.querySelectorAll('[data-project-id]')){
  const p=s.projects[row.dataset.projectId],mark=row.querySelector('.rail-status');
  mark.hidden=!p?.stage||!!p.preparing||!!p.journey?.outcome&&p.journey?.source!=='session'||!!(p.journey?.outcome&&p.journey.idle);mark.classList.toggle('running',Boolean(p?.engine.run?.until||p?.journey?.source==='session'&&journeyStatus(p,p.journey)==='Em andamento'));
  const labels=['Abrir '+row.dataset.name],badge=row.querySelector('.ssh-corner');
  if(badge){
   const connected=productionConnections.get(row.dataset.projectId);
   const status=connected===true?'Produção SSH conectada':connected===false?'Produção SSH desconectada':'Produção SSH configurada';
   badge.classList.toggle('connected',connected===true);badge.textContent=connected===true?'✓':connected===false?'−':'·';
   row.dataset.tooltip=status+(p.path?' · '+p.path:'');labels.push(status);
  }
  if(p?.stage)labels.push(activity(p));
  row.setAttribute('aria-label',labels.join(' · '));
 }
}
function addProjectRow(parent,id,name,path){
 const a=btn(parent,'',()=>openApp(id,path,true),'rail-project');a.dataset.projectId=id;a.dataset.name=name;a.setAttribute('aria-label','Abrir '+name);
 const folder=icon('folder');
 if(s.projects[id]?.production){
  const holder=h('span',undefined,'ssh-folder');holder.setAttribute('aria-hidden','true');
  holder.append(folder,h('span',undefined,'ssh-corner'));a.append(holder);
 }else a.append(folder);
 a.append(h('span',name));
 const mark=h('span',undefined,'rail-status');mark.hidden=true;mark.setAttribute('aria-hidden','true');a.append(mark);
 if(id===s.id&&isProjectPage(s.page))a.setAttribute('aria-current','page');
 if(path!==name)a.dataset.tooltip=path;
}
function sidebarTree(){
 return projectList.tree(defaultProjectFolder,discoveredFolders,s.projects,s.id,s.folderScan);
}
function railEntries(side,rows){
 const expanded=s.expandedFolders??={};
 for(const row of rows){
  if(!row.children){addProjectRow(side,row.id,row.name,row.path);continue}
  const details=h('details',undefined,'rail-group'),summary=h('summary');
  details.dataset.folder=row.key;
  summary.setAttribute('aria-label','Projetos em '+row.name);
  summary.append(icon('chevron-right'),h('span',row.name));details.append(summary);side.append(details);
  details.open=expanded[row.key]??Boolean(active().path?.toLowerCase().startsWith(row.path.toLowerCase()+'\\'));
  let previous=details.open;
  details.ontoggle=()=>{if(details.isConnected&&details.open!==previous){previous=details.open;expanded[row.key]=previous;save()}};
  railEntries(details,row.children);
 }
}
function chooseProjects(){
 const dlg=roomDialog('Projetos no menu',el('rs-choose'));
 dlg.classList.add('project-picker');
 dlg.append(h('p','Marque o que quer ver na lateral. Ocultar mantém a pasta, o histórico e os trabalhos em andamento.','rr-minor'));
 const list=h('div',undefined,'project-picker-list'),hidden=new Set(s.hiddenProjects||[]);
 const groups=[],inputs=[];
 function append(container,rows){
  for(const item of rows){
   const label=h('label'),input=h('input'),text=h('span');
   input.type='checkbox';input.setAttribute('aria-label',item.name);
   text.append(h('strong',item.name));
   label.append(input,text);container.append(label);
   if(item.children){
    input.setAttribute('aria-label','Projetos em '+item.name);text.append(h('small','Projetos da pasta'));
    const start=inputs.length,sub=h('div',undefined,'picker-children');
    label.className='picker-group';container.append(sub);append(sub,item.children);
    const members=inputs.slice(start);
    groups.push({input,members});
    input.onchange=()=>{for(const leaf of members)leaf.checked=input.checked;sync()};
   }else{
    input.checked=!hidden.has(item.id);input.value=item.id;inputs.push(input);
    if(item.path)text.append(h('small',item.path));
    input.onchange=sync;
   }
  }
 }
 const bar=h('div',undefined,'cm-model-actions'),count=h('span',undefined,'rr-minor');
 count.setAttribute('role','status');
 function sync(){
  for(const {input,members} of groups){
   input.checked=members.every(leaf=>leaf.checked);
   input.indeterminate=!input.checked&&members.some(leaf=>leaf.checked);
  }
  count.textContent=inputs.filter(input=>input.checked).length+' de '+inputs.length+' visíveis';
 }
 append(list,sidebarTree().rows);
 if(!inputs.length)list.append(h('p','Abra um projeto ou faça uma varredura em Iniciar projeto.'));
 bar.append(count);
 btn(bar,'Mostrar todos',()=>{for(const input of inputs)input.checked=true;sync()},'cm-tool');
 btn(bar,'Salvar',()=>{
  for(const input of inputs)if(input.checked)hidden.delete(input.value);else hidden.add(input.value);
  s.hiddenProjects=[...hidden];dlg.close();navDraw();refreshIcons();save();
  if(desktop){clearTimeout(saveDesktopTimer);void persistView()}
 },'rr-primary');
 sync();dlg.append(list,bar);root.append(dlg);dlg.showModal();
}
el('rs-choose').onclick=chooseProjects;
function navDraw(){
 if(!usableScan(s.folderScan))runFolderScan();
 discoveredFolders=resolvedScanFolders(s.folderScan);
 const side=el('rs-projects'),{rows}=sidebarTree(),hidden=new Set(s.hiddenProjects||[]);
 side.replaceChildren();
 railEntries(side,window.reversaList.visible(rows,hidden));
 if(!side.childElementCount&&rows.length)btn(side,'Mostrar projetos ocultos',chooseProjects,'rail-project');
 refreshProjectStatus();
 el('rs-mobile-nav').setAttribute('aria-expanded',String(root.dataset.rail==='open'));
 el('rs-accounts').toggleAttribute('data-active',s.page==='Conexões');
 if(s.page==='Conexões')el('rs-accounts').setAttribute('aria-current','page');else el('rs-accounts').removeAttribute('aria-current');
 nav.replaceChildren();const inProject=isProjectPage(s.page),p=active();
 el('rs-project-github').hidden=!desktop||!inProject||!p.path;
 el('rs-environments').hidden=!desktop||!inProject;
 el('rs-workspace').textContent=inProject?p.name:s.page==='Conexões'?'Contas conectadas':s.page==='Varredura'?'Varredura de projetos':'Iniciar projeto';
 if(Object.hasOwn(projectEntryLinks,s.page))el('rs-add').setAttribute('aria-current','page');else el('rs-add').removeAttribute('aria-current');
 el('rs-location').textContent=inProject?p.path||'Pasta de desenvolvimento ainda não vinculada':'';
 el('rs-question-policy').hidden=!inProject;
 if(inProject)el('rs-question-mode').value=projectAnswerMode(p);
 nav.setAttribute('aria-label',inProject?'Seções do projeto':'Local do projeto');
 const tabs=inProject?[
  ['Trabalho','Projeto','panels-top-left',['Projeto','Sessão']],['Tarefas','Tarefas','list-checks',['Tarefas']],['Documentação','Documentação','book-open',['Documentação','Site']],['Casa de máquinas','Modelos','workflow',['Modelos']]
 ]:Object.hasOwn(projectEntryLinks,s.page)?[
  ['Neste computador',s.page==='SSH'?localEntryPage():'Novo','folder',['Novo','Criar','Abrir','Varredura']],
  ['Produção por SSH','SSH','terminal',['SSH']]
 ]:[];
 for(const [label,page,ico,match] of tabs){const b=btn(nav,'',()=>{if(page==='Modelos'&&s.page==='Modelos')followCurrentRoom(s.id);show(page==='Projeto'&&active().stage?'Sessão':page)},'work-tab');b.append(icon(ico),h('span',label));if(match.includes(s.page))b.setAttribute('aria-current','page')}
}
function openApp(id,folder,manual=false){
 if(!s.projects[id]){
  const path=folder||projectList.join(defaultProjectFolder,id.slice(6));
  s.projects[id]=project(path.split('\\').pop(),path,'local');
 }
 s.projects[id].openedManually=true;
 projectList.expandParents(sidebarTree().rows,id,s.expandedFolders??={});
 const changed=s.id!==id;
 const page=['Tarefas','Modelos'].includes(s.page)?s.page:['Documentação','Site'].includes(s.page)?'Documentação':'Projeto';
 if(changed&&page==='Modelos')followCurrentRoom(id);
 s.id=id;
 show(page);
 if(desktop&&s.projects[id].path){
  const p=s.projects[id],alreadyBound=desktopBindings.has(id);
  void bindProject(p).then(async()=>{
   if(manual&&s.id===id&&s.projects[id]===p&&p.kind==='local'){
    try{
     await desktop['open-edit-policy'](id);
    }catch(error){
     if(s.id===id&&s.projects[id]===p)note('Permissão de edição',error.message);
     return;
    }
    if(s.id!==id||s.projects[id]!==p)return;
   }
   if(alreadyBound&&!['Documentação','Tarefas'].includes(page))await updateNativeProject(p);
   if(s.id!==id||p.journey)return;
   const result=await offerGithub(p,!!p.pendingProjectCreation);
   if(result!=='link')beginCreatedProject(p);
  }).catch(error=>{
   if(s.id===id)note('Projeto indisponível',error.message);refreshProjectStatus();
  });
 }
}
async function prepareDeploy(p,opener){
 if(!workAvailable(p)||opener.disabled)return;
 opener.disabled=true;
 try{
  await bindProject(p);
  if(!opener.isConnected||!workAvailable(p))return;
  await window.reversaDeploy({root,desktop,key:projectKey(p),name:p.name,h,btn,roomDialog,opener,icon,refreshIcons,model:p.engine.defaultModel,
    available:()=>active()===p&&!workBusy(p),configure:()=>editProduction(p)});
 }catch(error){if(opener.isConnected)note('Preparar deploy',error.message)}
 finally{opener.disabled=false}
}
function projectActions(parent,p,choose){
 const doc=btn(parent,'',()=>choose('docs'),'doc-action');doc.setAttribute('aria-label',flowNames.docs);
 const papers=h('span',undefined,'paper-stack');papers.setAttribute('aria-hidden','true');
 doc.append(h('strong',flowNames.docs),h('span','Entender como as partes se conectam e onde as regras do app se contradizem.','action-copy'),papers);
 const list=h('div',undefined,'task-list');parent.append(list);
 const rowDetails={
  bug:['wrench','Investigar um defeito e verificar a correção.'],
  feature:['square-plus','Planejar a mudança, implementá-la e conferir o resultado.'],
  brainstorm:['lightbulb','Pensar numa ideia antes de construir, comparar alternativas e decidir o primeiro passo.'],
  optimize:['gauge','Melhorar o que já funciona, do desempenho do app à experiência das telas.'],
  migrate:['route','Planejar a mudança de tecnologia ou reconstruir o app pelas especificações.'],
  deploy:['server','Configurar ou revisar a atualização do servidor, sem publicar.'],
  custom:['square-pen','Descreva o que precisa com suas palavras e peça ajuda para escrever.'],
  extra:['layout-grid','Precificação, mapas, princípios do projeto e outros trabalhos especializados.']
 };
 // Deploy is a local tool, not a Reversa session. Preserve the persisted flow IDs.
 const menu=flowOrder.flatMap(k=>desktop&&k==='migrate'?[k,'deploy']:[k]);
 for(const key of menu.filter(kind=>Object.hasOwn(rowDetails,kind))){
  const [glyph,hint]=rowDetails[key];
  const name=key==='deploy'?'Preparar deploy':flowNames[key];
  const row=btn(list,'',()=>key==='deploy'?prepareDeploy(p,row):choose(key),'task-row');row.setAttribute('aria-label',name);
  const ico=h('span',undefined,'icon-cell'),label=h('span',undefined,'task-text'),arrow=h('span','›','arrow');
  ico.append(icon(glyph));arrow.setAttribute('aria-hidden','true');
  label.append(h('strong',name),h('small',hint));row.append(ico,label,arrow);
 }
 if(!complete(p)){
  const hint=h('div',undefined,'gate-hint');hint.append(icon('info'),h('span','Para corrigir ou criar funções, a documentação do projeto precisa estar completa.'));parent.append(hint);
 }
}
function projectDetail(){
 const p=active(),guide=p.workChooser??={};
 if(desktop&&!p.path){
  pageHead('Vincular a pasta de desenvolvimento','As tarefas do Reversa usam os arquivos deste computador.');
  primary('Vincular pasta local',()=>editProduction(p));
  return;
 }
 if(guide.more&&!guide.picked){
  const family=familyForMenu(guide.family);
  pageHead(family?family[0]:'Mais fluxos',family?(family[1][0][0]==='pricing'?'Comece pela leitura completa ou abra a etapa que você precisa.':'Escolha o que quer fazer.'):'Escolha o que quer fazer neste projeto.');
  el('rs-back-flows').hidden=false;
  function choose(path,selection={}){
   guide.family=familyForMenu(path)?.[1][0][0]||null;guide.kind='extra';guide.picked=true;guide.step=null;
   (guide.choices??={}).extra={...selection,path};show('Projeto');
  }
  const rows=h('div',undefined,'task-list');content.append(rows);
  function item(name,detail,open){
   const row=btn(rows,'',open,'task-row');row.setAttribute('aria-label',name);
   const label=h('span',undefined,'task-text');label.append(h('strong',name),h('small',detail));
   const arrow=h('span','›','arrow');arrow.setAttribute('aria-hidden','true');row.append(label,arrow);
  }
  if(family){
   for(const [path,name] of family[1])item(name,inventory[specialistRoutes[path].agent],()=>choose(path));
  }else for(const [heading,entries] of catalogFamilies){
   const [path,name]=entries[0];
   if(entries.length===1)item(name,inventory[specialistRoutes[path].agent],()=>choose(path));
   else item(heading,path==='pricing'?'Simular preços do app, orçar uma função ou descobrir por onde começar.':entries.map(([,label])=>label).join(' · '),()=>{guide.family=path;show('Projeto')});
  }
  flowPreview(content,'extra','extra',family);
  return;
 }
 pageHead('O que você quer fazer?','');
 routeGuide('docs',content,projectFlowIds);
 if(p.lastJourney&&!guide.picked){const t=jTask(p,p.lastJourney);if(t?.result){const box=h('div',undefined,'guide-outcome last-delivery');box.append(h('strong','Último resultado'),h('p',t.result.title));btn(box,'Consultar em Tarefas',()=>{t.open=true;show('Tarefas')});content.append(box)}}
}
let defaultProjectFolder='C:\\Projetos';
const projectEntryLinks={Novo:'iniciar',Criar:'iniciar/criar',Abrir:'iniciar/abrir',SSH:'iniciar/ssh',Varredura:'iniciar/varredura'};
function localEntryPage(){return ['Novo','Criar','Abrir','Varredura'].includes(s.sshReturnTo)?s.sshReturnTo:'Novo'}
const selectedDirectories=new Map();
function detectedNotice(){
 const note=h('p',undefined,'gate-hint');
 note.append(icon('folder-search'),h('span','A primeira varredura procura projetos em '+defaultProjectFolder+'. Use a seta para ver os projetos de uma pasta. Você também pode abrir a própria pasta como projeto.'));
 content.append(note);
}
async function refreshScan(){
 if(scanning)return;
 scanning=true;scanFailure='';
 if(s.page==='Varredura')draw();
 try{
  if(desktop)nativeTree=await desktop.scan();
  runFolderScan();
 }catch(error){scanFailure=error.message}
 finally{scanning=false}
 // Opening a project or filling out a form must not wait for the inventory.
 if(['Novo','Varredura'].includes(s.page))draw();
 else{navDraw();refreshIcons()}
 save();
}
function scanPage(){
 const scan=s.folderScan,last=scan.latest,keys=scan.order;
 const pending=keys.filter(key=>scan.questions[key]&&!scan.decisions[key]);
 if(scanning){pageHead('Procurando projetos','Lendo as pastas em '+defaultProjectFolder+'. Você já pode abrir ou criar um projeto.');return}
 if(scanFailure||scan.incomplete)pageHead('Varredura interrompida',scanFailure||'Confira se a pasta '+defaultProjectFolder+' está acessível e tente novamente.');
 else pageHead(last.first?'Primeira varredura concluída':'Resultado da nova varredura',last.first?(desktop?'A primeira leitura percorreu as pastas em ':'O esboço percorreu a árvore de demonstração em ')+defaultProjectFolder+'.':'A comparação com o inventário anterior mostra apenas o que apareceu desde a última leitura.');
 const changes=[...last.dirs.map(path=>['Pasta',path]),...last.files.map(path=>['Arquivo',path])];
 if(!changes.length&&!scan.incomplete&&!scanFailure)info('Nenhuma pasta ou arquivo novo desde a última varredura.');
 if(changes.length){
  const block=h('details',undefined,'scan-section');block.open=!last.first;
  block.append(h('summary',(last.first?'Itens encontrados':'Itens novos')+' ('+changes.length+')'));
  const list=h('ul',undefined,'rr-event');
  for(const [kind,path] of changes){const li=h('li');li.append(h('span',kind+' · '),h('code',path));list.append(li)}
  block.append(list);content.append(block);
 }
 function options(q){return q.type==='group'?[['group','Manter como agrupamento'],['project','Tratar como um projeto']]:[['part','Faz parte do projeto atual'],['project','É um projeto independente']]}
 function makeDecision(key,section){
  const entry=scan.known[key],q=scan.questions[key],box=h('div',undefined,'scan-question');
  box.append(h('strong',entry.path),h('p',q.reason));
  const evidence=h('ul',undefined,'rr-event');evidence.setAttribute('aria-label','Arquivos encontrados');
  for(const file of q.files){const item=h('li');item.append(h('code',entry.path+'\\'+file));evidence.append(item)}box.append(evidence);
  if(q.type==='group'){
   const children=keys.map(k=>scan.known[k]).filter(child=>scanKey(child.parent)===key).map(child=>child.path.split('\\').at(-1));
   if(children.length)box.append(h('p','A varredura encontrou as subpastas '+children.join(', ')+'.'));
   box.append(h('p','Como agrupamento, a seta continua abrindo as subpastas. Como projeto, essa pasta passa a ter uma página própria.'));
  }
  else box.append(h('p','Essa pasta pertence a '+entry.parent+' ou deve ter sua própria página?'));
  const controls=h('div',undefined,'rr-grid');box.append(controls);
  for(const [value,label] of options(q))btn(controls,label,()=>{
   scan.decisions[key]=value;persistScan();show('Varredura');
  });
  section.append(box);
 }
 if(pending.length){
  const section=h('section',undefined,'scan-section');section.append(h('h3','Precisa da sua decisão'),h('p','Escolha como a pasta deve aparecer. O ReversaShip guarda sua resposta para as próximas varreduras.'));
  for(const key of pending)makeDecision(key,section);
  content.append(section);
 }
 const answered=keys.filter(key=>scan.questions[key]&&scan.decisions[key]);
 if(answered.length){
  const saved=h('details',undefined,'scan-section');saved.append(h('summary','Decisões salvas ('+answered.length+')'));
  for(const key of answered){
   const section=h('div',undefined,'scan-question');
   section.append(h('strong',scan.known[key].path),h('span',options(scan.questions[key]).find(([value])=>value===scan.decisions[key])[1]));
   btn(section,'Rever decisão',()=>{section.replaceChildren();makeDecision(key,section)});saved.append(section);
  }
  content.append(saved);
 }
 primary('Verificar novidades',refreshScan);
 if(!desktop&&!scan.exampleAdded)secondary('Simular novas entradas',()=>{scan.exampleAdded=true;runFolderScan();show('Varredura')});
}
function newStart(){
 pageHead('Como você quer começar?','');
 const rows=h('div',undefined,'task-list');content.append(rows);
 const scan=s.folderScan,pending=scan.order.filter(key=>scan.questions[key]&&!scan.decisions[key]).length;
 const scanDetail=scanning?'Procurando projetos. Você já pode abrir uma pasta.':
  scanFailure?'Não foi possível concluir a leitura. Verifique a pasta e tente novamente.':
  pending?(pending===1?'1 dúvida pendente.':pending+' dúvidas pendentes.')+' Confira o que foi encontrado.':'Consultar o que foi encontrado e verificar novidades.';
 for(const [page,label,detail,glyph] of [
  ['Criar',flowNames.new,'Começar um app do zero, com uma pasta própria e documentação desde a primeira etapa.','folder-plus'],
  ['Abrir','Abrir projeto existente','Escolher a pasta de um app que você já tem, onde quer que esteja.','folder-open'],
  ...(desktop?[['GitHub','Importar do GitHub','Clonar um repositório por URL, escolher um projeto da conta ou fazer um fork.','git-fork']]:[]),
  ['Varredura','Varredura de projetos',scanDetail,'scan-search']
 ]){
  const row=btn(rows,'',()=>page==='GitHub'?importGithub(row):show(page),'task-row');row.setAttribute('aria-label',label);
  const badge=h('span',undefined,'icon-cell'),copy=h('span',undefined,'task-text'),arrow=h('span','›','arrow');
  badge.append(icon(glyph));copy.append(h('strong',label),h('small',detail));arrow.setAttribute('aria-hidden','true');row.append(badge,copy,arrow);
  if(page==='Varredura'){copy.lastChild.id='rs-scan-description';row.setAttribute('aria-describedby',copy.lastChild.id)}
 }
 detectedNotice();
}
function validFolderName(name){
 return !!name&&!/[<>:"/\\|?*\u0000-\u001f]/.test(name)&&!/[. ]$/.test(name)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name);
}
function absoluteFolder(value){
 const input=value.trim().replace(/^"(.*)"$/,'$1').replaceAll('/','\\');
 const base=input.match(/^(?:[a-z]:\\|\\\\[^\\]+\\[^\\]+(?:\\|$))/i)?.[0];
 if(!base)return '';
 if(base.startsWith('\\\\')&&!base.split('\\').filter(Boolean).every(validFolderName))return '';
 const parts=input.slice(base.length).split('\\').filter(Boolean);
 if(!parts.every(validFolderName))return '';
 const prefix=base.startsWith('\\\\')?base.replace(/\\$/,''):base[0].toUpperCase()+':\\';
 return parts.length?prefix.replace(/\\$/,'')+'\\'+parts.join('\\'):prefix;
}
function localFolders(){
 const folders=new Map();
 for(const {path,group} of discoveredFolders){
  const fullPath=projectList.join(defaultProjectFolder,path);
  if(!group)folders.set(fullPath.toLowerCase(),['local/'+path,fullPath]);
 }
 for(const [id,p] of Object.entries(s.projects)){
  const path=absoluteFolder(p.path||'');
  if(path)folders.set(path.toLowerCase(),[id,path]);
 }
 return folders;
}
function localProjectForm(){
 const creating=s.page==='Criar',draft=s.formDrafts[s.page]||{};
 pageHead(creating?flowNames.new:'Abrir projeto existente',creating?'Dê um nome ao app e escolha onde guardar a pasta dele.':'Selecione a pasta principal do app. Sem uma regra de edição, o Reversa poderá editar código só nessa pasta.');
 const name=creating?field('Nome do app'):null;
 if(name){name.placeholder='Nome do projeto';name.value=draft['Nome do app']||s.formDrafts.Novo?.['Nome do app']||''}
 const folder=field(creating?'Criar a pasta do projeto em':'Pasta do projeto');
 let pickedKey=selectedDirectories.has(draft.folderKey)?draft.folderKey:null;
 folder.value=draft[folder.getAttribute('aria-label')]??(creating?defaultProjectFolder:'');folder.placeholder='D:\\Meus apps\\Meu projeto';
 const browse=btn(content,'Procurar pasta…',chooseFolder);
 const grouping=!creating&&desktop?field('Agrupar a partir de (opcional)'):null;
 let groupBrowse,groupFor;
 if(grouping){
  grouping.placeholder='Em branco, o projeto aparece solto no menu';
  grouping.parentElement.append(h('small','Escolha uma pasta acima do projeto. O menu mostra só as pastas entre ela e o projeto.'));
  groupBrowse=btn(content,'Escolher base de agrupamento…',async()=>{
   const before=folder.value;
   try{
    const selected=await desktop['pick-folder']();
    if(selected&&folder.isConnected&&folder.value===before){
     grouping.value=selected;grouping.dispatchEvent(new Event('input',{bubbles:true}));
    }
   }catch(error){feedback(error.message,grouping)}
  });
  grouping.addEventListener('input',()=>{error.hidden=true;grouping.removeAttribute('aria-invalid')});
 }
 const browser=h('section',undefined,'folder-browser');browser.hidden=true;content.append(browser);
 const location=h('p',undefined,'folder-preview');location.setAttribute('aria-live','polite');content.append(location);
 const error=h('p',undefined,'entry-error');error.setAttribute('role','alert');error.hidden=true;content.append(error);
 function feedback(message,input){
  error.textContent=message;error.hidden=false;input?.setAttribute('aria-invalid','true');input?.focus();
 }
 function update(){
  error.hidden=true;name?.removeAttribute('aria-invalid');folder.removeAttribute('aria-invalid');
  const dir=absoluteFolder(folder.value)||(pickedKey?selectedDirectories.get(pickedKey).name:''),label=name?.value.trim();
  if(grouping){
   const external=dir&&projectList.external(defaultProjectFolder,dir);
   groupBrowse.hidden=grouping.parentElement.hidden=!external;
   const key=dir.toLowerCase();
   if(groupFor!==key){
    const known=external&&localFolders().get(key);
    const saved=known&&s.projects[known[0]]?.groupBase;
    const field=grouping.getAttribute('aria-label');
    grouping.value=groupFor===undefined&&draft[field]!==undefined?draft[field]:saved||'';
    if(groupFor!==undefined&&s.formDrafts.Abrir)delete s.formDrafts.Abrir[field];
    grouping.removeAttribute('aria-invalid');groupFor=key;
   }
  }
  location.textContent=creating&&dir&&validFolderName(label)?'Pasta do novo projeto: '+dir.replace(/\\$/,'')+'\\'+label:'';
 }
 folder.addEventListener('input',()=>{pickedKey=null;if(s.formDrafts[s.page])delete s.formDrafts[s.page].folderKey;update()});name?.addEventListener('input',update);update();
 function setFolder(value){folder.value=value;folder.dispatchEvent(new Event('input',{bubbles:true}));browser.hidden=true;browse.focus()}
 function folderList(message){
  browser.replaceChildren();browser.hidden=false;
  const explanation=h('p',message||'Escolha uma pasta conhecida ou digite outro caminho completo no campo acima.');browser.append(explanation);
  const label=h('label',undefined,'rr-label'),list=h('select');label.append(h('span','Pastas conhecidas neste esboço'),list);browser.append(label);
  const paths=new Set([defaultProjectFolder,...discoveredFolders.filter(entry=>entry.group).map(entry=>projectList.join(defaultProjectFolder,entry.path)),...[...localFolders().values()].map(([,path])=>path)]);
  if(absoluteFolder(folder.value))paths.add(absoluteFolder(folder.value));
  for(const path of paths){const opt=h('option',path);opt.value=path;list.append(opt)}
  list.value=paths.has(absoluteFolder(folder.value))?absoluteFolder(folder.value):defaultProjectFolder;
  const controls=h('div',undefined,'rr-grid');browser.append(controls);
  btn(controls,'Usar esta pasta',()=>setFolder(list.value));btn(controls,'Digitar outro caminho',()=>{browser.hidden=true;folder.focus();folder.select()});list.focus();
 }
 async function chooseFolder(){
  if(desktop){
   try{const selected=await desktop['pick-folder']();if(selected&&folder.isConnected)setFolder(selected)}
   catch(error){feedback(error.message,folder)}
   return;
  }
  if(!window.showDirectoryPicker){folderList();return}
  try{
   const selected=await window.showDirectoryPicker({mode:'read',id:'reversaship-projects'});
   if(!folder.isConnected)return;
   let key;
   for(const [id,handle] of selectedDirectories){if(await selected.isSameEntry(handle)){key=id;break}}
   if(!folder.isConnected)return;
   key??=crypto.randomUUID();selectedDirectories.set(key,selected);
   folder.value=selected.name;pickedKey=key;browser.hidden=true;
   const draft=s.formDrafts[s.page]??={};draft.folderKey=key;draft[folder.getAttribute('aria-label')]=selected.name;
   update();save();browse.focus();
  }catch(e){if(e.name!=='AbortError'&&folder.isConnected)folderList()}
 }
 const consent=creating&&desktop?window.reversaEdits.creation(content,draft.allowCode!==false,value=>{
  (s.formDrafts.Criar??={}).allowCode=value;save();
 },h):null;
 const submit=primary(creating?'Criar projeto':'Abrir projeto',async()=>{
  const label=name?.value.trim(),dir=absoluteFolder(folder.value)||(pickedKey?selectedDirectories.get(pickedKey).name:'');
  if(creating&&!validFolderName(label)){feedback('Informe um nome válido para a pasta do app.',name);return}
  if(!dir){feedback('Informe o caminho completo da pasta, incluindo a unidade ou o endereço de rede.',folder);return}
  const path=creating?dir.replace(/\\$/,'')+'\\'+label:dir;
  const key=pickedKey?(creating?pickedKey+'/'+label.toLowerCase():pickedKey):null;
  if(creating&&!key&&(sidebarTree().groups.has(path.toLowerCase())||path.toLowerCase()===defaultProjectFolder.toLowerCase())){
   feedback('Essa pasta já existe. Escolha outro nome para o novo projeto.',name);return;
  }
  const known=key?Object.entries(s.projects).find(([,p])=>p.folderKey===key):localFolders().get(path.toLowerCase());
  if(creating){
   if(known){feedback('Já existe um projeto nessa pasta. Escolha outro nome ou use Abrir projeto existente.',name);return}
   if(creatingFolder)return;
   creatingFolder=true;submit.disabled=true;
   try{await startNew(label,path,key,consent?.checked)}
   catch(error){if(submit.isConnected)feedback(error.message,name)}
   finally{creatingFolder=false;submit.disabled=false}
   return;
  }
  const input=folder.value,groupInput=grouping?.value||'';
  let selected=path,base='',target=folder,choice;
  submit.disabled=true;
  try{
   if(desktop){
    selected=await desktop['resolve-folder'](path);
    if(projectList.external(defaultProjectFolder,selected)&&groupInput.trim()){
     target=grouping;
     const parent=absoluteFolder(groupInput);
     if(!parent)throw Error('Informe o caminho completo da pasta de agrupamento.');
     base=await desktop['resolve-folder'](parent);
    }
   }
   choice=key?{id:known?.[0]||'pasta/'+key}:projectList.selection(defaultProjectFolder,selected,s.projects,discoveredFolders,base);
  }catch(error){
   if(submit.isConnected)feedback(error.message,target);
   return;
  }finally{submit.disabled=false}
  if(!submit.isConnected||folder.value!==input||groupInput!==(grouping?.value||''))return;
  const p=s.projects[choice.id]??=project(selected.split('\\').filter(Boolean).at(-1)||selected,selected,'local');
  if(choice.groupBase)p.groupBase=choice.groupBase;else delete p.groupBase;
  if(key)p.folderKey=key;
  delete s.formDrafts.Abrir;
  openApp(choice.id,selected,true);
 });
 if(creating)flowPreview(content,'new','new');
 else detectedNotice();
}
const questionPrompts={
 rule:'Qual regra só quem usa o app conseguiria confirmar?',
 reference:'Qual referência deve prevalecer se o código e o manual divergirem?',
 audience:'Quem deve poder usar a nova função?',
 launch:'O que precisa funcionar para você considerar a primeira versão pronta?',
 bugContext:'Há alguma pista adicional que ajude a investigar esse problema?'
};
function projectAnswerMode(p){
 if(p.questionMode==='file'||p.questionMode==='chat')return p.questionMode;
 const legacy=Object.values(p.engine.questionOptions||{}).map(o=>o.answers?.[o.mode]).filter(Boolean);
 const inherited=p.questionRun?.answers||(legacy.length&&legacy.every(value=>value===legacy[0])?legacy[0]:'chat');
 return p.questionMode=inherited==='file'?'file':'chat';
}
function bugControlPicker(p){
 const current=Object.hasOwn(bugControls,p.bugControl)?p.bugControl:'gated';
 const help=h('p',bugControls[current][1],'rr-minor');help.id='rr-bug-control-help';help.setAttribute('aria-live','polite');
 const picker=select('Como o Reversa deve conduzir as correções deste projeto?',Object.entries(bugControls).map(([id,[label]])=>[id,label]),current,value=>{
  p.bugControl=value;help.textContent=bugControls[value][1];save();
 });
 picker.setAttribute('aria-describedby',help.id);content.append(help);
}
function workflowPace(p,kind,onMode=()=>{}){
 const descriptions={
  docs:['Você vê o levantamento inicial, escolhe o nível de detalhe e revisa as especificações ao longo da análise.','Você define o nível de detalhe e aprova o plano no início. Os agentes seguem com a documentação.'],
  new:['Você confirma cada etapa. O Reversa termina com as especificações prontas para a construção.','Você responde à entrevista inicial. O Reversa segue das especificações até o código.'],
  feature:['Você acompanha os requisitos e o plano antes de avançar para as tarefas e o código.','Você escolhe até onde ir. O Reversa executa as etapas previstas até esse ponto.']
 };
 const opts=p.engine.questionOptions??={},legacyPace=p.engine.drafts.newBrief?.['Como o Reversa deve conduzir o projeto?'];
 const pref=opts[kind]??={mode:kind==='new'&&legacyPace?.startsWith('Expresso')?'auto':'guided'};
 paceCards(content,kind,pref,descriptions[kind],onMode);onMode(pref.mode==='auto');
 return ()=>({kind,mode:pref.mode});
}
function paceCards(parent,kind,pref,descriptions,onMode){
 const group=h('fieldset',undefined,'pace-field'),pair=h('div',undefined,'pace-options');
 group.append(h('legend',kind==='new'?'Modo de criação do projeto':kind==='docs'?'Modo de documentação':'Modo de criação da função'),pair);
 for(const [i,title] of paceNames.entries()){
  const label=h('label',undefined,'pace-option'),input=h('input'),copy=h('span');
  input.type='radio';input.name='pace-'+kind;input.value=i?'auto':'guided';input.checked=pref.mode===input.value;input.setAttribute('aria-label',title);
  const desc=h('small',descriptions[i]);desc.id='rr-pace-'+kind+'-'+i;input.setAttribute('aria-describedby',desc.id);
  input.onchange=()=>{pref.mode=input.value;onMode(pref.mode==='auto');save()};
  copy.append(h('strong',title),desc);label.append(input,copy);pair.append(label);
 }
 parent.append(group);
}
function beginQuestions(p,plan){
 const old=p.questionRun;if(old?.docTitle){(p.pastReviews??={})[old.docTitle]=old}
 p.questionRun={...plan,answers:projectAnswerMode(p),keys:[],responses:{}};
}
function questionRecord(p,keys){
 const r=p.questionRun;if(!r)return;
 r.answers=projectAnswerMode(p);
 r.keys=[...new Set([...r.keys,...keys])];
 if(!r.docTitle){const base={docs:'Dúvidas da documentação',new:'Dúvidas da primeira versão',bug:'Dúvidas da correção',feature:'Dúvidas da função · '+p.request}[r.kind];
  let title=base,i=2;while(Object.hasOwn(p.docs,title))title=base+' ('+(i++)+')';r.docTitle=title}
 writeQuestionDoc(p,r);
 const task=p.engine.history?.at(-1);
 if(task&&r.kind===flowKinds[task.mode])task.questions=r.docTitle;
 const job=currentFinding(p);if(job&&r.kind==='bug')job.questions=r.docTitle;
}
function writeQuestionDoc(p,r){
 const lines=r.keys.map(k=>questionPrompts[k]+'\n'+(r.responses[k]?'Resposta: '+r.responses[k]:'Pendente de revisão.'));
 const provisional=r.answers==='file'&&['new','feature'].includes(r.kind)&&!r.responses[r.keys[0]]?(r.kind==='feature'?'Premissa de exemplo: manter as permissões atuais.':'Premissa de exemplo: seguir o escopo inicial até a revisão.')+'\n\n':'';
 writeDoc(p,r.docTitle,'Perguntas de exemplo\n\n'+provisional+lines.join('\n\n'));
}
function reviewLink(p){
 const r=p.questionRun;if(!r?.docTitle)return;
 if(r.keys.every(k=>r.responses[k])){info('Dúvidas de exemplo respondidas.');return}
 const message={feature:'A decisão sobre permissões ficou registrada como provisória.',new:'A simulação seguiu com o escopo inicial como premissa provisória.',bug:'A dúvida sobre o relato ficou guardada na documentação da correção.'};
 note('Para revisar depois',message[r.kind]);
 secondary('Revisar dúvidas guardadas',()=>{p.docSection=r.docTitle;p.editReview=r.docTitle;show('Documentação')});
}
function answerForm(p,keys,label,next,r=p.questionRun){
 const fields=keys.filter(k=>!r.responses[k]).map(k=>{
  const x=field(questionPrompts[k],'textarea');x.dataset.question='1';x.value=r.drafts?.[k]||'';x.oninput=()=>{(r.drafts??={})[k]=x.value;save()};return [k,x]});
 primary(label,()=>{for(const [k,input] of fields){if(!input.value.trim()){fieldError(input);return}}
  for(const [k,input] of fields){r.responses[k]=input.value.trim();if(r.drafts)delete r.drafts[k]}
  if(r.responses.audience&&p.questionRun===r)p.audience=r.responses.audience;
  writeQuestionDoc(p,r);next()});
}
function routeWorkQuestion(p,key,returnTo){
 questionRecord(p,[key]);const r=p.questionRun;
 r.returnTo=returnTo;r.released=r.answers==='file';
 enterExample(p,r.released?returnTo:'runQuestions');
}
function session(){const p=active();if(p.journey){renderJourneyWork(p);return}const step=p.stage;
 if(!step){projectDetail();return}
 const set=(stage)=>{delete p.engine.drafts[p.stage];p.stage=stage;show('Sessão')};const checkpoint=(q,choices,fn)=>{content.append(h('h3',q));grid(choices,fn)};
 if(step==='specialBrief'){prepareSpecial(p)}
 else if(step.startsWith('sp_')){showSpecialStep(p)}
 else if(step==='gate'){pageHead('Completar a documentação',workNames[p.pending]+' · pedido guardado');note('O que falta',p.verified?'Falta documentar '+p.parts.filter(k=>!p.coverage.includes(k)).join(', ')+'.':'A cobertura do projeto ainda precisa ser verificada.');if(p.pending===2&&!p.flowRequests?.[2])bugControlPicker(p);primary('Continuar pela documentação',()=>{trackPassage(p,1,'O pedido de alteração ficou guardado enquanto o projeto é documentado.','Trabalho auxiliar');set('discovery')})}
 else if(step==='discovery'){
  pageHead('Documentar projeto','Antes de mexer no app, descubra onde cada regra é usada e o que uma mudança pode afetar.');
  const selected=p.flowRequests?.[1],read=selected?()=>selected:workflowPace(p,'docs');
  if(selected)info('Modo escolhido · '+paceNames[Number(selected.mode==='auto')]);
  primary('Continuar',()=>{const plan=read();beginQuestions(p,plan);if(p.flowRequests)delete p.flowRequests[1];if(plan.mode==='auto')set('docDepth');else set('docPlan')});
 }
 else if(step==='docPlan'){pageHead('Plano de análise',p.questionRun?.mode==='auto'?'Preferências registradas. Confirme o plano para iniciar o modo Automático.':'O Scout faz o levantamento inicial. Você escolhe a profundidade e como organizar os documentos. Depois, os agentes examinam e revisam o projeto.');
  eventList(['Levantar o inventário','Analisar as partes encontradas e suas relações','Escrever e revisar as especificações previstas no plano']);
  if(p.planRequest)note('Ajuste solicitado',p.planRequest);
  primary('Aprovar plano e iniciar exemplo',docFinish);secondary('Pedir ajuste ao plano',()=>set('docAdjust'));
 }
 else if(step==='docAdjust'){pageHead('Ajustar o plano','Descreva o que o Reversa deve considerar antes de iniciar.');const x=field('O que deve mudar no plano?','textarea');x.value=p.planRequest||'';primary('Rever plano',()=>{if(!x.value.trim()){fieldError(x);return}p.planRequest=x.value.trim();set('docPlan')})}
 else if(step==='docDepth'){pageHead('Profundidade da documentação',p.questionRun?.mode==='guided'?'Levantamento inicial simulado. Escolha quanto detalhe deseja na documentação.':'Combine as preferências iniciais antes de começar a análise.');
 if(p.questionRun?.mode==='guided')note('O que o Scout encontrou no exemplo',p.parts.length?'Partes no inventário: '+p.parts.join(', ')+'.':'O inventário ilustrativo contém uma interface, um serviço e uma camada de dados. A documentação pode descrever cada parte e também suas ligações.');
 if(p.questionRun?.depth)note('Escolha feita no guia',p.questionRun.depth);
 checkpoint('Qual profundidade você quer?', depthNames,i=>{p.depth=depthNames[i];set('docOrg')})}
 else if(step==='docOrg'){pageHead('Organização da documentação','O Reversa registrou a profundidade '+p.depth.toLowerCase()+'.');
 const layout=field('Organizar por','select');specLayouts.forEach(t=>layout.append(h('option',t)));layout.value=p.questionRun?.layout||specLayouts[0];const free=field('Descreva sua organização','textarea');const custom=()=>layout.value==='Organização personalizada';free.parentElement.hidden=!custom();layout.onchange=()=>{free.parentElement.hidden=!custom()};
 primary('Salvar preferências',()=>{if(custom()&&!free.value.trim()){fieldError(free);return}p.layout=custom()?free.value.trim():layout.value;if(p.questionRun?.kind==='docs'&&p.questionRun.mode==='guided')enterExample(p,'docScan');else set('docPlan')});}
 else if(step==='scoutPreview'){
  const run=p.engine.run,paused=run.until===null;
  pageHead(paused?'Simulação pausada':'Preparando o inventário',paused?'Você pausou esta sessão.':'O Scout está levantando as pastas e os módulos do projeto para montar o inventário que orienta a documentação.');
  note('Agente desta execução',run.agent+' · '+choice(run.model));
  secondary(paused?'Continuar simulação':'Pausar simulação',()=>{
   if(paused){run.until=Date.now()+run.remaining;delete run.remaining}
   else{run.remaining=Math.max(0,run.until-Date.now());run.until=null}
   show('Sessão');scheduleEngines();
  });
 }
 else if(step==='awaitInventory'){pageHead('Aguardando análise do projeto','Preferências salvas no esboço. A integração com o Reversa precisa executar a análise para preencher os documentos.');}
 else if(['docScan','docRules','docArchitecture','docWrite','docCheck','docClosure'].includes(step)){
  displayNativeStep(step);
  if(step==='docWrite'&&!p.engine.run){
   const r=p.questionRun;
   note('Trecho da especificação de exemplo',r.specExcerpt||'Quando a pessoa confirma uma alteração, o app salva o valor e o apresenta ao reabrir a tela.');
   if(r.editExcerpt){
    const text=field('Qual deve ser o comportamento descrito?','textarea');text.dataset.question='1';text.value=r.excerptDraft??r.specExcerpt??'';
    text.oninput=()=>{r.excerptDraft=text.value;save()};
    primary('Rever a especificação ajustada',()=>{if(!text.value.trim()){fieldError(text);return}r.specExcerpt=text.value.trim();delete r.editExcerpt;delete r.excerptDraft;show('Sessão')});
   }else{
    primary('Aprovar especificação de exemplo',()=>enterExample(p,'docCheck'));secondary('Pedir ajuste na especificação',()=>{r.editExcerpt=true;show('Sessão')});
   }
  }
  if(step==='docClosure'){
   if(complete(p)){primary('Ver cobertura',()=>set('docReady'))}
   else note('Cobertura ainda não verificada','A integração precisa ler o inventário e as especificações deste projeto. '+(p.pending!=null?'Seu pedido de alteração continua guardado.':'Os documentos do exemplo ficam disponíveis para consulta.'));
  }
 }
 else if(step==='docAsk'){pageHead('Uma dúvida para você','Se a regra ainda for incerta, deixe a pergunta registrada na documentação.');
  const r=p.questionRun;
  const advance=()=>{
   if(!r.keys.includes('reference')){enterExample(p,'docArchitecture');return}
   r.released=true;set('docClosure');
  };
  answerForm(p,[r.askKey||'rule'],'Responder e continuar',advance);
  secondary('Manter a dúvida em aberto',()=>{r.released=true;advance()})}
 else if(step==='docReview'){pageHead('Revisar as dúvidas','A análise de exemplo terminou. As perguntas pendentes estão reunidas aqui e na documentação do projeto.');
  answerForm(p,p.questionRun.keys,'Registrar respostas',()=>set('docClosure'));
  secondary('Revisar depois',()=>{p.questionRun.released=true;set('docClosure')})}
 else if(step==='docReady'){pageHead('Projeto documentado',p.parts.length+' de '+p.parts.length+' partes do inventário cobertas no exemplo.');eventList(p.parts.map(t=>t+' · documentação disponível'));if(p.pending!==null)primary('Retomar · '+workNames[p.pending],resume)}
 else if(step==='newBrief'){
  pageHead('Descrever o projeto','A ideia e as decisões da primeira versão ficam salvas na documentação.');
  let who,go;
  const read=workflowPace(p,'new',auto=>{if(who)who.parentElement.hidden=!auto;if(go)go.textContent=auto?'Iniciar no modo Automático':'Registrar ideia'});
  const brief=field('O que você quer construir?','textarea');brief.value=p.docs['Ideia']||'';
  who=field('Quem será o usuário da primeira versão?','textarea');who.parentElement.hidden=read().mode!=='auto';
  go=primary(read().mode==='auto'?'Iniciar no modo Automático':'Registrar ideia',()=>{
   if(!brief.value.trim()){fieldError(brief);return}
   const plan=read();if(plan.mode==='auto'&&!who.value.trim()){fieldError(who);return}
   beginQuestions(p,plan);writeDoc(p,'Ideia',brief.value.trim());
   if(plan.mode==='guided'){p.tempo='guiado';set('newIdeaReview');return}
   writeDoc(p,'Público',who.value.trim());writeDoc(p,'Requisitos',brief.value.trim()+' Público: '+who.value.trim());p.tempo='expresso';
   routeWorkQuestion(p,'launch','newBuild');
  });
 }
 else if(step==='newIdeaReview'){
  pageHead('Conferir a ideia','A ideia registrada orienta a pesquisa sobre o público.');note('Ideia do projeto',p.docs['Ideia']||'');
  primary('Confirmar ideia e definir público',()=>set('newPersona'));secondary('Rever a ideia',()=>set('newBrief'));
 }
 else if(step==='newPersona'){
  pageHead('Para quem é o produto?','A ideia já está disponível na documentação.');const user=field('Quem vai usar e o que precisa fazer?','textarea');user.value=p.docs['Público']||'';
  primary('Registrar público e conferir requisitos',()=>{if(!user.value.trim()){fieldError(user);return}writeDoc(p,'Público',user.value.trim());set('newRequirements')});
 }
 else if(step==='newRequirements'){
  pageHead('Conferir os requisitos','Revise o que a primeira versão precisa fazer antes de especificar os componentes.');
  note('Público aprovado',p.docs['Público']||'');const x=field('Requisitos da primeira versão','textarea');x.value=p.docs['Requisitos']||p.docs['Ideia']||'';
  primary('Aprovar requisitos',()=>{if(!x.value.trim()){fieldError(x);return}writeDoc(p,'Requisitos',x.value.trim());writeDoc(p,'Especificação inicial',x.value.trim()+'\nPúblico: '+p.docs['Público']);set('newSpec')});secondary('Rever o público',()=>set('newPersona'));
 }
 else if(step==='newSpec'){
  pageHead('Conferir as especificações','O modo Assistido termina com a documentação para a construção.');
  note('Especificação inicial',p.docs['Especificação inicial']||p.docs['Requisitos']||p.docs['Ideia']||'');
  primary('Concluir com as especificações',()=>set('done'));secondary('Rever requisitos',()=>set('newRequirements'));
 }
 else if(step==='newBuild'){
  pageHead('Construção da primeira versão','As decisões informadas já podem ser consultadas. A construção real depende da integração com o Reversa.');
  if(p.questionRun?.kind==='new'&&p.questionRun.released)reviewLink(p);
 }
 else if(step==='runQuestions'){
  const r=p.questionRun;pageHead(r.answers==='file'?'Revisar dúvidas guardadas':'Uma dúvida para você','Pergunta de exemplo sobre este trabalho.');
  answerForm(p,r.keys,'Registrar resposta',()=>enterExample(p,r.returnTo||(r.kind==='new'?'newBuild':'featureBuild')));
  if(r.kind==='bug'&&!r.responses.bugContext)secondary('Continuar sem outra pista',()=>{r.responses.bugContext='Nenhuma pista adicional informada.';writeQuestionDoc(p,r);set(r.returnTo||'bugRegister')});
 }
 else if(step==='bug'){
  pageHead('Consertar algo','Conte o que aconteceu. A partir do relato, o Reversa avalia se cabe uma correção expressa.');
  const area=field('Em que parte do app?'),fieldBug=field('O que aconteceu?','textarea');area.value=p.bugArea||'';fieldBug.value=p.bugReport||'';
  const selected=p.flowRequests?.[2];
  if(selected){
   info((selected.route==='expresso'?'Expresso':'Completo')+' · '+bugControls[selected.control][0]);
   if(selected.route==='expresso')content.append(expressNotice());
  }else bugControlPicker(p);
  const routes=h('details');routes.append(h('summary','Quando usar Completo ou Expresso?'));
  for(const [label,copy] of [['Completo',bugRoutes.completo],['Expresso',bugRoutes.expresso]]){
   const row=h('p');row.append(h('strong',label+' · '),copy);routes.append(row);
  }
  if(selected?.route!=='expresso')routes.append(expressNotice());
  content.append(routes);
  primary('Registrar relato',()=>{if(!area.value.trim()){fieldError(area);return}if(!fieldBug.value.trim()){fieldError(fieldBug);return}p.bugArea=area.value.trim();p.bugReport=fieldBug.value.trim();p.preparing=false;delete p.beforePreparation;p.bugExpress=false;beginQuestions(p,selected||{kind:'bug',control:p.bugControl||'gated'});if(p.flowRequests)delete p.flowRequests[2];set('bugRegister')});
 }
 else if(step==='bugRegister'){
  displayNativeStep(step);note(p.bugArea||'Área do relato',p.bugReport||'');
  const run=p.questionRun??={kind:'bug',control:p.bugControl||'gated',answers:projectAnswerMode(p),keys:[],responses:{}},route=run.route;
  if(route==='completo'){primary('Percorrer correção completa',()=>{p.bugExpress=false;set('bugFix')})}
  else{
   const options=[['','Escolha um cenário'],['small','Pedido de correção de um defeito localizado e de baixo risco'],['several','Há mais de um defeito ou o relato é amplo'],['closed','O problema voltou após o encerramento do defeito'],['risk','A investigação identificou risco elevado'],['report','A pessoa pediu apenas o registro do relato']];
   const triage=select('Resultado da triagem no exemplo',options,run?.triage||'',v=>{run.triage=v;show('Sessão')});triage.dataset.question='1';
   if(run?.triage==='small')primary('Seguir pelo Expresso',()=>{p.bugExpress=true;set('bugFix')});
   if(run?.triage){
    if(run.triage!=='small')content.append(expressNotice());
    secondary('Seguir pelo Completo',()=>{p.bugExpress=false;set('bugFix')});
    if(run.triage==='small'){
     const x=field('Outro encaminhamento para o relato','textarea');x.dataset.question='1';x.value=run.otherRequest||'';x.oninput=()=>{run.otherRequest=x.value;save()};
     secondary('Registrar outro encaminhamento',()=>{if(!x.value.trim()){fieldError(x);return}writeDoc(p,'Encaminhamento do defeito · '+p.bugArea,x.value.trim());set('done')});
    }
   }
  }
  secondary('Simular uma dúvida sobre o relato',()=>routeWorkQuestion(p,'bugContext','bugRegister'));
  if(p.questionRun?.released)reviewLink(p);
 }
 else if(['bugFix','bugObserve','bugCause','bugPlan','bugTests','bugPatch','bugVerdict','bugClose'].includes(step)){
  if(step==='bugPlan'&&p.bugExpress){pageHead('Avaliar o plano resumido','No expresso, o corretor apresenta causa, arquivos, estratégia e testes para aprovação.');info('Simulação · /reversa-debugger-fix')}
  else if(step==='bugPatch'&&p.bugExpress){pageHead('Aprovar testes e correção juntos','O expresso reúne as duas aprovações. O teste precisa falhar antes da correção e passar depois.');info('Simulação · /reversa-debugger-fix')}
  else displayNativeStep(step);
  if(step==='bugFix'){primary('Exemplo com falha reproduzida',()=>enterExample(p,'bugCause'));secondary('Exemplo sem reprodução',()=>set('bugObserve'))}
  if(step==='bugObserve')secondary('Voltar à reprodução',()=>set('bugFix'));
  if(step==='bugCause'){
   if(p.engine.run)info('O diagnóstico de exemplo está em andamento. O plano aparece assim que o Reversa terminar.');
   else primary('Examinar plano da correção',()=>enterExample(p,'bugPlan'));
  }
  if(step==='bugPlan'&&p.bugExpress)secondary('Exemplo com aumento de risco',()=>{p.bugExpress=false;enterExample(p,'bugPlan')});
  if(step==='bugPlan'){note('Plano de correção de exemplo','O segundo envio ocorre enquanto o primeiro ainda está em andamento. A proposta impede o reenvio nesse intervalo e verifica se uma tentativa posterior continua possível.');primary('Simular aprovação do plano',()=>set(p.bugExpress?'bugPatch':'bugTests'));secondary('Rever a investigação',()=>enterExample(p,'bugCause'))}
  if(step==='bugTests'){note('Teste proposto no exemplo','Repetir o envio antes da primeira resposta. O teste verifica que uma única operação seja registrada.');primary('Simular aprovação dos testes',()=>set('bugPatch'))}
  if(step==='bugPatch'){note('Mudança proposta no exemplo',p.bugExpress?'Conferir juntos o teste de envio repetido e a mudança que bloqueia o segundo envio até a resposta.':'O teste de exemplo reproduziu dois registros. A mudança proposta bloqueia o segundo envio até a primeira resposta.');primary('Simular aprovação e conferir o resultado',()=>set('bugVerdict'))}
  if(step==='bugVerdict'){primary('Especificação continua válida',()=>{p.bugSpec='Especificação mantida';set('bugClose')});secondary('Especificação está desatualizada',()=>{p.bugSpec='Adendo de atualização necessário';set('bugClose')});secondary('O comportamento não estava especificado',()=>{p.bugSpec='Adendo para documentar a lacuna';set('bugClose')})}
  if(step==='bugClose'){note('Decisão no exemplo',p.bugSpec||'Veredito pendente');info('O fechamento real depende das evidências exigidas pelo projeto.');
   const job=currentFinding(p);
   if(job)secondary('Concluir o percurso de exemplo',()=>{
    job.result='Correção de exemplo · '+job.document;
    writeDoc(p,job.result,job.name+'\n\n'+(p.bugSpec||'Veredito pendente')+'\nVerificação real pendente.');
    job.status='Simulação concluída';set('done');
   });
  }
 }
 else if(step==='feature'){
  pageHead('Criar uma função nova','O Reversa parte da documentação deste projeto.');
  const board=projectFeatures(p),current=board.current;
  const unfinished=current&&current.stage!=='done';
  let decision;
  if(unfinished){
   note('Já existe uma função em andamento',current.name);
   decision=select('Como seguir com a função ativa?',[['','Escolha uma opção'],['continue','Continuar a função atual'],['pause','Pausar a atual e criar outra'],['leave','Deixar a anterior e criar outra']],p.featureChoice||'',v=>{p.featureChoice=v;req.parentElement.hidden=v==='continue';save()});
  }
  const req=field('Qual função você quer adicionar?','textarea');req.value=p.flowRequests?.[3]?.subject||'';req.parentElement.hidden=decision?.value==='continue';
  const selected=p.flowRequests?.[3],read=selected?()=>selected:workflowPace(p,'feature');
  if(selected)info('Modo escolhido · '+paceNames[Number(selected.mode==='auto')]);
  primary('Registrar pedido',()=>{
   if(decision&&!decision.value){fieldError(decision);return}
   if(decision?.value!=='continue'&&!req.value.trim()){fieldError(req);return}
   const plan=read();p.preparing=false;delete p.beforePreparation;beginQuestions(p,plan);if(p.flowRequests)delete p.flowRequests[3];delete p.featureChoice;
   if(decision?.value==='continue'){
    const next=({requirements:'featureBuild',plan:'featureTasks',planned:'featureCode'})[current.stage]||'featureReq';
    enterExample(p,next);return;
   }
   if(decision?.value==='pause')board.paused.push(current);
   activateFeature(p,{id:board.nextId++,name:req.value.trim(),stage:'requirements'});p.audience='';writeDoc(p,'Pedido de funcionalidade',p.request);
   p.featureChecks=plan.reviews==='on';p.featureTarget=plan.target||'sync';enterExample(p,plan.mode==='auto'?'featurePreflight':'featureReq');
  });
 }
 else if(step==='featureClarify'){pageHead('Esclarecer um requisito','Neste trecho de exemplo, ficou uma decisão de negócio em aberto.');const x=field('Quem deve poder usar a nova função?','textarea');x.value=p.audience||'';primary('Responder ao Reversa',()=>{if(!x.value.trim()){fieldError(x);return}p.audience=x.value.trim();set('featureBuild')})}
 else if(step==='featurePreflight'){
  displayNativeStep(step);note('Função na fila',p.request||'');const target=field('Até onde seguir?','select');
  for(const [v,n] of featureTargets){const o=h('option',n);o.value=v;target.append(o)}
  target.value=p.featureTarget||'sync';
  const check=field('Revisões antes do código','select');for(const name of ['Seguir com as etapas principais','Incluir auditoria e qualidade'])check.append(h('option',name));
  check.selectedIndex=p.featureChecks?1:0;check.onchange=()=>{p.featureChecks=!!check.selectedIndex;save()};
  const fault=select(guideOptions.onFailure[0],guideOptions.onFailure[1],p.questionRun.onFailure||'stop',v=>{p.questionRun.onFailure=v;save()});fault.dataset.question='1';
  check.parentElement.hidden=target.value==='tasks';
  primary('Confirmar fila de exemplo',()=>enterExample(p,'featureReq'));
  const blocked=secondary('Explorar pré-checagem bloqueada',()=>set('featureBlocked'));blocked.hidden=target.value==='tasks';
  target.onchange=()=>{p.featureTarget=target.value;blocked.hidden=target.value==='tasks';check.parentElement.hidden=target.value==='tasks';save()};
 }
 else if(step==='featureBlocked'){pageHead('Edição bloqueada na pré-checagem','Neste cenário, a política do projeto não permite editar os arquivos necessários. Você pode limitar a fila ao planejamento ou rever a configuração antes de iniciar.');
  primary('Planejar até a lista de tarefas',()=>{p.featureTarget='tasks';enterExample(p,'featureReq')});secondary('Voltar à pré-checagem',()=>set('featurePreflight'))}
 else if(['featureReq','featureBuild','featureTasks','featureAudit','featureQuality','featureCode','featureSync','featureEnd'].includes(step)){
  if(step==='featureEnd'){pageHead('Limite do exemplo alcançado',p.featureTarget==='tasks'?'O percurso termina com a lista de tarefas.':'O percurso termina com a implementação e suas verificações.');info('A execução real depende da integração com o Reversa.')}
  else{
   displayNativeStep(step);
   if(step==='featureBuild'&&p.audience)note('Decisão sobre o acesso',p.audience);
   if(step==='featureBuild'&&p.questionRun?.answers==='file'&&p.questionRun.docTitle)reviewLink(p);
   if(step==='featureReq')secondary('Simular dúvida nos requisitos',()=>routeWorkQuestion(p,'audience','featureBuild'));
   if(!p.engine.run&&step!=='featureSync')primary('Explorar a próxima etapa',()=>enterExample(p,nextFeatureStage(p,step)));
   if(step==='featureTasks'&&p.questionRun?.mode!=='auto')secondary('Incluir auditoria e qualidade',()=>enterExample(p,'featureAudit'));
   if(step==='featureSync')info('O adendo depende das ações concluídas e das evidências de implementação. Neste esboço, a função permanece sem entrega verificada.');
  }
  if(step==='featureSync'||step==='featureEnd'){
   if(step==='featureSync'||p.featureTarget==='code'){
    secondary('Consultar tarefas da função',()=>show('Tarefas'));
   }
   secondary('Encerrar o exemplo',()=>{if(step==='featureSync'||p.featureTarget==='code'){p.activeDelivery=p.request;const item=projectFeatures(p).current;if(item)item.stage='done'}set('done')});
  }
 }
 else if(step==='done'){
  const r=p.specialRun;
  pageHead(r?specialName(r.kind,r.path)+' · exemplo concluído':'Entrega registrada','O registro da simulação está na documentação deste projeto.');
  if(r?.document){
   note('Percurso concluído',specialistRoutes[r.path].result);
   if(r.needsFeaturePlan)note('Falta o planejamento da função','A trilha de serviço continua depois que houver requisitos, plano e tarefas.');
   secondary('Consultar registro',()=>{p.docSection=r.document;show('Documentação')});
   if(r.path==='site')secondary('Abrir site de documentação',()=>show('Site'));
   if(r.path==='inspect'&&r.inspectionGroup!=null)secondary('Acompanhar os defeitos registrados',()=>show('Tarefas'));

  }
  primary('Escolher outro trabalho',()=>{
   if(p!==active()||p.journey||p.stage!=='done'||p.engine.run)return;
   parkPending(p);p.stage=null;delete p.specialRun;if(p.workChooser)p.workChooser.picked=false;show('Projeto');
  })}
 const run=p.engine.run,ag=run?.agent||actualAgent(p,step);if(ag)detail('Agente desta etapa',ag);
 detail('Modelo da sessão',choice(run?run.model:p.engine.defaultModel));sessionMenu();
 if(p.preparing)routeGuide(p.purpose===0?'new':flowKinds[workMode(p)]||'docs',el('rr-session-foot'));
}
const documentMarkdown=window.markdownit?.({html:false}).disable('image');
function documentHeadings(article){
 const used=new Set();
 const headings=[...article.querySelectorAll('h1,h2,h3,h4,h5,h6')];
 for(const heading of headings){
  const slug=heading.textContent.trim().normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\s-]/gu,'').replace(/\s/g,'-')||'secao';
  let anchor=slug,suffix=0;
  while(used.has(anchor))anchor=slug+'-'+(++suffix);
  used.add(anchor);heading.dataset.docAnchor=anchor;
 }
 return headings;
}
function documentBody(project,section,value=project.docs[section],className='rs-document',location=null){
 if(!documentMarkdown)return h('p',value,'rr-files');
 const article=h('article',undefined,className);
 const env={},tokens=documentMarkdown.parse(value,env);
 if(section)for(const token of tokens){
  if(!token.map||token.hidden)continue;
  const code=token.type==='fence'||token.type==='code_block';
  if(token.nesting===1||code)token.attrSet('data-source-line',String(token.map[0]+1));
  if(code)token.attrSet('data-code-start',String(token.map[0]+(token.type==='fence'?2:1)));
 }
 article.innerHTML=documentMarkdown.renderer.render(tokens,documentMarkdown.options,env);
 if(className==='rs-document')window.reversaDocuments.diagrams(article);
 const headings=documentHeadings(article);
 const {locate,resolveLink}=window.reversaDocuments;
 if(className==='rs-document'){
  const sections=headings.filter(heading=>heading.tagName==='H2');
  if(sections.length>=3){
   const outline=h('details',undefined,'sdd-outline'),items=h('ol');
   outline.append(h('summary','Nesta página'),items);
   for(const heading of sections){
    const item=h('li'),link=h('button',heading.textContent,'sdd-outline-link');
    link.type='button';
    link.onclick=()=>{locate(article,{fragment:heading.dataset.docAnchor},true);heading.tabIndex=-1;heading.focus({preventScroll:true})};
    item.append(link);items.append(item);
   }
   const title=headings.find(heading=>heading.tagName==='H1');
   if(title)title.after(outline);else article.prepend(outline);
  }
 }
 const position=location||(className==='rs-document'&&project.docAnchor?.section===section?project.docAnchor:null);
 if(position?.line||position?.fragment)requestAnimationFrame(()=>{
  if(article.isConnected)locate(article,position);
 });
 const warning=h('span',undefined,'document-link-error');
 warning.setAttribute('role','alert');
 article.addEventListener('click',async event=>{
  const link=event.target.closest('a');if(!link)return;
  event.preventDefault();event.stopPropagation();
  warning.remove();
  try{
   const dest=resolveLink(link.getAttribute('href'),section,project.path);
   if(dest.external){
    if(!desktop||!dest.external.startsWith('https:'))throw Error('O endereço deve usar uma conexão HTTPS.');
    await desktop['docs-link'](dest.external);return;
   }
   const {file,fragment,line}=dest,preview=article.closest('.work-artifact');
   if(file===section&&(fragment||line)&&(preview||className==='rs-document')){
    locate(article,dest,true);
    if(!preview){project.docAnchor={section,fragment,line};save()}
    return;
   }
   if(preview||!Object.hasOwn(project.docs,file)){
    if(!desktop||!file)throw Error('Este arquivo não está no acervo do projeto.');
    await openWorkArtifact(project,file,dest,article);return;
   }
   project.docSection=file;
   project.docAnchor=fragment||line?{section:file,fragment,line}:null;
   show('Documentação');
  }catch(error){
   if(link.isConnected){warning.textContent=error.message;link.after(warning)}
  }
 });
 return article;
}
function showCheckpoint(task,target){
 const record=task?.native;
 if(!record||task.nativeMissing||task.superseded)return;
 if(record.family==='queue'){
  const group=h('details',undefined,'work-checkpoint');
  group.append(h('summary','Fila automática · '+record.detail));
  const list=h('ol');group.append(list);
  for(const item of record.items){
   const row=h('li');
   row.append(h('strong',item.title),h('small',[item.label,item.stage,item.note].filter(Boolean).join(' · ')));
   list.append(row);
  }
  group.open=record.status==='Bloqueada';
  target.append(group);
 }else if(record.family==='idea'&&task.detail!==record.detail)target.append(h('p',record.detail,'rr-minor'));
}
function openReview(p,task){
 if(active()!==p)return;
 if(p.journey?.id===task.id)show('Sessão');
 else if(!workBusy(p)&&task.result)reopenDelivery(p,task);
 else if(!workBusy(p)&&canStartTask(task))openRecordedTask(p,task);
 else show('Tarefas');
}
function readArtifact(p,file){
 return openWorkArtifact(p,file).catch(error=>{if(p===active())note('Não foi possível abrir o documento',error.message)});
}
function reviewAssumptions(p,t,row){
 const revision=t.native.revision;
 btn(row,'Ler premissas',()=>readArtifact(p,t.reference));
 btn(row,'Marcar como lidas',()=>{
  if(p!==active()||t.native?.revision!==revision)return;
  t.seenRevision=revision;save();show('Tarefas');
 });
 row.append(h('small','A marca de leitura vale só no ReversaShip. Se o documento mudar, a revisão reaparece.'));
}
function reviewAction(review){
 return review.questions.some(question=>question.status==='pending')?'Responder em Trabalho':'Revisar em Trabalho';
}
function documentationActions(p,work){
 const slot=content.querySelector('[data-document-actions]')||h('div');
 if(!slot.isConnected){slot.dataset.documentActions='';content.prepend(slot)}
 slot.replaceChildren();
 const task=work.review&&jTask(p,work.review.task);
 const premises=work.pending.filter(row=>work.byId.get(row.id).kind==='assumptions');
 const run=p.journey;
 const current=work.current&&task!==work.current&&run?.source==='session'&&
  (work.request||work.notice||run.hold||run.deliveryError||run.awaitingReplay||run.path==='site');
 slot.hidden=!task&&!premises.length&&!current;
 if(slot.hidden)return;
 const box=h('section',undefined,'work-panel');
 if(current){
  const row=h('div',undefined,'work-panel-head');
  const caption=h('div',undefined,'review-caption');
  caption.append(h('strong',work.current.name),h('small',journeyStatus(p,run)));
  row.append(caption);
  const generating=run.path==='site'&&work.executing&&!run.awaitingReplay;
  btn(row,work.request?'Responder em Trabalho':generating?'Acompanhar geração do site':'Ver em Trabalho',()=>show('Sessão'));
  box.append(row);
 }
 if(task){
  const row=h('div',undefined,'work-panel-head');
  const caption=h('div',undefined,'review-caption');
  caption.append(h('strong',window.reversaWork.reviewLabel(work.review)),h('small',task.name));
  row.append(caption);
  const accessible=p.journey?.id===task.id||!work.busy&&task.result;
  btn(row,accessible?reviewAction(work.review):'Ver em Tarefas',()=>accessible?openReview(p,task):show('Tarefas'));
  box.append(row);
 }
 for(const item of premises){
  const row=h('div',undefined,'work-panel-head');
  row.append(h('strong',item.name));
  btn(row,'Ler premissas',()=>readArtifact(p,item.reference));box.append(row);
 }
 slot.append(box);
}
async function openProjectSite(p){
 if(!desktop){p.siteSection=null;show('Site');return}
 const page=s.page;
 try{
  await bindProject(p);
  if(p===active()&&s.page===page)await desktop.site(projectKey(p));
 }catch(error){if(p===active()&&s.page===page)note('Site de documentação',error.message)}
}
function siteQueued(p){
 return journal(p).some(t=>t.path==='site'&&canStartTask(t))||orderedQueue(p).some(item=>item.mode===1&&item.path==='site');
}
const documentationState=new WeakMap();
const sameDocumentMetadata=(a,b)=>{
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(key=>Object.hasOwn(b,key)&&sameDocumentMetadata(a[key],b[key]));
};
const hasDocumentSite=p=>!!(desktop?documentationState.get(p)?.siteAvailable:p.siteRev);
function openProjectDocument(p,target){
 if(active()!==p||s.page!=='Documentação'||target&&!Object.hasOwn(p.docs,target.file))return;
 p.docSection=target?.file||null;
 p.docAnchor=target?.line||target?.fragment?{section:target.file,line:target.line,fragment:target.fragment}:null;
 show('Documentação');
 const article=content.querySelector('.rs-document');
 if(article&&p.docAnchor&&window.reversaDocuments.locate(article,p.docAnchor,true))return;
 const focus=target?(article?.querySelector('h1')||article||content.querySelector('.sdd-reader-caption')):content.querySelector('.sdd-tools input');
 if(focus){if(target)focus.tabIndex=-1;focus.focus({preventScroll:true})}
}
function documentNavigation(p,parent){
 const meta=documentationState.get(p)||{};
 const visual=hasDocumentSite(p)?()=>openProjectSite(p):null;
 return window.reversaDocuments.navigation(parent,p,meta,documentMarkdown,target=>openProjectDocument(p,target),visual);
}
function docView(){
 const p=active(),keys=Object.keys(p.docs);
 documentationActions(p,managed(p));
 const working=workBusy(p),siteActive=working&&currentWork(p)?.path==='site';
 const queued=siteQueued(p);
 const siteAction=siteActive?'Acompanhar geração do site':queued?'Ver pedido do site em Tarefas':p.siteRev?'Preparar atualização do site':'Preparar site da documentação';
 const siteButton=()=>{
  if(siteActive&&p.journey?.source==='session')return;
  if(siteActive||queued||!working)secondary(siteAction,()=>queued&&!siteActive?show('Tarefas'):openSiteSetup(p));
 };
 pageHead('Documentos do projeto',!keys.length?'Ainda não há documentos disponíveis para consulta neste projeto.':
  keys.length===1?'1 documento disponível para consulta.':keys.length+' documentos disponíveis para consulta.');
 const section=documentNavigation(p,content);
 if(!keys.length){
  if(siteActive||queued||hasDocumentSite(p))siteButton();
  else{
   info('Para consultar os documentos aqui, escolha Documentar projeto na aba Trabalho.');
   secondary('Ir para Trabalho',()=>show('Projeto'));
  }
  return;
 }
 if(section){
  select('Documento',window.reversaDocuments.options(p.docs),section,file=>openProjectDocument(p,{file}));
  content.append(h('p',section,'document-location'));
  content.append(documentBody(p,section));
 }
 const review=section&&(p.questionRun?.docTitle===section?p.questionRun:p.pastReviews?.[section]);
 if(review?.released&&review.keys.some(k=>!review.responses[k])){
  if(p.editReview===section){
   answerForm(p,review.keys,'Salvar respostas',()=>{p.editReview=null;show('Documentação')},review);
   secondary('Voltar ao documento',()=>{p.editReview=null;show('Documentação')});return;
  }
  secondary('Responder às dúvidas',()=>{p.editReview=section;show('Documentação')});
 }
 siteButton();
 detail('Onde está salvo',desktop?(p.documentFolder||'Pasta original do projeto'):folder()+' · Site em _reversa_docs/index.html');
}
function siteView(){
 const p=active(),pages=p.sitePages||{};
 pageHead(p.siteSection||'Índice da documentação','Prévia do site no ReversaShip. Na integração, o /reversa-docs gera o site a partir das fontes disponíveis.');
 if(p.siteSection&&Object.hasOwn(pages,p.siteSection)){content.append(h('p',pages[p.siteSection]));secondary('Ver índice',()=>{p.siteSection=null;show('Site')})}
 else if(!Object.keys(pages).length)info('Índice mínimo. As páginas por assunto aparecem quando o projeto tiver documentação.');
 else for(const k of Object.keys(pages)){const row=h('p',undefined,'rr-files');link(row,k,()=>{p.siteSection=k;show('Site')});content.append(row)}
 secondary('Fechar site',()=>show('Documentação'));
}
let fieldErrorNumber=0;
function fieldError(input,message){
 let error=input.dataset.errorId&&document.getElementById(input.dataset.errorId);
 if(!error){
  error=h('p',undefined,'entry-error');error.id='rs-field-error-'+(++fieldErrorNumber);error.setAttribute('role','alert');
  (input.closest('label')||input).after(error);input.dataset.errorId=error.id;
  const previous=input.getAttribute('aria-describedby');
  input.setAttribute('aria-describedby',[previous,error.id].filter(Boolean).join(' '));
  const clear=()=>{input.removeEventListener('input',clear);input.removeEventListener('change',clear);error.remove();delete input.dataset.errorId;input.removeAttribute('aria-invalid');
   if(previous)input.setAttribute('aria-describedby',previous);else input.removeAttribute('aria-describedby')};
  input.addEventListener('input',clear);input.addEventListener('change',clear);
 }
 error.textContent=message||(input.tagName==='SELECT'?'Escolha uma opção para continuar.':'Preencha este campo para continuar.');
 input.setAttribute('aria-invalid','true');input.focus();
}
let assistantModels={};
function assistantPreferences(){
 const section=h('section',undefined,'account-section assistant-models');
 section.append(h('h3','IA do ReversaShip'),h('p','Estas preferências valem para todos os projetos. O modelo que executa o Reversa continua na Casa de máquinas.','empty-copy'));
 for(const [role,title,purpose] of [
  ['answers','Sugestões de resposta','Ajuda a escrever pedidos personalizados e a responder perguntas. Só funciona quando você pede.'],
  ['interpreter','Interpretação de perguntas','Ajuda a reconhecer perguntas e opções quando o formato da mensagem é ambíguo.']
 ]){
  const row=h('div',undefined,'account-row'),label=h('div',undefined,'account-title');
  const cfg=assistantModels[role];
  const selected=!cfg?'Usar o modelo da tarefa':[ollamaAccount,...s.accounts].some(a=>a.id===cfg.acct)?choice(cfg):'Conta desconectada. Reconecte ou escolha outra conta.';
  label.append(h('strong',title),h('small',purpose),h('span',selected));
  row.append(label);section.append(row);
  const change=btn(row,'Configurar',()=>{
   const dlg=roomDialog(title,change);
   dlg.classList.add('assistant-dialog');
   dlg.append(h('small','IA do ReversaShip · Todos os projetos'),h('p',purpose));
   modelPicker(dlg,cfg,options=>desktop.catalog(options),{
    inherit:'Usar o modelo da tarefa',
    link:()=>{s.addAccount=true;show('Conexões')},
    commit:async model=>{
     assistantModels=await desktop['assistant-model']({role,model});
     dlg.close('salvo');
     if(s.page==='Conexões')draw();
    }
   });
  });
  change.setAttribute('aria-label','Configurar '+title.toLowerCase());
 }
 content.append(section);
}
let formLogin=null;
function connections(){
 pageHead('Contas de IA','As contas vinculadas ficam disponíveis para os seus projetos.');
 for(const account of s.accounts){
  const row=h('div',undefined,'account-row'),text=h('div',undefined,'account-title');
  text.append(h('strong',accountLabel(account)),h('small',accountProviders[account.provider].billing+(desktop&&account.identity?' · '+account.identity:desktop?'':' · conexão simulada')));
  row.append(text);content.append(row);
  if(desktop&&account.provider==='openai'){
   window.reversaAccountSession.mountAccount({desktop,account,h,btn,row,text,linked:verified=>{
    s.accounts=s.accounts.map(item=>item.id===verified.id?verified:item);
    save();
   }});
  }
  if(desktop)btn(row,'Desconectar',async()=>{
   try{
    await desktop['disconnect-account'](account.id);s.accounts=s.accounts.filter(item=>item.id!==account.id);
    for(const p of Object.values(s.projects))if(p.engine.defaultModel?.acct===account.id)p.engine.defaultModel=null;
    if(s.page==='Conexões')show('Conexões');else save();
   }catch(error){note('Conta em uso',error.message)}
  });
 }
 if(s.addAccount){
  const providers=Object.entries(accountProviders).filter(([id,p])=>desktop?!p.projectOnly&&!p.planned:id!=='ollama'&&id!=='anthropic').map(([id,p])=>[id,p.name]);
  const providerField=select('Provedor',providers,s.provider,value=>{s.provider=value;show('Conexões')});
  const router=desktop&&s.provider==='openrouter';
  const claude=desktop&&s.provider==='anthropic';
  info(claude?'Usa a cota da API da Anthropic e pode gerar cobrança. Não usa a assinatura Claude.':accountProviders[s.provider].billing);
  const alias=field('Nome para identificar a conta');alias.placeholder='Ex.: Trabalho';
  const password=claude?field('Chave de API da Anthropic'):router?field('Chave de API do OpenRouter'):null;
  if(password){
   password.type='password';password.id=claude?'rs-anthropic-key':'rs-openrouter-key';password.dataset.private='true';password.autocomplete='off';
   alias.dataset.private='true';alias.autocomplete='off';
  }
  const add=h('div',undefined,'rr-grid'),loginError=h('p');
  loginError.setAttribute('role','alert');loginError.hidden=true;
  content.append(add,loginError);
  const connect=btn(add,desktop?'Conectar conta':'Simular login',async event=>{
   if(!alias.value.trim()){fieldError(alias,'Dê um nome à conta para identificá-la nos projetos.');return}
   if(desktop){
    const button=event.currentTarget;
    if(formLogin)return;
    const login={id:crypto.randomUUID(),cancelled:false};formLogin=login;
    button.disabled=true;button.textContent=claude?'Conectando…':'Aguardando o login…';loginError.hidden=true;
    try{
     providerField.disabled=true;
     const details={name:alias.value.trim(),attempt:login.id};
     const account=claude?await desktop.registerAnthropic(details):router?await desktop.registerOpenRouter(details):await desktop['connect-account']({provider:s.provider,...details});
     s.accounts=s.accounts.filter(item=>item.id!==account.id).concat(account);
     if(button.isConnected){delete s.formDrafts.Conexões;s.addAccount=false;finishConnection()}else save();
    }catch(error){if(!login.cancelled){loginError.textContent=error.message;loginError.hidden=false;button.textContent='Conectar conta';button.disabled=false}}
    finally{providerField.disabled=false;if(password)password.value='';if(formLogin===login)formLogin=null}
    return;
   }
   let n=s.accounts.length;while(s.accounts.some(a=>a.id==='conta-'+n))n++;
   s.accounts.push({id:'conta-'+n,name:alias.value.trim(),provider:s.provider});
   delete s.formDrafts.Conexões;s.addAccount=false;finishConnection();
  },'rr-primary');
  if(claude)connect.id='rs-register-anthropic';
  if(router)connect.id='rs-register-openrouter';
  btn(add,'Cancelar',async event=>{
   if(password)password.value='';
   const pending=formLogin;
   if(desktop&&pending){
    const button=event.currentTarget;button.disabled=true;
    pending.cancelled=true;
    try{await desktop['cancel-account-login']({attempt:pending.id})}
    catch(error){pending.cancelled=false;button.disabled=false;loginError.textContent=error.message;loginError.hidden=false;return}
    if(formLogin&&formLogin!==pending)return;
   }
   delete s.formDrafts.Conexões;s.addAccount=false;finishConnection();
  });
 }else{btn(content,'Vincular conta de IA',()=>{s.addAccount=true;show('Conexões')},'rr-primary')}
 if(desktop){
  const roadmap=h('ul',undefined,'account-roadmap');
  for(const provider of Object.values(accountProviders).filter(item=>item.planned)){
   const row=h('li');row.append(h('span',provider.name),h('small','A implementar'));roadmap.append(row);
  }
  if(roadmap.childElementCount)content.append(roadmap);
  assistantPreferences();
 }
 const repo=h('div',undefined,'account-section');repo.append(h('h3','GitHub'));content.append(repo);
 if(desktop){
  for(const account of githubProfiles){
   const row=h('div',undefined,'account-row'),item=h('div',undefined,'account-title');
   item.append(h('strong',account.login),h('small',account.host));row.append(item);repo.append(row);
   btn(row,'Desconectar',async()=>{
    try{
     await desktop['disconnect-account'](account.id);
     githubProfiles=githubProfiles.filter(other=>other.id!==account.id);
     for(const p of Object.values(s.projects))if(p.github===account.id){delete p.github;delete p.githubPromptResolved}
     if(s.page==='Conexões')show('Conexões');else save();
    }
    catch(error){note('Conta GitHub',error.message)}
   });
  }
  const row=h('div',undefined,'account-row');row.append(h('p','Escolha a conta de cada projeto ao publicar alterações.'));repo.append(row);
  btn(row,'Vincular conta GitHub',()=>openGithubLogin(repo));
  if(githubAuth)drawGithubCode(repo,githubAuth);
 }else{
  const row=h('div',undefined,'account-row');
  row.append(h('p',s.github?'Conta vinculada na simulação.':'Para enviar alterações ao repositório.'));
  btn(row,s.github?'Desconectar':'Conectar GitHub',()=>{s.github=!s.github;show('Conexões')});repo.append(row);
 }
}
async function openGithubLogin(parent){
 if(parent.querySelector('.github-login'))return;
 const panel=h('form',undefined,'github-login');parent.append(panel);
 const label=h('label',undefined,'rr-label'),host=h('input');host.value='github.com';
 label.append(h('span','Servidor GitHub'),host);panel.append(label);
 const status=h('p',undefined,'rr-minor');status.setAttribute('role','status');
 const controls=h('div',undefined,'cm-model-actions');panel.append(controls,status);
 btn(controls,'Cancelar',()=>panel.remove());
 const open=btn(controls,'Conectar pelo navegador',async()=>{
  open.disabled=true;status.textContent='Preparando login no GitHub…';
  try{await desktop['github-link']({host:host.value.trim()});status.textContent='Aguardando o código que o GitHub fornece.'}
  catch(error){status.textContent=error.message;open.disabled=false}
 },'rr-primary');
 panel.onsubmit=event=>{event.preventDefault();if(!open.disabled)open.click()};
 host.focus();
}
function drawGithubCode(parent,auth){
 const panel=h('section',undefined,'rr-note');panel.setAttribute('role','status');
 if(auth.error)panel.append(h('strong','Login GitHub'),h('p',auth.error));
 else{
  panel.append(h('strong','Código do GitHub'),h('p',auth.code));
  btn(panel,'Copiar código e abrir GitHub',()=>desktop['github-code'](auth.id)
   .catch(error=>note('Login GitHub',error.message)),'rr-primary');
 }
 parent.append(panel);
}
async function offerGithub(p,created=false){
 if(!desktop||active()!==p||p.githubPromptResolved)return;
 const result=await desktop['github-info'](projectKey(p)).catch(()=>null);
 if(active()!==p||!result)return;
 if(result.suggested){
  await desktop['github-select']({key:projectKey(p),id:result.suggested});
  p.github=result.suggested;p.githubPromptResolved=true;save();
 }else if(created||result.target||result.accounts.length||githubProfiles.length)return githubDialog(p,result);
}
function importGithub(opener){
 const dlg=roomDialog('Importar do GitHub',opener);
 window.reversaImportGitHub({dlg,h,btn,desktop,accounts:githubProfiles,
  login:()=>{dlg.close();show('Conexões');openGithubLogin(content.querySelector('.account-section'))},
  complete:async({folder,account})=>{
   const selected=await desktop['resolve-folder'](folder);
   const {id}=projectList.selection(defaultProjectFolder,selected,s.projects,discoveredFolders,'');
   const name=selected.split(/[\\/]/).at(-1);
   await desktop.register({key:id,name,folder:selected});
   await desktop['github-select']({key:id,id:account});
   await desktop['open-edit-policy'](id);
   const p=s.projects[id]??=project(name,selected,'local');
   p.github=account;p.githubPromptResolved=true;
   openApp(id,selected);
  }
 });
 root.append(dlg);dlg.showModal();
}
async function githubDialog(p,known){
 const key=projectKey(p);
 const result=known||await desktop['github-info'](key);
 if(active()!==p)return;
 const dlg=roomDialog('GitHub do projeto',el('rs-project-github'));
 const account=window.reversaGitHub({dlg,h,btn,info:result,project:p,key,desktop,
  linked:({account})=>{
   p.github=account;p.githubPromptResolved=true;save();
   note('Repositório vinculado','Nenhuma alteração foi enviada. Confira o destino em GitHub do projeto.');
  },
  link:()=>{dlg.close('link');s.returnGithubProject=key;show('Conexões');openGithubLogin(content.querySelector('.account-section'))},
  saveIdentity:async id=>{
   await desktop['github-select']({key,id});p.github=id;p.githubPromptResolved=true;save();
  }
 });
 return new Promise(resolve=>{
  dlg.addEventListener('close',()=>resolve(dlg.returnValue),{once:true});
  root.append(dlg);dlg.showModal();account.focus();
 });
}
let productionEditing=null;
function editProduction(p){
 productionEditing=projectKey(p);delete s.formDrafts.SSH;show('SSH');
}
function ssh(){
 const projectToEdit=s.projects[productionEditing],existing=projectToEdit?.production;
 pageHead('Produção por SSH','Ao conectar, o ReversaShip prepara a cópia neste PC. Confira a receita em Ambiente e produção antes de executar. O envio exige aprovação.');
 const local=field('Pasta de desenvolvimento no PC');
 local.value=projectToEdit?.path||'';
 local.placeholder=projectList.join(defaultProjectFolder,'nome-do-projeto');
 note('Pasta automática','Deixe a pasta em branco para usar '+defaultProjectFolder+'. Você também pode escolher uma cópia local existente.');
 if(desktop)secondary('Escolher pasta local',async()=>{
  try{
   const selected=await desktop['pick-folder']();
   if(selected){local.value=selected;local.dispatchEvent(new Event('input',{bubbles:true}));local.focus()}
  }catch(error){fieldError(local,error.message)}
 });
 const host=field('Servidor ou apelido SSH'),dir=field('Pasta no servidor');
 host.value=existing?.host||'';dir.value=existing?.folder||'';
 const port=desktop?field('Porta SSH (opcional)'):null;
 if(port){port.inputMode='numeric';port.placeholder='Usar a porta da configuração SSH';port.value=existing?.port||''}
 const identity=desktop?field('Chave privada SSH (opcional)'):null;
 const remember=desktop?h('input'):null;
 if(identity){
  identity.placeholder='Usar a chave da configuração SSH';identity.value=existing?.identityFile||'';
  secondary('Escolher arquivo de chave',async()=>{
   try{
    const file=await desktop['pick-ssh-key']();
    if(file){identity.value=file;identity.dispatchEvent(new Event('input',{bubbles:true}));identity.focus()}
   }catch(error){fieldError(identity,error.message)}
  });
  const unlock=h('label',undefined,'update-ack ssh-remember');
  remember.type='checkbox';
  unlock.append(remember,h('span','Guardar esta chave no agente do Windows para reutilizar a conexão'));
  content.append(unlock,h('small','Para chaves com senha. O Windows pode pedir permissão para ativar o agente. Digite a senha só na janela do OpenSSH. Se sua chave já funciona, deixe desmarcado.'));
 }
 host.placeholder='servidor-trabalho';dir.placeholder='/srv/projetos/meu-app';
 const progress=h('p',undefined,'rr-minor');progress.setAttribute('role','status');content.append(progress);
 primary('Conectar SSH e preparar ambiente',async event=>{
  const folder=absoluteFolder(local.value);
  const server=host.value.trim(),remote=dir.value.trim();
  if(local.value.trim()&&!folder){fieldError(local,'Informe o caminho completo da pasta de desenvolvimento.');return}
  if(!server){fieldError(host,'Informe o servidor ou o apelido SSH.');return}
  if(!remote){fieldError(dir,'Informe a pasta do projeto no servidor.');return}
  const portNumber=port?.value.trim()||'';
  let id=productionEditing||(folder?localFolders().get(folder.toLowerCase())?.[0]:null);
  let p=s.projects[id];
  const identityFile=identity?.value.trim().replace(/^"(.*)"$/,'$1');
  const target={host:server,folder:remote,...(portNumber?{port:portNumber}:{}),...(identityFile?{identityFile}:{})};
  if(desktop){
   const button=event.currentTarget;button.disabled=true;
   progress.textContent='Conectando e preparando o ambiente local. A primeira instalação pode levar alguns minutos.';
   try{
    if(remember.checked){
     progress.textContent='Autorize a chave na janela do Windows…';
     await desktop['ssh-remember'](identityFile);
     remember.checked=false;
     progress.textContent='Chave guardada. Conferindo o servidor…';
    }
    const {project:saved,environment}=await desktop['production-save']({key:id,name:p?.name,folder,target});
    id=saved.key;p=s.projects[id]||project(saved.name,saved.folder,'local');
    p.path=saved.folder;p.production=saved.production;
    p.environmentNotice=environment.error||environment.notice||'Ambiente local disponível em '+environment.url;
   }catch(error){progress.textContent='';fieldError(dir,error.message);button.disabled=false;return}
  }else{
   const name=folder?.split('\\').filter(Boolean).at(-1)||remote.split('/').filter(Boolean).at(-1);
   const localFolder=folder||projectList.join(defaultProjectFolder,name);
   id||='pasta/'+localFolder.toLowerCase();p||=project(name,localFolder,'local');p.path=localFolder;p.production=target;
  }
  p.openedManually=true;
  s.projects[id]=p;productionConnections.set(id,true);
  if(progress.isConnected){productionEditing=null;delete s.formDrafts.SSH;openApp(id)}
  else{save();refreshProjectStatus()}
 });
}

function editPermission(p,opener,request={}){
 if(active()!==p||!desktop||!p.path)return;
 const key=projectKey(p),run=p.journey,question=run?.current,stage=p.stage;
 const plainRequest=request.blocked&&question?.type==='question'&&!question.interaction&&!question.reviewFile&&
  typeof question.activityId==='string'&&question.activityId.startsWith('pergunta-')&&!run.hold;
 const message=request.message;
 const canResume=plainRequest||message?()=>{
  if(active()!==p||p.journey!==run||p.stage!==stage||run.current!==question||run.idle!==true||run.hold||
    run.awaitingReplay||run.sendingAnswer||run.sendingInteraction||run.queuedQuestions?.length||
    !projectSessions.has(key)||run.messageDraft?.trim()||run.interactionDraft||
    Object.values(run.draft||{}).some(value=>String(value||'').trim()))return false;
  if(plainRequest)return !!jTask(p,run.request);
  return run.lastMessage===message&&isIdleWork(p,run)&&!run.nextInteraction&&!documentationReviewFor(p,run);
 }:null;
 const dlg=roomDialog('Permissão de edição',opener);
 window.reversaEdits.open({desktop,key,folder:p.path,dlg,root,h,btn,suggested:request.suggested,canResume,
  onSaved(policy,resume){
   if(active()!==p)return;
   if(resume&&canResume?.()){
    const answer='Atualizei a permissão de edição deste projeto. Confira a configuração e continue do ponto salvo, mantendo as demais aprovações.';
    if(message){
     run.messageDraft=answer;
     sendFollowup(p,run);
     return;
    }
    sendSessionAnswer(p,stage,{answer});
    refreshObserved(p);
   }else{
    const message=policy.mode==='blocked'?'A edição de código está bloqueada.':policy.mode==='limited'?'Edição limitada aos caminhos escolhidos.':'Edição permitida na pasta do projeto.';
    if(request.status?.isConnected)request.status.textContent=message+' Continue pela opção do Reversa abaixo.';
    else note('Permissão salva',message);
   }
  }
 });
}
function showPermissionRequest(p,run){
 if(!desktop||run.source!=='session'||!p.path||(!run.hold&&run.idle!==true))return;
 const free=isIdleWork(p,run);
 const message=free&&!run.nextInteraction&&run.lastMessage;
 const current=run.hold||(free?run.nextInteraction||message:run.current);
 if(!current)return;
 const request=window.reversaEdits.request((current.title||'')+'\n'+(current.detail||current.text||''));
 if(!request)return;
 const panel=h('div',undefined,'edit-request'),caption=h('span');
 const status=h('small','Revise onde o Reversa pode escrever antes de continuar.');
 status.setAttribute('role','status');
 caption.append(h('strong','Permissão de edição'),status);panel.append(caption);
 const open=btn(panel,'Revisar permissão',()=>editPermission(p,open,{...request,blocked:true,status,message}));
 content.append(panel);
}
function vercelGuide(key){
 const guide=h('details',undefined,'route-guide'), project=h('div'),error=h('small');
 project.setAttribute('aria-live','polite');
 guide.append(h('summary','Guia da Vercel'),project,
  h('p','Na Vercel, crie um projeto, selecione o repositório do GitHub e importe-o.'),
  h('p','A branch local é a selecionada neste PC. Você escolhe a branch de produção na Vercel, que faz o deploy e normalmente gera prévias das outras branches.'));
 guide.ontoggle=async()=>{
  project.replaceChildren();
  error.textContent='';
  if(!guide.open)return;
  const loading=h('small','Lendo dados locais…');
  project.append(loading);
  guide.scrollIntoView({block:'nearest'});
  const local=await desktop['github-info']({key,localOnly:true}).catch(()=>null);
  loading.replaceWith(h('small','Repositório GitHub · '+(local?.repository||'Não identificado')),
   h('small','Branch local · '+(local?.branch||'Não identificada')));
 };
 error.setAttribute('role','status');
 btn(guide,'Abrir documentação da Vercel ↗',async()=>{
  error.textContent='';
  try{await desktop['docs-link']('https://vercel.com/docs/git')}
  catch{error.textContent='Não foi possível abrir a documentação no navegador.'}
 });
 guide.append(error);
 return guide;
}
async function environmentDialog(p){
 const key=projectKey(p);
 if(!p.path){editProduction(p);return}
 await bindProject(p);
 if(active()!==p)return;
 const state=await desktop.environment(key);
 const policy=await desktop['edit-policy'](key).catch(()=>null);
 if(active()!==p)return;
 const dlg=roomDialog('Ambiente e produção',el('rs-environments'));
 const status=h('p',state.lastTest?.error||state.lastTest?.output||p.environmentNotice||'', 'rr-minor rs-environment-status');
 status.setAttribute('role','status');
 dlg.append(h('h4','Desenvolvimento no PC'),h('p',p.path,'rr-minor'));
 btn(dlg,'Espaço no PC',()=>{dlg.close();window.reversaStorage({root,desktop,key,h,btn,roomDialog,opener:el('rs-environments')})});
 const scope={project:'Toda a pasta do projeto',limited:'Somente caminhos escolhidos',blocked:'Apenas planejamento e documentação'};
 dlg.append(h('p','Edição de código · '+(scope[policy?.mode]||'Confira a permissão de edição'),'rr-minor'));
 btn(dlg,'Permissão de edição',()=>{dlg.close();editPermission(p,el('rs-environments'))});
 if(state.source==='project')dlg.append(h('p','Receita do projeto · .reversaship/compose.yaml','rr-minor'));
 const localActions=h('div',undefined,'cm-model-actions');dlg.append(localActions,status);
 function operation(buttonElement,work,complete){
  buttonElement.disabled=true;
  void work().then(result=>{status.textContent=complete(result)}).catch(error=>{status.textContent=error.message})
   .finally(()=>{buttonElement.disabled=false});
 }
 if(state.managed){
  status.textContent=state.deployNotice?state.deployNotice+' Confira em Trabalho → Preparar deploy.':'Receita versionada · .reversaship/delivery.json. Confira as etapas antes de executar.';
 }else if(state.source){
  const start=btn(localActions,'Abrir ambiente local',()=>{
   status.textContent='Preparando o ambiente neste computador…';
   operation(start,()=>desktop['environment-start'](key),result=>result.url?'Ambiente local aberto no navegador.':'Ambiente local iniciado.');
  });
  const tests=btn(localActions,'Rodar testes locais',()=>{
   status.textContent='Executando os testes neste computador…';
   operation(tests,()=>desktop['environment-test'](key),result=>result.output||'Testes locais concluídos.');
  });
 }else{
  status.textContent=p.environmentNotice||'Este projeto precisa de uma receita de desenvolvimento local.';
  if(p.production){
   const retry=btn(localActions,'Preparar ambiente local',()=>{
    status.textContent='Preparando o ambiente neste computador…';
    operation(retry,()=>desktop['environment-start'](key),()=>{
     if(dlg.open){dlg.close();void environmentDialog(p).catch(error=>note('Ambiente e produção',error.message))}
     return 'Ambiente local iniciado.';
    });
   });
  }
 }
 dlg.append(h('h4','Produção por SSH'));
 btn(dlg,p.production?'Editar destino SSH':'Configurar destino SSH',()=>{dlg.close();editProduction(p)});
 if(p.production){
  dlg.append(h('p',p.production.host+':'+p.production.folder,'rr-minor'));
  const controls=h('div',undefined,'cm-model-actions');dlg.append(controls);
  const result=h('p',state.lastDelivery?'Última revisão enviada · '+state.lastDelivery.commit.slice(0,12):'','rr-minor');
  result.setAttribute('role','status');dlg.append(result);
  const verify=btn(controls,'Verificar conexão',async()=>{
   verify.disabled=true;
   try{
    const ok=await desktop['production-check'](key);productionConnections.set(key,ok);
    result.textContent=ok?'Conexão com a pasta de produção confirmada.':'O caminho do servidor mudou.';
   }catch(error){productionConnections.set(key,false);result.textContent=error.message}
   finally{verify.disabled=false;refreshProjectStatus()}
  });
  const approval=h('section');dlg.append(approval);
  if(state.managed)window.reversaUpdates({dlg,approval,controls,result,desktop,key,h,btn});
  else {
   approval.append(h('p','O envio por SSH não ativa a revisão. Para planejar a atualização, use Trabalho → Preparar deploy.','rr-minor'));
   btn(controls,'Revisar envio',async event=>{
   const review=event.currentTarget;
   review.disabled=true;approval.replaceChildren();
   try{
    const revision=await desktop['production-review'](key);
    approval.append(h('p',revision.commit.slice(0,12)+' · '+revision.title),
     h('p','A revisão testada será enviada para o servidor. A ativação segue o procedimento de implantação do projeto.','rr-minor'));
    const send=btn(approval,'Enviar revisão por SSH',async()=>{
     send.disabled=true;review.disabled=true;
     result.textContent='Enviando a revisão aprovada…';
     try{
      const receipt=await desktop['production-send']({key,commit:revision.commit,destination:revision.destination});
      result.textContent='Revisão enviada. A versão em uso não foi trocada pelo app. · '+receipt.ref+(receipt.warning?' '+receipt.warning:'');approval.replaceChildren();
     }catch(error){result.textContent=error.message;approval.replaceChildren()}
     finally{review.disabled=false}
    },'rr-primary');
   }catch(error){result.textContent=error.message}
   finally{review.disabled=false}
   });
  }
 }
 dlg.append(vercelGuide(key));
 root.append(dlg);dlg.showModal();
}
const teamNames=['Descoberta','Ideação','Projeto novo','Funcionalidades','Migração','Documentação visual','Defeitos','Qualidade de código','Design de interface','Precificação','Automação n8n'];
const agentIndex=catalog.flatMap((team,i)=>team[4].map(([id,description])=>({id,description,team:i})));
function agentName(id){
 if(id==='reversa')return 'Coordenador da análise';
 return id.replace(/^reversa-/,'').split('-').map(v=>v.charAt(0).toUpperCase()+v.slice(1)).join(' ');
}
const roomNames={reversa:'Coordenação','reversa-scout':'Scout','reversa-archaeologist':'Arqueólogo','reversa-detective':'Detetive','reversa-writer':'Redator','reversa-reviewer':'Revisor'};
const roomName=id=>roomNames[id]||agentName(id);
const stageInfo={
 specialBrief:[null,'Preparar o trabalho','Aguardando os detalhes do pedido.'],
 gate:[null,'Aguardar documentação','O pedido está guardado até a documentação ficar completa.'],
 discovery:['reversa','Escolher o ritmo da análise','Aguardando suas preferências para esta análise.'],
 docPlan:['reversa','Aprovar o plano','O plano de descoberta está pronto para sua decisão.'],
 docDepth:['reversa','Definir a profundidade','Aguardando sua escolha de profundidade.'],
 docScan:['reversa-archaeologist','Examinar o projeto','Análise de exemplo em andamento.'],
 docCheck:['reversa-reviewer','Revisar as evidências','Conferência das perguntas de exemplo.'],
 docAsk:['reversa-reviewer','Esclarecer uma dúvida','Aguardando sua resposta.'],
 docReview:['reversa-reviewer','Revisar as dúvidas','As perguntas da revisão estão disponíveis neste projeto.'],
 runQuestions:['reversa-clarify','Revisar uma decisão','Aguardando sua resposta à questão de exemplo.'],
 docOrg:['reversa','Organizar a documentação','A profundidade foi registrada. Falta escolher como organizar os documentos.'],
 scoutPreview:['reversa-scout','Preparar o inventário','O Scout recebeu as preferências de análise.'],
 awaitInventory:['reversa-scout','Aguardar a análise dos arquivos','A preparação simulada terminou. A leitura dos arquivos depende da integração.'],
 docReady:['reversa-reviewer','Conferir a cobertura','A documentação disponível foi conferida.'],
 newBrief:['reversa-new','Descrever a ideia','Aguardando a descrição do novo projeto.'],
 newIdeaReview:['reversa-ideator','Conferir a ideia','Aguardando sua decisão sobre a ideia.'],
 newPersona:['reversa-researcher','Definir o público','A ideia está salva. Quem vai usar o projeto?'],
 newRequirements:['reversa-drafter','Conferir os requisitos','Aguardando sua revisão dos requisitos da primeira versão.'],
 newSpec:['reversa-spec-sdd','Especificar a primeira versão','Ideia e público registrados. Os requisitos estão disponíveis.'],
 newBuild:['reversa-coding','Preparar a construção','Especificação recebida. A execução depende da integração.'],
 bug:['reversa-debugger','Registrar o problema','Aguardando seu relato do problema.'],
 bugFix:['reversa-debugger-fix','Investigar a correção','O relato foi recebido para diagnóstico.'],
 feature:['reversa-forward','Descrever a função','Aguardando seu pedido de funcionalidade.'],
 featureClarify:['reversa-clarify','Esclarecer o requisito','O pedido foi registrado. Há uma decisão para esclarecer.'],
 featureBuild:['reversa-coding','Preparar a mudança','O pedido e a decisão estão disponíveis para a construção.'],
 done:[null,'Registrar a entrega','A entrega de exemplo está disponível na documentação.'],
 docAdjust:['reversa','Ajustar o plano','Aguardando sua alteração.'],
 featureBlocked:['reversa-forward-autonomous','Verificar bloqueio da fila','A edição está bloqueada na pré-checagem de exemplo.'],
 featureEnd:[null,'Encerrar no alvo escolhido','O exemplo chegou ao limite de etapas escolhido para a fila.'],
 ...routeSteps,...specialistSteps
};
function workMode(p){const st=p.stage;if(st?.startsWith('doc')||['discovery','scoutPreview','awaitInventory'].includes(st))return 1;return p.purpose??p.pending??1}
function flowLabel(mode,path){
 const variant=workPaths[flowKinds[mode]]?.find(([value])=>value===path);
 if(mode===7&&variant){
  const family=familyByPath.get(path);
  if(family[2]||family[1].length>1)return (family[2]?flowNames[family[2]]:family[0])+' › '+variant[1];
 }
 return variant&&path!=='standard'?variant[1]:workNames[mode];
}
function trackPassage(p,to,reason,kind='Mudança de fluxo'){
 const mode=workMode(p),path=p.specialRun?.kind===flowKinds[mode]?p.specialRun.path:null;
 const origin=p.engine.history?.at(-1);
 p.nextTrace={from:flowLabel(mode,path),sourceTime:origin?.mode===mode?origin.steps[0][1]:null,to,reason,kind,at:Date.now()};
}
function workTitle(p,mode){
 if(p.specialRun?.kind===flowKinds[mode])return p.specialRun.subject;
 if(mode===3&&p.questionRun?.kind==='feature'&&!['feature','gate','specialBrief'].includes(p.stage))return p.request;
 if(mode===2&&p.questionRun?.kind==='bug'&&!['bug','gate','specialBrief'].includes(p.stage))return p.bugReport;
 if(mode===1)return 'Documentar '+p.name;
 if(mode===0)return 'Criar '+p.name;
 return '';
}
function recordMachineStage(p){
 if(p.journey)return;
 if(p.preparing||!p.stage||!stageInfo[p.stage])return;
 const e=p.engine,tasks=e.history??=[],mode=workMode(p);let task=tasks.at(-1);
 const preparing=['gate','discovery','docPlan','docDepth','docOrg','docAdjust','specialBrief','feature','bug'].includes(p.stage);
 const passage=p.nextTrace?.to===mode&&(!preparing||p.nextTrace.kind==='Retomada'&&p.stage!=='gate')?p.nextTrace:null;
 if(!task||task.mode!==mode||(task.steps.at(-1)[0]==='done'&&p.stage!=='done')){
  const waiting=tasks.find(t=>t.mode===mode&&t.steps.at(-1)?.[0]==='gate');
  if(waiting&&p.stage!=='gate'){tasks.splice(tasks.indexOf(waiting),1);task=waiting}
  else task={mode,steps:[]};
  tasks.push(task);
 }
 if(passage){
  const path=p.specialRun?.kind===flowKinds[mode]?p.specialRun.path:p.flowRequests?.[mode]?.path;
  const destination=flowLabel(mode,path||task.path);
  (task.origins??=[]).push({...passage,destination,at:Date.now()});delete p.nextTrace;
 }
 if(p.specialRun?.kind===flowKinds[mode])task.path=p.specialRun.path;
 else if(mode===p.purpose&&p.flowRequests?.[mode]?.path)task.path=p.flowRequests[mode].path;
 if(p.stage==='done'&&p.specialRun?.document)task.document=p.specialRun.document;
 const caption=workTitle(p,mode);if(caption)task.name=caption;
 const key=p.stage==='scoutPreview'&&e.run?.until===null?'scoutPaused':p.stage;
 if(task.steps.at(-1)?.[0]!==key){const row=[key,Date.now()],agent=actualAgent(p,p.stage);if(agent&&agent!==stageInfo[p.stage][0])row.push(agent);task.steps.push(row)}
}
const sampleStages=[
 ['reversa',0,5,0,[],'Organizar a análise','Pedido de documentação recebido.','Pedido de documentação'],
 ['reversa-scout',5,15,1,[0],'Levantar as partes do app','Levantamento enviado para análise.','Escopo da análise'],
 ['reversa-archaeologist',15,25,2,[1],'Examinar o código','Lógica e dependências identificadas no exemplo.','Inventário de arquivos'],
 ['reversa-detective',25,41,3,[2],'Investigar as regras','Regras e exceções reunidas no exemplo.','Análise do código'],
 ['reversa-architect',27,41,3,[2],'Mapear as conexões','Conexões entre módulos descritas no exemplo.','Análise do código'],
 ['reversa-writer',41,55,4,[3,4],'Escrever a documentação','Rascunho preparado a partir das duas análises.','Arquitetura e regras identificadas'],
 ['reversa-reviewer',55,66,5,[5],'Revisar o documento','Revisão da documentação de exemplo finalizada.','Rascunho da documentação']
];
const roomUi=new Map();
function followCurrentRoom(id){
 const ui=roomUi.get(id)||{};
 Object.assign(ui,{view:'flow',task:null,selected:null});
 roomUi.set(id,ui);
}
const bugPriorities=['P0','P1','P2','P3'];
function priorityRank(item){
 return window.reversaWork.rank(item);
}
function orderedQueue(p){
 return p.engine.queue.map((stored,index)=>({stored,index,...queueInfo(p,stored)}))
  .sort((a,b)=>priorityRank(a)-priorityRank(b));
}
const queueCommands=new Map([
 ['reversa',[1,'standard']],['reversa-autonomous',[1,'standard']],
 ['reversa-debugger',[2,'standard']],['reversa-debugger-fix',[2,'standard']],
 ['reversa-forward',[3,'standard']],['reversa-forward-autonomous',[3,'standard']]
]);
for(const id of projectFlowIds)for(const [path] of workPaths[flowKinds[id]]){
 const route=specialistRoutes[path];if(route?.agent)queueCommands.set(route.agent,[id,path]);
}
// An internal specialist inherits the team's workflow unless it has a direct entry above.
const teamWorkflows=[[1,'standard'],[4,'idea'],[0,null],[3,'standard'],[6,'migration'],[1,'site'],[2,'standard'],[5,'improve'],[5,'interface'],[7,'pricing'],[1,'n8n']];
catalog.forEach((team,index)=>{
 for(const [agent] of team[4])if(!queueCommands.has(agent))queueCommands.set(agent,teamWorkflows[index]);
});
function queueInfo(p,item){
 const source=item?.command||item?.agent||(typeof item==='string'?item:'');
 const command=String(source||item?.flow||'').trim().split(/\s+/)[0].replace(/^\//,'');
 const native=queueCommands.get(command);
 const modeId=typeof item==='number'?item:Number.isInteger(item?.mode)?item.mode:flowKinds.indexOf(item?.flow??'');
 const mode=modeId>=0&&modeId<flowKinds.length?modeId:native?.[0]??null;
 const saved=mode===null?null:p.flowRequests?.[mode];
 const path=item?.path||(native?.[0]===mode?native[1]:null)||saved?.path;
 const flow=mode===null?(item?.flow||source||flowNames.extra):flowLabel(mode,path);
 return {mode,path,flow,source,name:item?.name||item?.title||source||flow,priority:item?.priority??saved?.priority};
}
function parkPending(p){
 const mode=p.pending;
 if(mode==null)return;
 const request=p.flowRequests?.[mode],path=selectedPath(p,mode);
 if(!orderedQueue(p).some(item=>item.mode===mode&&item.path===path)){
  p.engine.queue.unshift({mode,path,request,name:flowLabel(mode,path)});
 }
 p.pending=null;
}
function openNextRequest(p,entry=null){
 if(!workAvailable(p))return;
 parkPending(p);
 const queue=orderedQueue(p),next=entry?queue.find(item=>Object.hasOwn(entry,'stored')?item.stored===entry.stored:item.mode===entry.mode&&item.path===entry.path):queue.find(item=>item.mode!=null);
 if(!next||next.mode==null)return;
 const kind=flowKinds[next.mode]||'new',opts=next.stored?.request||p.flowRequests?.[next.mode]||{};
 const path=next.path||pathFor(kind,opts),task={id:jId(p),kind,path,name:next.name,type:next.source?'Pedido do Reversa':'Pedido feito por você',priority:next.priority,status:'Pendente',at:Date.now(),launchOptions:{...opts}};
 journal(p).push(task);p.engine.queue.splice(next.index,1);
 openRecordedTask(p,task);
}
function currentWork(p){
 if(p.journey&&managed(p).delivered&&!outstandingBranches(p,p.journey))return null;
 if(p.journey){const r=p.journey,t=jTask(p,r.id),trace=p.engine.history?.at(-1);return {mode:p.purpose,path:r.path,flow:journeyLabel(r.kind,r.path),name:t.name,stage:journeyHeading(p,r),status:journeyStatus(p,r),record:trace?.runId===r.id?trace:null}}
 if(!p.stage||p.stage==='done')return null;
 const mode=workMode(p);
 const latest=p.engine.history?.at(-1);
 const record=!p.preparing&&latest?.mode===mode&&['scoutPaused',p.stage].includes(latest.steps.at(-1)?.[0])?latest:null;
 const path=p.specialRun?.kind===flowKinds[mode]?p.specialRun.path:p.flowRequests?.[mode]?.path||record?.path;
 const flow=flowLabel(mode,path);
 const finding=mode===2?currentFinding(p):null;
 const name=finding?.name||workTitle(p,mode)||record?.name||flow;
 const stage=stageInfo[p.stage]?.[1]||'Preparar o trabalho';
 const status=p.stage==='gate'?'Aguarda documentação':p.preparing?'Em preparação':progressFrame(p).status;
 return {mode,path,flow,name,stage,status,record,finding};
}
let stopRoom=null,refreshRoomProgress=null;
function machineChoices(p,filter){
 const e=p.engine,current=currentWork(p),byTask=new Map();
 for(const trace of e.history||[]){
  if(!filter.task(trace))continue;
  const grouped=trace.runId&&Array.isArray(trace.activity);
  const key=grouped?'work-'+trace.runId:'task-'+(trace.runId||trace.mode)+'-'+(trace.segment||0)+'-'+trace.steps[0][1];
  const choice=byTask.get(key)||{key,traces:[]};
  if(grouped)choice.traces.push(trace);
  choice.task=trace;choice.current=trace===current?.record;
  choice.name=choice.current?current.name:trace.name||workNames[trace.mode];
  byTask.delete(key);byTask.set(key,choice);
 }
 const tasks=[...byTask.values()];
 if(current&&!current.record&&filter.task({runId:p.journey?.id}))tasks.push({key:'current',name:current.name,current:true});
 if(p.pending!=null&&current?.mode!==p.pending&&!tasks.some(t=>t.task?.mode===p.pending&&t.task.steps?.at(-1)?.[0]!=='done'))tasks.push({key:'pending',name:workNames[p.pending],queued:true});
 orderedQueue(p).filter(item=>filter.task({taskId:item.stored?.taskId||item.stored?.id,runId:item.stored?.runId})).forEach(item=>tasks.push({key:'queue-'+item.index,name:item.name,queued:true}));
 if(!current&&e.demoAt)tasks.push({key:'demo',name:'Documentar projeto',demo:true});
 return tasks;
}
function roomEvents(p,task){
 if(!task||task.queued)return [];
 if(task.demo){
  const origin=p.engine.demoAt??=Date.now()-16000,age=(Date.now()-origin)/1000;
  return sampleStages.map(([agent,start,end,level,from,label,detail,input])=>({agent,level,from,label,detail,input,at:origin+start*1000,state:age>=end?'done':age>=start?'live':'future',status:age>=end?'Concluído':age>=start?'Trabalhando':'Na sequência'}));
 }
 if(!task.task)return [];
 if(task.task.activity){
  const rows=observedRoomEvents(task.traces?.length?task.traces:[task.task]),run=task.current?p.journey:null;
  if(run?.source==='session'&&(run.hold||!projectSessions.has(projectKey(p))))return rows.map(a=>a.state==='live'?{...a,state:'wait',status:run.hold?.status||'Último estado conhecido'}:a);
  return rows;
 }
 const taskActive=task.current;
 let level=-1,previous=null,previousAgent=null;
 const events=task.task.steps.map(([key,at,recordedAgent],i,all)=>{
  const paused=key==='scoutPaused',[sourceAgent,label,detail]=stageInfo[paused?'scoutPreview':key];
  const agent=recordedAgent||(key==='runQuestions'?(['reversa-new','reversa-reviewer','reversa-debugger','reversa-clarify'][task.task.mode]||sourceAgent):sourceAgent);
  const blocked=key==='gate'&&p.pending===task.task.mode&&i===all.length-1;
  const done=!blocked&&(i<all.length-1||!taskActive||['done','docReady','featureEnd','featureSync'].includes(key));
  const running=!paused&&!!p.engine.run?.until&&!done;
  const status=done?'Concluído':blocked?'Aguardando documentação':running?'Trabalhando':paused?'Pausado':['docClosure','awaitInventory','newBuild','bugClose','featureSync'].includes(key)?'Aguardando integração':'Aguardando';
  const newAgent=agent&&previousAgent!==agent,from=[];
  if(newAgent){level++;previous=i;previousAgent=agent}
  return {agent,from,level,label:paused?'Pausar a preparação':label,detail:paused?'Você pausou a simulação do inventário.':detail,at,state:done?'done':running?'live':'wait',status};
 });
 return events;
}
const timeOf=at=>new Date(at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'America/Sao_Paulo'});
function currentFinding(p){
 const ref=p.activeFinding;
 return ref&&p.workDivisions?.[ref.group]?.jobs[ref.index];
}
const openedFindings=new Set();
function projectTasks(){
 const p=active(),history=p.engine.history||[],current=currentWork(p);
 const work=managed(p);
 pageHead('Tarefas','');
 const changes=history.flatMap(task=>(task.origins||[]).map(origin=>({...origin,task})));
 const events=[...changes,...(p.workDivisions||[])].sort((a,b)=>b.at-a.at);
 const openDoc=(name)=>{p.docSection=name;show('Documentação')};
 function documentLink(parent,name){
  if(name&&Object.hasOwn(p.docs,name))btn(parent,'Abrir '+name,()=>openDoc(name),'rr-back');
 }
 function jobDetail(parent,group,job){
  const row=h('details',undefined,'trace-child'),summary=h('summary');
  const openedKey=s.id+'|'+job.document,activeJob=current?.finding===job;
  row.open=openedFindings.has(openedKey);
  row.ontoggle=()=>{if(row.isConnected){if(row.open)openedFindings.add(openedKey);else openedFindings.delete(openedKey)}};
  const status=job.status||(currentFinding(p)===job&&!complete(p)?'Aguarda documentação':activeJob?'Correção em andamento':'Defeito registrado');
  summary.append(h('strong',job.name),h('small',[bugPriorities.includes(job.priority)?job.priority:null,'Consertar algo',status,job.answer?'Resposta registrada':'Uma pergunta pendente'].filter(Boolean).join(' · ')));row.append(summary);
  row.append(h('p','Origem · '+group.from+' · '+group.subject));
  const label=h('label',undefined,'rr-label');label.append(h('span',job.question));row.append(label);
  if(job.answer)label.append(h('p',job.answer));
  else{
   const input=h('textarea');input.value=job.draft||'';input.setAttribute('aria-label',job.question);
   input.oninput=()=>{job.draft=input.value;save()};label.append(input);
   btn(row,'Salvar resposta',()=>{
    if(!input.value.trim()){fieldError(input);return}
    job.answer=input.value.trim();delete job.draft;
    writeDoc(p,job.document,'Defeito simulado · '+group.subject+'\n\n'+job.name+'\n\n'+job.question+'\n'+job.answer);
    show('Tarefas');
   },'rr-back');
  }
  documentLink(row,job.document);documentLink(row,job.questions);documentLink(row,job.result);
  if(activeJob&&p.stage&&p.stage!=='done')btn(row,'Acompanhar correção',()=>show('Sessão'));
  else if(!job.result&&!workBusy(p))btn(row,'Iniciar tarefa',()=>{
   if(!workAvailable(p)||job.result)return;
   let task=jTask(p,job.taskId);
   if(!task){task={id:jId(p),kind:'bug',path:'standard',name:job.name,type:'Tarefa do Reversa',detail:'Origem · '+group.from+' · '+group.subject,priority:job.priority,status:'Pendente',at:group.at,legacyFinding:{group:p.workDivisions.indexOf(group),index:group.jobs.indexOf(job)}};journal(p).push(task);job.taskId=task.id}
   openRecordedTask(p,task);
  });
  parent.append(row);
 }
 const delivery=!current&&work.delivered&&work.task;
 const label=delivery?'Entrega em Trabalho':'Tarefa atual';
 const now=h('section',undefined,'tasks-now');now.setAttribute('aria-label',label);now.append(h('h3',label));content.append(now);
 if(current){
  const details=new Set([current.flow,current.stage,current.status].filter(label=>label&&label!==current.name));
  now.append(h('strong',current.name),h('p',[...details].join(' · ')));
  if(p.journey){now.append(h('small',taskOrigin(p,jTask(p,p.journey.id))));answeredRequests(p,p.journey.id,now)}
  btn(now,'Abrir em Trabalho',()=>show('Sessão'),'rr-back');
  if(canArchive(p,work.current))btn(now,'Arquivar trabalho',()=>archiveWork(p,work.current));
  if(work.current)showCheckpoint(work.current,now);
  if(current.finding){const group=p.workDivisions[p.activeFinding.group];jobDetail(now,group,current.finding)}
 }else if(delivery&&work.pending.includes(delivery)){
  // The pending card already carries the result and its action.
  now.remove();
 }else if(delivery){
  now.append(h('strong',delivery.result?.title||delivery.name));
  if(delivery.followup)now.append(h('p',work.status));
  btn(now,'Ver resultado em Trabalho',()=>show('Sessão'),'rr-back');
 }else if(!p.journey&&!work.pending.length&&!work.history.length&&!work.archived.length&&!work.suggestions.length&&!events.length&&!orderedQueue(p).length){
  now.append(h('p','Você ainda não iniciou um trabalho neste projeto.'));
  btn(now,'Escolher um trabalho',()=>show('Projeto'),'rr-back');
 }else {now.append(h('p','Nenhuma tarefa em andamento.'));if(p.journey)btn(now,'Ver conversa em Trabalho',()=>show('Sessão'),'rr-back')}

 const pending=h('section',undefined,'tasks-pending');pending.setAttribute('aria-label','Tarefas pendentes');pending.append(h('h3','Pendentes'));content.append(pending);
 const entries=orderedQueue(p);
 for(const item of work.pending)entries.push({ledger:item,priority:item.priority});
 if(p.pending!=null&&current?.mode!==p.pending&&!(p.pending===2&&currentFinding(p))&&!entries.some(item=>item.mode===p.pending))entries.unshift(queueInfo(p,p.pending));
 for(const group of p.workDivisions||[])for(const job of group.jobs){
  if(!job.result&&!job.taskId&&job!==current?.finding)entries.push({group,job,priority:job.priority});
 }
 entries.sort((a,b)=>priorityRank(a)-priorityRank(b));
 if(!entries.length&&!work.history.length&&!work.suggestions.length&&!current&&!delivery)pending.remove();
 else if(!entries.length)pending.append(h('p','Nenhum pedido pendente.','rr-minor'));
 else{
  const items=h('ol',undefined,'pending-items');pending.append(items);
  for(const entry of entries){
   const li=h('li');items.append(li);
   if(entry.ledger){ledgerCard(p,entry.ledger,li);continue}if(entry.job){jobDetail(li,entry.group,entry.job);continue}
   const state=needsCoverage(entry.mode,entry.path)&&!complete(p)?'Aguarda documentação':'Pendente';
   const source=entry.mode===null&&entry.source!==entry.name?entry.source:null;
   li.append(h('strong',entry.name),h('small',[bugPriorities.includes(entry.priority)?entry.priority:null,entry.name!==entry.flow?entry.flow:null,source,state].filter(Boolean).join(' · ')));
   if(entry.mode!=null&&!workBusy(p))btn(li,'Iniciar tarefa',()=>openNextRequest(p,entry));
  }
 }
 if(workBusy(p)&&entries.some(x=>x.job||x.mode!=null||x.ledger&&canStartTask(x.ledger)))pending.append(h('p','Para iniciar outra tarefa, clique em “Escolher outro trabalho” na aba Trabalho quando o projeto estiver livre.','rr-minor'));
 const suggestions=work.suggestions;if(suggestions.length){const box=h('section',undefined,'tasks-pending');box.append(h('h3','Sugestões'));content.append(box);for(const t of suggestions)ledgerCard(p,t,box)}
 appendJourneyHistory(p,work);
 if(work.archived.length){
  const archived=taskSection('Arquivados',work.archived.length);
  archived.addEventListener('toggle',()=>{
   if(!archived.open)for(const card of archived.querySelectorAll('details[open]'))card.open=false;
  });
  archived.append(h('small','Restaurar devolve o trabalho à lista sem iniciar a execução.'));
  for(const t of work.archived)ledgerCard(p,t,archived);
 }
 if(!events.length)return;
 const past=h('details',undefined,'task-history');past.append(h('summary','Histórico e origem das tarefas'));content.append(past);
 const list=h('ol',undefined,'trace-list');past.append(list);
 for(const event of events){
  const item=h('li',undefined,'trace-event'),names=h('div',undefined,'trace-names');list.append(item);
  const date=new Date(event.at).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'});
  item.append(h('small',(event.kind||(event.jobs?'Desdobramento':'Mudança de fluxo'))+' · '+date+' · '+timeOf(event.at)),names);
  if(event.jobs){
   names.append(h('strong',event.from+' · '+event.subject));item.append(h('p','A inspeção abriu '+(event.jobs.length===1?'um registro próprio.':event.jobs.length+' registros independentes.')));
   for(const job of event.jobs){if(job.result)jobDetail(item,event,job);else item.append(h('p',job.name))}
   if(event.document)documentLink(item,event.document);
  }else{
   const task=event.task;names.append(h('span',event.from),h('span','→'),h('strong',event.destination||flowLabel(task.mode,task.path)));
   item.append(h('p',event.reason));
   const source=history.find(t=>t.steps[0]?.[1]===event.sourceTime);
   for(const related of new Set([source,task].filter(Boolean))){
    if(related.questions)documentLink(item,related.questions);
    if(related.document)documentLink(item,related.document);
   }
  }
 }
}
function roomDialog(target,opener){
 const dlg=h('dialog',undefined,'cm-dialog');dlg.setAttribute('aria-label',target);dlg.dataset.project=s.id;dlg.dataset.page=s.page;
 const head=h('div',undefined,'cm-dialog-head');head.append(h('h3',target));btn(head,'Fechar',()=>dlg.close(),'cm-tool');
 dlg.append(head);
 dlg.onclose=()=>{dlg.remove();if(opener?.isConnected)opener.focus()};
 dlg.addEventListener('click',ev=>{if(ev.target===dlg){const r=dlg.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dlg.close()}});
 return dlg;
}
function modelDialog(opener,onSaved){
 const p=active(),e=p.engine,current=e.defaultModel,binding=projectSessions.get(s.id);
 const loadCatalog=binding?.loadModelCatalog||(desktop?options=>desktop.catalog(options):null);
 const dlg=roomDialog('Modelo do projeto',opener);
 dlg.append(h('small',p.name),h('p','O Reversa usa esta configuração nos novos trabalhos deste projeto.'));
 dlg.addEventListener('close',()=>{
  if(dlg.returnValue!=='vincular'&&p.pendingDesktopStart){delete p.pendingDesktopStart;save()}
 });
 modelPicker(dlg,current,loadCatalog,{
  link:()=>{s.roomReturn={project:s.id,view:roomUi.get(s.id)?.view};s.addAccount=true;show('Conexões')},
  commit:model=>{
   e.defaultModel=model;
   const next=p.pendingDesktopStart;
   delete p.pendingDesktopStart;
   save();onSaved();dlg.close('salvo');
   if(next&&model&&active()===p)startJourney(p,next.kind,next.path,next.opts,next.record?jTask(p,next.record):undefined);
  }
 });
}
function modelPicker(dlg,current,loadCatalog,actions){
 dlg.classList.add('model-picker');
 const accountField=h('select'),modelField=h('select'),effortField=h('select'),speedField=h('select');
 const reviewer=h('select'),reviewHint=h('small'),speedHint=h('small');
 const project=!!loadCatalog&&!actions.inherit;
 const rows=[['Conta',accountField],['Modelo',modelField],['Nível de raciocínio',effortField],['Velocidade',speedField]];
 if(project)rows.push(['Aprovações de operações',reviewer]);
 const grid=h('div',undefined,'model-grid');dlg.append(grid);
 for(const [title,field] of rows){
  const label=h('label',undefined,'rr-label');
  field.setAttribute('aria-label',title);
  label.append(h('span',title),field);grid.append(label);
  if(field===speedField)grid.append(speedHint);
  if(field===reviewer)grid.append(reviewHint);
 }
 reviewer.add(new Option('Revisão automática pelo Codex','auto_review'));
 reviewer.add(new Option('Perguntar a mim','user'));
 reviewer.value=current?.approvalsReviewer==='user'?'user':'auto_review';
 reviewer.onchange=()=>{reviewHint.textContent=reviewer.value==='user'?
  'Você decide quando o Codex pede permissão. As opções variam conforme a operação.':
  'O Codex avalia os pedidos compatíveis e pode autorizar ou recusar. As decisões do Reversa continuam com você.'};
 reviewer.onchange();
 const accounts=desktop?[...s.accounts.filter(a=>a.provider!=='google'),...(project?[antigravityAccount]:[]),ollamaAccount]:s.accounts;
 accountField.add(new Option(actions.inherit||(accounts.length?'Escolha uma conta':'Nenhuma conta vinculada'),''));
 for(const account of accounts)accountField.add(new Option(accountLabel(account),account.id));
 const missingClaude=desktop&&(current?.acct==='claude-native'||current?.provider==='anthropic'&&
  (current.profile!=null||!accounts.some(a=>a.id===current.acct&&a.provider==='anthropic')));
 if(missingClaude)accountField.add(new Option('Claude · conta indisponível','missing-claude'));
 const missingRouter=desktop&&current?.provider==='openrouter'&&!accounts.some(a=>a.id===current.acct&&a.provider==='openrouter');
 if(missingRouter)accountField.add(new Option('OpenRouter · conta indisponível','missing-openrouter'));
 accountField.value=missingClaude?'missing-claude':missingRouter?'missing-openrouter':current?.acct??'';
 if(accountField.selectedIndex<0)accountField.value='';
 accountField.disabled=!accounts.length;
 const message=h('p',undefined,'cm-model-current');message.setAttribute('aria-live','polite');dlg.append(message);
 const controls=h('div',undefined,'cm-model-actions');dlg.append(controls);
 const linkAccount=btn(controls,'Vincular conta de IA',()=>{dlg.close('vincular');actions.link()});
 const retryCatalog=btn(controls,'Recarregar modelos',()=>void fillModels(selection()||current));
 retryCatalog.hidden=true;
 let account,models=[],request=0,preferred=current;
 function selection(){
  const model=models.find(m=>m.id===modelField.value);
  const effort=effortField.value;
  return model?{acct:account.id,model:model.originalId??model.id,modelLabel:model.label,
   ...(desktop&&['anthropic','openrouter','google'].includes(account.provider)?{provider:account.provider}:{}),
   ...(project?{approvalsReviewer:reviewer.value}:{}),
   ...(speedField.value?{serviceTier:speedField.value,speedLabel:speedField.selectedOptions[0].textContent}:{}),
   ...(effort?{reasoningEffort:effort,reasoningLabel:effortField.selectedOptions[0].textContent}:{})}:null;
 }
 const commit=btn(controls,'Salvar',async()=>{
  if(commit.disabled)return;
  const choice=selection();
  const enabled=Array.from(dlg.querySelectorAll('select,button')).filter(node=>!node.disabled);
  enabled.forEach(node=>node.disabled=true);
  try{await actions.commit(choice)}
  catch(error){enabled.forEach(node=>node.disabled=false);message.textContent=error.message||'Não foi possível salvar o modelo.'}
 },'rr-primary');
 function setEfforts(label,efforts=[]){
  effortField.replaceChildren(new Option(label,''));
  for(const {id,label} of efforts)effortField.add(new Option(label||effortNames[id]||id,id));
  effortField.disabled=!efforts.length;
 }
 function setSpeeds(label,model){
  const speeds=model?.speeds||[];
  speedField.replaceChildren();
  if(!speeds.length)speedField.add(new Option(label,''));
  for(const item of speeds)speedField.add(new Option(item.label||item.id,item.id));
  speedField.disabled=speeds.length<2;
  if(speeds.some(t=>t.id===model.defaultServiceTier))speedField.value=model.defaultServiceTier;
  speedField.onchange=()=>{
   const active=speeds.find(t=>t.id===speedField.value);
   const factor=active?.description?.match(/\b\d+(?:\.\d+)?x\b/i)?.[0];
   speedHint.textContent=active&&active.id!=='default'?
    (factor?'Velocidade de até '+factor+'. ':'')+'Pode consumir mais da cota da conta.':'';
   speedHint.hidden=!speedHint.textContent;
  };
  speedField.onchange();
 }
 async function readCatalog(selectedAccount,model=null){
  if(loadCatalog){
   const catalog=await loadCatalog({account:selectedAccount.id,provider:selectedAccount.provider,model,
    ...(selectedAccount===ollamaAccount||selectedAccount.provider==='anthropic'||selectedAccount.provider==='openrouter'?{auxiliary:!project}:{})});
   if(!Array.isArray(catalog))throw Error('Catálogo indisponível');
   return catalog;
  }
  return demoCatalogs[selectedAccount.provider].map(([id,label,levels])=>({id,label,efforts:levels.map(id=>({id}))}));
 }
 async function fillEfforts(){
  const version=++request,model=models.find(m=>m.id===modelField.value);
  setEfforts('Padrão do modelo');
  setSpeeds(model?'Padrão do modelo':'Escolha um modelo',model);
  commit.disabled=!model;
  if(!model)return;
  const source=loadCatalog?'Catálogo da conexão':'Catálogo de demonstração';
  message.textContent=source+' · '+accountProviders[account.provider].billing;
  let efforts=model.efforts;
  if(loadCatalog&&efforts===undefined){
   setEfforts('Consultando níveis…');commit.disabled=true;
   try{
    const selected=(await readCatalog(account,model.id)).find(m=>m.id===model.id);
    if(!selected&&account===antigravityAccount)throw Error('Modelo indisponível no Antigravity. Recarregue o catálogo.');
    efforts=selected?.efforts;
   }catch(error){
    if(version!==request||!dlg.open)return;
    if(account===antigravityAccount){
     setEfforts('Indisponível');
     message.textContent=error.message||'O Antigravity não confirmou o modelo.';
     retryCatalog.hidden=false;
     return;
    }
    message.textContent='Não foi possível consultar os níveis. Você pode usar o padrão do modelo.';
   }
   if(version!==request||!dlg.open)return;
  }
  setEfforts('Padrão do modelo',efforts||[]);
  if(preferred?.acct===account.id&&String(preferred.model)===model.id){
   if(Array.from(effortField.options).some(option=>option.value===preferred.reasoningEffort))effortField.value=preferred.reasoningEffort;
   else if(preferred.reasoningEffort)message.textContent='O nível salvo saiu do catálogo. Selecione um nível disponível ou use o padrão do modelo.';
   if(model.speeds?.some(t=>t.id===preferred.serviceTier))speedField.value=preferred.serviceTier;
   else if(preferred.serviceTier)message.textContent='A velocidade salva saiu do catálogo. Confira a nova seleção antes de salvar.';
   speedField.onchange();
  }
  commit.disabled=false;
 }
 async function fillModels(previousChoice=current){
  const version=++request;
  preferred=previousChoice;
  retryCatalog.hidden=true;
  account=accounts.find(a=>a.id===accountField.value);
  const google=account===antigravityAccount;
  linkAccount.hidden=google;
  const local=account===ollamaAccount;
  const api=['anthropic','openrouter'].includes(account?.provider);
  reviewer.disabled=!account||google||local||api;
  if(api){
   reviewer.value='user';
   reviewHint.textContent='Você decide as gravações no projeto. Comandos de terminal estão indisponíveis.';
  }else if(local){
   reviewer.value='user';
   reviewHint.textContent='Codex com Ollama local · ferramentas e contexto de 64K exigidos. Você decide as aprovações.';
  }else if(google){
   reviewer.value='user';
   reviewHint.textContent='Antigravity pede autorização por operação. Comandos e permissões permanentes são recusados.';
  }else reviewer.onchange();
  setSpeeds(!account&&actions.inherit?'Conforme a tarefa':'Escolha um modelo');
  models=[];modelField.disabled=true;commit.disabled=!!account||!current;
  commit.textContent='Salvar';
  if(missingClaude&&accountField.value==='missing-claude'){
   commit.disabled=true;
   modelField.replaceChildren(new Option('Conta indisponível',''));
   setEfforts('Indisponível');
   message.textContent='Selecione uma conta Claude válida e escolha o modelo.';
   return;
  }
  if(missingRouter&&accountField.value==='missing-openrouter'){
   commit.disabled=true;
   modelField.replaceChildren(new Option('Conta indisponível',''));
   setEfforts('Indisponível');
   message.textContent='A conta OpenRouter selecionada não está disponível. Confira Contas conectadas.';
   return;
  }
  if(!account&&actions.inherit){
   modelField.replaceChildren(new Option('Conforme a tarefa',''));
   setEfforts('Conforme a tarefa');
   message.textContent='Cada consulta acompanha a conta, o modelo, o raciocínio e a velocidade da tarefa. '+
    'Escolha Ollama local ou uma conta conectada para definir outra configuração.';
   return;
  }
  modelField.replaceChildren(new Option(account?'Consultando modelos…':s.accounts.length?'Escolha uma conta':'Aguardando uma conta',''));
  setEfforts('Escolha um modelo');
  if(!account){
   message.textContent=accounts.length?'Escolha uma conta para ver os modelos.':'Vincule uma conta de IA para escolher o modelo deste projeto.';
   if(current){
    commit.textContent='Remover modelo';
    message.textContent+=' Se remover o modelo salvo, será preciso escolher outro antes de iniciar um trabalho.';
   }
   return;
  }
  message.textContent=google?'Consultando os modelos do Antigravity…':'Consultando os modelos desta conta…';
  try{
   const catalog=await readCatalog(account);
   if(version!==request||!dlg.open)return;
   models=catalog;
   const previous=account.id===preferred?.acct?preferred.model:undefined;
   if(!loadCatalog&&(previous===0||previous===1))models.push({id:String(previous),originalId:previous,label:previous===0?'Modelo A (exemplo anterior)':'Modelo B (exemplo anterior)'});
   modelField.replaceChildren(new Option(models.length?'Selecione um modelo':'Nenhum modelo disponível',''));
   for(const {id,label} of models){
    const display=google&&label&&label!==id?label+' · '+id:label||id;
    modelField.add(new Option(display,id));
   }
   modelField.disabled=!models.length;
   if(models.some(m=>m.id===String(previous)))modelField.value=String(previous);
   message.textContent=previous!==undefined&&!modelField.value?'O modelo salvo saiu do catálogo. Escolha um modelo disponível.':
    !models.length?'A conexão não retornou modelos para esta conta.':(loadCatalog?'Catálogo da conexão':'Catálogo de demonstração')+' · '+accountProviders[account.provider].billing;
   retryCatalog.hidden=!loadCatalog;
   if(modelField.value)void fillEfforts();
  }catch(error){
   if(version!==request||!dlg.open)return;
   modelField.replaceChildren(new Option('Catálogo indisponível',''));
   message.textContent=error.message||'O cliente não retornou o catálogo da conta.';
   retryCatalog.hidden=false;
  }
 }
 accountField.onchange=()=>void fillModels();modelField.onchange=fillEfforts;
 root.append(dlg);dlg.showModal();void fillModels();(accounts.length?accountField:linkAccount).focus();
}
function finishConnection(){
 const back=s.roomReturn;delete s.roomReturn;
 if(!back||!s.projects[back.project]){show('Conexões');return}
 s.id=back.project;const ui=roomUi.get(s.id)||{view:'flow'};ui.reopen=true;ui.returnView=back.view;roomUi.set(s.id,ui);show('Modelos');
}
function models(){
 pageHead('','');const p=active(),e=p.engine;
 if(p.stage)recordMachineStage(p);
 const ui=roomUi.get(s.id)||{view:'flow',selected:null,task:null,group:null};
 if(ui.returnView){ui.view=ui.returnView;delete ui.returnView}
 roomUi.set(s.id,ui);
 const room=h('section',undefined,'cm');room.setAttribute('aria-label','Casa de máquinas');content.append(room);
 const top=h('div',undefined,'cm-top'),tabs=h('div',undefined,'cm-tabs');
 const flow=btn(tabs,'Fluxo da tarefa',()=>switchView('flow'),'cm-tool-tab');
 const all=btn(tabs,'Todos os agentes',()=>switchView('all'),'cm-tool-tab');
 const model=btn(top,'Modelo do projeto',ev=>modelDialog(ev.currentTarget,showModelSummary),'cm-tool');model.prepend(icon('sliders-horizontal'));
 top.prepend(tabs);room.append(top);
 room.append(h('p',undefined,'cm-model-current cm-project-model'));showModelSummary();
 const scopeText=h('span');
 if(currentWork(p)&&!p.preparing){
  const scope=h('div',undefined,'cm-foot');scope.append(scopeText);
  btn(scope,'Ver etapa atual',()=>show('Sessão'),'cm-tool');room.append(scope);
 }
 const layout=h('div',undefined,'cm-layout'),board=h('section',undefined,'cm-board'),log=h('aside',undefined,'cm-log');
 board.setAttribute('aria-label','Mapa dos agentes');log.setAttribute('aria-label','Tarefas e etapas');
 layout.append(board,log);room.append(layout);
 const filter=window.reversaList.roomFilter(p.taskLedger);
 const choices=machineChoices(p,filter),task=choices.find(t=>t.key===ui.task)||choices.find(t=>t.current)||
  choices.find(t=>p.journey&&t.task?.runId===p.journey.id)||choices.findLast(t=>t.task)||choices.find(t=>t.queued);
 const work=managed(p);
 const phaseFor=choice=>choice?.current?currentWork(p)?.status:work.byId.get(choice?.task?.runId)?.label;
 const heading=h('div',undefined,'cm-log-head');heading.append(h('h2','Tarefas e etapas'));
 if(choices.length>1||(!task&&choices.length)){
  const picker=h('div',undefined,'cm-task-picks');picker.setAttribute('role','group');picker.setAttribute('aria-label','Tarefa para acompanhar');
  choices.forEach(t=>{const ev=roomEvents(p,t);const tag=t.queued?'Na fila':phaseFor(t)||t.task?.outcome||ev.findLast(a=>a.state!=='future')?.status||'Aguardando';const b=btn(picker,'',()=>{ui.task=t.key;ui.selected=null;show('Modelos')},'cm-task-pick');b.append(h('span',t.name),h('small',tag));b.setAttribute('aria-pressed',String(t===task))});heading.append(picker);
 }
 log.append(heading);
 const taskTitle=h('div',undefined,'cm-task'),taskStatus=h('small');taskTitle.append(h('strong',task?.name||'Nenhuma tarefa em aberto'),taskStatus);log.append(taskTitle);
 if(work.review){
  const owner=jTask(p,work.review.task);
  if(owner){
   // A delivery can be closed while its questions remain actionable.
   // Show the review, not the closed task or its completed steps.
   const pending=h('section',undefined,'work-panel work-panel-head');
   pending.setAttribute('aria-label','Revisão de documentação pendente');
   const caption=h('div',undefined,'review-caption');
   caption.append(h('strong',window.reversaWork.reviewLabel(work.review)),h('small',owner.name));
   const accessible=p.journey?.id===owner.id||!work.busy&&owner.result;
   pending.append(caption);
   btn(pending,accessible?reviewAction(work.review):'Ver em Tarefas',()=>accessible?openReview(p,owner):show('Tarefas'),'cm-tool');
   layout.before(pending);
  }
 }
 if(task?.task?.runId)showCheckpoint(jTask(p,task.task.runId),taskTitle);
 const cue=h('p',undefined,'cm-cue');
 const ol=h('ol',undefined,'cm-list');log.append(cue,ol);
 const boardHead=h('div',undefined,'cm-panel-head'),boardTitle=h('h2'),status=h('span',undefined,'cm-mode');boardHead.append(boardTitle,status);board.append(boardHead);
 const body=h('div'),foot=h('div',undefined,'cm-foot'),footText=h('span');board.append(body,foot);foot.append(footText);
 let graph=null,timer=null,events=[],last='',listButtons=[],rosterRows=[],phaseNote='';
 function switchView(view){ui.view=view;last='';compose();save()}
 function showModelSummary(){
  const summary=content.querySelector('.cm-project-model');
  summary.hidden=!e.defaultModel;summary.textContent='Modelo do projeto · '+choice(e.defaultModel);
 }
 function showAgent(id,opener){
  const dlg=roomDialog(roomName(id),opener),activity=getAgentState(id);
  dlg.append(h('small',id),h('p',inventory[id]));
  if(activity.label)dlg.append(h('p',activity.label+' · '+activity.status,'cm-model-current'));
  if(activity.detail&&activity.detail!==activity.label)dlg.append(h('p',activity.detail,'cm-agent-detail'));
  root.append(dlg);dlg.showModal();
 }
 function getAgentState(id){
  const rows=events.filter(a=>a.agent===id);
  return rows.find(a=>a.state==='live')||rows.findLast(a=>a.state==='wait')||rows.findLast(a=>a.state==='done')||rows.findLast(a=>a.state==='past')||{state:'idle',status:'Disponível'};
 }
 function roster(){
  const r=h('div',undefined,'cm-roster'),filter=h('input');filter.type='search';filter.placeholder='Buscar agente por nome ou função';filter.setAttribute('aria-label',filter.placeholder);filter.value=ui.filter||'';r.append(filter);body.append(r);rosterRows=[];
  const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),groups=[];
  teamNames.forEach((team,n)=>{
   const members=agentIndex.filter(a=>a.team===n),group=h('details',undefined,'cm-group'),head=h('summary');
   const dots=h('span',undefined,'cm-lights');dots.setAttribute('aria-hidden','true');
   head.append(h('span',team),h('small',String(members.length)),dots);group.append(head);
   for(const a of members){
    const dot=h('i');dots.append(dot);const row=btn(group,'',ev=>showAgent(a.id,ev.currentTarget),'cm-roster-row');
    row.dataset.agent=a.id;
    const text=h('small',undefined,'cm-roster-state');row.append(h('span',roomName(a.id)),text);
    rosterRows.push({id:a.id,row,dot,text});
   }
   group.open=ui.group===n;group.ontoggle=()=>{if(filter.value.trim())return;if(group.open){ui.group=n;for(const peer of groups)if(peer!==group)peer.open=false}else if(ui.group===n)ui.group=null};
   r.append(group);groups.push(group);
  });
  const empty=h('p','Nenhum agente corresponde à busca.','cm-empty');r.append(empty);
  function search(){const term=normalize(filter.value.trim());ui.filter=filter.value;
   for(const group of groups){let count=0;for(const b of group.querySelectorAll('button')){const id=b.dataset.agent;b.hidden=!!term&&!normalize(id+' '+roomName(id)+' '+inventory[id]).includes(term);if(!b.hidden)count++}
    group.hidden=!count;group.open=term?!!count:ui.group===groups.indexOf(group)}
   empty.hidden=groups.some(group=>!group.hidden);
  }
  search();filter.oninput=search;
 }
 function compose(){
  graph?.dispose();graph=null;body.replaceChildren();rosterRows=[];
  events=roomEvents(p,task);
  flow.setAttribute('aria-pressed',String(ui.view==='flow'));all.setAttribute('aria-pressed',String(ui.view==='all'));
  boardTitle.textContent=ui.view==='all'?'Equipes do Reversa':'Fluxo entre agentes';
  status.textContent=task?.demo||task?.task&&task.task.source!=='session'?'Demonstração':
   task?.queued?'Na fila':task?.current?'Sessão do projeto':task?'Histórico da tarefa':'Sem tarefa';
  status.classList.toggle('cm-inactive',!task?.current&&!task?.demo);
  if(ui.view==='all')roster();
  else if(events.some(a=>a.agent))graph=window.reversaMachineCircuit.create(body,events,{name:roomName,onAgent:showAgent});
  else body.append(h('p',task?.queued?'Os agentes aparecerão quando este pedido começar.':task?.current?'Aguardando o primeiro agente desta tarefa.':task?'Não há agentes registrados nesta tarefa.':'Quando você iniciar um trabalho neste projeto, as passagens entre os agentes aparecerão aqui.','cm-empty'));
  foot.replaceChildren(footText);
 if((!task||task.demo)&&!desktop){
   const repeat=btn(foot,task?'Rever exemplo':'Ver um exemplo',()=>{
    e.demoAt=Date.now();ui.task='demo';ui.selected=null;show('Modelos');
   },'cm-tool');repeat.dataset.replay='1';
  }
  last='';update();
 }
 function timeline(){
  const visible=events.map((a,i)=>[a,i]).filter(([a])=>filter.step(a)).reverse();const focusIndex=document.activeElement?.closest('.cm-event')?.dataset.index;
  listButtons=[];ol.replaceChildren();
  if(task&&!task.queued&&!visible.length)ol.append(h('li','Nenhuma etapa em aberto.','rr-minor'));
  for(const [a,i] of visible){
   const li=h('li');li.dataset.state=a.state;
   const caption=a.label||(a.agent?roomName(a.agent):'Etapa registrada');
   const names=a.from.map(n=>roomName(events[n].agent));
   const text=[names.length?'Recebeu de '+names.join(' e ')+'.':'',a.input,a.detail!==caption?a.detail:''].filter(Boolean).join(' ');
   const b=text?btn(li,'',()=>{ui.selected=ui.selected===i?null:i;mark();save()},'cm-event'):h('div',undefined,'cm-event cm-summary');
   if(!text)li.append(b);
   b.dataset.index=i;
   b.append(h('strong',caption),h('span',[a.at?timeOf(a.at):'',a.agent?roomName(a.agent):'',a.status].filter(Boolean).join(' · '),'cm-meta'));
   if(text)b.prepend(icon('chevron-down'));
   const note=h('div',text,'cm-note');
   li.append(note);ol.append(li);listButtons.push({i,b,note});
   if(focusIndex===String(i))b.focus({preventScroll:true});
  }
 }
 function mark(){
  listButtons.forEach(({i,b,note})=>{const yes=i===ui.selected&&!!note.textContent;if(note.textContent)b.setAttribute('aria-expanded',String(yes));note.hidden=!yes});
  graph?.mark(ui.selected);
 }
 function updateScope(){
  if(scopeText.isConnected){
   const v=progressFrame(p),summary=v.summary??(v.pct===null?'':v.pct+'% no total');
   scopeText.textContent=[p.name,currentWork(p)?.flow||workNames[workMode(p)],summary,v.status].filter(Boolean).join(' · ');
  }
 }
 function update(){
  if(!room.isConnected)return;events=roomEvents(p,task);
  updateScope();
  const sig=events.map(a=>a.state+a.status).join('|');if(last===sig&&last!=='')return;last=sig;
  const live=[...new Set(events.filter(a=>a.state==='live'&&a.agent).map(a=>a.agent))],finished=events.filter(a=>a.state==='done'),isDone=events.length&&finished.length===events.length;
  phaseNote=task?.queued?'Na fila':phaseFor(task)||task?.task?.outcome|| (isDone?'Concluída':live.length?'Em andamento':events.findLast(a=>a.state!=='future')?.status||'Sem atividade');
  taskStatus.textContent=task?(task.queued?'Aguardando sua vez':phaseNote+(finished.length?' · '+finished.length+(finished.length===1?' etapa concluída':' etapas concluídas'):'')):'';
  const run=task?.current?p.journey:null;
  const reason=holdReason(run?.hold)||run?.deliveryError;
  const waiting=run&&(run.hold||run.awaitingReplay||run.current?.type==='question'||run.idle&&!outstandingBranches(p,run));
  const instruction=run?.awaitingReplay?'Aguardando a atualização da sessão.':run?.sendingInteraction||run?.sendingAnswer?'Aguardando confirmação do envio.':'Abra a etapa atual em Trabalho para continuar.';
  cue.textContent=reason||(waiting?instruction:live.length?'Em atividade agora · '+live.map(roomName).join(', '):'');
  cue.hidden=!cue.textContent;
  footText.textContent=ui.view==='all'?agentIndex.length+' agentes em '+teamNames.length+' equipes':waiting?phaseNote:live.length===1?'1 agente trabalhando':live.length?live.length+' agentes trabalhando':phaseNote;
  const replay=foot.querySelector('[data-replay]');if(replay)replay.hidden=!!task&&!isDone;
  graph?.update(events);
  for(const {id,row,dot,text} of rosterRows){const a=getAgentState(id);dot.dataset.state=a.state;text.textContent=a.status;row.setAttribute('aria-label',roomName(id)+' · '+a.status+' · ver agente')}
  timeline();mark();el('rr-live').textContent='Casa de máquinas. '+taskStatus.textContent;
 }
 compose();if(task?.demo||p.engine.run?.until)timer=setInterval(update,650);
 refreshRoomProgress=updateScope;
 stopRoom=()=>{clearInterval(timer);graph?.dispose();refreshRoomProgress=null};
 if(ui.reopen){delete ui.reopen;modelDialog(model,showModelSummary)}
}
function draftLocation(){
 if(s.page==='Sessão')return [active().engine.drafts,active().stage];
 return [s.formDrafts,s.page];
}
function draftable(node){
 // These forms own drafts by task, question and branch, never by caption.
 if(node?.dataset?.private||node?.dataset?.question||node?.closest?.('.work-response,.work-review-form,.work-followup')||
   s.page==='Sessão'&&active().journey&&node?.closest?.('.journey-fields'))return false;
 if(!node?.matches('textarea,input[type="text"],select'))return false;
 if(!['Sessão','Criar','Abrir','SSH','Conexões'].includes(s.page))return false;
 return node.tagName!=='SELECT'||node.getAttribute('aria-label')==='Organizar por';
}
function rememberDraft(ev){
 const node=ev.target;if(!draftable(node))return;
 const [store,key]=draftLocation();(store[key]??={})[node.getAttribute('aria-label')]=node.value;save();
}
function restoreDraft(){
 const [store,key]=draftLocation(),draft=store[key];if(!draft)return;
 for(const node of content.querySelectorAll('input,textarea,select')){
  const label=node.getAttribute('aria-label');if(!draftable(node)||!Object.hasOwn(draft,label))continue;
  node.value=draft[label];if(node.tagName==='SELECT')node.onchange?.();
 }
}
content.addEventListener('input',rememberDraft);content.addEventListener('change',rememberDraft,true);
// The native Windows select clips its current choice. Show the full text only
// where it would be cut off, including after a resize or restoring a draft.
const measureChoice=document.createElement('canvas').getContext('2d');
function showFullChoice(field){
 const label=field.selectedOptions[0]?.textContent||'';
 const style=getComputedStyle(field);
 measureChoice.font=style.font;
 const clipped=field.clientWidth>0&&measureChoice.measureText(label).width>field.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-20;
 let preview=field.nextElementSibling;
 if(!preview?.classList.contains('choice-preview')){
  if(!clipped)return;
  preview=h('small',undefined,'choice-preview');preview.setAttribute('aria-hidden','true');field.after(preview);
 }
 preview.hidden=!clipped;preview.textContent=clipped?label:'';
}
const choiceSizes=new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected)showFullChoice(target);
});
function observeChoices(){
 choiceSizes.disconnect();
 if(s.page!=='Sessão')return;
 for(const field of content.querySelectorAll('.journey-fields select:not([multiple])')){
  choiceSizes.observe(field);
  field.addEventListener('change',()=>showFullChoice(field));
 }
}
// A renderer refresh may replace the input mid-keystroke. Only the same owner
// can recover the caret. Never write a value or move focus to the next request.
let renderedEditor=null;
function keepEditor(){
 const field=document.activeElement,prior=renderedEditor;
 if(!prior||prior.project!==active()||prior.page!==s.page||!content.contains(field))return;
 const search=field.matches('.cm-roster input');
 if(!search&&(s.page!=='Sessão'||!field.matches('textarea,select,input')||
   prior.step!==active().journey?.current||prior.stage!==active().stage||prior.action!==active().journey?.nextInteraction))return;
 const selector=search?'.cm-roster input':'textarea,select,input';
 const index=Array.from(content.querySelectorAll(selector)).indexOf(field);
 const {selectionStart:start,selectionEnd:end,selectionDirection:direction,scrollTop}=field;
 return ()=>{
  const next=content.querySelectorAll(selector)[index];
  if(!next||next.disabled||next.type!==field.type||next.value!==field.value||
     next.getAttribute('aria-label')!==field.getAttribute('aria-label'))return;
  const more=next.closest('details.work-followup');
  if(more)more.open=true;
  next.focus({preventScroll:true});
  if(start!=null)next.setSelectionRange(start,end,direction);
  next.scrollTop=scrollTop;
 };
}
function draw(){
 try{
  renderWorkspace();
  recoveryNotice('rs-view-warning');
 }catch(error){
  if(!desktop)throw error;
  console.error('ReversaShip',error);
  // Never leave the actions of an earlier project on a partially updated screen.
  actions.replaceChildren();content.replaceChildren();el('rr-session-foot').replaceChildren();
  el('rs-progress').hidden=true;
  pageHead('Esta tela não pôde ser exibida','Você pode abrir outra aba ou tentar exibir a tela novamente. Nenhum comando será reenviado.');
  recoveryNotice('rs-view-warning','Falha ao mostrar '+(active()?.name||'o projeto')+'. '+error.message,
   'Exibir novamente',draw);
 }
}
function renderWorkspace(){
 const restoreEditor=keepEditor();
 stopRoom?.();stopRoom=null;
 if(desktop&&s.page==='Site')s.page='Documentação';
 const openDialog=root.querySelector('dialog[open]');
 if(openDialog&&(openDialog.dataset.page!==s.page||openDialog.dataset.project!==String(s.id)))openDialog.close();
 if(s.page==='Projetos')s.page=active().stage?'Sessão':'Projeto';
 if(s.page==='Catálogo')s.page='Modelos';
 if(s.page==='Sessão'&&!active().stage&&!active().journey)s.page='Projeto';
 if(!['Projeto','Sessão','Tarefas','Modelos','Documentação','Site','Novo','Criar','Abrir','SSH','Conexões','Varredura'].includes(s.page))s.page='Projeto';

 if(s.page==='Projeto'&&(active().journey||active().stage))s.page='Sessão';
 title.textContent='';intro.textContent='';content.replaceChildren();actions.replaceChildren();el('rr-session-foot').replaceChildren();navDraw();
 ({'Projeto':projectDetail,'Novo':newStart,'Criar':localProjectForm,'Abrir':localProjectForm,'Sessão':session,'Tarefas':projectTasks,'Documentação':docView,'Site':siteView,'Conexões':connections,'SSH':ssh,'Modelos':models,'Varredura':scanPage})[s.page]();
 if(s.page!=='Projeto')el('rs-back-flows').hidden=(s.page==='Novo'&&!s.id&&s.launchReturn!=='Conexões')||!(Object.hasOwn(projectEntryLinks,s.page)||s.page==='Sessão'&&active().preparing);
 paintProgress();restoreDraft();refreshIcons();el('rr-live').textContent=(isProjectPage(s.page)?active().name+'. ':'')+(title.textContent||nav.querySelector('[aria-current]')?.textContent||el('rs-workspace').textContent);
 const project=active();
 renderedEditor={project,page:s.page,step:project.journey?.current,stage:project.stage,action:project.journey?.nextInteraction};
 observeChoices();restoreEditor?.();
}
el('rs-mobile-nav').onclick=()=>{const open=root.dataset.rail!=='open';root.dataset.rail=open?'open':'closed';el('rs-mobile-nav').setAttribute('aria-expanded',String(open))};
el('rs-question-mode').onchange=ev=>{
 active().questionMode=ev.target.value;
 for(const guide of root.querySelectorAll('.route-guide'))guide.dispatchEvent(new Event('refresh-guide'));
 el('rr-live').textContent='Preferência salva para as próximas perguntas de '+active().name+'.';
 save();
};
function leavePreparation(p){
 delete p.nextTrace;
 if(p.flowRequests)delete p.flowRequests[p.purpose];
 p.preparing=false;p.stage=null;p.pending=null;p.purpose=null;
 if(p.beforePreparation)p.questionRun=p.beforePreparation;else delete p.questionRun;
 delete p.beforePreparation;
}
el('rs-back-flows').onclick=()=>{
 if(s.page==='Varredura'){show('Novo');return}
 if(s.page==='Novo'){const back=s.launchReturn;delete s.launchReturn;show(isProjectPage(back)||back==='Conexões'?back:'Projeto');return}
 if(s.page==='Criar'||s.page==='Abrir'){show('Novo');return}
 if(s.page==='SSH'){
  const returning=productionEditing;productionEditing=null;
  if(returning&&s.projects[returning])openApp(returning);else show(localEntryPage());
  return;
 }
 const p=active();
 if(!['Projeto','Sessão'].includes(s.page)||p.journey||p.stage&&!p.preparing)return;
 const nav=p.workChooser??={};
 const wasPicker=nav.more&&!nav.picked&&!p.preparing,insideFamily=wasPicker&&!!familyForMenu(nav.family);
 const wasExtra=p.preparing?p.purpose===7:nav.kind==='extra'&&nav.picked;
 const path=wasExtra?(p.preparing?selectedPath(p,7):pathFor('extra',nav.choices?.extra)):null;
 if(p.preparing)leavePreparation(p);
 const category=wasExtra?flowCategory('extra',path):null;
 nav.family=wasExtra?familyForMenu(path)?.[1][0][0]||null:null;
 nav.more=!!insideFamily||category==='extra';nav.picked=!!category&&category!=='extra';
 nav.kind=category||'docs';
 show('Projeto');
};
el('rs-add').onclick=()=>{productionEditing=null;show('Novo')};
el('rs-accounts').onclick=()=>show('Conexões');

const officialHelp="# Agentes do Reversa — guia com analogias\n\nO Reversa é um time de especialistas. Cada agente faz uma coisa só — e faz bem.\n\n---\n\n## Menu principal\n\n| O que você quer fazer? | Comando | Time |\n|---|---|---|\n| Descobrir e documentar um sistema legado | `/reversa` | Reversa Agents Core |\n| Clarear a ideia antes de qualquer código | `/reversa-brainstorm` | Ideation Agents |\n| Criar um projeto novo a partir de uma ideia | `/reversa-new` | Code New Project Agents |\n| Implementar ou evoluir código a partir das specs | `/reversa-forward` | Code Forward Agents |\n| Planejar a migração de um legado | `/reversa-migrate` | Migration Agents |\n| Gerar um mini-site visual da documentação | `/reversa-docs` | Documentation Agents |\n| Descobrir como vender e quanto cobrar pelo software ou por uma feature | `/reversa-pricing` | Pricing and Size Agents |\n| Desenhar, criticar, auditar ou polir uma interface de front-end | `/impeccable` | Front-end Team (Impeccable) |\n| Entender qual agente usar | `/reversa-agents-help` | Guia de agentes |\n\nO time de Pricing entra por `/reversa-pricing`. Translators usam `/reversa-n8n`.\n\n---\n\n## 💡 Reversa Brainstorm, a mesa antes da obra\n**Comando:** `/reversa-brainstorm`\n\nAntes de o pedreiro levantar parede, alguém senta na mesa e pergunta o que se quer com a casa: para quem é, o que dói morar como está hoje, quais os caminhos possíveis, o que pode dar errado. Ninguém desenha planta nessa mesa. Só se decide o que vale construir.\n\n> Use o Reversa Brainstorm quando a ideia ainda está bruta, em projeto novo ou em legado. Ele conduz `Framer → Explorer → Challenger → Arbiter → Pre-Spec` e entrega o resultado ao `/reversa-new` (greenfield) ou ao `/reversa-requirements` (legado).\n\n**Os cinco da mesa:**\n\n| Agente | Analogia | Comando |\n|---|---|---|\n| **Framer** | O médico que não aceita \"quero remédio X\" e pergunta onde dói | `/reversa-framer` |\n| **Explorer** | O guia que mostra todas as trilhas, inclusive a de não subir a montanha | `/reversa-explorer` |\n| **Challenger** | O advogado do diabo que já viu esse projeto fracassar antes | `/reversa-challenger` |\n| **Arbiter** | O juiz que dá o veredito e assume o que se perde com ele, mas quem decide é você | `/reversa-arbiter` |\n| **Pre-Spec** | O escrivão que entrega o mínimo para a obra começar, e nada além | `/reversa-pre-spec` |\n\n---\n\n## 🆕 Reversa New — o fundador de produto\n**Comando:** `/reversa-new`\n\nO fundador começa com uma ideia ainda bruta, investiga o problema, entende para quem o produto existe, consolida um PRD e transforma tudo em especificações prontas para implementação.\n\n> Use o Reversa New para projetos greenfield. Ele conduz `Ideator → Researcher → Drafter → Spec SDD` e entrega o resultado ao `/reversa-forward`.\n\n---\n\n## 🎼 Reversa — orquestrador central\n**Comando:** `/reversa`\n\nUm regente de orquestra não toca nenhum instrumento. Ele conhece a partitura inteira e diz quem entra quando, em que ordem, em que ritmo. Sem ele, cada músico tocaria sua parte sem se conectar com os outros.\n\n> Use o Reversa para iniciar ou retomar a análise completa. Ele cuida da sequência por você.\n\n---\n\n## 🗺️ Scout — o corretor de imóveis\n**Comando:** `/reversa-scout`\n\nO corretor faz o primeiro tour no imóvel. Não abre gavetas, não lê documentos, não mexe em nada. Só mapeia: quantos cômodos, qual o bairro, que instalações existem, qual o estado geral.\n\n> Use o Scout no começo. Ele gera o inventário do projeto — linguagens, frameworks, módulos, dependências — sem entrar no código.\n\n---\n\n## 🧬 Soul Extractor: o biógrafo expresso\n**Comando:** `/reversa-extract-soul`\n\nO biógrafo expresso visita o personagem, lê as anotações do corretor (Scout), folheia rapidamente alguns álbuns de família e o histórico de cartas (git log), e produz uma biografia de uma página: quem é, o que faz, e as decisões fundadoras que moldaram a vida toda. Não é a história completa, é a alma destilada.\n\n> Use o Soul Extractor logo após o Scout, quando quiser uma síntese executiva do sistema (propósito, entidades centrais e decisões fundadoras) numa única Spec, sem esperar todo o pipeline. Não substitui Archaeologist nem Detective.\n\n---\n\n## ⛏️ Archaeologist — o escavador\n**Comando:** `/reversa-archaeologist`\n\nO arqueólogo escava o terreno com paciência, camada por camada. Cataloga cada artefato encontrado: tamanho, material, localização, forma. Ele não interpreta a civilização, só descreve com precisão o que está lá.\n\n> Use o Archaeologist para analisar o código módulo a módulo. Ele extrai funções, algoritmos, estruturas de dados e fluxos de controle. **Roda um módulo por sessão** para economizar tokens.\n\n---\n\n## 🔍 Detective — o Sherlock Holmes\n**Comando:** `/reversa-detective`\n\nSherlock Holmes chega depois do arqueólogo. Olha para os artefatos catalogados e pergunta: *\"Mas por que isso está aqui? Quem colocou? O que isso revela sobre quem viveu aqui?\"* Ele não escava. Ele interpreta.\n\n> Use o Detective após o Archaeologist. Ele extrai regras de negócio implícitas, lê o histórico git como um diário e reconstrói decisões que ninguém documentou.\n\n---\n\n## 📐 Architect — o cartógrafo\n**Comando:** `/reversa-architect`\n\nO cartógrafo visita um território e produz mapas formais: planta baixa, mapa de elevação, planta estrutural. Alguém que nunca pisou lá consegue entender tudo olhando para os mapas.\n\n> Use o Architect após o Detective. Ele sintetiza tudo em diagramas C4, ERD completo e mapa de integrações.\n\n---\n\n## 📝 Writer — o tabelião\n**Comando:** `/reversa-writer`\n\nO tabelião transforma o que foi descoberto em contratos formais, precisos e rastreáveis. Cada cláusula tem grau de certeza declarado. O documento vale como contrato: um agente de IA pode reimplementar o sistema a partir dele.\n\n> Use o Writer após o Architect. Ele gera as specs SDD, OpenAPI e user stories com rastreabilidade de código.\n\n---\n\n## ⚖️ Reviewer — o revisor de specs\n**Comando:** `/reversa-reviewer`\n\nO Reviewer pega os contratos do Writer e tenta furar: *\"Isso é contradição. Esse ponto não tem prova. Essa regra some se o usuário fizer X.\"* Ele não quer destruir, quer garantir que o que ficou de pé seja sólido.\n\n> Use o Reviewer após o Writer. Ele revisa criticamente as specs, reclassifica confiança e levanta perguntas para validação humana.\n\n---\n\n## 🖼️ Visor — o ilustrador forense\n**Comando:** `/reversa-visor`\n\nO ilustrador forense trabalha só com imagens. Recebe screenshots do sistema e reconstrói fielmente a interface: telas, formulários, fluxos de navegação. Não precisa que o sistema esteja rodando — só das fotos.\n\n> Use o Visor quando tiver screenshots disponíveis. Ele documenta a UI sem precisar de acesso ao sistema.\n\n---\n\n## 🗄️ Data Master — o geólogo\n**Comando:** `/reversa-data-master`\n\nO geólogo mapeia o subsolo — a camada que ninguém vê mas que sustenta tudo. Tabelas, relacionamentos, constraints, triggers, procedures. A fundação invisível sobre a qual a aplicação está construída.\n\n> Use o Data Master quando houver DDL, migrations ou modelos ORM disponíveis. Ele documenta o banco completamente.\n\n---\n\n## 🎨 Design System — o estilista\n**Comando:** `/reversa-design-system`\n\nO estilista cataloga o guarda-roupa: paleta de cores, tipografia, espaçamentos, tokens de design. As \"regras de moda\" que governam a aparência do sistema — o que pode e o que não pode ser combinado.\n\n> Use o Design System quando houver arquivos CSS, temas ou screenshots de interface. Ele extrai os tokens visuais do projeto.\n\n---\n\n## 💰 Reversa Pricing: o consultor de preço\n**Comando:** `/reversa-pricing`\n\nUm bom consultor de preço não começa pelo número. Antes, ele pergunta como você quer vender: por encomenda para um cliente, como licença, aluguel, assinatura ou numa loja de apps. Só depois de saber o modelo ele chama cada especialista: quem pesquisa o mercado, quem anota como você cobra, quem mede a obra, quem monta o orçamento e quem calcula quantos clientes pagam a conta. No fim, você nunca recebe um número só: recebe faixas, cenários e o que cada preço exige.\n\n> Use o Reversa Pricing quando quiser saber quanto cobrar pelo software ou por uma feature, seja você iniciante ou experiente. Ele detecta onde você parou em `_pricing/` e conduz `Advisor → Profile → Product` (produto) ou `Size → Estimate` (serviço, por feature). O Research entra quando você prefere pesquisar em vez de informar.\n\n**Os seis especialistas:**\n\n| Agente | Analogia | Comando |\n|---|---|---|\n| **Advisor** | O consultor que pergunta como você quer vender antes de falar em número | `/reversa-pricing-advisor` |\n| **Research** | O pesquisador que vai ao mercado e volta com faixa, fonte e data | `/reversa-pricing-research` |\n| **Profile** | O contador que anota como você cobra, ou pesquisa por você | `/reversa-pricing-profile` |\n| **Size** | O engenheiro que mede a obra pela planta, não pelo tijolo | `/reversa-pricing-size` |\n| **Estimate** | O orçamentista que entrega três cenários, nunca um número só | `/reversa-pricing-estimate` |\n| **Product** | O planejador que diz quantos clientes pagam a conta em cada preço | `/reversa-pricing-product` |\n\n---\n\n## 🎨 Impeccable: o diretor de arte do front-end\n**Comando:** `/impeccable`\n\nUm diretor de arte premiado não aceita o template que todo mundo usa. Ele olha a tela que você já tem, pergunta para quem ela existe e o que o visitante precisa conseguir fazer, e só então decide: deixar mais ousada, mais quieta, mais clara, mais rápida. Ele trabalha com 24 comandos de design (`critique`, `audit`, `polish`, `bolder`, `quieter`, `animate`, `typeset`, `layout`, `harden`, entre outros) e verifica o resultado olhando a tela renderizada, não só o código.\n\n> Use o Impeccable quando a interface precisa de design de verdade: site, landing page, dashboard, formulário, componente ou tela nativa. Rode `/impeccable init` uma vez por projeto e depois `/impeccable <comando> <alvo>`. É o framework [Impeccable](https://github.com/pbakaus/impeccable) criado por Paul Bakaus ([site](https://impeccable.style)), entregue junto com o Reversa sob a licença Apache 2.0, com todos os créditos ao autor.\n\n---\n\n## Sequência recomendada\n\n```\nProjeto legado: /reversa → descoberta e especificações\nProjeto novo:   /reversa-new → PRD e specs → /reversa-forward\nMigração:       /reversa → /reversa-migrate → /reversa-forward\nPrecificar:     /reversa-pricing → advisor → profile → product | size → estimate\nFront-end:      /impeccable init → /impeccable <comando> <alvo>\n\nPipeline legado manual:\nScout → Archaeologist (N sessões) → Detective → Architect → Writer → Reviewer\n\nOpcionais em qualquer fase:\nSoul Extractor · Visor · Data Master · Design System · Reversa Docs\n```\n";
const journeySource='https://github.com/sandeco/reversa/blob/0d4e01d9f28926ae1379cfc68f4588ce8e1026b0/agents/';
const namedOptions=items=>items.map(v=>Array.isArray(v)?v:[v,v]);
const openOption=['other','Outro encaminhamento'];
const textQ=(id,label,example='',optional=false)=>({id,label,example,optional,type:'text'});
const pickQ=(id,label,options,initial)=>({id,label,options:namedOptions(options),initial,type:'select'});
const manyQ=(id,label,options)=>({...pickQ(id,label,options),type:'multi'});
const filesQ=(id,label,accept,multiple=true)=>({id,label,type:'files',accept,multiple});
const numericQ=(id,label,min=0,example='1')=>({id,label,min,example,type:'number'});
const lineList=value=>String(value||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
function journeyFacts(p){
 const saved=structuredClone(p.journeyData||{}),board=p.featureBoard||{},book=p.pricingBook||{};
 return {app:p.name,documented:complete(p),modules:[...p.parts],scouted:!!p.scoutDone||complete(p),
  documents:Object.keys(p.docs),reviewable:!!p.reviewTarget,site:p.siteRev?Object.keys(p.sitePages||{}):null,
  depth:p.depth||'',layout:p.layout||'',features:[board.current,...(board.paused||[])].filter(Boolean).map(f=>({...f})),
  current:board.current?.id,delivered:p.activeDelivery||'',migrationDone:!!p.migrationExample,soul:p.soulDocument||'',
  track:book.track,profile:book.profile||false,sizes:{...book.sizes},estimates:{...book.estimates},product:!!book.product,
  bugs:(p.workDivisions||[]).flatMap(g=>g.jobs.map(j=>({name:j.name,done:!!j.result}))),
  principles:[],workflowFiles:[],workflowDocs:[],screens:p.uiScreens,docsSaved:{},...saved};
}
function hasChoiceOfMode(kind,path){
 return kind==='new'||['docs','feature'].includes(kind)&&path==='standard'||!!specialistRoutes[path]?.modes;
}
function flowAgent(kind,path,mode){
 if(path==='standard')return kind==='docs'?(mode==='auto'?'reversa-autonomous':'reversa'):kind==='bug'?'reversa-debugger':mode==='auto'?'reversa-forward-autonomous':'reversa-forward';
 return kind==='new'?'reversa-new':specialistRoutes[path].agent;
}
function entryForSession(kind,path,opts,record){
 if(kind==='custom')return {type:'custom'};
 const skill=flowAgent(kind,path,opts.mode),args=[];
 if(skill==='reversa-new'&&opts.mode==='auto')args.push('expresso');
 if(['reversa-migrate','reversa-docs'].includes(skill)&&opts.mode==='auto')args.push('--auto');
 if(skill==='reversa-debugger'&&record?.bugId)return {skill:'reversa-debugger-fix',args:[record.bugId]};
 return {skill,args};
}
function journeyLabel(kind,path){return kind==='new'?flowNames.new:path==='standard'?flowNames[kind]:flowLabel(flowKinds.indexOf(kind),path)}
function simulateStep(id,title,detail,agent,fields=[],action='Continuar'){
 return {id,title,detail,agent,fields,action,type:fields.length?'question':'work'};
}
function* conversation(ctx){
 const {kind,path,mode,f}=ctx, owner=flowAgent(kind,path,mode),auto=mode==='auto';
 const ask=function*(id,title,fields,detail='',action='Continuar',agent=owner){return yield simulateStep(id,title,detail,agent,fields,action)};
 const choose=function*(id,title,options,detail='',agent=owner){
  const a=yield* ask(id,title,[pickQ('choice',title,options)],detail,'Confirmar',agent);return a.choice;
 };
 const work=function*(id,title,detail='',agent=owner,from=[]){
  yield {...simulateStep(id,title,detail,agent),from};
  for(const event of f.reportedItems||[]){
   if(event.step!==id||!event.id||ctx.derived.some(x=>x.eventId===event.id))continue;
   if(!['question','task'].includes(event.type)||!event.name)continue;
   const target=event.flow||{kind,path};if(!workPaths[target.kind]?.some(x=>x[0]===target.path))continue;
   ctx.derived.push({kind:target.kind,path:target.path,reason:event.name,detail:event.detail,agent,priority:event.priority,eventId:event.id,question:event.type==='question'});
  }
 };
 const approval=function*(id,title,detail='',agent=owner){return yield* choose(id,title,[['go','Continuar'],['adjust','Pedir ajuste'],['exit','Encerrar aqui']],detail,agent)};
 const finish=(title,detail='',extra={})=>({title,detail,...extra});
 const route=(kind,path,reason)=>({kind,path,reason});
 const handoff=function*(id,title,items,detail=''){
  const next=yield* choose(id,title,[...items.map(([label],i)=>[String(i),label]),['end','Encerrar aqui']],detail);
  return next==='end'?null:items[Number(next)][1];
 };
 const saveDoc=(name,body)=>{if(/^Dúvidas/.test(name))for(const q of String(body||'').trim().split('\n').filter(Boolean))if(!ctx.derived.some(v=>v.question&&v.reason===q))ctx.derived.push({kind,path,reason:q,question:true,detail:name,agent:kind==='docs'?'reversa-detective':'reversa-clarify'});f.docsSaved[name]=body||name;if(!f.documents.includes(name))f.documents.push(name)};
 const review=function*(id,title,detail,agent=owner){
  const checkpoint=path==='site'||kind==='feature'&&id.includes('confirm')||kind==='new'&&['ideator-check','journey'].includes(id)||kind==='docs'&&path==='standard'&&id!=='plan';
  if(checkpoint)return 'go'===(yield* choose(id,title,[['go','Continuar'],['exit',kind==='docs'&&path==='standard'?'Pausar e retomar depois':'Encerrar aqui']],detail,agent));

  for(let n=0;;n++){
   const answer=yield* approval(id+n,title,detail,agent);
   if(answer!=='adjust')return answer==='go';
   const correction=yield* ask(id+'-edit'+n,'O que precisa mudar?',[textQ('text','Ajuste solicitado')],'','Enviar ajuste',agent);
   yield* work(id+'-rev'+n,'Revisar o ajuste solicitado',correction.text,agent);
  }
 };
 if(ctx.opts.deferredQuestion){const q=ctx.opts.deferredQuestion;
  const a=yield* ask('deferred-answer','Responder à pergunta guardada',[textQ('answer',q.text)],q.origin,'Registrar resposta',q.agent||owner);
  saveDoc(q.document,[q.previous,q.text+'\n'+a.answer].filter(Boolean).join('\n\n'));return finish('Resposta registrada',a.answer);
 }
 const data={ctx,f,owner,auto,ask,choose,work,finish,route,handoff,saveDoc,review};
 if(kind==='new'||path==='standard'||['quick','amend','resume','sync'].includes(path))return yield* principalJourney(data);
 if(path.startsWith('pricing'))return yield* pricingJourney(data);
 if(['idea','improve','interface','migration','rebuild','inspect','debugger-debate','debugger-graph'].includes(path))return yield* projectJourney(data);
 return yield* specialistJourney(data);
}
function resultingTask(kind,path,reason,detail=''){return {kind,path,reason,detail}}

function* principalJourney({ctx,f,owner,auto,ask,choose,work,finish,route,handoff,saveDoc,review}){
 const {kind,path}=ctx,opts=ctx.opts,board=f.features,cur=()=>board.find(i=>String(i.id)===String(f.current));
 const stopped=()=>finish('Sessão encerrada','As escolhas já confirmadas ficam em Tarefas.');
 const docRoute=route('docs','standard','Documentar o projeto para liberar o pedido');
 if((kind==='feature'||kind==='bug'&&path==='standard')&&!f.documented){
  const next=yield* handoff('coverage','A documentação precisa estar completa',[['Documentar e retomar este pedido',docRoute]],'Regra deste projeto no ReversaShip. O pedido fica vinculado ao trabalho de documentação.');
  return next?finish('Aguardando documentação','Retomar o pedido após documentar.',{child:next,retry:true}):stopped();
 }
 if(kind==='new'){
  let from=0;const agents=['reversa-ideator','reversa-researcher','reversa-drafter','reversa-spec-sdd'];
  if(f.newCheckpoint){
   const action=yield* choose('restart','Já existe uma criação em andamento',[['resume','Continuar de onde parou'],['reset','Recriar do zero'],['one','Recomeçar a partir de um agente'],['cancel','Cancelar']]);
   if(action==='cancel')return stopped();
   if(action==='resume')from=f.newCheckpoint.index||0;
   if(action==='one')from=Number(yield* choose('from','A partir de qual agente?',agents.map((a,i)=>[String(i),roomName(a)])));
   if(['reset','one'].includes(action)&&'yes'!==(yield* choose('overwrite','Confirmar a substituição dos documentos afetados?',[['yes','Sim, refazer'],['no','Cancelar']])))return stopped();
  }
  if(!f.installation){f.installation=yield* ask('installation','Identificar o projeto',[textQ('user','Como chamar você?'),textQ('chat','Idioma da conversa','Português'),textQ('docs','Idioma dos documentos','Português'),textQ('project','Nome do projeto',f.app)]);}
  const brief=f.newCheckpoint?.brief||opts.subject||(yield* ask('brief','Descrever a ideia',[textQ('idea','O que você quer construir?')])).idea;
  const ideaFields=['Problema que precisa resolver','Valor para quem usa','Alternativas existentes','Público-alvo','Como medir o sucesso','Premissas que precisam ser validadas'].map((t,i)=>textQ('i'+i,t));
  if(from<=0){const input=yield* ask('idea','Entender a ideia',ideaFields,'Pode responder “não sei” quando ainda faltar informação.','Registrar ideia',agents[0]);saveDoc('Ideação',[brief,...Object.values(input)].join('\n'));if(!auto){yield* work('ideator','Consolidar a ideia',brief,agents[0]);f.newCheckpoint={index:1,brief};if(!(yield* review('ideator-check','Continuar para o estudo do público?',brief,agents[0])))return stopped()}}
  if(from<=1){const n=yield* choose('personas','Quantas personas representar?',['1','2','3'],'O padrão é uma persona.',agents[1]);const details=yield* ask('people','Descrever o público',Array.from({length:Number(n)},(_,i)=>textQ('p'+i,'Perfil da persona '+(i+1))),'','Registrar público',agents[1]);saveDoc('Personas',Object.values(details).join('\n'));
   if(!auto){yield* work('researcher','Consolidar as personas e a jornada',brief,agents[1]);f.newCheckpoint={index:2,brief}}
   if(!auto&&!(yield* review('journey','Conferir a jornada do público','Confira o contexto, o objetivo e os passos de uso.',agents[1])))return stopped()}
  if(from<=2){const req=yield* ask('constraints','Completar os requisitos',['Restrições de tecnologia','Prazo ou orçamento','Regras e obrigações','Dependências externas','O que fica de fora'].map((v,i)=>textQ('c'+i,v,'',true)),'Os campos são opcionais.','Continuar',agents[2]);saveDoc('Requisitos do produto',[brief,...Object.values(req).filter(Boolean)].join('\n'))}
  if(auto){const pref=yield* ask('gaps-mode','Como tratar as dúvidas durante a execução?',[pickQ('policy','Quando faltar informação',[['file','Reunir perguntas pro final'],['chat','Responder perguntas na hora']],ctx.answersMode)]);ctx.answersMode=pref.policy}
  if(auto&&!(yield* review('start','Iniciar da ideia ao código?','O Reversa usará a preferência de dúvidas do projeto e seguirá até a primeira função.')))return stopped();
  for(const [i,agent] of agents.entries()){if(i<from||!auto&&i<2)continue;yield* work('new'+i,['Consolidar ideia','Descrever personas','Preparar requisitos','Especificar componentes'][i],brief,agent);f.newCheckpoint={index:i+1,brief};
   if(!auto&&i>=2&&!(yield* review('check'+i,'Conferir '+(i===2?'o documento de requisitos':'os componentes especificados'),brief,agent)))return stopped()}
  saveDoc('Especificações da primeira versão',brief);f.documented=true;f.scouted=true;f.modules=f.modules.length?f.modules:['Primeira versão'];
  if(auto){for(const agent of ['reversa-requirements','reversa-plan','reversa-to-do','reversa-coding'])yield* work(agent,roomName(agent)+' · primeira função',brief,agent);f.delivered=brief}
  delete f.newCheckpoint;return finish(auto?'Primeira função implementada no exemplo':'Especificações da primeira versão prontas',brief);
 }
 if(kind==='docs'&&opts.moduleName){const name=opts.moduleName;
  yield* work('module-'+name,'Analisar '+name,'Rastrear as regras e dependências deste módulo.','reversa-archaeologist');
  saveDoc('Análise · '+name,'Análise do módulo '+name+' no exemplo.');return finish('Análise do módulo concluída',name);
 }
 if(kind==='docs'){
  if(f.migrationPending){const dest=yield* choose('migration','Migração em andamento',[['resume','Retomar a migração'],['skip','Continuar a documentação'],['cancel','Cancelar'],openOption]);
   if(dest==='resume')return finish('Migração disponível para retomada','Para continuar a migração, escolha o pedido em Tarefas.',{suggest:route('migrate','migration','Retomar migração em andamento')});
   if(dest==='cancel')return stopped();if(dest==='other')return finish('Orientação registrada',ctx.other)}
  if(!auto&&f.documented&&f.delivered&&!f.synced){
   const choice=yield* choose('converge','Há uma entrega fora da documentação',[['sync','Incorporar somente a entrega'],['full','Refazer a extração completa'],openOption]);
   if(choice==='sync')return finish('Sincronização solicitada','',{child:route('extra','sync','Incorporar a entrega à documentação')});
   if(choice==='other')return finish('Orientação registrada',ctx.other);
  }
  if(!f.installation)f.installation=yield* ask('installation','Preferências da primeira leitura',[textQ('user','Como chamar você?'),textQ('chat','Idioma da conversa','Português'),textQ('docs','Idioma das especificações','Português'),textQ('app','Nome do projeto',f.app)]);
  const preferences=function*(){
   if(!f.depth)f.depth=yield* choose('depth','Profundidade da documentação',auto?['Essencial','Completo','Detalhado',openOption]:['Essencial','Completo','Detalhado']);
   if(!f.layout){
    if(f.layoutOverride&&!auto&&'no'=== (yield* choose('override','Uma configuração local tem precedência. Prosseguir?',[['yes','Prosseguir'],['no','Encerrar']])))return false;
    f.layout=yield* choose('layout','Como organizar as especificações?',[...(auto?['Automática']:[]),'Por módulo','Por caso de uso','Por endpoint','Híbrida','Por funções','Personalizada',...(auto?[openOption]:[])]);
    if(f.layout==='Personalizada')f.folders=(yield* ask('folders','Organização personalizada',[textQ('names','Quais pastas de primeiro nível?')])).names;
   }return true;
  };
  if(auto&&!(yield* preferences()))return stopped();
  if(auto&&!f.gapPolicy&&ctx.opts.confirmGaps!==false){const a=yield* ask('gap-policy','Como tratar lacunas de informação?',[pickQ('policy','Preferência deste projeto',[['file','Reunir perguntas pro final'],['chat','Responder perguntas na hora']],ctx.answersMode)],'Em arquivo, as dúvidas ficam registradas em questions.md.');ctx.answersMode=a.policy;f.gapPolicy=a.policy}
  const resume=f.docResume,mark=resume||{scout:false,modules:[],agents:[]};
  const pauseDocs=()=>finish('Documentação guardada para continuar','O plano e as etapas conferidas ficaram salvos no exemplo.',{continuation:{}});
  if(resume){
   const summary=[mark.scout?'Inventário concluído':null,...mark.modules,...mark.agents].filter(Boolean).join(' · ');
   if(!auto&&'go'!==(yield* choose('confirm-resume','Continuamos de onde paramos?',[['go','CONTINUAR'],['exit','Pausar e retomar depois']],summary)))return pauseDocs();
  }else if(!(yield* review('plan','Aprovar o plano de documentação?',auto?'As escolhas iniciais estão reunidas. Depois da aprovação só haverá as pausas previstas.':'Confira o levantamento, os módulos a analisar e os documentos esperados.')))return stopped();
  if(!mark.scout){yield* work('scout','Levantar a estrutura do projeto','Inventário de módulos, integrações e fontes.','reversa-scout');mark.scout=true}f.scouted=true;f.docResume=mark;
  if(!auto&&!(yield* preferences()))return pauseDocs();
  if(!f.modules.length)f.modules=['Aplicação de exemplo'];
  const moduleJobs=f.modules.map((name,i)=>({kind:'docs',path:'standard',reason:'Documentar '+name,member:'scout-'+i,state:'Pendente',agent:'reversa-scout',detail:'Tarefa acrescentada ao plano após o inventário do Scout.'}));ctx.derived.push(...moduleJobs);
  for(const [i,module] of f.modules.entries()){const job=moduleJobs[i];if(mark.modules.includes(module)){job.state='Encerrada';job.outcome='Análise do módulo concluída';continue}job.state='Em andamento';yield* work('module-'+module,'Analisar '+module,'Rastrear as regras e dependências desta parte.','reversa-archaeologist',['scout']);job.state='Encerrada';job.outcome='Análise do módulo concluída';mark.modules.push(module);if(!auto&&!(yield* review('module-ok'+module,'Continuar depois de analisar '+module+'?','Confira o resumo do módulo.','reversa-archaeologist')))return pauseDocs()}
  for(const [agent,label] of [['reversa-detective','Interpretar regras'],['reversa-architect','Documentar a arquitetura'],['reversa-writer','Redigir as especificações'],['reversa-reviewer','Revisar as evidências']]){
   if(mark.agents.includes(agent))continue;
   yield* work(agent,label,'Usar as evidências do projeto.',agent,agent==='reversa-reviewer'?['reversa-writer']:[]);
   if(agent==='reversa-detective')for(const [i,q] of (f.gaps||[]).entries()){if(ctx.answersMode==='file')saveDoc('Dúvidas da documentação',(f.docsSaved['Dúvidas da documentação']||'')+q+'\n');else yield* ask('gap'+i,'Esclarecer uma regra',[textQ('answer',q)],'','Responder',agent)}
   mark.agents.push(agent);if(!auto&&!(yield* review('ok'+agent,'Conferir o resultado de '+label.toLowerCase()+'?','A próxima etapa aguarda sua confirmação.',agent)))return pauseDocs();
  }
  delete f.docResume;f.documented=true;saveDoc('Arquitetura',f.modules.join('\n'));saveDoc('Regras do projeto','Documentação simulada de '+f.app);return finish('Documentação concluída',f.modules.join(' · '));
 }
 if(kind==='bug'){
  let report=opts.subject||'',bug=null,express=false;
  if(opts.bugName){bug=f.bugs.find(b=>b.name===opts.bugName&&!b.done);if(bug)report=bug.name}
  if(f.bugs.length&&!bug){const pick=yield* choose('case','Qual defeito tratar?',[['new','Registrar outro relato'],...f.bugs.slice(0,3).map((b,i)=>[String(i),b.name]),openOption],'Consulte os registros existentes ou descreva outro caso.');
   if(/^\d+$/.test(pick)){bug=f.bugs[Number(pick)];report=bug.name;if(bug.done){if('new'!==(yield* choose('locked','Este defeito já foi encerrado',[['new','Registrar uma regressão ligada ao anterior'],['end','Manter encerrado']])))return stopped();bug=null}}}
  if(!bug){const intake=yield* ask('intake','Descrever o defeito',[textQ('area','Em que parte do app?'),textQ('report','O que aconteceu?',report)]);report=intake.report;
   const assessment=f.triage||{};const risk=/seguran[çc]a|vazamento|vulnerabilidade|regressão|vários defeitos/i.test(report);
   if(!risk&&!assessment.highRisk&&!assessment.multiple&&!assessment.locked&&!assessment.reportOnly){
    const picked=yield* choose('triage','Como tratar este relato?',[['express','Expresso'],['full','Completo'],openOption],'No exemplo, a triagem identificou um único defeito localizado de baixo risco.');express=picked==='express';if(picked==='other')return finish('Orientação sobre o relato registrada',ctx.other);
   }
   if(!express&&!f.closure)f.closure=yield* choose('closure','O que comprova que o defeito foi resolvido?',['Software local','Pacote publicado','Serviço em produção',openOption]);
   if(f.bugs.some(b=>b.name.toLowerCase()===report.toLowerCase())){if('new'!==(yield* choose('duplicate','Há um relato semelhante',[['use','Usar o registro existente'],['new','Registrar separadamente'],openOption])))bug=f.bugs.find(b=>b.name===report)||f.bugs[0]}
   if(!bug){bug={name:report,area:intake.area,done:false};f.bugs.push(bug)}
   if(!express){const order=yield* ask('class','Conferir a classificação',[pickQ('priority','Prioridade sugerida',['P0','P1','P2','P3'],'P2'),pickQ('severity','Gravidade',['Baixa','Média','Alta','Crítica'],'Média')]);Object.assign(bug,order);
    const next=yield* choose('registered','Defeito registrado. Como deseja continuar?',[['fix','CONTINUAR para corrigir'],['another','Registrar outro defeito'],['graph','Ver relações entre defeitos'],['later','Deixar a correção para depois']]);
    if(next!=='fix'){
     const fix={...route('bug','standard','Corrigir '+report),opts:{bugName:report}};
     const suggest=next==='another'?route('bug','standard','Registrar outro defeito'):next==='graph'?route('extra','debugger-graph','Ver relações entre defeitos'):null;
     return finish('Defeito registrado',report,{requests:[fix],suggest});
    }
   }
  }
  const agent='reversa-debugger-fix';yield* work('repro','Reproduzir o defeito',report,agent);
  if(f.triage?.unreproduced){const action=yield* choose('unreproduced','A falha não se repetiu',[['instrument','Instrumentar a próxima ocorrência'],['wait','Aguardar novas evidências'],openOption]);if(action==='other')return finish('Orientação registrada',ctx.other);const evidence=yield* ask('reproduction-evidence',action==='instrument'?'Aguardar o registro da próxima ocorrência':'Aguardar novas evidências',[textQ('evidence','O que foi observado na nova ocorrência?')],report);yield* work('recheck','Conferir as evidências recebidas',evidence.evidence,agent)}
  yield* work('cause','Investigar a causa',report,agent);
  if(!express&&f.triage?.debate){const d=yield* choose('debate','Comparar hipóteses antes de corrigir?',[['debate','Abrir debate'],['direct','Seguir com o diagnóstico']]);if(d==='debate')return finish('Debate solicitado',report,{child:route('extra','debugger-debate','Comparar hipóteses para '+report),retry:true})}
  if(f.triage?.raised)express=false;
  if(!(yield* review('fixplan',express?'Conferir o plano resumido':'Conferir o plano de correção',report,agent)))return stopped();
  if(express||opts.control!=='autonomous'){
   if(!(yield* review('tests',express?'Aprovar testes e correção juntos?':'Aprovar os testes de regressão?',report,agent)))return stopped();
   if(!express&&!(yield* review('fix','Aprovar a alteração proposta?',report,agent)))return stopped();
  }
  yield* work('proof','Verificar o teste antes e depois da correção',report,agent);
  const verdict=yield* choose('verdict','O que acontece com a especificação?',['A especificação continua correta','A especificação está desatualizada','O comportamento não estava especificado'],'Confira o resultado e as evidências.',agent);
  bug.done=!['Pacote publicado','Serviço em produção'].includes(f.closure)||!!f.deliveryEvidence;
  if(!bug.done){const proof=yield* ask('delivery-evidence','Aguardar evidências da entrega',[textQ('proof',f.closure==='Pacote publicado'?'Qual versão corrigida foi publicada?':'Qual foi o resultado da janela de observação?')],report,'Registrar evidência',agent);bug.evidence=proof.proof;bug.done=true}
  saveDoc('Correção · '+report,verdict);return finish(bug.done?'Correção encerrada':'Correção aguarda evidências de entrega',report);
 }
 if(path==='resume'){
  const candidates=board.filter(x=>String(x.id)!==String(f.current)&&x.paused!==false&&x.stage!=='done');
  if(!cur()||!candidates.length)return finish('Nenhuma função disponível para retomar',!cur()?'O projeto precisa de uma função ativa.':'A lista de funções pausadas está vazia.');
  const id=yield* choose('paused','Qual função retomar?',[...candidates.map(x=>[String(x.id),x.name+' · '+x.stage]),['cancel','Cancelar']]);
  if(id==='cancel')return stopped();const item=candidates.find(x=>String(x.id)===id);
  if(item.missing){if((yield* choose('orphan','A pasta desapareceu. Remover esta entrada?',[['yes','Remover só a entrada'],['no','Manter']]))==='yes')board.splice(board.indexOf(item),1);return finish('Lista de pausadas conferida','A função ativa foi preservada.')}
  cur().paused=!['done','empty'].includes(cur().stage);f.current=item.id;item.paused=false;return finish('Função retomada',item.name+' · '+item.stage);
 }
 if(path==='sync'||path==='amend'){
  if(!f.delivered)return finish('Aguardando uma entrega','O projeto precisa de função ativa com implementação e impacto registrados.',{blocked:true});
  if(path==='sync'){
   if(cur()?.openActions||f.openActions){const v=yield* choose('partial','Ainda há ações abertas',[['partial','Sincronizar somente o que foi entregue'],['wait','Encerrar e voltar depois que as ações forem concluídas'],openOption]);if(v!=='partial')return finish('Sincronização adiada',ctx.other||f.delivered)}
   yield* work('addendum','Comparar a entrega com as especificações',f.delivered);saveDoc('Adendo · '+f.delivered,'Impacto da entrega nas especificações.');f.synced=true;return finish('Documentação da entrega atualizada',f.delivered)
  }
  const changes=lineList((yield* ask('amend','Qual ajuste pertence à entrega atual?',[textQ('changes','Ajustes, um por linha')],f.delivered)).changes);const accepted=[],declined=[];
  for(const item of changes){if(/dependência nova|nova dependência|nova tela|novo endpoint|schema|autenticação|pagamento/i.test(item)||f.outsideDelivery){declined.push(item);continue}accepted.push(item);yield* work('amend'+accepted.length,'Registrar e aplicar a emenda',item)}
  if(accepted.length)saveDoc('Emendas · '+f.delivered,accepted.join('\n'));const child=declined.length?yield* handoff('newfeature','Estes ajustes exigem uma função nova',[['Abrir requisitos',route('feature','standard',declined.join('\n'))]],declined.join('\n')):null;
  return finish('Ajustes avaliados',[...accepted.map(i=>'Emenda: '+i),...declined.map(i=>'Função nova: '+i)].join('\n'),{child});
 }
 if(path==='quick'){
  if(cur()&&!['done','empty'].includes(cur().stage)){const v=yield* choose('previous','Existe uma função em andamento',[['pause','Pausar a função anterior'],['abort','Abortar o Expresso'],openOption]);if(v!=='pause')return stopped();cur().paused=true}
  const fields=[!opts.subject&&textQ('what','O que a função entrega?'),!opts.where&&textQ('where','Onde entra no app?','',true),!opts.accept&&textQ('accept','Como verificar o resultado?','',true)].filter(Boolean);
  const req={what:opts.subject,where:opts.where,accept:opts.accept,...(fields.length?yield* ask('brief','Descrever a pequena função',fields):{})};
  if(f.scopeExceeded||/migração de dados|alterar contrato público|alterar autenticação|alterar pagamentos/i.test(req.what)){const child=yield* handoff('scope','A mudança excede o Expresso',[['Abrir ciclo completo',route('feature','standard',req.what)]],'O trabalho precisa de planejamento completo.');return finish('Expresso encerrado por escopo',req.what,{child})}
  yield* work('spec','Registrar requisitos e ações',req.what);
  if(f.scopeGrew)return finish('Implementação interrompida por aumento de escopo','As ações restantes ficam pendentes.',{blocked:true,requests:[route('feature','standard',req.what)]});
  yield* work('code','Implementar, testar e registrar impacto',req.what);f.delivered=req.what;const item={id:Math.max(0,...board.map(x=>Number(x.id)||0))+1,name:req.what,stage:'done'};board.push(item);f.current=item.id;f.synced=false;saveDoc('Impacto · '+req.what,req.accept);return finish('Função expressa entregue no exemplo',req.what);
 }
 return yield* forwardJourney({ctx,f,owner,auto,ask,choose,work,finish,route,handoff,saveDoc,review});
}

function* forwardJourney({ctx,f,auto,ask,choose,work,finish,route,handoff,saveDoc,review}){
 const board=f.features;let current=board.find(x=>x.id===f.current),names=[],target=ctx.opts.target||'sync',checks=false,onFail='stop';
 const restored=f.forwardQueue,skipped=[],delivered=[];
 if(ctx.opts.featureName){names=[ctx.opts.featureName];checks=!!ctx.opts.checks;onFail=ctx.opts.onFail||'stop'}
 if(auto){
  if(!names.length&&restored&&!restored.done){const resume=!ctx.opts.subject||'resume'===(yield* choose('resume-queue','Existe uma fila iniciada',[['resume','Retomar a execução'],['replace','Usar a nova fila']]));if(resume){names=restored.names.slice(restored.index);target=restored.target;checks=restored.checks;onFail=restored.onFail}}
  if(!names.length){const input=ctx.opts.subject||(yield* ask('queue','Quais funções entram na fila?',[textQ('items','Uma função por linha, números ou intervalo')])).items;
   for(let [index,token] of lineList(input).entries()){
    let first,last,attempt=0;
    for(;;){
     const m=token.match(/^(\d+)\s*(?:(?:a|-)\s*(\d+))?$/i);
     if(!m){names.push(token);first=null;break}
     first=Number(m[1]);last=Number(m[2]||first);
     if(Number.isSafeInteger(first)&&Number.isSafeInteger(last)&&last>=first)break;
     token=(yield* ask('range-'+index+'-'+attempt++,'Revisar o intervalo da fila',[textQ('items','Nome da função ou intervalo em ordem crescente')],token)).items.trim();
    }
    if(first===null)continue;
    for(let n=first;n<=last;n++){const found=board.find(v=>Number(v.id)===n);if(found)names.push(found.name);else{const a=yield* ask('missing'+n,'A função '+n+' não foi encontrada',[textQ('description','Descrição da nova função','',true)],'Deixe em branco para retirar esse item.');if(a.description)names.push(a.description);else skipped.push(String(n))}}
   }
   if(!names.length)return finish('Fila vazia','Nenhuma função selecionada.');
   if(!ctx.opts.defaults){const a=yield* ask('limits','Conferir a fila e as condições',[pickQ('target','Até onde seguir?',featureTargets,target),pickQ('policy','Dúvidas durante a fila',[['file','Reunir perguntas pro final'],['chat','Responder perguntas na hora']],ctx.answersMode),pickQ('checks','Antes de escrever código',[['off','Somente as etapas principais'],['on','Incluir auditoria e qualidade']]),pickQ('fault','Se uma função ficar bloqueada',guideOptions.onFailure[1])],names.join(' → '));
    target=a.target;checks=a.checks==='on';onFail=a.fault;ctx.answersMode=a.policy}
  }
  if(!f.layout){if(ctx.opts.defaults)return finish('Fila aguardando organização das especificações','Escolha a organização das especificações antes de executar a fila com os padrões.',{blocked:true});f.layout=yield* choose('layout','Como organizar as especificações?',specLayouts)}
  if(target!=='tasks'&&(!f.documented||f.editAllowed===false)){
   if(ctx.opts.defaults)return finish('Fila bloqueada antes de começar','A pré-checagem encontrou uma pendência.',{blocked:true});
   const v=yield* choose('preflight','A pré-checagem bloqueou a implementação',[['plan','Seguir só até as tarefas'],['wait','Aguardar ajuste da configuração']]);
   if(v==='plan')target='tasks';
   else{
    const reply=yield* choose('preflight-confirm','Fila aguardando ajuste da configuração',[['ready','Confirmar o ajuste e retomar a fila'],['plan','Seguir só até as tarefas']],'O pedido continua aberto. Na simulação, confirme quando a configuração do projeto permitir a implementação.');
    if(reply==='plan')target='tasks';else f.editAllowed=true;
   }
  }
  if(!ctx.opts.defaults&&!(yield* review('start','Iniciar a fila?',names.join(' → ')+(f.hooks?.length?' · Ações externas previstas: '+f.hooks.join(', '):''))))return finish('Fila encerrada antes da execução');
 }else if(!names.length){
  let description=ctx.opts.subject||'';
  if(current&&!['empty','done'].includes(current.stage)){
   const op=yield* choose('active','Existe uma função ativa',[['continue','Continuar a função ativa'],['new','Abrir requisitos de outra função']],current.name+' · '+current.stage);
   if(op==='continue')names=[current.name];else{const v=yield* choose('replace','O que fazer com a função anterior?',[['pause','Pausar e abrir outra'],['abandon','Abandonar o trabalho anterior'],['continue','Continuar a atual']]);if(v==='continue')names=[current.name];else current.paused=v==='pause'}
  }
  if(!names.length)names=[description||(yield* ask('request','Descrever a função',[textQ('description','Qual mudança você quer fazer?')])).description];
 }
 const subitems=names.length>1?names.map((name,i)=>({kind:'feature',path:'standard',reason:name,member:'item'+i,state:'Pendente',opts:{featureName:name,mode:ctx.mode,target,checks,onFail},detail:'Função incluída na fila desta execução.'})):[];ctx.derived.push(...subitems);
 for(const [i,name] of names.entries()){if(subitems[i])subitems[i].state='Em andamento';
  const prefix=String(i)+'-',existing=board.find(x=>x.name===name);
  if(existing?.synced){if(subitems[i]){subitems[i].state='Encerrada';subitems[i].outcome='Entrega já sincronizada'}skipped.push(name+' · já entregue');continue}
  let item=existing;if(!item){item={id:Math.max(0,...board.map(x=>Number(x.id)||0))+1,name,stage:'new'};board.push(item)}
  if(auto&&!ctx.opts.featureName)f.forwardQueue={names,index:i,target,checks,onFail};
  if(item.blocked||auto&&item.stage==='empty'){
   if(subitems[i])subitems[i].state='Bloqueada';skipped.push(name+' · bloqueada');ctx.derived.push(resultingTask('feature','standard','Resolver o bloqueio de '+name));
   if(onFail==='skip')continue;return finish('Fila interrompida',skipped.join('\n'),{blocked:true});
  }
  f.current=item.id;item.paused=false;
  const phases=[['new','reversa-requirements','Definir requisitos'],['requirements','reversa-plan','Planejar a função'],['plan','reversa-to-do','Preparar lista de tarefas'],['planned','reversa-coding','Implementar e verificar'],['done','reversa-sync','Sincronizar a entrega']];
  let start=phases.findIndex(row=>row[0]===item.stage);if(start<0)start=item.stage==='coding-em-progresso'?3:0;
  for(let n=start;n<phases.length;n++){
   const [stage,agent,label]=phases[n];if((n>=3&&target==='tasks')||(n===4&&target==='code'))break;
   if(n===1&&item.gaps?.length){for(const [j,q] of item.gaps.entries()){if(!auto||ctx.answersMode==='chat')yield* ask(prefix+'clarify'+j,'Esclarecer requisito',[textQ('answer',q)],name,'Responder','reversa-clarify');else saveDoc('Dúvidas · '+name,item.gaps.join('\n'))}}
   if(n===3&&(checks||!auto&&f.reviewSuggested)){const yes=auto||'yes'===(yield* choose(prefix+'optional','Incluir revisões antes do código?',[['yes','Auditoria e qualidade'],['no','Seguir sem revisão adicional']]));if(yes)for(const ag of ['reversa-audit','reversa-quality'])yield* work(prefix+ag,roomName(ag),name,ag)}
   if(!auto&&!(yield* review(prefix+'confirm'+n,'Continuar para '+label.toLowerCase()+'?',name,agent)))return finish('Função preservada para retomada',name,{continuation:{mode:ctx.mode,featureName:name,target,checks,onFail}});
   yield* work(prefix+stage,label,name,agent);item.stage=phases[n+1]?.[0]||'done';saveDoc(label+' · '+name,'Registro do exemplo · '+name);
   if(n===3){f.delivered=name;f.synced=false}if(n===4){f.synced=true;item.synced=true}
  }
  if(subitems[i]){subitems[i].state='Encerrada';subitems[i].outcome=target==='tasks'?'Planejamento concluído':target==='code'?'Implementação concluída':'Entrega sincronizada'}delivered.push(name);
 }
 if(!ctx.opts.featureName)delete f.forwardQueue;return finish('Percurso de funções concluído',[...delivered,...skipped].join('\n'));
}

function* projectJourney({ctx,f,owner,auto,ask,choose,work,finish,route,handoff,saveDoc,review}){
 const path=ctx.path,stop=()=>finish('Sessão encerrada','As decisões confirmadas ficam no projeto.');
 if(path==='idea'){
  const names=['Enquadrar o problema','Explorar alternativas','Examinar riscos','Decidir o caminho','Definir o primeiro escopo'],agents=['reversa-framer','reversa-explorer','reversa-challenger','reversa-arbiter','reversa-pre-spec'];
  let start=0,subject=ctx.opts.subject||'',session=f.brainstorm;
  if(ctx.opts.ideaDecision){start=3;subject=ctx.opts.ideaDecision}
  else if(session){const action=yield* choose('session','Existe um Brainstorm em andamento',[['resume','Continuar'],['new','Abrir outra sessão e preservar esta'],['stage','Reabrir um estágio'],openOption],session.subject);
   if(action==='other')return finish('Orientação registrada',ctx.other);
   if(action==='new'){(f.earlierIdeas??=[]).push(session);session=null}
   else{subject=session.subject;start=action==='stage'?Number(yield* choose('from','Qual estágio reabrir?',names.map((n,i)=>[String(i),n]))):session.index||0}}
  subject||=(yield* ask('idea','Qual ideia você quer explorar?',[textQ('idea','Descreva a ideia em uma ou duas frases')])).idea;
  f.brainstorm={subject,index:start};
  for(let i=start,round=0;i<5;i++){
   const key=round+'-'+i,agent=agents[i];
   if(i===0)yield* ask('frame','Entender o problema',['Quem sente o problema?','Quando acontece?','Qual o custo de deixar como está?','Que resultado a pessoa quer alcançar?'].map((v,n)=>textQ('q'+n,v)),subject,'Concluir enquadramento',agent);
   if(!(ctx.opts.ideaDecision&&round===0&&i===3))yield* work('step'+key,names[i],subject,agent);f.brainstorm.index=i;
   if(i===3){const d=yield* choose('decision'+key,'Como você quer decidir?',guideOptions.ideaDecision[1],'Compare as opções e os riscos apresentados pelo Arbiter.',agent);
    if(d==='explore'){i=0;round++;continue}
    if(d==='defer'){const answer=yield* ask('later'+key,'O que falta saber?',[textQ('why','Informação que falta')]);const continuation={ideaDecision:subject};return ctx.opts.ideaDecision?finish('Decisão adiada',answer.why,{continuation}):finish('Decisão adiada',answer.why,{requests:[{...route('brainstorm','idea','Retomar o Brainstorm: '+subject),continuation,detail:answer.why}]})}
    if(d==='another')yield* ask('alternative'+key,'Qual alternativa escolheu?',[textQ('option','Alternativa escolhida')]);
    if(d==='other')return finish('Encaminhamento registrado',ctx.other);
   }else if(i<3&&!(yield* review('continue'+key,'Avançar depois de '+names[i].toLowerCase()+'?',subject,agent)))return stop();
   f.brainstorm.index=i+1;
  }
  saveDoc('Primeiro escopo · '+subject,subject);delete f.brainstorm;
  const next=f.migrationPending?route('migrate','migration',subject):f.documented?route('feature','standard',subject):route('new','greenfield',subject);
  return finish('Brainstorm concluído',subject,{suggest:next});
 }
 if(path==='inspect'){
  const area=(yield* ask('area','Que área precisa ser investigada?',[textQ('area','Área ou sintoma recorrente',ctx.opts.subject)])).area;
  yield* work('lenses','Examinar a área por diferentes critérios','Regras, dados, contratos, erros, testes e concorrência.');yield* work('merge','Conferir evidências e remover duplicatas',area);
  const findings=f.findings??[{name:'Alteração não persiste ao reabrir',evidence:'No exemplo, a tela reaberta perde a alteração confirmada.'},{name:'Envio repetido gera dois registros',evidence:'No exemplo, repetir um envio gera duas entradas.'}];
  const available=findings.filter(x=>!f.bugs.some(b=>b.name===x.name));
  let selected=[];if(available.length){const v=yield* choose('findings','Quais achados devem virar defeitos?',[['all','Registrar todos os confirmados'],['some','Escolher quais registrar'],openOption],available.map(x=>x.name+' · '+x.evidence).join('\n'));
   if(v==='all')selected=available;if(v==='some'){const a=yield* ask('selection','Selecionar defeitos confirmados',[manyQ('items','Achados',available.map(x=>x.name))]);selected=available.filter(x=>a.items.includes(x.name))}}
  for(const [i,x] of selected.entries()){yield* work('register'+i,'Registrar '+x.name,x.evidence,'reversa-debugger');f.bugs.push({name:x.name,area,priority:x.priority,done:false});ctx.derived.push({...resultingTask('bug','standard',x.name,'Defeito confirmado na inspeção de '+area),priority:x.priority,agent:'reversa-debugger'})}
  saveDoc('Inspeção · '+area,selected.map(x=>x.name).join('\n')||'Nenhum novo defeito confirmado.');return finish('Inspeção concluída',selected.length+' defeito(s) registrado(s).');
 }
 if(path==='debugger-graph'){
  yield* work('graph','Validar os registros e reconstruir as relações','Varredura dos contextos do projeto.');
  const issues=f.invalidBugs||[],pending=f.bugs.filter(b=>!b.done).sort((a,b)=>(b.impact||0)-(a.impact||0));const detail=[f.bugs.length+' registro(s) conferido(s).',...issues].join('\n');
  saveDoc('Relações entre defeitos',detail);
  const items=pending.length?[['Corrigir o defeito de maior impacto',{...route('bug','standard',pending[0].name),opts:{bugName:pending[0].name}}]]:[];
  items.push(['Registrar um novo defeito',route('bug','standard','Registrar um novo defeito')]);
  return finish('Relações entre defeitos conferidas',detail,{child:yield* handoff('after-graph','Como seguir após consultar o grafo?',items,detail)});
 }
 if(path==='debugger-debate'){
  if(!f.bugs.length)return finish('O debate precisa de um defeito registrado','',{blocked:true,suggest:route('bug','standard','Registrar um defeito para o debate')});
  const setup=yield* ask('setup','Preparar o debate',[pickQ('bug','Defeito',f.bugs.map(x=>x.name)),pickQ('goal','Objetivo do debate',guideOptions.debate[1]),numericQ('people','Número de debatedores',2,'3'),numericQ('rounds','Número de rodadas',1,'2')]);
  let critics=0;if(f.externalSeats?.length){const seat=yield* choose('harness','Incluir participação externa?',[['local','Só agentes locais'],['solver','Incluir como debatedor'],['critic','Incluir como avaliador'],openOption],f.externalSeats.join(', '));critics=Number(seat==='critic')}
  if(!(yield* review('cost','Autorizar o debate?',(Number(setup.people)*Number(setup.rounds)+critics*Number(setup.rounds)+1)+' intervenções estimadas, incluindo o juiz.')))return stop();
  yield* work('rounds','Comparar as propostas por rodada',setup.bug);
  if(f.noQuorum){const v=yield* choose('quorum','Faltaram propostas',[['fewer','Continuar com menos'],['retry','Repetir quem falhou'],['cancel','Cancelar'],openOption]);if(v==='cancel')return stop();if(v==='retry')yield* work('retry','Repetir as participações que falharam')}
  yield* work('judge','Avaliar as propostas finais',setup.goal);if(f.judgeFailed){const v=yield* choose('judgefailed','O juiz não concluiu',[['retry','Repetir a avaliação'],['human','Escolha humana'],['cancel','Cancelar']]);if(v==='cancel')return stop();if(v==='human')yield* ask('human','Registrar sua avaliação',[textQ('decision','Proposta escolhida e motivo')]);else yield* work('again','Repetir a avaliação')}
  return finish('Debate concluído',setup.bug+' · recomendação para decisão humana.');
 }
 if(path==='improve'){
  if(!f.refactorPolicy){const a=yield* ask('policy','Definir como as melhorias serão verificadas',[pickQ('mode','Controle das melhorias',qualityControls,ctx.opts.qualityControl),pickQ('safety','Proteção antes da mudança',refactorSafety)]);f.refactorPolicy=a}
  const area=(yield* ask('target','Que parte do app quer melhorar?',[textQ('area','Área ou comportamento')])).area;
  yield* work('rank','Ordenar as oportunidades pelo retorno',area);
  const opp=f.opportunities??[{name:'Evitar a leitura repetida no caminho mais usado',agent:'reversa-optimize'},{name:'Simplificar uma regra duplicada',agent:'reversa-simplify'}];
  if(!opp.length)return finish('Nenhuma oportunidade demonstrada',area);
  const id=yield* choose('opp','Qual oportunidade investigar?',[...opp.map((o,i)=>[String(i),o.name+' · '+roomName(o.agent)]),openOption], 'As opções dependem das evidências desta análise simulada.');
  if(id==='other')return finish('Nova investigação registrada',ctx.other,{requests:[route('optimize','improve',ctx.other)]});
  const item=opp[Number(id)];yield* work('proposal','Preparar a proposta e as verificações',item.name,item.agent);
  if((item.agent==='reversa-prune'||f.refactorPolicy.mode==='gated'||item.highRisk)&&!(yield* review('approve','Aplicar a proposta?',item.name,item.agent)))return stop();
  yield* work('verify','Comparar o comportamento antes e depois',item.name,item.agent);return finish('Melhoria verificada no exemplo',item.name);
 }
 if(path==='interface'){
  const verb=ctx.opts.design||(yield* choose('verb','O que deseja fazer na interface?',interfaceActions));
  const label=interfaceActions.find(o=>o[0]===verb)?.[1]||verb;
  const subject=(yield* ask('target',label,[textQ('target','Tela, componente ou trecho do app')])).target;
  yield* work('context','Consultar o contexto visual do projeto',subject);
  if(!f.designContext&&['shape','init','craft','generate'].includes(verb)){const a=yield* ask('audience','Entender a direção de design',[textQ('audience','Quem usa esta tela?'),textQ('goal','O que precisa conseguir fazer?'),textQ('style','Quais referências devem orientar o desenho?','',true)]);f.designContext=a}
  if(verb==='live'||verb==='generate'||verb==='shape'){const a=yield* ask('direction','Definir a direção',[textQ('direction','O que deve variar ou ser preservado?')],subject);yield* work('variants',verb==='shape'?'Preparar o plano de redesenho':'Explorar alternativas de interface',a.direction)}
  else yield* work('action',label,subject);
  const result=({critique:'Crítica da experiência',audit:'Achados da auditoria',shape:'Plano de redesenho',document:'Documentação do design',init:'Contexto do produto',extract:'Componentes identificados',live:'Alternativas exploradas',generate:'Variações da interface'})[verb]||label;
  saveDoc(result+' · '+subject,result);return finish(result,subject);
 }
 if(path==='migration'){
  if(!f.documented&&!f.hasSpecs||f.missingMigrationArtifacts?.length)return finish('Migração aguarda especificações',(f.missingMigrationArtifacts||[]).join(', '),{blocked:true,suggest:route('docs','standard','Completar as fontes necessárias para migrar')});
  const agents=['reversa-paradigm-advisor','reversa-curator','reversa-strategist','reversa-designer','reversa-designer','reversa-screen-translator','reversa-screen-translator','reversa-inspector'];let from=0;
  if(f.migrationPending){if(f.migrationPending.approval)from=f.migrationPending.index||0;
   else{const v=yield* choose('resume','Existe uma migração em andamento',[['resume','Continuar de onde parou'],['reset','Recriar tudo'],['agent','Recriar a partir de uma fase'],['cancel','Cancelar']]);if(v==='cancel')return stop();if(v==='resume')from=f.migrationPending.index||0;if(v==='agent')from=Number(yield* choose('phase','Qual fase?',agents.map((ag,i)=>[String(i),roomName(ag)+' · fase '+(i+1)])))}}
  if(auto&&!(yield* review('defaults','Confirmar os padrões automáticos?','As escolhas de paradigma, estratégia, arquitetura e telas ficam no relatório.')))return stop();
  const brief=f.migrationBrief||(yield* ask('brief','Preparar o plano de migração',['Objetivo','Critérios de sucesso','Restrições','Riscos conhecidos','Pessoas envolvidas','Tecnologia de destino','Escopo da mudança'].map((v,i)=>textQ('q'+i,v,'',i===2||i===3||i===4))));f.migrationBrief=brief;
  const labels=['Comparar paradigmas','Revisar regras','Escolher a estratégia','Escolher a organização da arquitetura','Aprovar a arquitetura','Escolher o tratamento das telas','Revisar desvios visuais','Verificar equivalência'];
  const options=[stageChoices.paradigm[1],stageChoices.legacyRule[1],stageChoices.strategy[1],stageChoices.topology[1],null,guideOptions.migrationUi[1].filter(([v])=>v!=='none'),null,null];
  for(let i=from;i<agents.length;i++){
   if([5,6].includes(i)&&f.screens?.length===0)continue;
   const pending=f.migrationPending?.approval&&f.migrationPending.index===i;
   if(!pending)yield* work('agent'+i,labels[i],Object.values(brief).filter(Boolean).join(' · '),agents[i]);
   if(!auto&&i<7&&(i!==6||f.screenDeviations?.length)){f.migrationPending={index:i,approval:true};if(options[i]){const v=yield* choose('decision'+i,labels[i],options[i],'',agents[i]);if(v==='hybrid')yield* ask('mix','Separar as telas',[textQ('keep','Telas a preservar'),textQ('modern','Telas a modernizar')])}else if(!(yield* review('approve'+i,labels[i],(f.screenDeviations||[]).join('\n'),agents[i])))return stop()}
   f.migrationPending={index:i+1};
  }
  delete f.migrationPending;f.migrationDone=true;saveDoc('Plano de migração',Object.values(brief).join('\n'));return finish('Plano de migração pronto','',{suggest:route('migrate','rebuild','Reconstruir a partir do plano de migração')});
 }
 if(!f.documented&&!f.hasSpecs)return finish('Reconstrução aguarda especificações','',{blocked:true,suggest:route('docs','standard','Preparar as especificações de origem')});
 const selectedTask=ctx.opts.buildTask;
 let source='original';if((selectedTask||ctx.opts.resumePlan)&&f.reconstruction)source=f.reconstruction.source;else if(f.migrationDone){source=yield* choose('source','Qual fonte deve orientar a reconstrução?',[['original','Especificações originais'],['migration','Migração concluída'],openOption]);if(source==='other')source=ctx.other}
 else if(f.migrationPending&&'no'===(yield* choose('unfinished','A migração está incompleta. Usar as especificações originais?',[['yes','Usar originais'],['no','Encerrar']])))return stop();
 let tasks=f.reconstruction?.tasks;if(tasks&&!selectedTask&&!ctx.opts.resumePlan){const decision=yield* choose('plan','Já existe um plano de reconstrução',[['continue','Continuar o plano atual'],['reset','Recriar o plano']],f.reconstruction.source!==source?'O plano anterior usa outra fonte. Continuar preserva aquela fonte.':'');if(decision==='reset')tasks=null;else source=f.reconstruction.source}
 if(!tasks){yield* work('plan','Ordenar as tarefas pelas dependências',source);tasks=(f.modules.length?f.modules:['Aplicação']).map(name=>({name,done:false}));f.reconstruction={source,tasks}}
 if(selectedTask){tasks=tasks.filter(t=>t.name===selectedTask);if(!tasks.length)return finish('A tarefa já não consta do plano',selectedTask)}
 const planned=tasks.map((t,i)=>({kind:'migrate',path:'rebuild',member:'build'+i,reason:t.name,state:t.done?'Encerrada':'Pendente',outcome:t.done?'Reconstruída':null}));if(!selectedTask)ctx.derived.push(...planned);
 while(tasks.some(t=>!t.done)){
  const pending=tasks.filter(t=>!t.done);const pick=selectedTask?'next':yield* choose('task'+pending.length,'Qual tarefa executar?',[['next','Continuar com a primeira pendente'],...pending.map(t=>[String(tasks.indexOf(t)),t.name]),['later','Encerrar por enquanto']],pending.map(t=>t.name).join('\n'));
  if(pick==='later')return finish('Reconstrução preservada para retomada',pending.map(t=>t.name).join(', '),{continuation:{resumePlan:true}});
  const t=pick==='next'?pending[0]:tasks[Number(pick)];const sub=planned[tasks.indexOf(t)];sub.state='Em andamento';yield* work('build'+pending.length,'Reconstruir '+t.name,source);
  for(const [i,q] of (t.gaps||f.rebuildGaps||[]).entries())yield* ask('gap'+pending.length+i,'Uma lacuna impede a reconstrução',[textQ('answer',q)],'A resposta é necessária mesmo quando as outras dúvidas ficam para o final.');
  sub.state='Encerrada';sub.outcome='Reconstrução confirmada';t.done=true;
 }
 return finish(selectedTask?'Tarefa de reconstrução concluída':'Reconstrução concluída',tasks.map(t=>t.name).join(', '));
}

const refactorSafety=[['require-characterization','Exigir testes de caracterização'],['allow-unproven','Permitir mudança sinalizada como sem prova mecânica']];
function* pricingJourney({ctx,f,ask,choose,work,finish,route,handoff,saveDoc,review}){
 const path=ctx.path,planned=f.features.filter(x=>['planned','done','coding-em-progresso'].includes(x.stage)),active=f.features.find(x=>x.id===f.current);
 const pricingLink=(p,reason)=>route('extra',p,reason||specialName('extra',p));
 const done=(title,text)=>{saveDoc(title,text);return finish(title,text)};
 const noChange=()=>finish('Registro anterior preservado');
 const confirmReplace=function*(exists,name){return !exists||'yes'===(yield* choose('replace',name+' já existe. Refazer?',[['no','Manter o registro'],['yes','Refazer e preservar a versão anterior']]))};
 const number=function*(id,label,min=0,initial=''){return Number((yield* ask(id,label,[numericQ('value',label,min,String(initial))])).value)};
 const one=function*(id,label,options){return yield* choose(id,label,options)};
 if(path==='pricing'){
  const service=['service','both'].includes(f.track),product=['product','both'].includes(f.track);
  const item=active&&planned.includes(active)?active:planned[0];const id=item?.id;
  const target=!f.track?'pricing-advisor':!f.profile?'pricing-profile':product&&!f.product?'pricing-product':service&&!item?'forward':service&&!f.sizes[id]?'pricing-size':service&&!f.estimates[id]?'pricing-estimate':null;
  const variants=workPaths.extra.filter(([id])=>id.startsWith('pricing-'));
  const entries=target?[[target==='forward'?'Planejar uma função':specialName('extra',target),target==='forward'?route('feature','standard','Planejar a função para precificar'):pricingLink(target)]]:[];
  for(const [id,name] of variants)if(id!==target)entries.push([name,pricingLink(id)]);
  if(!target&&service)entries.push(['Ativar outra função',route('feature','standard','Escolher outra função para precificação')]);
  if(!target)entries.unshift(['Consultar os resultados atuais',null]);
  const child=yield* handoff('next',target?'Próximo passo da precificação':'Precificação já disponível',entries,target?'O primeiro registro que falta determina a recomendação. Confirme para chamar o especialista.':'Consulte os resultados, escolha o que rever ou encerre.');
  return finish('Leitura da precificação concluída',target?'Próximo passo identificado.':'Registros da precificação disponíveis.',{child,retry:!!child});
 }
 if(path==='pricing-advisor'){
  if(!(yield* confirmReplace(f.track,'Uma avaliação')))return noChange();
  const software=yield* one('type','Que tipo de software é este?',['Aplicativo móvel','Aplicativo desktop','Sistema web','API ou serviço','Ferramenta interna',openOption]);
  const origin=yield* one('origin','Para quem foi construído?',['Sob encomenda','Para muitos compradores','Ambos']);
  const payer=yield* one('payer','Quem paga?',['Pessoa física','Empresa','Ambos']);
  const hosting=yield* one('host','Quem mantém o software rodando?',['Eu hospedo','O cliente instala','Ainda não sei']);
  const cost=(yield* ask('cost','Qual é o custo mensal de operação?',[textQ('cost','Valor mensal ou “não sei”')])).cost;
  const income=yield* one('income','Como prefere receber?',['Pagamento único','Renda recorrente','Tanto faz']);
  const sells=origin!=='Sob encomenda',orders=origin!=='Para muitos compradores',internal=software==='Ferramenta interna',web=['Sistema web','API ou serviço'].includes(software),installs=hosting==='O cliente instala',hosts=hosting==='Eu hospedo',recurs=income!=='Pagamento único',single=income!=='Renda recorrente',positive=Number(cost)>0;
  const scores={service:2*orders+(payer!=='Pessoa física')+internal,subscription:internal?0:2*hosts+positive+recurs+web,rent:hosts||internal?0:2*installs+recurs+positive,license:hosts||internal?0:2*installs+single+(Number(cost)===0),store:web||internal?0:2*(['Aplicativo móvel','Aplicativo desktop'].includes(software))+(payer!=='Empresa')+sells};
  const options=priceModels.slice().sort((a,b)=>scores[b[0]]-scores[a[0]]).map(([id,n])=>[id,n+(scores[id]?' · viável no exemplo':' · há restrição')]);
  let selected=[];for(let pass=0;!selected.length;pass++){selected=(yield* ask('models'+pass,'Escolher modelos de venda',[manyQ('models','Quais modelos quer precificar?',options)])).models.slice();
   for(const key of [...selected])if(!scores[key]&&'no'===(yield* choose('force'+pass+key,'Manter '+priceModels.find(x=>x[0]===key)[1]+' apesar da restrição?',[['no','Retirar'],['yes','Manter mesmo assim']])))selected=selected.filter(k=>k!==key)}
  let store;if(selected.includes('store'))store=yield* ask('store','Configurar a venda por loja',[pickQ('name','Qual loja?',['Google Play','App Store','Microsoft Store','Steam','Outra']),pickQ('billing','Como será a cobrança?',['Venda única','Assinatura'])]);
  if(!(yield* review('save','Salvar estes modelos?',selected.map(k=>priceModels.find(x=>x[0]===k)[1]).join(', '))))return noChange();
  f.advisor={software,origin,payer,hosting,cost,income,selected,store};f.track=selected.includes('service')?(selected.length>1?'both':'service'):'product';return done('Modelos de venda',selected.map(k=>priceModels.find(x=>x[0]===k)[1]).join('\n'))
 }
 if(path==='pricing-profile'){
  if(!(yield* confirmReplace(f.profile,'Um perfil de cobrança')))return noChange();
  const mode=yield* one('mode','Como obter seus valores?',[['manual','Informar meus valores'],['research','Pesquisar referências']]);
  const country=(yield* ask('country','Em qual país você trabalha?',[textQ('country','País','Brasil')])).country;
  const currency=(yield* ask('currency','Qual moeda usa?',[textQ('currency','Moeda',/brasil|^br$/i.test(country)?'BRL':'')])).currency;
  if(mode==='research')yield* ask('region','Qual região usar na pesquisa?',[textQ('region','Cidade e estado','',true)]);
  const seniority=yield* one('level','Qual é o nível de experiência?',['Júnior','Pleno','Sênior','Especialista','Principal']);
  let rate;if(mode==='research'){yield* work('reference','Consultar referências de valor por hora',country,'reversa-pricing-research');rate=yield* number('rate','Qual valor por hora usar?',0.01,f.researchRate||'')}
  else if((yield* one('basis','Como informar a taxa?',['Valor por hora','Calcular pela renda desejada']))==='Valor por hora')rate=yield* number('rate','Valor líquido por hora',0.01);
  else{const income=yield* number('income','Renda mensal desejada',0.01),hours=yield* number('hours','Horas faturáveis por mês',1);rate=income/hours;if(!(yield* review('rate-ok','Confirmar o valor por hora?',rate.toFixed(2)+' '+currency)))return noChange()}
  const markup=yield* number('markup','Acréscimo sobre o custo (%)',0,35);
  const tax=(yield* ask('tax','Qual o regime tributário?',[textQ('tax','Regime tributário ou reserva estimada')])).tax;
  const billing=(yield* ask('billing','Quais modelos de cobrança utiliza?',[manyQ('models','Modelos',['Escopo fechado','Por horas','Sprint','Contrato recorrente','Valor por entrega'])])).models;
  const client=(yield* ask('client','Quem costuma contratar?',[textQ('profile','Perfil de cliente')])).profile;
  const fx=yield* one('fx','Cobra em moeda estrangeira?',['Não','Sim']);if(fx==='Sim')yield* ask('exchange','Configurar moeda estrangeira',[textQ('currency','Moeda estrangeira'),numericQ('exchange','Taxa de conversão',0.0001)]);
  if(!(yield* review('save','Confirmar o perfil de cobrança?',[country,currency,seniority,rate.toFixed(2)+'/h',markup+'%',tax,...billing,client].join(' · '))))return noChange();
  f.profile={country,currency,rate,markup,seniority,tax,billing,client};return done('Perfil de cobrança',currency+' '+rate.toFixed(2)+' por hora');
 }
 if(path==='pricing-research'){
  if(!f.searchAvailable)return f.researchSaved?finish('Referência existente reutilizada',f.researchSaved):finish('Pesquisa indisponível neste ambiente','Sem ferramenta de busca na simulação. O valor pode ser informado manualmente ao especialista que o solicitou.');
  const type=yield* one('kind','O que pesquisar?',guideOptions.research[1]);
  if(!(yield* confirmReplace(f.researchSaved,'Uma pesquisa')))return noChange();
  yield* ask('inputs','Definir a referência',type==='hour'?[textQ('country','País'),textQ('level','Senioridade'),textQ('region','Região','',true)]:type==='stores'?[textQ('store','Loja e região')]:[textQ('software','Software comparável'),textQ('model','Modelo de venda'),textQ('unit','Unidade do preço')]);
  yield* work('search','Conferir as referências disponíveis',type);return finish('Pesquisa de exemplo encerrada',f.researchSaved||'Nenhuma fonte verificada foi fornecida. Informe o valor manualmente.');
 }
 if(path==='pricing-product'){
  if(!['product','both'].includes(f.track)||!f.profile)return finish('Falta uma etapa da precificação','',{blocked:true,suggest:pricingLink(!['product','both'].includes(f.track)?'pricing-advisor':'pricing-profile')});
  if(!(yield* confirmReplace(f.product,'Um cálculo')))return noChange();
  const models=f.advisor?.selected||['subscription'],units=new Set();let commission=0;
  if(models.includes('subscription'))units.add('mensal');if(models.includes('license'))units.add('licença');
  if(models.includes('rent'))units.add(yield* one('rent','Qual a periodicidade do aluguel?',['mensal','anual']));
  if(models.includes('store')){const store=f.advisor?.store||(yield* ask('store','Dados da loja',[textQ('name','Nome da loja'),pickQ('billing','Cobrança',['Venda única','Assinatura'])]));units.add(store.billing==='Assinatura'?'mensal pela loja':'licença pela loja');if(store.name==='Outra'||!f.storeRate)commission=yield* number('commission','Comissão aplicável da loja (%)',0);else commission=f.storeRate}
  const cost=yield* number('cost','Custo mensal de operação',0,f.advisor?.cost||''),income=yield* number('income','Renda mensal desejada',0.01),investment=yield* number('investment','Investimento a recuperar',0,0),months=yield* number('months','Prazo de recuperação em meses',1,12);
  const research=yield* one('prices','Como definir os preços?',['Informar preços','Pesquisar referências']);if(research==='Pesquisar referências'){yield* ask('software','Qual software usar como referência?',[textQ('description','Descrição em uma linha')]);yield* work('research','Consultar referências para comparação',f.searchAvailable?'Dados da pesquisa de exemplo.':'Busca indisponível. Informe os preços para comparar.','reversa-pricing-research')}
  const results=[];for(const unit of units){const a=yield* ask('scale'+unit,'Preços por '+unit,[{...textQ('prices','De três a cinco preços, um por linha'),type:'prices'}]);const period=unit.startsWith('mensal')?1:unit==='anual'?12:months;
   for(const price of lineList(a.prices).map(Number)){const net=price*(1-(unit.endsWith('pela loja')?commission:0)/100);if(net>0)results.push(price+' por '+unit+' · '+Math.ceil(period*(cost+investment/months)/net)+' para cobrir custos · '+Math.ceil(period*(cost+investment/months+income)/net)+' para atingir a meta')}}
  f.product=true;return done('Simulação de preços',results.join('\n'));
 }
 const size=path==='pricing-size';
 if(!size&&!f.profile)return finish('Informe o perfil de cobrança','',{blocked:true,suggest:pricingLink('pricing-profile')});
 const candidates=size?planned:planned.filter(x=>f.sizes[x.id]);
 if(!candidates.length)return finish(size?'Falta uma função planejada':'Falta o dimensionamento da função','',{blocked:true,suggest:size?route('feature','standard','Planejar uma função antes de dimensionar'):pricingLink('pricing-size')});
 const item=(candidates.includes(active)?active:null)||candidates.find(x=>String(x.id)===(ctx.opts.featureId||''))||null;
 let selected=item;if(!selected){const id=yield* one('feature','Qual função avaliar?',candidates.map(x=>[String(x.id),x.name]));selected=candidates.find(x=>String(x.id)===id)}
 if(!candidates.includes(selected))return finish('Faltam artefatos da função ativa',selected.name,{blocked:true,suggest:size?route('feature','standard','Completar o plano de '+selected.name):pricingLink('pricing-size')});
 if(!(yield* confirmReplace((size?f.sizes:f.estimates)[selected.id],'Uma avaliação da função')))return noChange();
 if(size){yield* work('measure','Dimensionar a função pelo planejamento',selected.name);f.sizes[selected.id]=true;return done('Dimensionamento · '+selected.name,'Requisitos, plano e tarefas considerados no exemplo.')}
 const value=yield* number('value','Quanto a função gera ou economiza por mês?',0,0),people=yield* number('people','Quantas pessoas são impactadas?',0,0),absence=yield* number('absence','Quanto custa deixar de fazer?',0,0);
 yield* work('estimate','Comparar esforço, valor e mercado',selected.name);f.estimates[selected.id]=true;
 return done('Orçamento · '+selected.name,'Esforço e mercado dependem do dimensionamento e das referências. '+(value||absence?'Valor anual declarado: '+Math.max(value*12,absence):'Cenário de valor indisponível.')+' · '+people+' pessoas impactadas.');
}

function* specialistJourney({ctx,f,owner,auto,ask,choose,work,finish,route,handoff,saveDoc,review}){
 const path=ctx.path,stop=()=>finish('Encerrado a pedido da pessoa'),docs=route('docs','standard','Documentar o app'),end=(title,body)=>{saveDoc(title,body);return finish(title,body)};
 if(path==='request'){
  yield* work('draft','Escrever o pedido','Descreva o objetivo e o que deve ser preservado. A ajuda é opcional e só edita o rascunho.');
  yield* work('send','Enviar o texto escolhido','Só Enviar pedido inicia o trabalho. O Reversa usa as ferramentas adequadas e pede esclarecimentos quando necessário.');
  return finish('Resultado do pedido','A resposta fica em Trabalho. O pedido e o resultado ficam no histórico de Tarefas.');
 }
 if(path==='reviewer'){
  if(!f.reviewable&&!f.documented)return finish('Documentação necessária','Use Documentar o app primeiro.');
  yield* work('read','Ler as especificações','O Revisor consulta a documentação atual do projeto e verifica o nível de detalhe.');
  let crossed=false;
  if(f.crossReview){
   crossed=(yield* choose('cross','Autorizar a revisão cruzada pelo Codex?',[
    ['local','Revisar só com o Revisor'],['cross','Autorizar a revisão cruzada']
   ],'Exemplo com integração disponível. O envio das especificações ao Codex exige sua autorização.'))==='cross';
   if(crossed)yield* work('independent','Conferir a segunda opinião','O Revisor compara os apontamentos do Codex com as evidências.');
  }
  yield* work('compare','Conferir os documentos','O Revisor procura contradições, reavalia a confiança e registra as dúvidas para você.');
  return finish('Documentação revisada',crossed?'Relatório de confiança, lacunas e parecer do Codex.':'Relatório de confiança e lacunas da documentação.');
 }
 if(path==='site'){
  let roles=siteRoles.slice(),page='',interview=!auto,settingsOnly=false;
  if(f.site){const action=yield* choose('maintenance','Já existe um site da documentação',[['keep','Manter tudo'],['all','Regenerar tudo'],['agent','Regenerar um especialista'],['page','Regenerar uma página'],['interview','Refazer a entrevista'],openOption]);
   if(action==='keep'||action==='other')return finish('Site preservado',ctx.other);
   if(action==='agent'){const selected=yield* choose('agent','Qual especialista?',roles);roles=roles.filter(r=>r[0]===selected)}
   if(action==='page'){page=yield* choose('page','Qual página?',f.site.length?f.site:['Índice']);roles=[]}
   settingsOnly=action==='interview';interview=settingsOnly||(!auto&&action==='all');
   if(!settingsOnly)yield* work('backup','Guardar a versão anterior do site');
  }
  if(!f.documents.length&&!f.scouted&&!f.site){const child=yield* handoff('sources','O projeto ainda não tem fontes para o site',[['Documentar o projeto',docs],['Gerar apenas o índice',{index:true}]]);if(!child)return stop();if(!child.index)return finish('Documentação solicitada','',{child});roles=siteRoles.slice(-1);interview=false}
  if(interview){for(const key of ['reader','scope','style']){const [label,choices]=guideOptions[key],choice=yield* choose(key,label,choices);(f.siteConfig??={})[key]=choice;if(/outr|escolhid/i.test(choice))f.siteConfig[key]=(yield* ask(key+'-more',label,[textQ('text','Descreva a sua escolha')])).text}}
  if(settingsOnly)return finish('Entrevista do site atualizada','As páginas atuais foram preservadas.');
  if(!auto&&!(yield* review('plan','Iniciar a geração?',page||roles.map(r=>r[1]).join(' → '))))return stop();
  if(page)yield* work('single','Regenerar '+page);
  for(const [i,[agent,title]] of roles.entries()){yield* work('site'+i,title,'Preparar as páginas disponíveis para este projeto.',agent);if(!auto&&i<roles.length-1&&!(yield* review('next'+i,'Continuar para '+roles[i+1][1].toLowerCase()+'?',title,agent)))return finish('Geração interrompida a pedido da pessoa',title)}
  yield* work('test','Verificar as páginas geradas');f.site=['Índice',...f.documents];return finish('Site da documentação disponível','_reversa_docs/index.html · '+f.site.length+' página(s) na prévia.');
 }
 if(path==='n8n'){
  let files=f.workflowFiles;if(!files.length)files=(yield* ask('files','Adicionar exportações do n8n',[filesQ('files','Escolher arquivos JSON','.json')],'No Reversa, a leitura começa em n8n_json_workflows/.')).files;
  f.workflowFiles=files;let selected;
  if(files.length===1){if('go'!==(yield* choose('confirm','Documentar '+files[0].name+'?',[['go','Documentar'],['no','Cancelar']])))return stop();selected=files}
  else{const which=yield* choose('which','Qual automação documentar?',files.map((v,i)=>[String(i),v.name]).concat([['all','Todas as automações']]));selected=which==='all'?files:[files[Number(which)]]}
  const results=[];for(let [i,file] of selected.entries()){
   if(file.invalid){
    const slot=files.indexOf(file);let attempt=0;
    while(file.invalid){
     const replacement=yield* ask('replace-file'+i+'-'+attempt++,'Verifique o arquivo '+file.name,[filesQ('files','Escolher a exportação JSON corrigida','.json')],file.invalid);
     file=replacement.files[0];files[slot]=file;selected[i]=file;
    }
   }
   const slug=(file.workflow||file.name.replace(/\.json$/i,'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');let key=slug;
   if(f.workflowDocs.includes(key)){const act=yield* choose('exists'+i,'Já existe documentação de '+slug,[['replace','Sobrescrever'],['version','Criar uma versão'],['cancel','Cancelar']]);if(act==='cancel')return stop();if(act==='version'){let n=2;while(f.workflowDocs.includes(slug+'-v'+n))n++;key=slug+'-v'+n}}
   yield* work('read'+i,'Ler '+file.name,'Mapear os nós e as conexões.');
   for(const [n,q] of (file.gaps||[]).entries())yield* ask('ambiguity'+i+'-'+n,'Esclarecer a automação',[textQ('answer',q)],file.name);
   for(const name of ['workflow-overview.md','requirements.md','design.md'])saveDoc('_reversa_n8n/'+key+'/'+name,(file.workflow||file.name)+' · '+(file.nodes??0)+' nós');
   if(!f.workflowDocs.includes(key))f.workflowDocs.push(key);results.push(key);
  }
  const other=files.filter(x=>!selected.includes(x)),items=[['Iniciar documentação principal',docs]];
  if(other.length)items.unshift(['Processar outro workflow',route('docs','n8n','Documentar outra automação')]);
  const child=yield* handoff('next','Especificações disponíveis. Como continuar?',items,results.join(', '));return finish('Automações documentadas',results.join(', '),{child});
 }
 if(path==='extract-soul'){
  if(!f.scouted)return finish('A síntese precisa do mapa do projeto','Execute a documentação para obter o levantamento inicial.',{blocked:true,suggest:docs});
  if(f.soul&&'version'!==(yield* choose('keep','Já existe uma síntese',[['keep','Manter a atual'],['version','Criar versão datada']])))return finish('Síntese anterior preservada',f.soul);
  yield* work('read','Ler os mapas e as decisões do projeto',f.depth);
  f.soul='Essência de '+f.app+(f.soul?' · versão '+(ctx.stamp||'do exemplo'):'');return end(f.soul,f.modules.join(', '));
 }
 if(path==='visor'){
  const files=f.captures?.length?f.captures:(yield* ask('captures','Quais telas deseja documentar?',[filesQ('files','Adicionar capturas','image/*')])).files;
  for(const [i,file] of files.entries()){yield* work('look'+i,'Examinar '+file.name,'Identificar componentes e estados visíveis.');const areas=file.areas||[];const area=areas.length>1?yield* choose('area'+i,'A qual área pertence '+file.name+'?',areas):areas[0]||'Telas';saveDoc(area+' · '+file.name,'Captura vinculada à documentação de '+f.app)}
  return finish('Capturas documentadas',files.map(x=>x.name).join(', '));
 }
 if(['data-master','design-system'].includes(path)){const data=path==='data-master',result=data?'Dicionário de dados':'Catálogo do sistema de design';
  yield* work('inventory',data?'Localizar esquemas, modelos e migrações':'Localizar estilos, temas e componentes');
  yield* work('map',data?'Relacionar tabelas e indicar evidências':'Extrair cores, tipografia, espaçamentos e componentes');
  return end(result,'Prévia da análise de '+f.app+' · '+(f.modules.join(', ')||'fontes do projeto'));
 }
 if(path==='principles'){
  let list=f.principles,op='add',idx;if(list.length){op=yield* choose('operation','O que fazer com os princípios?',[['add','Acrescentar'],['edit','Alterar um princípio'],['retire','Aposentar um princípio']]);if(op!=='add')idx=Number(yield* choose('select','Qual princípio?',list.map((v,i)=>[String(i),v.title])))}
  const candidates=list.length||op!=='add'?[''] :lineList((yield* ask('candidates','Que princípios devem orientar o projeto?',[textQ('list','Um candidato por linha')])).list);
  if(op==='retire')list.splice(idx,1);else for(const [i,c] of candidates.entries()){const a=yield* ask('principle'+i,'Descrever o princípio',[textQ('title','Título',c||list[idx]?.title),textQ('body','O que a equipe deve fazer?'),textQ('example','Exemplo de aplicação')]);if(op==='edit')list[idx]=a;else list.push(a)}
  yield* work('impact','Conferir o impacto nos modelos de documentos');return end('Princípios do projeto',list.map(v=>v.title+' · '+v.body+'\n'+v.example).join('\n\n'));
 }
 if(['arquitetura-3d','especialista-d3','highcharts-visualizer'].includes(path)){
  const data=f.visualData||ctx.opts.subject||(yield* ask('data','Quais dados devem aparecer?',[textQ('data','Dados, fonte ou estrutura para visualizar')])).data;
  yield* work('analyze','Examinar a estrutura dos dados',data);
  const graph=/rede|relaç|depend|nós|conex/i.test(data),tree=/árvore|hierar|pasta|camada/i.test(data),time=/data|tempo|mês|mensal|série/i.test(data);
  const options=path==='arquitetura-3d'?(tree?['Camadas do sistema','Árvore de chamadas','Cidade de código']:graph?['Rede de dependências','Camadas do sistema']:['Cidade de código','Visita guiada']):tree?['Treemap','Sunburst']:time?['Linha','Área','Colunas']:graph?['Rede de relações','Sankey']:['Barras','Colunas'];
  const view=f.visualType||(path==='especialista-d3'?options[0]:yield* choose('view','Qual visualização usar?',options,'Alternativas para a estrutura observada.'));
  yield* work('visual','Compor a visualização',view);return end('Visualização · '+view,data);
 }
 if(path==='selo-generativo'){const a=yield* ask('reference','Qual referência usar no selo?',[textQ('seed','Referência','',true),textQ('style','Estilo ou paleta','',true),textQ('pattern','Padrão visual desejado','',true)],'Todos os campos são opcionais. Sem referência, o Reversa usa o momento da geração.');yield* work('generate','Gerar o selo',a.seed||'Referência temporal');return end('Selo visual',a.seed||ctx.stamp||'Referência temporal')}
 if(path==='image-prompt-json'){
  const blocks=[['Produto e cena',['Produto','Marca visível','Cor, forma e acabamento','Elementos extras','Clima da cena']],['Composição e ação',['Ação principal','Elementos suspensos','Superfície de apoio','Ângulo da câmera']],['Luz e especificações',['Iluminação','Paleta de fundo','Cores de destaque','Resolução','Proporção','Renderização']]];
  const data={};for(let i=0;i<blocks.length;i++){const [label,keys]=blocks[i];Object.assign(data,yield* ask('block'+i,label,keys.map(k=>k==='Resolução'?pickQ(k,k,['512px','1K','2K','4K']):k==='Proporção'?pickQ(k,k,['16:9','1:1','9:16','4:3','3:4','4:1','1:4','8:1','1:8']):textQ(k,k,'',['Marca visível','Elementos extras','Elementos suspensos'].includes(k)))))}
  for(let j=0;;j++){const op=yield* choose('approve'+j,'Conferir o resumo antes de gerar o JSON',[['yes','Aprovar e gerar'],['edit','Ajustar um campo'],['end','Encerrar']],Object.entries(data).map(([k,v])=>k+' · '+v).join('\n'));if(op==='yes')break;if(op==='end')return stop();const a=yield* ask('edit'+j,'O que deseja ajustar?',[pickQ('key','Campo',Object.keys(data)),textQ('value','Novo valor')]);data[a.key]=a.value}
  return end('Prompt da imagem.json',JSON.stringify(data,null,2));
 }
 if(path==='agents-help')return finish('Guia dos agentes do Reversa',officialHelp);
 throw Error('Percurso ausente: '+path);
}

const stepTime=2200;
function journal(p){return p.taskLedger??=[]}
function updateActivity(trace,row){
 const prior=trace.activity.find(x=>x.id===row.id);
 if(prior)Object.assign(prior,row);else trace.activity.push(row);
}
function observedRoomEvents(traces){
 const events=[];
 for(const trace of traces){
  // Cada execução usa seus próprios identificadores de etapas e passagens.
  const index=new Map();
  for(const item of trace.activity){
   const from=(item.from||[]).map(id=>index.get(id)).filter(i=>i!=null&&events[i].agent&&item.agent);
   const level=from.length?1+Math.max(...from.map(i=>events[i].level)):0;
   const event={...item,traceOwner:trace.runId,from,level};
   if(trace!==traces.at(-1)&&['wait','live'].includes(event.state)){event.state='past';event.status='Último registro antes da retomada'}
   index.set(item.id,events.length);events.push(event);
  }
 }
 return events;
}
function jTask(p,id){return journal(p).find(x=>x.id===id)}
function jId(p){p.journeySequence=(p.journeySequence||0)+1;return 'rs-'+p.journeySequence}
function newContext(run){return {kind:run.kind,path:run.path,mode:run.mode,f:structuredClone(run.facts),opts:run.opts||{},answersMode:run.policy,stamp:run.stamp,derived:[],other:''}}
function replay(run){
 const ctx=newContext(run),it=conversation(ctx);let state=it.next();
 for(const entry of run.responses){if(state.done||entry.id!==state.value.id)throw Error('A resposta pertence a outra etapa.');if(entry.value.otherText)ctx.other=entry.value.otherText;ctx.answersMode=entry.policy||ctx.answersMode;state=it.next(entry.value)}
 return {ctx,...state};
}
function enqueueDerived(p,run,d,type='Tarefa do Reversa',key=d.reason){
 if(!d)return;const id=run.id+'/'+type+'/'+key;
 let item=jTask(p,id);if(item)return item;
 item={id,type,name:d.reason||journeyLabel(d.kind,d.path),kind:d.kind,path:d.path,parent:run.id,agent:d.agent||run.agent||flowAgent(run.kind,run.path,run.mode),detail:d.detail,priority:d.priority,status:type==='Sugestão do Reversa'?'Sugerida':'Pendente',at:Date.now()};
 if(d.opts)item.launchOptions=structuredClone(d.opts);if(d.continuation)item.continuation=structuredClone(d.continuation);
 journal(p).push(item);return item;
}
function makeRun(p,kind,path,opts={},parent=null,record=null){
 const title=journeyLabel(kind,path),id=record?.id||jId(p);
 const task=record||{id,type:parent?'Tarefa do Reversa':'Fluxo iniciado por você',name:opts.subject||title,kind,path,parent,at:Date.now(),agent:parent?jTask(p,parent)?.agent:null};
 const segment=task.started?(task.lastSegment??task.started)+1:0;
 if(!record)journal(p).push(task);delete task.continuation;task.createdBy??=task.agent;task.status='Em andamento';task.started??=Date.now();
 if(!Object.hasOwn(task,'modelSettings'))task.modelSettings=structuredClone(p.engine.defaultModel);
 const run={id,kind,path,source:'demo',opts:{...opts},mode:opts.mode||'guided',facts:journeyFacts(p),policy:projectAnswerMode(p),stamp:new Date(task.at).toLocaleDateString('pt-BR'),responses:[],segment,modelSettings:task.modelSettings};
 if(path==='pricing-research'&&parent)run.opts.calledBy=jTask(p,parent)?.path;
 task.lastSegment=segment;run.facts.docsSaved={};p.journey=run;p.purpose=kind==='new'?0:flowKinds.indexOf(kind);p.preparing=false;p.pending=null;p.engine.run=null;
 delete p.specialRun;delete p.questionRun;return run;
}
function syncFacts(p,f){
 const saved={...f};delete saved.docsSaved;delete saved.app;p.journeyData=saved;
 for(const [key,body] of Object.entries(f.docsSaved))writeDoc(p,key,body);
 if(f.documented){p.parts=f.modules.slice();p.coverage=f.modules.slice();p.verified=true}
 p.scoutDone=f.scouted;p.depth=f.depth;p.layout=f.layout;p.activeDelivery=f.delivered;
 if(f.site){p.siteRev=Math.max(1,p.rev);p.sitePages=Object.fromEntries(f.site.filter(x=>x!=='Índice').map(x=>[x,p.docs[x]||x]))}
}
function concludeTask(p,task,out,docs){
 if(task.path==='agents-help')task.open=true;task.result={title:out.title,detail:out.detail||'',documents:Object.keys(docs)};task.ended=Date.now();task.status='Encerrada';if(out.continuation){task.continuation=out.continuation;task.status='Para continuar'}else if(task.type==='Pergunta para depois')task.status='Respondido';
 for(const member of journal(p))if(member.parent===task.id&&member.member&&member.status==='Em andamento')member.status='Para continuar';
 if(task.legacyFinding){const ref=task.legacyFinding,job=p.workDivisions?.[ref.group]?.jobs?.[ref.index],doc=task.result.documents.find(d=>d.startsWith('Correção · '));if(job&&doc){job.result=doc;job.status='Simulação concluída'}}
 if(task.fromProject){const src=s.projects[task.fromProject],origin=src&&jTask(src,task.fromTask);if(origin){origin.status=out.continuation?'Aguarda tarefa vinculada':'Encerrada';if(!out.continuation)origin.ended=task.ended;origin.result={title:out.title,detail:p.name+' · '+(out.detail||''),documents:[]}}}
 const trace=p.engine.history?.findLast(t=>t.runId===task.id&&t.steps.at(-1)?.[0]!=='done');
 if(trace){
  trace.steps.push(['done',Date.now(),task.agent]);trace.outcome=task.status;
  for(const item of trace.activity||[])if(item.state!=='done'){
   if(trace.source!=='session'&&task.status==='Encerrada'){item.state='done';item.status='Concluído'}
   else if(trace.source!=='session'||item.primary){item.state='wait';item.status='Última atualização'}
  }
 }
}
function conversationOf(p,run){
 const owner=jTask(p,p.journeyStack?.[0]?.run.id||run.id);
 if(!owner.conversation){
  owner.conversation=[];
  for(const entry of journal(p))if(entry.parent===owner.id&&entry.type==='Pedido do Reversa'){
   owner.conversation.push({role:'Reversa',title:entry.name,detail:entry.detail});
   if(entry.answer)owner.conversation.push({role:'Você',title:entry.answer});
  }
 }
 return owner.conversation;
}
function remember(p,run,role,title,detail=''){
 conversationOf(p,run).push({role,title,detail});
}
function observeStep(p,run,e,ix){
 if(e.type==='question')remember(p,run,'Reversa',e.title,e.detail);
 const task=jTask(p,run.id),now=Date.now(),stage='journey/'+encodeURIComponent(p.path)+'/'+run.id+'/'+ix+'/'+e.id;
 run.current=structuredClone(e);run.agent=e.agent||null;task.agent=run.agent;p.stage=stage;
 const descriptor=[run.agent,e.title,e.detail||''];(p.engine.journeyLabels??={})[stage]=descriptor;stageInfo[stage]=descriptor;
 task.status=e.type==='question'?'Aguarda sua resposta':e.type==='waiting'?'Aguardando o Reversa':'Em andamento';
 p.engine.run=null;
 if(e.type==='question'){
  const id=run.opts.deferredQuestion&&run.source!=='session'?run.id:run.id+'/pedido/'+ix;
  if(!jTask(p,id))journal(p).push({id,type:'Pedido do Reversa',kind:run.kind,path:run.path,parent:run.id,name:e.title,detail:e.detail,fields:e.fields.map(x=>x.label),agent:e.agent,status:'Aguarda sua resposta',at:now});
  run.request=id;
 }else{
  delete run.request;
  if(run.source!=='session'&&e.type==='work')p.engine.run={agent:e.agent,model:run.modelSettings,until:now+stepTime};
 }
 let hist=p.engine.history??=[],trace=hist.at(-1);
 if(trace?.runId!==run.id||(trace.segment??run.segment)!==run.segment||trace.steps.at(-1)?.[0]==='done'){
  trace={mode:p.purpose,path:run.path,name:task.name,runId:run.id,segment:run.segment,source:run.source||'demo',steps:[],activity:[]};hist.push(trace);
 }
 if(trace.steps.at(-1)?.[0]!==stage)trace.steps.push([stage,now,e.agent]);
 if(!trace.activity){
  trace.activity=trace.steps.filter(([key])=>key!==stage).map(([key,at,agent])=>({id:key,agent,label:stageInfo[key]?.[1]||key,detail:stageInfo[key]?.[2]||'',at,from:[],state:'done',status:'Etapa anterior'}));
 }
 if(e.type!=='waiting'){
  const prev=trace.activity.findLast(x=>x.primary);
  if(prev&&run.source!=='session'){prev.state='done';prev.status='Concluído'}
  else if(prev&&prev.state==='live'){prev.state='wait';prev.status='Última atualização'}
  const from=run.source==='session'?e.from||[]:(e.from||[]).map(key=>trace.activity.findLast(x=>x.exampleStep===key)?.id).filter(Boolean);
  updateActivity(trace,{id:e.activityId||stage,exampleStep:run.source==='session'?null:e.id,agent:run.agent,label:e.title,detail:e.detail||'',at:now,primary:true,from,
   state:e.type==='question'?'wait':'live',status:e.type==='question'?'Aguarda sua resposta':'Trabalhando'});
 }
 return trace;
}
function holdResult(p,run,task){
 run.outcome=true;delete run.finishCandidate;delete run.hold;delete run.request;delete run.draft;
 delete run.resumeFrom;run.current={type:'result',title:task.result.title,detail:task.result.detail,fields:[]};
 run.agent=null;p.journey=run;p.engine.run=null;
 p.stage='journey/'+encodeURIComponent(p.path)+'/'+run.id+'/result';
 (p.engine.journeyLabels??={})[p.stage]=stageInfo[p.stage]=[null,task.result.title,task.result.detail];
}
function canChooseWork(p,run){
 if(p!==active()||p.journey!==run||p.engine.run||run.hold?.resuming||window.reversaAccountSession.busy(run.hold))return false;
 if(run.source!=='session')return !!(run.outcome||run.hold);
 return sessionIsFree(p,run);
}
function sessionIsFree(p,run){
 return projectSessions.has(projectKey(p))&&run.idle===true&&!run.awaitingReplay&&!run.waitingForTurn&&!run.launch&&!run.sendingAnswer&&!run.pendingMessage&&!run.sendingInteraction&&
  run.current.type!=='question'&&!run.queuedQuestions?.length&&!outstandingBranches(p,run)&&
  !p.engine.history.findLast(t=>t.runId===run.id)?.activity?.some(a=>!a.primary&&a.state==='live');
}
function chooseWork(p,run){
 if(!canChooseWork(p,run))return;
 const task=jTask(p,run.id);
 if(run.outcome&&run.source==='session'){
  if(documentationReviewFor(p,run)||task.followup)task.documentationRun={run:structuredClone(run),stage:p.stage};
  if(['idea','queue'].includes(task.native?.family)&&!task.native.result)task.savedSession=run.token;
 }
 if(!run.outcome){
  task.status='Para continuar';task.launchOptions={...run.opts};
  if(run.source==='session'){
   task.savedSession=run.resumeSession||run.token;task.savedMessageDraft=run.messageDraft||'';
   if(run.hold?.type==='paused'&&(run.hold.draft?.trim()||run.hold.area||resumeAreas(p,run).length)){
    task.pausedRun={run,stage:p.stage};
   }
   if(!task.lastObserved){
    const prior=p.engine.history.findLast(t=>t.runId===run.id)?.activity?.findLast(a=>a.primary);
    if(prior)task.lastObserved={title:prior.label,agent:prior.agent||null,session:run.token};
   }
  }
  else{task.demoPause={run:structuredClone(run),stage:p.stage};task.savedParents=p.journeyStack||[];p.journeyStack=[]}
  const trace=p.engine.history.findLast(t=>t.runId===run.id);
  if(trace){trace.outcome=task.status;for(const item of trace.activity||[])if(item.state==='live'){item.state='wait';item.status='Última atualização'}}
 }
 releaseWork(p,task);show('Projeto');
}
function releaseWork(p,task){
 p.lastJourney=task.id;p.journey=null;p.stage=null;p.engine.run=null;p.purpose=null;p.pending=null;p.preparing=false;
 p.workChooser={...(p.workChooser||{}),picked:false,more:false,family:null};
 if(p.view==='Sessão')p.view='Projeto';if(p===active()&&s.page==='Sessão')s.page='Projeto';
}
function updateJourney(p){
 const run=p.journey,{ctx,value,done}=replay(run),task=jTask(p,run.id);task.lastSegment=run.segment;
 syncFacts(p,ctx.f);
 for(const [i,d] of ctx.derived.entries()){
  const row=enqueueDerived(p,run,d,d.question?'Pergunta para depois':'Tarefa do Reversa',d.eventId||d.member||run.segment+'.'+i);
  if(d.member){row.member=true;row.status=d.state;if(d.state==='Em andamento')row.started??=Date.now();if(d.outcome&&!row.result){row.result={title:d.outcome,detail:d.reason,documents:[]};row.ended=Date.now()}}
 }
 if(!done){
  observeStep(p,run,value,run.segment+'.'+run.responses.length);return;
 }
 p.engine.run=null;
 for(const [i,d] of (value.requests||[]).entries())enqueueDerived(p,run,d,'Tarefa do Reversa','pending'+i);
 if(value.suggest)enqueueDerived(p,run,value.suggest,'Sugestão do Reversa','suggest');
 if(value.blocked){
  observeStep(p,run,{type:'waiting',id:'blocked',title:value.title,detail:value.detail||value.suggest?.reason||'Há uma pendência nesta etapa.',fields:[]},run.segment+'.blocked');
  task.status='Bloqueada';run.hold={type:'blocked',status:task.status,title:value.title,detail:run.current.detail,prerequisite:value.suggest};return;
 }
 if(value.child){
  task.status='Aguarda tarefa vinculada';(p.journeyStack??=[]).push({run,out:{title:value.title,detail:value.detail},docs:ctx.f.docsSaved,retry:!!value.retry});
  const d=value.child,child=enqueueDerived(p,run,d,'Tarefa do Reversa','child'+run.segment);
  makeRun(p,d.kind,d.path,{subject:d.reason,...d.opts},run.id,child);updateJourney(p);return;
 }
 concludeTask(p,task,value,ctx.f.docsSaved);remember(p,run,'Resultado',task.result.title,task.result.detail);let last=task,rootRun=run;
 while(p.journeyStack?.length){
  const parent=p.journeyStack.pop(),r=parent.run,t=jTask(p,r.id);
  if(parent.retry){
   r.segment++;r.facts=journeyFacts(p);r.facts.docsSaved={};r.responses=[];delete r.request;delete r.draft;r.policy=projectAnswerMode(p);
   if(r.kind==='bug'&&r.facts.triage)r.facts.triage.debate=false;
   p.journey=r;p.purpose=r.kind==='new'?0:flowKinds.indexOf(r.kind);updateJourney(p);return;
  }
  concludeTask(p,t,{title:parent.out.title,detail:[parent.out.detail,last.result.title].filter(Boolean).join('\n')},parent.docs);last=t;rootRun=r;remember(p,r,'Resultado',t.result.title,t.result.detail);
 }
 holdResult(p,rootRun,last);
}
const projectSessions=new Map();
function projectKey(p){return Object.keys(s.projects).find(id=>s.projects[id]===p)}
function refreshObserved(p,change){
 if(p!==active())refreshProjectStatus();
 else if(change==='progress'){
  if(s.page==='Sessão')paintProgress();
  else if(s.page==='Modelos')refreshRoomProgress?.();
 }else if(['Sessão','Modelos','Projeto','Tarefas'].includes(s.page))draw();
 else{
  refreshProjectStatus();
  if(s.page==='Documentação')documentationActions(p,managed(p));
 }
 save();
}
function notifySession(p,action,payload={}){
 const run=p.journey,key=projectKey(p),binding=projectSessions.get(key);
 if(!binding)throw Error('Aguardando a reconexão com este projeto.');
 const token=run.token;
 return binding.send({action,project:key,folder:p.path,session:token,task:run.id,kind:run.kind,path:run.path,questionMode:projectAnswerMode(p),...payload,
  report:event=>{
   const current=s.projects[key];if(!current||current.journey?.token!==token||projectSessions.get(key)!==binding)return false;
   return receiveReport(current,event);
  }});
}
function sendToSession(p,action,payload,onError,onSent){
 const run=p.journey,key=projectKey(p),binding=projectSessions.get(key);
 const current=()=>s.projects[key]?.journey===run&&projectSessions.get(key)===binding;
 function failure(err){if(!current())return;if(onError)onError();run.deliveryError=err?.message||'A sessão não confirmou o envio.';refreshObserved(p)}
 function sent(result){
  if(result===false){failure();return}
  if(!current())return;
  if(Number.isSafeInteger(result?.turnStartsAt)&&result.turnStartsAt>run.sequence){
   run.waitingForTurn=result.turnStartsAt;run.idle=false;
  }
  if(action==='reconnect'){
   restoreSessionAnswers(p,run,result?.answerReceipts);
   if(run.pendingMessage && result?.messageReceipts?.includes(run.pendingMessage.id)){
    delete run.pendingMessage;
    refreshObserved(p);
   }
  }
  onSent?.();
 }
 try{const result=notifySession(p,action,payload);if(result?.then)result.then(sent,failure);else sent(result)}catch(err){failure(err)}
}
// The host supplies reports from its own adapter. No native Reversa API is assumed here.
root.reversaShipSession=Object.freeze({
 connect(key,send,context={}){
  if(typeof send!=='function')throw Error('Informe o adaptador da sessão.');
  const binding={send,loadModelCatalog:context.loadModelCatalog};projectSessions.set(key,binding);
  const p=s.projects[key];if(p)p.sessionDocumented=context.documented===true;
  if(p?.journey?.source==='session'){p.journey.idle=false;if(p.journey.pendingMessage)p.journey.pendingMessage.retry=true;delete p.journey.sendingAnswer;delete p.journey.sendingInteraction;if(p.journey.hold)delete p.journey.hold.resuming;
   if(p.journey.launch){p.journey.launch.sending=false;p.journey.launch.retry=true;p.journey.deliveryError='Aguardando confirmação do pedido.'}else delete p.journey.deliveryError;
   sendToSession(p,'reconnect',{after:p.journey.sequence});refreshObserved(p)}
  return ()=>{if(projectSessions.get(key)!==binding)return;projectSessions.delete(key);const current=s.projects[key];
   if(current?.journey?.source==='session'){current.journey.idle=false;if(current.journey.pendingMessage)current.journey.pendingMessage.retry=true;delete current.journey.sendingAnswer;if(current.journey.hold)delete current.journey.hold.resuming;current.journey.deliveryError='Conexão interrompida. O trabalho continua reservado para esta sessão.';refreshObserved(current)}};
 }
});
function sessionFocus(p,run){
 return {step:run.current,stage:p.stage,request:run.request,draft:run.draft};
}
function showSessionFocus(p,run,focus){
 run.current=focus.step;p.stage=focus.stage;run.request=focus.request;run.draft=focus.draft;run.agent=focus.step.agent||null;
 const task=jTask(p,run.id);task.agent=run.agent;
 task.status=focus.step.type==='question'?'Aguarda sua resposta':focus.step.type==='work'?'Em andamento':'Aguardando o Reversa';
}
function outstandingBranches(p,run){
 const trace=p.engine.history.findLast(t=>t.runId===run.id);
 const childActive=trace?.activity?.some(a=>!a.primary&&a.blocking!==false&&['live','wait'].includes(a.state));
 const openTask=journal(p).some(t=>t.id.startsWith(run.id+'/item/')&&t.blocking===true&&!t.result);
 return childActive||openTask;
}
function finishIfReady(p,run){
 if(!run.finishCandidate||run.awaitingReplay||run.hold||run.sendingAnswer||run.current.type==='question'||run.queuedQuestions?.length||outstandingBranches(p,run))return false;
 finishObservedWork(p,run,run.finishCandidate);return true;
}
function finishObservedWork(p,run,event){
 const task=jTask(p,run.id),docs=event.documents||{};
 for(const [name,body] of Object.entries(docs))if(typeof body==='string')writeDoc(p,name,body);
 if(typeof event.documented==='boolean')p.sessionDocumented=event.documented;
 closeObservedRequest(p,run);
 concludeTask(p,task,{title:event.title,detail:event.detail||''},docs);
 remember(p,run,'Resultado',event.title,event.detail);
 holdResult(p,run,task);
 run.nextInteraction=event.interaction?{action:event.interaction,detail:event.detail}:null;
 if(event.interaction&&['suggestion','decision'].includes(event.attention))task.followup={
  kind:event.attention,label:event.attention==='suggestion'?'Próxima etapa sugerida':'Decisão pendente',session:run.token
 };
 else delete task.followup;
}
function closeObservedRequest(p,run){
 const old=jTask(p,run.request);if(old?.type==='Pedido do Reversa'&&old.status==='Aguarda sua resposta'){
  old.status='Encerrado pela sessão';old.ended=Date.now();
 }
 delete run.request;delete run.draft;delete run.deliveryError;
}
function receiveReport(p,event){
 const run=p.journey;
 if(!event||run?.source!=='session'||!Number.isSafeInteger(event.seq)||event.seq<0||event.seq<=run.sequence)return false;
 const waiting=run.bufferedReports??={};
 if(event.seq>Math.max(1,run.sequence+1)){
  if(!Object.hasOwn(waiting,event.seq))waiting[event.seq]=structuredClone(event);
  if(!run.awaitingReplay){run.awaitingReplay=true;refreshObserved(p);sendToSession(p,'reconnect',{after:run.sequence})}
  return true;
 }
 function apply(next){
  // A turn boundary or an event scoped to a child consumes its position without ending the work.
  run.sequence=next.seq;
  if(run.waitingForTurn&&next.seq>=run.waitingForTurn)delete run.waitingForTurn;
  return applySessionReport(p,next);
 }
 const handled=apply(event);
 while(p.journey===run&&Object.hasOwn(waiting,run.sequence+1)){
  const next=waiting[run.sequence+1];delete waiting[next.seq];apply(next);
 }
 if(p.journey===run&&run.awaitingReplay&&!Object.keys(waiting).length){
  delete run.awaitingReplay;
  finishIfReady(p,run);refreshObserved(p);
 }else if(!handled)save();
 return handled;
}
function applySessionReport(p,event){
 const run=p.journey;
 const trace=p.engine.history.findLast(t=>t.runId===run.id),task=jTask(p,run.id),ix='event-'+run.segment+'-'+event.seq;
 const whole=event.scope==='work'&&event.task===run.id;
 // A cached questions.md may still describe the previous turn while project status refreshes.
 const backgroundMessage=event.type==='message'&&['commentary','context'].includes(event.phase);
 if(!backgroundMessage&&run.kind==='docs'&&event.task===run.id&&['busy','completed','question','message'].includes(event.type)){
  run.reviewAfter={session:run.token,seq:event.seq};
 }
 if(event.type==='idle'||event.type==='busy'){
  if(event.scope!=='session'||event.task!==run.id)return false;
  if(event.type==='busy')run.activeTurn=event.seq;
  else delete run.activeTurn;
  delete run.stopping;delete run.stopError;
  run.idle=event.type==='idle'&&!run.waitingForTurn;
  if(event.type==='busy'){delete task.followup;delete task.documentationRun;delete run.nextInteraction;delete run.lastMessage;delete run.interactionDraft}
  if(!run.idle&&run.outcome){
   delete run.outcome;task.status='Em andamento';
   run.current={type:'waiting',title:'Reversa em execução',fields:[]};
  }
  if(run.idle){
   for(const stage of trace?.activity||[])if(stage.primary&&stage.state==='live'){
    stage.state='wait';stage.status='Última atualização';
   }
   if(run.current.type==='work'&&!run.hold&&!outstandingBranches(p,run))task.status='Sessão livre';
  }
 }else if(event.type==='checkpoint'){
  if(!whole||typeof event.title!=='string'||!event.title.trim()||typeof event.reference!=='string'||!event.reference.trim())return false;
  task.checkpoint={title:event.title,reference:event.reference,seq:event.seq,session:run.token};
 }else if(event.type==='message'){
  if((event.task&&event.task!==run.id)||typeof event.text!=='string'||!event.text.trim())return false;
  remember(p,run,event.phase==='context'?'Contexto do Reversa':'Reversa',event.text);
  if(!backgroundMessage){
   run.lastMessage=event.phase==='final'&&!event.interaction?{text:event.text,title:event.title,notice:event.notice}:null;
   delete run.interactionDraft;
   run.nextInteraction=event.interaction?{action:event.interaction,detail:event.text}:null;
  }
 }else if(event.type==='interaction'){
  // A late suggestion must never replace an answer already being drafted or a new question.
  if(event.task!==run.id||run.current.type!=='question'||run.current.activityId!==event.question||
     run.current.interaction||run.current.reviewFile||run.sendingAnswer||run.hold||window.reversaAnswerHelp.helping(run)||
     Object.values(run.draft||{}).some(value=>String(value).trim()))return false;
  run.current.interaction=event.interaction;
 }else if(event.type==='step'||event.type==='question'){
  if(typeof event.title!=='string'||!event.title.trim())return false;
  const supplied=Array.isArray(event.fields)?event.fields:[],question=event.type==='question';
  if(question&&event.task&&event.task!==run.id)return false;
  if(question&&supplied.some(f=>!f||typeof f.id!=='string'||typeof f.label!=='string'||(f.options&&!Array.isArray(f.options))))return false;
  if(question&&event.id&&[sessionFocus(p,run),...(run.queuedQuestions||[])].some(f=>f.step.type==='question'&&f.step.activityId===event.id))return false;
  delete run.nextInteraction;delete run.lastMessage;delete run.interactionDraft;
  delete run.resumeSession;task.lastObserved={title:event.title,agent:event.agent||null,seq:event.seq,session:run.token};delete run.resumeFrom;
  run.idle=false;delete run.outcome;
  const keep=run.current.type==='question'?sessionFocus(p,run):null;
  if(!keep)closeObservedRequest(p,run);else{delete run.request;delete run.draft}
  delete run.finishCandidate;
  observeStep(p,run,{id:ix,activityId:event.id||ix,from:Array.isArray(event.from)?event.from:[],title:event.title,detail:event.detail||'',interaction:event.interaction,responseKind:supplied.length?undefined:event.responseKind,reviewFile:event.reviewFile,model:event.model,reasoningEffort:event.reasoningEffort,speedLabel:event.speedLabel,agent:event.agent,
   type:question?'question':'work',fields:question?(supplied.length?supplied:[textQ('answer','Sua resposta')]):[],action:event.action||'Enviar resposta'},ix);
  if(run.request){
   const row=jTask(p,run.request);row.source='session';
   const saved=task.savedQuestions?.find(q=>q.id===event.id);
   if(saved){run.draft=saved.draft;const prior=jTask(p,saved.record);if(prior&&prior!==row)prior.status='Retomada';task.savedQuestions=task.savedQuestions.filter(q=>q!==saved)}
  }
  if(keep){
   const received=sessionFocus(p,run);if(question)(run.queuedQuestions??=[]).push(received);else run.afterQuestion=received;
   showSessionFocus(p,run,keep);
  }
 }else if(event.type==='activity'){
  if(!event.id||!event.agent||!event.title||!['live','wait','done'].includes(event.state)||(event.from&&!Array.isArray(event.from)))return false;
  if(event.state==='live'||event.state==='wait')run.idle=false;
  const earlier=trace.activity.find(a=>a.id===event.id);
  updateActivity(trace,{id:event.id,agent:event.agent,blocking:event.blocking??earlier?.blocking,label:event.title,detail:event.detail??earlier?.detail??'',state:event.state,
   status:event.status||({live:'Trabalhando',wait:'Aguardando',done:'Concluído'})[event.state],at:earlier?.at||Date.now(),from:event.from||earlier?.from||[]});
  if(run.current.type==='waiting'||run.current.type==='activity'){
   const live=trace.activity.filter(a=>a.state==='live'),latest=live.at(-1)||earlier||trace.activity.at(-1);
   const stageTitle=live.length>1?'Atividades em andamento':live.length?latest.label:'Aguardando o Reversa';
   run.current={type:'activity',id:ix,inProgress:!!live.length,title:stageTitle,detail:live.length>1?live.map(a=>a.label).join(' · '):live.length?latest.detail:'Última atividade informada · '+event.title,agent:live.length===1?latest.agent:null,fields:[]};
   task.status=live.length?'Em andamento':'Aguardando o Reversa';run.agent=run.current.agent;
  }
 }else if(event.type==='batch'){
  if(!whole||event.batch?.family!=='queue'||!Array.isArray(event.batch.items))return false;
  task.native=event.batch;task.nativeStatus=event.batch.status;
 }else if(event.type==='progress'){
  if(event.task&&event.task!==run.id||!event.progress||typeof event.progress!=='object')return false;
 }else if(event.type==='task'||event.type==='suggestion'){
  if(!event.id||!event.title)return false;
  const id=run.id+'/item/'+event.id,prior=jTask(p,id),kind=event.kind||prior?.kind||run.kind,path=event.path||prior?.path||run.path;
  const parent=event.parentId?jTask(p,run.id+'/item/'+event.parentId):null;
  const named=workPaths[kind]?.some(([k])=>k===path);
  const item=prior||{id,externalId:event.id,source:'session',parent:run.id,type:event.type==='suggestion'?'Sugestão do Reversa':'Tarefa do Reversa',at:Date.now()};
  Object.assign(item,{name:event.title,parent:parent?.id||item.parent,kind:named?kind:run.kind,path:named?path:run.path,agent:event.agent??item.agent,detail:event.detail??item.detail,priority:event.priority??item.priority,
   status:event.result?'Encerrada':event.status||item.status||(event.type==='suggestion'?'Sugerida':'Pendente')});
  if(event.result){item.result={title:event.result.title||event.title,detail:event.result.detail||'',documents:[]};item.ended=Date.now()}
  if(kind==='bug'&&path==='standard'&&typeof event.bugId==='string'&&/^BUG-(?:\d+|\d{8}-[A-Z0-9]{4})$/.test(event.bugId))item.bugId=event.bugId;
  if(event.blocking!=null)item.blocking=event.blocking;
  else if(['Pendente','Para continuar','Sugerida','pending','deferred','skipped'].includes(item.status)||item.result)item.blocking=false;
  else if(['Em andamento','Aguarda sua resposta','Aguarda tarefa vinculada','Em execução','running','active','waiting'].includes(item.status))item.blocking=true;
  if(item.blocking&&!item.result)run.idle=false;
  if(!prior)journal(p).push(item);
 }else if(event.type==='question_closed'){
  if(!event.id)return false;
  const queue=run.queuedQuestions||[],here=run.current.type==='question'&&run.current.activityId===event.id;
  const at=queue.findIndex(f=>f.step.activityId===event.id);
  if(!here&&at<0)return false;
  const focus=here?sessionFocus(p,run):queue.splice(at,1)[0],row=jTask(p,focus.request);
  if(row){row.status='Encerrado pela sessão';row.ended=Date.now()}
  if(run.sendingAnswer===focus.request)delete run.sendingAnswer;
  const activity=trace.activity.find(a=>a.id===event.id);if(activity){activity.state='done';activity.status='Encerrado pela sessão'}
  if(here)advanceInputFocus(p,run,focus,'Aguardando o Reversa');
 }else if(event.type==='completed'){
  if(!whole||!event.title)return false;
  if(run.hold)return false;
  run.finishCandidate=structuredClone(event);
  if(outstandingBranches(p,run))task.status='Aguarda tarefa vinculada';
 }else if(event.type==='paused'||event.type==='failed'||event.type==='blocked'){
  if(!whole||!event.title)return false;
  delete run.stopping;delete run.stopError;
  for(const item of trace.activity||[])if(item.state==='live'){item.state='wait';item.status='Última atualização'}
  run.idle=false;delete run.outcome;delete run.finishCandidate;run.hold={title:event.title,detail:event.detail||'',type:event.type,documents:event.documents,documented:event.documented,interaction:event.interaction,recovery:event.recovery};
  if(event.type==='failed'&&event.interrupted===true){
   run.hold.interrupted=true;
   run.hold.stage=typeof event.stage==='string'?event.stage.trim():'';
  }
  task.status=run.hold.status=event.type==='failed'?
   (run.hold.interrupted?'Interrompida':event.recoveryOnly?'Conferir registro':'Falhou'):
   event.type==='blocked'?'Bloqueada':'Pausada';
 }else if(event.type==='resumed'){
  if(!whole||!run.hold&&!run.resumeSession)return false;
  if(event.guidance)remember(p,run,'Você',event.guidance);
  const focus=sessionFocus(p,run);
  if(run.hold?.type==='paused'&&focus.step.type!=='question'){
   focus.step={type:'waiting',title:'Retomando o trabalho',detail:'Aguardando a próxima atualização do Reversa.',fields:[]};
  }
  delete run.resumeSession;run.idle=false;delete run.hold;delete run.deliveryError;showSessionFocus(p,run,focus);
 }else return false;
 window.reversaProgress.observe(run,event);
 if(run.launch){delete run.launch;delete run.deliveryError}
 if(run.hold)task.status=run.hold.status;
 const finished=finishIfReady(p,run);
 run.sequence=event.seq;refreshObserved(p,finished?'completed':event.type);return true;
}
function advanceInputFocus(p,run,focus,title){
 delete run.request;delete run.draft;
 const next=run.queuedQuestions?.shift()||run.afterQuestion;
 if(next){if(next===run.afterQuestion)delete run.afterQuestion;showSessionFocus(p,run,next)}
 else showSessionFocus(p,run,{stage:focus.stage,step:{...focus.step,type:'waiting',title,detail:'Aguardando a próxima atualização do Reversa.',fields:[]}});
}
function confirmSessionAnswer(p,run,focus,value){
 const request=jTask(p,focus.request);
 if(!request||request.status==='Resposta enviada')return;
 if(run.sendingAnswer===request.id)delete run.sendingAnswer;
 request.answer=responseText(focus.step.fields,value);
 const intake=mcpRunIntake.get(run);if(intake?.question===focus.step){delete intake.text;delete intake.values;delete intake.question}
 request.status='Resposta enviada';request.ended=Date.now();
 remember(p,run,'Você',request.answer);
 const trace=p.engine.history.findLast(item=>item.runId===run.id);
 const activity=trace?.activity?.find(item=>item.id===focus.step.activityId);
 if(activity){activity.state='done';activity.status='Resposta enviada'}
 if(run.request===focus.request)advanceInputFocus(p,run,focus,'Resposta enviada');
 else run.queuedQuestions=run.queuedQuestions?.filter(queued=>queued.request!==focus.request);
 if(run.hold)jTask(p,run.id).status=run.hold.status;
 finishIfReady(p,run);refreshObserved(p);
}
function restoreSessionAnswers(p,run,receipts){
 for(const receipt of receipts||[]){
  const focus=[sessionFocus(p,run),...(run.queuedQuestions||[])].find(question=>
   question.step.type==='question'&&question.request===receipt.id&&question.step.activityId===receipt.question);
  if(focus)confirmSessionAnswer(p,run,focus,receipt.value||{});
 }
}
function sendSessionAnswer(p,expected,answer){
 const run=p.journey,step=run.current,request=jTask(p,run.request);
 if(p.stage!==expected||!request||step.type!=='question'||run.sendingAnswer||run.hold)return;
 if(!projectSessions.has(projectKey(p))){run.deliveryError='Reconecte a sessão para enviar esta resposta.';return}
 const idle=run.idle,sequence=run.sequence;
 const value=structuredClone(answer),focus=sessionFocus(p,run);delete run.deliveryError;run.idle=false;run.sendingAnswer=request.id;
 function accepted(){
  if(run.sendingAnswer!==request.id)return;
  confirmSessionAnswer(p,run,focus,value);
 }
 sendToSession(p,'answer',{question:step.activityId,answerId:request.id,value},()=>{
  if(run.sendingAnswer!==request.id)return;
  delete run.sendingAnswer;
  if(run.current===step&&run.sequence===sequence)run.idle=idle;
 },accepted);
}
function dispatchObservedLaunch(p,run,onLaunch){
 if(p.journey!==run||!run.launch||run.launch.sending)return;
 const launch=run.launch;launch.sending=true;delete run.deliveryError;
 sendToSession(p,launch.action,launch.payload,()=>{launch.sending=false;launch.retry=true;onLaunch?.()},()=>{
  delete run.launch;onLaunch?.(run.token);
  const draft=mcpRunIntake.get(run);if(draft)void reportMcpDraft(draft,'bind',run.token);
 });
}
function startJourney(p,kind,path,opts={},record,onLaunch,mcpDraft,reviewed=false){
 if(!workAvailable(p))return;
 if(desktop){
  if(!p.path){editProduction(p);return}
  const id=projectKey(p);
  if(!p.engine.defaultModel&&!record?.savedSession){
   p.pendingDesktopStart={kind,path,opts,record:record?.id||null};
   const ui=roomUi.get(id)||{};ui.reopen=true;roomUi.set(id,ui);show('Modelos');
   return;
  }
  if(!projectSessions.has(id)){
   void bindProject(p).then(()=>{if(active()===p)startJourney(p,kind,path,opts,record,onLaunch,mcpDraft,reviewed);else if(mcpDraft)void reportMcpDraft(mcpDraft,'cancel')})
    .catch(error=>{if(mcpDraft)void reportMcpDraft(mcpDraft,'cancel');note('Não foi possível iniciar',error.message)});
   return;
  }
 }
 if(opts.mode==='auto'&&!hasChoiceOfMode(kind,path))opts={...opts,mode:'guided'};
 const key=projectKey(p),connected=projectSessions.has(key);
 if(record?.source==='session'&&!connected){
  show('Tarefas');note('Aguardando conexão','Reconecte o Reversa deste projeto para continuar esta tarefa.');return;
 }
 function launch(source){
  if(!workAvailable(p))return;
  if(source==='session'&&record?.pausedRun){
   // Reopen the pause before dispatching anything. The user may still need to choose a scope.
   const {run,stage}=record.pausedRun;
   delete record.pausedRun;
   p.journey=run;p.stage=stage;p.purpose=flowKinds.indexOf(kind);p.preparing=false;p.pending=null;p.engine.run=null;
   record.status=run.hold?.status||'Aguarda sua resposta';run.idle=false;
   for(const row of journal(p))if(row.heldWith===record.id)delete row.heldWith;
   followCurrentRoom(key);
   show('Sessão');sendToSession(p,'reconnect',{after:run.sequence});
   return;
  }
  const reviewedFeature=reviewed&&kind==='feature'&&record&&jTask(p,record.id)===record;
  if(source==='session'&&needsCoverage(flowKinds.indexOf(kind),path)&&p.sessionDocumented!==true&&!reviewedFeature){
   if(mcpDraft)void reportMcpDraft(mcpDraft,'blocked');
   const ledger=journal(p),pending=record||ledger.find(t=>!t.archivedAt&&t.source==='session'&&t.kind===kind&&t.path===path&&t.status==='Bloqueada')||
    {id:jId(p),source,kind,path,type:'Fluxo iniciado por você',name:opts.subject||journeyLabel(kind,path),at:Date.now()};
   Object.assign(pending,{status:'Bloqueada',detail:'Aguarda confirmação da documentação completa deste projeto.',launchOptions:opts});
   if(!ledger.includes(pending))ledger.push(pending);p.preparing=false;show('Tarefas');return;
  }
  if(source==='demo'&&record?.demoPause){
   const paused=record.demoPause;delete record.demoPause;
   p.journeyStack=record.savedParents||[];delete record.savedParents;
   p.journey=paused.run;p.stage=paused.stage;p.preparing=false;p.pending=null;p.engine.run=null;p.purpose=kind==='new'?0:flowKinds.indexOf(kind);
   record.status=p.journey.hold?.status||'Em andamento';show('Sessão');return;
  }
  const recordPriorStart=!!record?.started,run=makeRun(p,kind,path,opts,record?.parent||null,record),task=jTask(p,run.id);run.source=source;task.source=source;
  if(kind==='custom'&&!record){
   remember(p,run,'Você',opts.prompt);
   if(p.workChooser?.draft===opts.prompt)delete p.workChooser.draft;
   if(p.flowRequests)delete p.flowRequests[flowKinds.indexOf(kind)];
  }
  if(task.fromProject){const parent=s.projects[task.fromProject],origin=parent&&jTask(parent,task.fromTask);if(origin){origin.status='Em andamento';origin.toProject=key}}
  if(source==='demo'&&task.savedParents){p.journeyStack=task.savedParents;delete task.savedParents}
  if(source==='session'){
   run.token=crypto.randomUUID();run.sequence=-1;
   if(mcpDraft)mcpRunIntake.set(run,mcpDraft);
   if(record?.savedSession){run.resumeSession=record.savedSession;run.messageDraft=record.savedMessageDraft||'';run.resumeFrom=record.lastObserved||null}
   observeStep(p,run,{type:'waiting',id:'opening',title:'Aguardando o Reversa',detail:'Aguardando confirmação da sessão deste projeto.',fields:[]},'start');
   run.launch={action:record&&(record.externalId||recordPriorStart)?'resume':'start',payload:{options:structuredClone(opts),previousSession:record?.savedSession,externalTask:record?.externalId,
    entry:entryForSession(kind,path,opts,record),lastObserved:run.resumeFrom,checkpoint:record?.checkpoint||null,questionMode:projectAnswerMode(p),
    models:{project:structuredClone(run.modelSettings)}}};
   dispatchObservedLaunch(p,run,onLaunch);
  }else updateJourney(p);
  show('Sessão');scheduleEngines();
 }
 if(connected&&(!record||record.source==='session')){launch('session');return}
 if(desktop){note('Trabalho de demonstração','Escolha um fluxo do projeto para iniciar uma sessão real.');return}
 const dlg=h('dialog',undefined,'cm-dialog');dlg.setAttribute('aria-label','Experimentar o fluxo');
 dlg.append(h('h3',journeyLabel(kind,path)),h('p',connected?'Esta tarefa pertence a uma demonstração.':'Este esboço está sem uma sessão do Reversa conectada.'),
  h('p','Você pode experimentar as três abas com dados de exemplo neste projeto.'));
 btn(dlg,'Voltar',()=>dlg.close());btn(dlg,'Iniciar demonstração',()=>{dlg.close();launch('demo')},'rr-primary');
 dlg.onclose=()=>dlg.remove();root.append(dlg);dlg.showModal();
}
function managed(p){return window.reversaWork.view(p)}
function updateProjectTasks(p,native,origin){
 window.reversaWork.reconcile(journal(p),native||[],p.journey,origin,Date.now());
}
const recordSnapshots=new WeakMap();
const projectStatusRequests=new WeakMap();
async function updateNativeProject(p,origin){
 const key=projectKey(p);
 const token=Symbol('estado do projeto');
 projectStatusRequests.set(p,token);
 const status=await desktop.project(key);
 if(projectStatusRequests.get(p)!==token||s.projects[key]!==p)return status;
 p.sessionDocumented=status.documented;
 p.reviewTarget=status.reviewTarget||null;
 p.documentFolder=status.documentFolder;
 const metadata={...status.documentInfo,siteAvailable:!!status.siteAvailable};
 const metadataChanged=!sameDocumentMetadata(documentationState.get(p),metadata);
 documentationState.set(p,metadata);
 const reading=active()===p&&s.page==='Documentação';
 const previousDocs=p.docs,queued=reading&&siteQueued(p);
 p.docs=status.documents;
 const previousReview=p.documentationReview;
 const changedReview=['revision','session','sequence','question','free'].some(key=>previousReview?.[key]!==status.review?.[key]);
 if(changedReview)p.documentationReview=status.review||null;
 const siteChanged=!!p.siteRev!==!!status.siteAvailable;
 p.siteRev=status.siteAvailable?Math.max(1,p.siteRev||0):0;
 const snapshot=JSON.stringify(status.tasks),recordsChanged=recordSnapshots.get(p)!==snapshot;
 recordSnapshots.set(p,snapshot);
 updateProjectTasks(p,status.tasks,origin);
 // Opening a document also checks the disk. Preserve the reader, its zoom and
 // the sandbox that's rendering diagrams when that check returns the same files.
 if(reading){
  const keys=Object.keys(p.docs),previousKeys=Object.keys(previousDocs);
  const changed=keys.length!==previousKeys.length||keys.some((key,i)=>key!==previousKeys[i]||p.docs[key]!==previousDocs[key]);
  const nav=content.querySelector(':scope > .sdd-nav');
  const keepReader=nav&&content.querySelector(':scope > .rs-document');
  if(changed||siteChanged||queued!==siteQueued(p)||metadataChanged&&!keepReader)draw();
  else{
   if(metadataChanged){
    // A new map or coverage badge must not reattach the reader's live diagram.
    const destination=document.createDocumentFragment();
    documentNavigation(p,destination);
    nav.replaceWith(destination);
   }
   if(changedReview||recordsChanged)documentationActions(p,managed(p));
  }
 }else if(active()===p&&(['Tarefas','Projeto'].includes(s.page)||
    ['Sessão','Modelos'].includes(s.page)&&(changedReview||recordsChanged)||
    s.page==='Sessão'&&siteChanged&&p.journey?.path==='site'))draw();
 save();
 return status;
}
async function bindProject(p,{registered=false,force=false}={}){
 const key=projectKey(p);
 if(!key)throw Error('Projeto não encontrado.');
 if(!p.path)throw Error('Vincule a pasta do projeto neste computador.');
 if(desktopBindings.has(key)&&!force)return;
 if(desktopOpening.has(key))return desktopOpening.get(key);
 const ready=(async()=>{
  if(!registered){
   const saved=await desktop.register({key,folder:p.path,name:p.name});
   p.path=saved.folder;
   p.production=saved.production||null;
   p.github=saved.github||null;
   if(saved.githubAsked)p.githubPromptResolved=true;
  }
  const status=await updateNativeProject(p);
  if(!desktopBindings.has(key)){
   const stop=root.reversaShipSession.connect(key,message=>{
    const {report,...params}=message;
    desktopReports.set(params.session,{project:key,report});
    return desktop.session(params);
   },{documented:status.documented,loadModelCatalog:options=>desktop.catalog({project:key,...options})});
   desktopBindings.set(key,stop);
  }
  if(active()===p&&!p.journey&&isProjectPage(s.page))draw();else refreshProjectStatus();
  save();
 })();
 desktopOpening.set(key,ready);
 try{await ready}finally{desktopOpening.delete(key)}
}
async function acceptMcpRoute(message){
 const receipt=(session,claim,draft)=>desktop['mcp-route-receipt']({id:message.id,project:message.project,session,claim,draft}).catch(()=>{});
 const p=s.projects[message.project],route=message.route;
 const draft=route?.action==='draft';
 const available=()=>p?.path&&p===s.projects[message.project]&&p===active()&&!workBusy(p)&&!p.preparing;
 if(!available()||(!draft&&!p.engine.defaultModel))return receipt();
 try{
  if(!draft&&!projectSessions.has(message.project))await bindProject(p);
  if(!await receipt(undefined,true))return;
  if(!available())return receipt();
  if(draft){
   const allowed={revisar_documentacao:['docs','reviewer'],corrigir:['bug','standard'],criar_funcao:['feature','standard']};
   const target=allowed[route.fluxo];
   if(!target||target[0]!==route.kind||target[1]!==route.path)return receipt();
   const [kind,path]=target, menu=p.workChooser??={};
   Object.assign(menu,{kind,picked:true,more:false,family:null,step:null});
   const choices=menu.choices??={};
   choices[kind]={...choices[kind],path,mode:'guided',route:'completo',control:'gated',defaults:false};
   discardMcpDraft();
   if(['bug','feature'].includes(kind))mcpDraftContext={project:p,key:message.project,id:message.id,kind,
    ...(typeof route.contexto==='string'&&route.contexto.length<=600?{text:route.contexto}:{})};
   show('Projeto');
   return receipt(undefined,false,true);
  }
  if(!projectSessions.has(message.project)||!p.engine.defaultModel||
     (route&&(route.action!=='start'||route.kind!=='docs'||route.path!=='standard')))return receipt();
  const options={mode:'guided'},depth=route?.options?.depth,layout=route?.options?.layout;
  if(depthNames.includes(depth))options.depth=depth;
  if(specLayouts.slice(0,-1).includes(layout))options.layout=layout;
  startJourney(p,'docs','standard',options,undefined,receipt);
 }catch{return receipt()}
}
async function acceptMcpAnswerHelp(message){
 const receipt=helpState=>desktop['mcp-route-receipt']({id:message.id,helpState}).catch(()=>false);
 const p=active(),run=p?.journey,current=run?.current;
 const ready=()=>s.page==='Sessão'&&p===active()&&p.journey===run&&projectKey(p)===message.project&&
  run?.token===message.session&&run.current===current&&current?.type==='question'&&current.activityId===message.question&&
  run.sequence>=message.sequence&&run.idle===true&&!run.hold&&!run.sendingAnswer&&!run.sendingInteraction;
 if(!ready())return receipt('indisponivel_no_app');
 if(!await receipt('claim')||!ready())return receipt('cancelada_no_app');
 window.reversaAnswerHelp.requestMcp(current,message.field,state=>void receipt(state));
}
async function bootDesktop(){
 desktop.onEvent(message=>{
  if(message.kind==='mcp-documentation'){
   if(startingDesktop)void desktop['mcp-route-receipt']({id:message.id,project:message.project}).catch(()=>{});
   else void acceptMcpRoute(message);
  }else if(message.kind==='mcp-answer-help'){
   if(startingDesktop)void desktop['mcp-route-receipt']({id:message.id,helpState:'indisponivel_no_app'}).catch(()=>{});
   else void acceptMcpAnswerHelp(message);
  }else if(message.kind==='login-pending'){
   for(const p of Object.values(s.projects)){
    if(window.reversaAccountSession.waiting(p.journey?.hold,message.account))refreshObserved(p);
   }
  }else if(message.kind==='session'){
   const receiver=desktopReports.get(message.session);
   if(receiver?.project===message.project)receiver.report(message.event);
  }else if(message.kind==='project-updated'){
   const project=s.projects[message.project];
   if(project)void updateNativeProject(project,message.task).catch(()=>{});
  }else if(message.kind==='github-code'){
   githubAuth=message;if(s.page==='Conexões')draw();
  }else if(message.kind==='github-error'){
   githubAuth={...message,error:message.message};if(s.page==='Conexões')draw();
  }else if(message.kind==='github-linked'){
   githubProfiles=githubProfiles.filter(item=>!(item.login===message.account.login&&item.host===message.account.host));
   githubProfiles.push(message.account);githubAuth=null;
   const id=s.returnGithubProject;delete s.returnGithubProject;
   if(s.page==='Conexões'&&id&&s.projects[id]){
    const p=s.projects[id];s.id=id;show('Projeto');
    void githubDialog(p).then(result=>{if(result!=='link')beginCreatedProject(p)})
     .catch(error=>note('GitHub do projeto',error.message));
   }else if(s.page==='Conexões')draw();
 }else if(message.kind==='service-error'){
   const p=s.projects[message.project];
   if(p?.journey?.source==='session'){p.journey.deliveryError=message.message;refreshObserved(p)}
   else if(s.id===message.project)note('Sessão do Reversa',message.message);
  }
 });
 const snapshot=await desktop.boot();
 assistantModels=snapshot.assistantModels||{};
 defaultProjectFolder=snapshot.rootFolder;
 if(snapshot.view)restore({privateContent:snapshot.view});
 loadScan();
 const initialScan=!usableScan(s.folderScan)||s.folderScan.incomplete;
 if(initialScan)s.folderScan={version:1,known:{},decisions:{},questions:{},latest:{first:true,dirs:[],files:[]},order:[],incomplete:true};
 githubProfiles=snapshot.accounts.filter(a=>a.type==='github');
 s.accounts=snapshot.accounts.filter(a=>a.type==='ai'&&storedProvider(a.provider));
 for(const record of snapshot.projects){
  const p=s.projects[record.key]??=project(record.name,record.folder||'','local');
  delete p.pendingDesktopStart;
  p.openedManually=true;p.github=record.github;
  p.path=record.folder||'';p.kind='local';p.production=record.production||null;delete p.remoteConnection;
  if(record.githubAsked)p.githubPromptResolved=true;
  if(p.path&&(record.key===s.id&&isProjectPage(s.page)||p.journey?.source==='session'&&p.journey.token)){
   void bindProject(p).catch(error=>{
    if(p.journey?.source==='session'){p.journey.deliveryError=error.message;refreshObserved(p)}
    else if(active()===p&&isProjectPage(s.page))note('Projeto indisponível',error.message);
   });
  }
 }
 // A previous release used a sample project before the first registration.
 if(s.id==='local/ReversaShip'&&!snapshot.projects.some(record=>record.key===s.id)&&
    !active().openedManually&&!active().stage&&!active().journey&&!active().taskLedger?.length&&
    !s.folderScan.order.includes(scanKey('ReversaShip'))){
  s.id=null;if(isProjectPage(s.page))s.page='Novo';
 }
 startingDesktop=false;
 if(initialScan)void refreshScan();
 draw();scheduleEngines();openInitialRoute();save();
 return snapshot.firstUse;
}
el('rs-environments').onclick=()=>void environmentDialog(active()).catch(error=>note('Ambiente e produção',error.message));
el('rs-project-github').onclick=async()=>{
 const p=active();
 try{await bindProject(p);await githubDialog(p)}
 catch(error){note('GitHub do projeto',error.message)}
};
function responseText(fields,answer){
 return fields.map(f=>{const v=answer[f.id],label=x=>f.options?.find(o=>o[0]===x)?.[1]||x;
 const readable=f.type==='files'?(v||[]).map(x=>x.name).join(', '):Array.isArray(v)?v.map(label).join(', '):label(v);return readable?f.label+' · '+readable:''}).filter(Boolean).concat(answer.otherText?[answer.otherText]:[]).join('\n');
}
function advanceJourney(p,expected,answer={}){
 const run=p.journey;if(!run||p.stage!==expected)return;
 const step=run.current,request=jTask(p,run.request);
 if(!step||run.outcome)return;
 if(run.source==='session'){if(step.type==='question')sendSessionAnswer(p,expected,answer);return}
 if(run.hold)return;
 if(request){request.status='Respondido';request.ended=Date.now();request.answer=run.opts.deferredQuestion?answer.answer.trim():responseText(step.fields,answer);remember(p,run,'Você',request.answer)}
 run.responses.push({id:step.id,value:structuredClone(answer),policy:answer.policy||projectAnswerMode(p)});if(answer.policy)p.questionMode=answer.policy;delete run.draft;delete run.request;updateJourney(p);
}
function isIdleWork(p,run){
 return run.source==='session'&&!run.outcome&&!run.hold&&sessionIsFree(p,run);
}
function journeyHeading(p,run){
 if(run.hold)return run.hold.title;
 if(managed(p).betweenSteps&&projectSessions.has(projectKey(p)))return 'Reversa em execução';
 if(isIdleWork(p,run)){
  const task=jTask(p,run.id);
  return managed(p).notice?task.name:run.lastMessage?.title||'Aguardando sua orientação';
 }
 return run.current?.title||stageInfo[p.stage]?.[1];
}
function journeyStatus(p,run){
 if(run.source==='session'&&!projectSessions.has(projectKey(p)))return 'Aguardando reconexão';
 if(run.idle&&outstandingBranches(p,run))return 'Aguardando tarefas vinculadas';
 return managed(p).status;
}
function journeyProgress(p){
 const run=p.journey,timer=p.engine.run,reported=run.progress||{},now=Date.now();
 const suspended=run.hold||run.awaitingReplay||run.source==='session'&&!projectSessions.has(projectKey(p));
 if(run.source==='session')return window.reversaProgress.frame(run,journeyStatus(p,run),!!suspended,now,timeOf);
 const measured=v=>Number.isFinite(v)&&v>=0&&v<=100?Math.round(v):null;
 const question=!suspended&&run.current?.type==='question'&&!run.sendingAnswer&&!run.sendingInteraction;
 const estimating=!suspended&&!run.idle;
 const simulated=!suspended&&run.source!=='session'&&Number.isFinite(timer?.until);
 return {pct:measured(reported.total),stagePct:simulated?Math.max(0,Math.min(99,Math.floor(100*(1-(timer.until-now)/stepTime)))):measured(reported.stage),
  totalEta:question?'Aguardando resposta':estimating&&reported.totalEnd>now?'Término aprox. '+timeOf(reported.totalEnd):'',
  stageEta:!question&&simulated?'Término aprox. '+timeOf(timer.until):'',
  status:journeyStatus(p,run)};
}
function demoValue(f){
 if(f.type==='files')return f.accept==='.json'?[{name:'automacao.json',workflow:'Automação de exemplo',nodes:2}]:[{name:'tela.png'}];
 if(f.type==='select')return f.options.some(x=>x[0]===f.initial)?f.initial:f.options[0]?.[0]||'';
 if(f.type==='multi')return f.options.slice(0,1).map(x=>x[0]);if(f.type==='number')return String(Math.max(f.min||0,Number(f.example)||1));
 return f.example||(/preços|valores|preço/i.test(f.label)?'20, 40, 60':f.optional?'':'Exemplo');
}
function previewAnswer(e,previous={}){
 return Object.fromEntries(e.fields.map(f=>[f.id,Object.hasOwn(previous,f.id)?previous[f.id]:demoValue(f)]));
}
function journeyForecast(run,overrides={},limit=90){
 const ctx=newContext(run),it=conversation(ctx),steps=[];let state=it.next();
 for(const a of run.responses){if(state.done||state.value.id!==a.id)break;ctx.other=a.value.otherText||ctx.other;ctx.answersMode=a.policy||ctx.answersMode;state=it.next(a.value)}
 const occurrences={};
 while(!state.done&&steps.length<limit){const e=state.value,key=e.id+'#'+(occurrences[e.id]=(occurrences[e.id]||0)+1),answer=previewAnswer(e,overrides[key]);steps.push({e,key,answer});
  if(answer.choice==='other')ctx.other=overrides[key]?.otherText||'Orientação do exemplo';
  state=it.next(answer);
 }
 return {steps,out:state.done?state.value:null,derived:ctx.derived,f:ctx.f};
}

function journeyInputs(parent,step,values,change,guide=false){
 const fields=[];
 function notify(key,value){values[key]=value;change?.(key)}
 for(const f of step.fields){
  const wrap=h('label',undefined,'rr-label');
  if(f.header)wrap.append(h('small',f.header));
  wrap.append(h('span',f.label+(f.optional?' (opcional)':'')));parent.append(wrap);
  let x;
  if(f.options){
   x=h('select');x.multiple=f.type==='multi';if(x.multiple)x.size=Math.min(5,f.options.length);
   if(f.explicit&&!x.multiple){const blank=h('option','Selecione');blank.value='';x.append(blank)}
   for(const [key,label] of f.options){const opt=h('option',label);opt.value=key;x.append(opt)}
   if(x.multiple){for(const opt of x.options)opt.selected=(values[f.id]||[]).includes(opt.value)}
   else x.value=values[f.id]??f.initial??(f.explicit?'':f.options[0]?.[0]);
   values[f.id]=x.multiple?Array.from(x.selectedOptions,o=>o.value):x.value;
   x.onchange=()=>{notify(f.id,x.multiple?Array.from(x.selectedOptions,o=>o.value):x.value);if(extra)extra.hidden=!usesOther()};
  }else if(f.type==='files'&&!guide){
   x=h('input');x.type='file';x.multiple=f.multiple;x.accept=f.accept;const summary=h('small',(values[f.id]||[]).map(a=>a.name).join(', '));
   x.onchange=async()=>{x.dataset.loading='true';try{const items=[];for(const file of x.files){let info={name:file.name};
    if(f.accept==='.json'){try{const j=JSON.parse(await file.text());const missing=[!j?.name&&'name',!(Array.isArray(j?.nodes)&&j.nodes.length)&&'nodes',(!j?.connections||typeof j.connections!=='object'||Array.isArray(j.connections))&&'connections'].filter(Boolean);
      if(missing.length)info.invalid='Campos ausentes ou inválidos: '+missing.join(', ');else{info.workflow=j.name;info.nodes=j.nodes.length;
       info.gaps=j.nodes.filter(n=>/code|function/i.test(n.type||'')&&!n.notes&&!n.name?.trim()).map(()=> 'Qual regra o nó de código sem descrição executa?')}}
     catch{info.invalid='O arquivo precisa conter JSON válido.'}}
    items.push(info)}notify(f.id,items);summary.textContent=items.map(a=>a.name).join(', ')}finally{delete x.dataset.loading}};wrap.append(summary);
  }else if(f.type==='files'){
   x=h('input');x.readOnly=true;x.value=(values[f.id]||demoValue(f)).map(a=>a.name).join(', ');
  }else{
   x=h(f.type==='number'?'input':'textarea');if(f.type==='number'){x.type='number';x.min=f.min;x.step='any'}else{x.rows=2}
   x.value=values[f.id]??(['app','project','docs','chat'].includes(f.id)?f.example||'':'');values[f.id]=x.value;x.placeholder=f.example||'';x[guide?'onchange':'oninput']=()=>notify(f.id,x.value);
  }
  wrap.append(x);x.setAttribute('aria-label',f.label);fields.push({f,x});
  if(f.options&&Array.isArray(f.descriptions)){
   const help=h('ul',undefined,'rr-minor');
   for(const [index,[,name]] of f.options.entries()){
    const description=f.descriptions[index];
    if(typeof description!=='string'||!description.trim())continue;
    const item=h('li');item.append(h('strong',name),' · '+description);help.append(item);
   }
   if(help.childElementCount){
    help.id='option-help-'+fields.length;x.setAttribute('aria-describedby',help.id);parent.append(help);
   }
  }
 }
 const customFields=step.fields.filter(f=>!f.explicit&&f.options?.some(v=>v[0]==='other'));
 const usesOther=()=>customFields.some(f=>{const v=values[f.id];return v==='other'||Array.isArray(v)&&v.includes('other')});
 let extra=null;if(customFields.length){extra=h('label',undefined,'rr-label');extra.hidden=!usesOther();const x=h('textarea');x.rows=2;x.value=values.otherText||'';x.setAttribute('aria-label','Descreva sua orientação');x.oninput=()=>{values.otherText=x.value;if(!guide)change?.('otherText')};extra.append(h('span','Descreva sua orientação'),x);parent.append(extra);fields.push({f:{id:'otherText'},x})}
 function validate(){for(const {f,x} of fields){if(extra&&f.id==='otherText'&&!usesOther())continue;const val=values[f.id];const v=typeof val==='string'?val.trim():val;
  if(x.dataset.loading||(!f.optional&&(v==null||v===''||Array.isArray(v)&&!v.length))){fieldError(x,x.dataset.loading?'Aguarde a leitura dos arquivos.':'Preencha este campo para continuar.');return false}
  if(f.type==='number'&&(!Number.isFinite(Number(v))||Number(v)<f.min)){fieldError(x,'Informe um número a partir de '+f.min+'.');return false}
  if(f.type==='prices'){const prices=String(v).trim().split(/[\n;]+/).map(x=>Number(x.replace(',','.')));if(prices.length<3||prices.length>5||prices.some(x=>!Number.isFinite(x)||x<=0)||new Set(prices).size!==prices.length){fieldError(x,'Informe de três a cinco preços positivos distintos, um por linha.');return false}values[f.id]=prices.join('\n')}
 }return true}
 return {fields,validate};
}
async function openWorkArtifact(p,file,position=null,source=null){
 const page=s.page,viewer=source?.closest('.work-artifact');
 const result=await desktop['work-result']({project:projectKey(p),file});
 if(!result||active()!==p||page!==s.page||source&&!source.isConnected)return;
 if(!viewer&&root.querySelector('dialog[open]'))return;
 const dialog=viewer||h('dialog',undefined,'cm-dialog work-artifact');
 const head=h('div',undefined,'work-panel-head'),caption=h('div',undefined,'review-caption');
 caption.append(h('h3',result.title),h('small',file+(position?.line?' · linha '+position.line:'')));
 head.append(caption);
 const body=h('div',undefined,'artifact-body');
 body.append(result.markdown?documentBody(p,file,result.text,'work-markdown',position):h('pre',result.text));
 if(viewer){
  const previous=Array.from(viewer.children),label=viewer.getAttribute('aria-label');
  const scroll=viewer.querySelector('.artifact-body').scrollTop,focus=document.activeElement;
  btn(head,'Voltar',()=>{
   viewer.replaceChildren(...previous);viewer.setAttribute('aria-label',label);
   viewer.querySelector('.artifact-body').scrollTop=scroll;
   if(viewer.contains(focus))focus.focus({preventScroll:true});
  });
 }
 const close=btn(head,'Fechar',()=>dialog.close());
 dialog.replaceChildren(head,body);dialog.setAttribute('aria-label',result.title);
 if(viewer){head.querySelector('button').focus();return}
 dialog.dataset.project=s.id;dialog.dataset.page=page;
 dialog.onclose=()=>dialog.remove();root.append(dialog);dialog.showModal();close.focus();
}
function documentationReviewFor(p,run){
 return run?.source==='session'?window.reversaWork.currentReview(p.documentationReview,run):null;
}
function reopenDelivery(p,task){
 if(!task.result||!workAvailable(p)||task!==jTask(p,task.id))return;
 const saved=task.documentationRun;
 const review=managed(p).review?.task===task.id?p.documentationReview:
  task.followup?.session&&task.followup.session===saved?.run.token?{session:saved.run.token,sequence:saved.run.sequence}:null;
 if(!review)return;
 const run=saved?.run?.token===review.session?structuredClone(saved.run):makeRun(p,task.kind,task.path,task.launchOptions||{},task.parent,task);
 run.source='session';run.token=review.session;run.idle=false;run.sequence=review.sequence;
 if(p.journey!==run)p.journey=run;
 p.purpose=flowKinds.indexOf(task.kind);task.status='Encerrada';
 if(p.engine.history.at(-1)?.runId!==run.id||saved?.run.token!==review.session){
  observeStep(p,run,{id:'review',type:'waiting',title:'Retomar entrega',fields:[]},'review');
 }
 followCurrentRoom(projectKey(p));
 holdResult(p,run,task);task.status='Encerrada';show('Sessão');
 sendToSession(p,'reconnect',{after:run.sequence});
}
function sendWorkInteraction(p,run,action,payload,status){
 if(p.journey!==run||run.sendingInteraction||run.hold||run.awaitingReplay||run.idle!==true)return;
 const messageId=crypto.randomUUID();
 run.sendingInteraction=status;delete run.deliveryError;refreshObserved(p);
 sendToSession(p,action,{messageId,...payload},()=>{
  delete run.sendingInteraction;
  if(action==='review')void updateNativeProject(p).catch(()=>{});
 },()=>{
  delete run.sendingInteraction;
  if(action==='review')void updateNativeProject(p).catch(()=>{});
  refreshObserved(p);
 });
}
function answerAssistant(p,run,documentInfo){
 if(!desktop||run.source!=='session')return;
 const key=projectKey(p),current=run.current;
 const pause=run.hold?.type==='paused'?run.hold:null;
 const followup=pause?pause.detail:current.type!=='question'&&!documentInfo?
  run.nextInteraction?.detail||(current.type==='result'?current.detail:run.lastMessage?.text):undefined;
 if(!documentInfo&&!followup&&(current.type!=='question'||current.reviewFile))return;
 return ({field,caption,ready,...ui})=>window.reversaAnswerHelp.mount({
  run,desktop,h,btn,icon,...ui,
  ready:()=>p.journey===run&&run.current===current&&(run.hold||null)===pause&&!run.awaitingReplay&&!run.sendingAnswer&&
   !run.sendingInteraction&&projectSessions.has(key)&&ready(),
  request:{project:key,session:run.token,task:run.id,question:current.activityId,followup,field,caption,...documentInfo}
 });
}
// Expanding a report is local to the displayed result. It never changes the task or sends an event.
const expandedReports=new WeakMap();
function workDisclosure(name,symbol,style){
 const box=h('details',undefined,'work-disclosure '+style),summary=h('summary');
 const label=h('span',name,'disclosure-title');
 label.prepend(icon(symbol));
 summary.append(label,icon('chevron-down'));box.append(summary);
 return box;
}
function showResultReport(p,event,fold){
 const report=workDisclosure('Relatório do Reversa','file-text','work-report');
 const summary=report.firstElementChild;
 summary.lastElementChild.before(h('span','Ver relatório completo','report-open'),h('span','Recolher','report-close'));
 const body=documentBody(p,'',event.detail||event.title,'work-markdown work-result');
 if(fold&&event.detail&&event.title)report.append(h('h4',event.title,'report-original'));
 report.append(body);
 let opened=expandedReports.get(event)??!fold;
 report.open=opened;
 report.ontoggle=()=>{
  if(!report.isConnected||opened===report.open)return;
  opened=report.open;
  expandedReports.set(event,opened);
 };
 content.append(report);
}
function showWorkText(p,text,label,symbol,literal=false){
 const heading=h('h3',label,'work-caption');
 heading.prepend(icon(symbol));
 const body=literal?h('div',text,'approval-detail'):documentBody(p,'',text,'work-markdown work-result');
 body.setAttribute('aria-label',label);
 content.append(heading,body);
}
function showDocumentationReview(p,run,review){
 const task=jTask(p,run.id),pending=review.questions.filter(question=>question.status==='pending');
 const saved=review.questions.filter(question=>question.status==='saved');
 const drafts=task.documentationDraft??={};
 const excluded=task.documentationExcluded??={};
 const box=h('section',undefined,'work-panel');
 box.setAttribute('aria-labelledby','review-title');
 const head=h('div',undefined,'work-panel-head'),heading=h('h3','Perguntas da documentação');heading.id='review-title';head.append(heading);
 const summary=[pending.length?pending.length+(pending.length===1?' pendente':' pendentes'):null,saved.length?saved.length+' aguardando revisão':null].filter(Boolean).join(' · ');
 head.append(h('span',summary,'work-panel-status'));box.append(head);
 box.append(h('p',pending.length?'Escreva ou aceite sugestões. O Reversa só recebe as respostas marcadas quando você clica em Enviar.':
  'As respostas já estão salvas. Peça ao Reversa para revisá-las e atualizar a documentação.','work-review-guide'));
 const form=h('form',undefined,'work-review-form');box.append(form);
 const fields=[];
 for(const question of pending){
  const group=h('div',undefined,'work-review-question');
  group.append(h('h4',question.title));
  if(question.context)group.append(documentBody(p,review.file,question.context,'work-markdown'));
  const input=h('textarea');input.rows=2;input.value=drafts[question.id]||'';input.setAttribute('aria-label','Resposta · '+question.title);
  const label=h('label',undefined,'rr-label');label.append(h('span','Sua resposta'),input);
  const include=h('input');include.type='checkbox';include.checked=!excluded[question.id];
  include.setAttribute('aria-label','Incluir no envio · '+question.title);
  const choice=h('label',undefined,'review-include');choice.append(include,h('span','Incluir no envio'));
  choice.hidden=!input.value.trim();
  group.append(label,choice);form.append(group);fields.push({id:question.id,input,include});
  input.oninput=()=>{
   drafts[question.id]=input.value;
   choice.hidden=!input.value.trim();
   update();save();
  };
  include.onchange=()=>{
   if(include.checked)delete excluded[question.id];else excluded[question.id]=true;
   update();save();
  };
 }
 if(saved.length){
  const savedBox=h('div',undefined,'work-saved-answers'),list=h('ul');
  for(const question of saved)list.append(h('li',question.title));
  savedBox.append(h('strong','Respostas salvas para revisão'),list);
  form.append(savedBox);
 }
 const footer=h('div',undefined,'work-panel-actions');
 const send=h('button',undefined,'rr-primary');send.type='submit';footer.append(send);
 if(!run.hold&&run.idle===true&&!run.sendingInteraction)btn(footer,'Atualizar perguntas',()=>updateNativeProject(p).catch(error=>note('Perguntas da documentação',error.message)),'rr-back');
 form.append(footer);content.append(box);
 const collect=()=>fields.flatMap(({id,input,include})=>include.checked&&input.value.trim()?[{id,answer:input.value.trim()}]:[]);
 function update(){
  const count=collect().length;
  const label=count===1?'Enviar 1 resposta':count?'Enviar '+count+' respostas':saved.length?'Revisar respostas salvas':'Enviar respostas';
  send.textContent=run.sendingInteraction||label;
  send.disabled=Boolean(run.sendingInteraction||run.idle!==true||!review.free||!projectSessions.has(projectKey(p))||window.reversaAnswerHelp.active(form)||!count&&!saved.length);
 }
 form.onsubmit=event=>{
  event.preventDefault();if(send.disabled||documentationReviewFor(p,run)!==review)return;
  sendWorkInteraction(p,run,'review',{revision:review.revision,answers:collect()},'Salvando respostas…');
 };
 for(const {id,input} of fields){
  const assist=answerAssistant(p,run,{document:id,revision:review.revision});
  assist?.({input,field:id,caption:input.getAttribute('aria-label'),update,
   ready:()=>documentationReviewFor(p,run)===review&&review.free&&run.idle===true});
 }
 update();
}
const workSelections=new WeakMap();
const typeIsNativeMcpIntake=interaction=>interaction.type==='fields'&&!interaction.shortcut&&Array.isArray(interaction.fields);
function renderNativeInteraction(p,run,interaction,expected){
 const activeQuestion=run.current.type==='question';
 const current=run.current;
 const ready=()=>p.journey===run&&run.current===current&&p.stage===expected&&run.idle===true&&!run.sendingInteraction&&!run.sendingAnswer&&!run.hold&&!run.awaitingReplay&&projectSessions.has(projectKey(p))&&
  (activeQuestion?current.interaction===interaction:run.nextInteraction?.action===interaction&&canChooseWork(p,run));
 const answer=text=>{
  if(!ready())return;
  if(activeQuestion){sendSessionAnswer(p,expected,{answer:text});refreshObserved(p)}
  else{run.messageDraft=text;sendFollowup(p,run)}
 };
 function attachments(panel){
  const actions=h('div',undefined,'work-panel-actions');panel.append(actions);
  const selection=workSelections.get(run);
  const pick=btn(actions,interaction.label,async()=>{
   if(!ready())return;
   pick.disabled=true;
   try{
    const result=await desktop['work-files']({project:projectKey(p),session:run.token,task:run.id});
    if(!result||!ready())return;
    workSelections.set(run,{...result,interaction});refreshObserved(p);
   }catch(error){if(p.journey===run){run.deliveryError=error.message;refreshObserved(p)}}
   finally{if(pick.isConnected)pick.disabled=!ready()}
  },selection?'rr-back':'rr-primary');pick.disabled=!ready();
  if(selection?.interaction===interaction){
   actions.append(h('span',selection.names.join(', '),'work-panel-status'));
   const send=btn(actions,run.sendingInteraction||interaction.action,()=>{
    if(!ready())return;
    sendWorkInteraction(p,run,'attachments',{selection:selection.id},'Enviando arquivos…');
   },'rr-primary');send.disabled=!ready();
  }
 }
 let draft=activeQuestion?(run.draft??={}):(run.interactionDraft??={});
 if(activeQuestion&&typeIsNativeMcpIntake(interaction))draft=mcpIntakeValues(run,current,interaction.fields.map(([id,label])=>({id:'native-'+id,label})),draft);
 return window.renderReversaDecision({interaction,host:content,draft,ready,answer,save,h,btn,attachments:desktop&&attachments,assist:answerAssistant(p,run)});
}
function conversationPanel(messages){
 const list=workDisclosure('Histórico da conversa','messages-square','work-conversation'),log=h('div',undefined,'conversation-messages');
 list.append(log);
 for(const entry of messages){
  const row=h('div',undefined,'conversation-turn');
  row.append(h('strong',entry.role),h('p',entry.title,'journey-result'));
  if(entry.detail)row.append(h('p',entry.detail,'journey-result'));
  log.append(row);
 }
 return {list,log};
}
function showConversation(p,run){
 let messages=conversationOf(p,run);
 const latest=messages.at(-1);
 const repeatedRole=run.current.type==='question'?'Reversa':run.current.type==='result'?'Resultado':null;
 if(repeatedRole&&latest?.role===repeatedRole&&latest.title===run.current.title&&(latest.detail||'')===(run.current.detail||''))messages=messages.slice(0,-1);
 if(!messages.length)return;
 const {list,log}=conversationPanel(messages);
 list.open=run.conversationExpanded??false;
 list.ontoggle=()=>{if(list.isConnected&&p.journey===run)run.conversationExpanded=list.open};
 content.append(list);if(list.open)log.scrollTop=run.readPosition??log.scrollHeight;
 log.onscroll=()=>{if(log.isConnected)run.readPosition=log.scrollTop+log.clientHeight>=log.scrollHeight-2?null:log.scrollTop};
}
function sendFollowup(p,run){
 if(p.journey!==run||!projectSessions.has(projectKey(p))||run.hold||run.awaitingReplay)return;
 const pending=run.pendingMessage;
 if(pending?!pending.retry:!canChooseWork(p,run))return;
 const text=pending?.text||run.messageDraft;if(!text?.trim())return;
 const message=pending||{id:crypto.randomUUID(),text};
 if(!pending)remember(p,run,'Você',text);
 message.retry=false;run.pendingMessage=message;run.idle=false;
 delete run.messageDraft;delete run.deliveryError;delete run.nextInteraction;delete run.lastMessage;delete run.interactionDraft;
 const task=jTask(p,run.id);
 delete run.outcome;task.status='Aguardando o Reversa';
 run.current={type:'waiting',title:'Mensagem enviada',detail:'Aguardando o Reversa.',fields:[]};
 refreshObserved(p);
 sendToSession(p,'message',{messageId:message.id,text},()=>{message.retry=true},()=>{
  if(run.pendingMessage===message)delete run.pendingMessage;refreshObserved(p);
 });
}
function workControls(p,run){
 const foot=el('rr-session-foot');
 if(run.source==='session'&&!run.hold&&(canChooseWork(p,run)||run.pendingMessage?.retry)&&!documentationReviewFor(p,run)&&!run.nextInteraction){
  if(run.pendingMessage?.retry){const retry=secondary('Reenviar mensagem',()=>sendFollowup(p,run));retry.disabled=!projectSessions.has(projectKey(p))||!!run.awaitingReplay}
  else{
   const extra=h('details',undefined,'work-followup'),label=h('label',undefined,'rr-label'),input=h('textarea');input.rows=2;input.value=run.messageDraft||'';
   extra.open=Boolean(input.value.trim());extra.append(h('summary','Dar uma orientação ao Reversa'));
   label.append(h('span','Continuar a conversa'),input);extra.append(label);content.append(extra);
   const send=btn(extra,'Enviar mensagem',()=>sendFollowup(p,run),'rr-back');
   send.disabled=!input.value.trim();input.oninput=()=>{run.messageDraft=input.value;send.disabled=!input.value.trim();save()};
   const finalText=run.current.type==='result'?run.current.detail:run.lastMessage?.text;
   if(finalText){
    if(finalText.includes('?')||window.reversaAnswerHelp.helping(run))extra.open=true;
    answerAssistant(p,run)?.({input,field:'message',caption:'Sua resposta à última mensagem',original:send,
     ready:()=>canChooseWork(p,run)});
   }
  }
 }
 const change=btn(foot,'Escolher outro trabalho',()=>chooseWork(p,run),'rr-back');
 change.disabled=!canChooseWork(p,run);
 if(change.disabled)change.title='Disponível quando a sessão estiver livre e as perguntas obrigatórias estiverem resolvidas.';
 btn(foot,'Ver em Tarefas',()=>show('Tarefas'));btn(foot,'Casa de máquinas',()=>show('Modelos'));
}
function resumeAreas(p,run){
 const previous=journal(p).findLast(t=>t.parent===run.id&&t.type==='Pedido do Reversa'&&t.status==='Resposta enviada');
 return window.reversaResume.areaOptions(run,previous);
}
function recoveryKind(hold){
 return hold?.recovery||(/^thread [0-9a-f-]{36} already has an active writer$/i.test(hold?.detail)?'review':null);
}
function holdReason(hold){
 return !hold?.recovery&&recoveryKind(hold)?'O pedido ficou salvo. Você pode retomar sem fechar o Desktop.':hold?.detail;
}
function recoveryControls(p,run,ready){
 const hold=run.hold,after=run.sequence;
 window.reversaAccountSession.mountRecovery({
  hold,after,receipt:recoveryKind(hold)==='receipt',ready,
  current:()=>p.journey===run&&run.hold===hold&&run.sequence===after&&s.projects[projectKey(p)]===p,
  request:(action,payload)=>{
   if(action==='check-recovery')delete run.deliveryError;
   return notifySession(p,action,payload);
  },
  submit:ticket=>{
   hold.resuming=true;delete run.deliveryError;refreshObserved(p);
   sendToSession(p,'resume',{after,ticket},()=>{delete hold.resuming});
  },
  refresh:()=>refreshObserved(p),host:content,h,primary
 });
}
function resumeControls(p,run){
 const hold=run.hold;
 const connected=projectSessions.has(projectKey(p));
 const ready=()=>p.journey===run&&run.hold===hold&&!hold.resuming&&!run.awaitingReplay&&
  run.idle===true&&!run.waitingForTurn&&projectSessions.has(projectKey(p));
 function submit(text){
  if(!ready())return;
  const payload={after:run.sequence};
  if(text)Object.assign(payload,{text,messageId:crypto.randomUUID()});
  hold.resuming=true;delete run.deliveryError;refreshObserved(p);
  sendToSession(p,'resume',payload,()=>{delete hold.resuming});
 }
 if(recoveryKind(hold))return recoveryControls(p,run,ready);
 if(hold.type==='paused'){
  window.reversaResume.mount({run,areas:resumeAreas(p,run),host:content,h,ready,save,submit,assist:answerAssistant(p,run)});
 }else{
  const retry=primary(hold.resuming?'Retomada solicitada':'Retomar trabalho',()=>submit(''));
  retry.disabled=!ready();
 }
 if((hold.resuming||run.deliveryError)&&connected)secondary('Verificar a sessão',()=>sendToSession(p,'reconnect',{after:run.sequence}));
}
function interruptControl(p,run){
 const turn=run.activeTurn;
 if(!Number.isSafeInteger(turn)||run.idle||run.outcome||run.awaitingReplay||run.finishCandidate||!projectSessions.has(projectKey(p)))return;
 const current=()=>active()===p&&p.journey===run&&run.activeTurn===turn&&!run.stopping&&!run.idle;
 const bar=h('div',undefined,'interrupt-bar');
 const stop=btn(bar,run.stopping?'Interrompendo…':'Interromper trabalho',()=>{
  if(!current())return;
  const dlg=roomDialog('Interromper trabalho?',stop);
 dlg.append(h('p',p.name+' · '+jTask(p,run.id).name),h('p','O executor vai parar o turno atual. Alterações já feitas ficam no projeto. A etapa pode ficar incompleta e processos externos já iniciados podem continuar.'));
  const actions=h('div',undefined,'cm-model-actions');dlg.append(actions);
  btn(actions,'Manter em execução',()=>dlg.close());
  btn(actions,'Interromper agora',async()=>{
   dlg.close();
   if(!current())return;
   run.stopping=true;delete run.stopError;refreshObserved(p);
   try{await notifySession(p,'interrupt',{turn})}
   catch(error){
    if(p.journey!==run||run.activeTurn!==turn||run.hold)return;
    delete run.stopping;run.stopError=error.message||'Não foi possível confirmar a interrupção.';refreshObserved(p);
   }
  },'rr-primary');
  root.append(dlg);dlg.showModal();
 },'cm-tool');
 stop.disabled=!!run.stopping;
 if(run.stopping||run.stopError)bar.append(h('small',run.stopError||'Aguardando confirmação do executor. O projeto continua ocupado.'));
 content.append(bar);
}
function renderJourneyWork(p){
 const run=p.journey,event=run.current,task=jTask(p,run.id),expected=p.stage;
 const review=documentationReviewFor(p,run);
 const free=isIdleWork(p,run);
 const reviewResult=event.type==='result'&&review&&!run.nextInteraction&&!run.hold;
 const headline=reviewResult?(review.questions.some(q=>q.status==='pending')?'Documentação com perguntas em aberto':'Respostas aguardando revisão'):journeyHeading(p,run);
 pageHead(headline,[task.name,event.agent&&run.source!=='session'?roomName(event.agent):null,run.source==='session'?null:'Demonstração'].filter(label=>label&&label!==headline).join(' · '));
 if(run.source==='session'&&(!run.hold||run.hold.resuming))interruptControl(p,run);
 showCheckpoint(task,content);
 if(event.type==='result'&&task.followup&&!review)info(task.followup.label);
 const parent=p.journeyStack?.at(-1);
 if(run.resumeFrom&&event.type==='waiting'){
  note('Última etapa registrada',run.resumeFrom.title);
  if(task.checkpoint)info('Último ponto salvo pelo Reversa · '+task.checkpoint.title+' · '+task.checkpoint.reference);
 }
 if(run.hold){
  const hold=run.hold;
  if(recoveryKind(hold)){
   if(hold.recovery==='review'&&hold.detail)note('O pedido continua salvo',hold.detail);
  }
  else if(hold.type==='paused'&&hold.detail)showWorkText(p,hold.detail,'Motivo da pausa','pause');
  else note(hold.status||'Situação do trabalho',hold.detail||hold.title);
  showPermissionRequest(p,run);
  if(hold.interrupted){
   info(hold.stage?'Execução interrompida na etapa '+hold.stage+'.':'Execução interrompida. Etapa não registrada.');
   info(recoveryKind(hold)?'Confira o pedido salvo antes de decidir como continuar.':
    'Para continuar nesta sessão, confira o ponto salvo e escolha “Retomar trabalho”.');
  }else if(!recoveryKind(hold))info('Última etapa · '+event.title);
  if(run.deliveryError)note('Comunicação com a sessão',run.deliveryError);
  if(run.source==='demo'){
   if(hold.prerequisite){
    const d=hold.prerequisite;primary(d.reason||journeyLabel(d.kind,d.path),()=>{
     if(p.journey!==run||run.hold!==hold)return;
     const child=enqueueDerived(p,run,d,'Sugestão do Reversa','suggest');task.status='Aguarda tarefa vinculada';
     delete run.hold;(p.journeyStack??=[]).push({run,out:{title:hold.title,detail:hold.detail},docs:{},retry:true});
     makeRun(p,d.kind,d.path,{subject:d.reason,...d.opts},run.id,child);updateJourney(p);show('Sessão');scheduleEngines();
    });
   }
   showConversation(p,run);workControls(p,run);return;
  }
  resumeControls(p,run);
  showConversation(p,run);workControls(p,run);return;
 }
 if(!parent&&task.parent){const origin=jTask(p,task.parent);if(origin)info('Origem · '+origin.name)}
 if(parent){const origin=jTask(p,parent.run.id);if(origin)info('Trabalho de origem · '+origin.name+(parent.retry?' · será retomado após esta tarefa.':' · aguarda o resultado desta tarefa.'))}
 const reviewQuestion=review&&event.type==='question'&&(event.reviewFile||review.question===event.activityId);
 const showReview=review&&run.idle===true&&(event.type==='result'||reviewQuestion||free);
 const work=managed(p),connected=projectSessions.has(projectKey(p));
 if(event.type==='result'){
  if(event.detail||reviewResult){
   if(run.source==='session')showResultReport(p,event,reviewResult);
   else content.append(h('p',event.detail,'journey-result'));
  }
  if(run.path==='site'&&p.siteRev)secondary('Abrir site da documentação',()=>openProjectSite(p));
 }else if(free&&run.nextInteraction?.detail)showWorkText(p,run.nextInteraction.detail,'Pedido do Reversa','message-square');
 else if(free&&run.lastMessage?.text){
  const notice=managed(p).notice;
  showWorkText(p,run.lastMessage.text,notice?'Aviso do Reversa':'Mensagem do Reversa',notice?'info':'message-square');
 }
 else if(free&&!review)info('O Reversa está esperando uma orientação ou a escolha de outro trabalho.');
 else if(work.betweenSteps&&connected){
  if(!work.update)info('A sessão está ativa. O Reversa ainda não informou a próxima etapa.');
 }
 else if(event.detail){
  if(run.source==='session'){
   if(reviewQuestion)showWorkText(p,event.detail,'Orientação do Reversa','message-square');
   else if(event.type!=='question')showWorkText(p,event.detail,'Etapa atual','activity');
   else if(event.fields?.some(f=>f.approval))showWorkText(p,event.detail,'Pedido de aprovação','shield-check',true);
   else if(event.interaction?.type==='confirmation'||event.fields?.some(f=>f.id==='decision'&&f.options?.some(([value])=>value==='accept')))showWorkText(p,event.detail,'Pedido de aprovação','shield-check');
   else showWorkText(p,event.detail,'Pedido do Reversa','message-square');
  }
  else note(event.type==='question'?'O que o Reversa precisa saber':'Etapa em andamento',event.detail);
 }
 if(connected&&work.update&&(work.betweenSteps||work.update!==event.detail))showWorkText(p,work.update,'Última atualização do Reversa','activity');
 if(showReview)showDocumentationReview(p,run,review);
 if(run.awaitingReplay)note('Sincronizando a sessão','Aguardando atualizações que ficaram pelo caminho. O trabalho continua aberto.');
 if(run.finishCandidate&&outstandingBranches(p,run))note('Aguardando tarefas vinculadas','A sessão informou a entrega principal. Há trabalho em execução vinculado a este pedido.');
 if(run.source!=='session'&&(event.id==='triage'||run.path==='quick'&&event.id==='brief'))content.append(expressNotice());
 const interaction=event.type==='question'?event.interaction:run.nextInteraction?.action;
 if(!reviewQuestion)showPermissionRequest(p,run);
 const renderedInteraction=!reviewQuestion&&interaction&&(event.type==='question'||free||event.type==='result')&&renderNativeInteraction(p,run,interaction,expected);
 if(!renderedInteraction&&event.type==='question'&&!reviewQuestion){
  const hint=window.reversaWork.responseHint(event);
  if(hint)info(hint);
  const base=run.draft??=(run.opts.deferredQuestion&&task.draft?{answer:task.draft}:{});
  const plainFields=event.fields.filter(f=>f.type==='text'&&!f.options&&!f.approval);
  const values=event.reviewFile?base:mcpIntakeValues(run,event,plainFields,base),box=h('div',undefined,'journey-fields');content.append(box);
  const {fields,validate}=journeyInputs(box,event,values,()=>save());
  const ready=()=>expected===p.stage&&!run.sendingAnswer&&!run.stopping&&run.current===event;
  const reply=primary(run.sendingAnswer?'Enviando resposta…':event.action||'Enviar resposta',()=>{
   if(!ready()||window.reversaAnswerHelp.active(box)||!validate())return;
   advanceJourney(p,expected,values);show(p.stage?'Sessão':'Projeto');scheduleEngines()
  });
  const update=()=>{reply.disabled=!ready()||window.reversaAnswerHelp.active(box)||fields.some(({f,x})=>f.approval&&!x.value)};
  for(const {f,x} of fields)if(f.approval)x.addEventListener('change',update);
  const assist=answerAssistant(p,run);
  if(assist)for(const {f:field,x:input} of fields){
   if(field.id==='decision'||event.activityId?.startsWith('publicacao-')){
    assist({anchor:input.closest('label'),field:field.id,caption:field.label,ready,explain:true});
    continue;
   }
   if(field.options){
    assist({input,field:field.id,caption:field.label,ready,update,...window.reversaAnswerHelp.forSelect(input)});
    continue;
   }
   if(field.type!=='text')continue;
   assist({input,field:field.id,caption:field.label,ready,update,original:event.fields.length===1?reply:undefined});
  }
  update();
 }else if(!event.detail&&event.type==='waiting')info('A próxima atualização aparecerá aqui. Você pode acompanhar outros projetos enquanto espera.');
 if(run.deliveryError){note('Comunicação com a sessão',run.deliveryError);if(projectSessions.has(projectKey(p))){if(run.launch?.retry)primary('Tentar enviar o pedido novamente',()=>{dispatchObservedLaunch(p,run);refreshObserved(p)});else secondary('Verificar a sessão',()=>sendToSession(p,'reconnect',{after:run.sequence}))}}
 if(event.agent&&!free)detail('Agente desta etapa','/'+event.agent);
 if(run.source!=='session'||event.model)detail('Modelo da sessão',run.source==='session'?[event.model,effortNames[event.reasoningEffort]||event.reasoningEffort,event.speedLabel].filter(Boolean).join(' · '):choice(run.modelSettings));
 workControls(p,run);
 if(event.type==='result')showDeliveryFiles(p,task,content);
 showConversation(p,run);
}
function taskOrigin(p,t){
 const parent=jTask(p,t.parent);return [t.type,t.source==='session'?null:'Demonstração',parent?'Origem · '+parent.name:null,t.type!=='Fluxo iniciado por você'&&(t.createdBy||t.agent)?'/'+(t.createdBy||t.agent):null,t.priority||null].filter(Boolean).join(' · ');
}
function showDeliveryFiles(p,task,parent){
 const files=(task.result?.documents||[]).filter(file=>Object.hasOwn(p.docs,file));
 if(!files.length)return;
 const target=workDisclosure('Arquivos da entrega ('+files.length+' '+(files.length===1?'disponível':'disponíveis')+')','folder-open','work-files');
 const list=h('div',undefined,'work-file-list');
 const docs=Object.fromEntries(files.map(path=>[path,p.docs[path]]));
 for(const [file,title] of window.reversaDocuments.options(docs)){
  const action=btn(list,title,()=>{p.docSection=file;delete p.docAnchor;show('Documentação')});
  if(file!==title)action.append(h('small',file));
 }
 target.append(list);parent.append(target);
}
function canArchive(p,t){
 if(!t||t.archivedAt||t.superseded||t.blocking||t.type==='Pedido do Reversa'||t.native?.warning)return false;
 const run=p.journey;
 if(run?.id!==t.id)return !t.heldWith&&['Para continuar','Pausada','Bloqueada','Interrompida','Falhou','Pendente'].includes(t.status);
 return run.source==='session'&&!run.outcome&&run.idle===true&&!run.hold?.resuming&&!run.awaitingReplay&&!run.waitingForTurn&&
  !run.launch&&!run.sendingAnswer&&!run.pendingMessage&&!run.sendingInteraction&&!outstandingBranches(p,run)&&!run.activeTurn;
}
function archiveWork(p,t){
 if(active()!==p||jTask(p,t.id)!==t||!canArchive(p,t))return;
 const run=p.journey;
 if(run?.id===t.id){
  t.savedSession=run.resumeSession||run.token;t.launchOptions={...run.opts};t.savedMessageDraft=run.messageDraft||'';
  if(run.hold||run.current.type==='question'){
   t.pausedRun={run,stage:p.stage};
   for(const entry of journal(p))if(entry.parent===t.id&&entry.status==='Aguarda sua resposta'&&entry.type==='Pedido do Reversa')entry.heldWith=t.id;
  }
  t.status='Para continuar';
  releaseWork(p,t);
 }
 t.archivedAt=Date.now();t.open=false;save();show('Tarefas');
}
function ledgerCard(p,t,parent){
 const review=p.journey?.id===t.id?documentationReviewFor(p,p.journey):p.documentationReview;
 const action=window.reversaWork.classify(t,review);
 const currentRequest=t.id===p.journey?.request&&p.journey.current.type==='question';
 const queued=p.journey?.queuedQuestions?.some(item=>item.request===t.id);
 const status=t.archivedAt?'Arquivado':currentRequest?journeyStatus(p,p.journey):queued?'Depois da pergunta atual':
   action?.label||(t.status==='Encerrada'?'Execução encerrada':t.status);
 const row=h('details',undefined,'trace-child'),summary=h('summary');
 summary.append(h('strong',t.name),h('small',[t.type,t.source==='session'?null:'Demonstração',status,t.priority,t.parent?journeyLabel(t.kind,t.path):null].filter(Boolean).join(' · ')));
 if(t.parent&&jTask(p,t.parent))summary.append(h('small','Origem · '+jTask(p,t.parent).name));
 const reviewing=action?.kind==='review';
 if(t.result&&!reviewing)summary.append(h('small','Resultado · '+t.result.title));
 row.append(summary);
 const displayed=t.id===p.journey?.id&&p.journey?.outcome;
 row.open=!t.archivedAt&&(t.open??(displayed&&reviewing));row.ontoggle=()=>{if(row.isConnected)t.open=row.open};row.dataset.record=t.id;parent.append(row);
 if(displayed&&reviewing)row.classList.add('review-delivery');
 if(!t.native&&!t.result)row.append(h('p',taskOrigin(p,t)));
 const flow=journeyLabel(t.kind,t.path);
 row.append(h('small',(flow===t.name?'Registro':flow)+' · '+new Date(t.at).toLocaleString('pt-BR')));
 showCheckpoint(t,row);
 if(t.toProject&&s.projects[t.toProject])btn(row,'Abrir projeto vinculado',()=>{openApp(t.toProject,undefined,true);show('Tarefas')});
 if(t.fromProject&&s.projects[t.fromProject])btn(row,'Abrir projeto de origem',()=>{openApp(t.fromProject,undefined,true);show('Tarefas')});
 if(t.status==='Para continuar'){
  if(t.lastObserved)row.append(h('p','Última etapa registrada · '+t.lastObserved.title));
  if(t.checkpoint)row.append(h('p','Ponto salvo pelo Reversa · '+t.checkpoint.title+' · '+t.checkpoint.reference));
 }
 if(t.detail&&!(t.native?.family==='queue'&&t.detail===t.native.detail))row.append(h('p',t.detail));
 if(t.fields?.length)row.append(h('p',t.fields.join(' · ')));
 if(t.nativeMissing)row.append(h('p','O arquivo de origem da tarefa está indisponível.'));
 if(t.answer)row.append(h('p',t.answer,'journey-result'));
 if(t.archivedAt){
  row.append(h('small','Arquivado em '+new Date(t.archivedAt).toLocaleString('pt-BR')));
  if(t.pausedRun?.run.hold?.detail)row.append(h('p',holdReason(t.pausedRun.run.hold)));
  if(t.result?.detail)row.append(h('p',t.result.detail,'journey-result'));
  if(t.conversation?.length)row.append(conversationPanel(t.conversation).list);
  answeredRequests(p,t.id,row);
  btn(row,'Restaurar trabalho',()=>{
   if(active()!==p||jTask(p,t.id)!==t||!t.archivedAt)return;
   delete t.archivedAt;t.open=true;save();show('Tarefas');
  });
  return;
 }
 if(t.parent&&jTask(p,t.parent)){btn(row,'Ver tarefa de origem',()=>{const owner=jTask(p,t.parent);owner.open=true;show('Tarefas');const found=[...content.querySelectorAll('[data-record]')].find(n=>n.dataset.record===owner.id)||content.querySelector('.tasks-now');if(found){for(let n=found;n&&n!==content;n=n.parentElement)if(n.matches('details'))n.open=true}found?.scrollIntoView({block:'nearest'});found?.querySelector('summary,button')?.focus({preventScroll:true})})}
 if(reviewing&&(p.journey?.id===t.id||!workBusy(p))){
  const pending=review.questions.some(question=>question.status==='pending');
  const label=displayed?reviewAction(review):pending?'Responder perguntas da documentação':'Revisar respostas salvas';
  btn(row,label,()=>openReview(p,t),'rr-primary');
 }else if(t.followup&&t.result&&(p.journey?.id===t.id||!workBusy(p))){
  btn(row,'Ver próxima etapa',()=>openReview(p,t));
 }else if(action?.kind==='assumptions')reviewAssumptions(p,t,row);
 else if(action?.kind==='warning'){
  row.append(h('small',t.reference));
  if(t.reference?.startsWith('_reversa_'))btn(row,'Ver registro',()=>readArtifact(p,t.reference));
 }else if(currentRequest||queued){
  const available=currentRequest&&!p.journey.hold&&!p.journey.awaitingReplay&&!p.journey.sendingAnswer;
  btn(row,available?'Responder em Trabalho':queued?'Ver pergunta atual':'Abrir em Trabalho',()=>show('Sessão'));
 }
 else if(t.type==='Pergunta para depois'&&t.status==='Pendente'){if(!workBusy(p))btn(row,'Responder em Trabalho',()=>openRecordedTask(p,t))}
 else if(t.source==='session'&&canStartTask(t)&&!workBusy(p)&&needsCoverage(flowKinds.indexOf(t.kind),t.path)&&!complete(p)){
  row.append(h('p','A documentação precisa estar completa para continuar este trabalho. A tarefa fica guardada aqui.'));
  if(t.kind==='feature'&&desktop?.['review-feature-docs']&&p.reviewTarget){
   btn(row,'Revisar documentação existente',()=>reviewFeatureTask(p,t));
  }
  btn(row,'Preparar documentação',()=>{
   if(!workAvailable(p))return;
   const menu=p.workChooser??={};
   Object.assign(menu,{kind:'docs',picked:true,more:false});
   (menu.choices??={}).docs={...menu.choices.docs,path:'standard'};
   show('Projeto');
  });
 }
 else if(canStartTask(t)&&!workBusy(p)){
  const label=action?.kind==='queue'?'Retomar fila':action?.kind==='idea'?'Retomar brainstorm':
    t.started||t.continuation||t.status==='Bloqueada'?'Continuar tarefa':'Iniciar tarefa';
  btn(row,label,()=>openRecordedTask(p,t));
 }
 if(t.member&&p.journey?.id===t.parent)btn(row,'Ver execução de origem',()=>show('Sessão'));
 if(t.status==='Aguarda tarefa vinculada')answeredRequests(p,t.id,row);
 if(t.id===p.journey?.id&&!reviewing&&!t.followup)btn(row,'Acompanhar em Trabalho',()=>show('Sessão'));
 if(t.result){
  if(t.result.detail||(reviewing&&t.result.title)){
   const detail=workDisclosure(t.source==='session'?'Relatório do Reversa':'Resultado da tarefa','file-text','work-report');
   if(reviewing&&t.result.title)detail.append(h('h4',t.result.title,'report-original'));
   if(t.result.detail)detail.append(t.source==='session'?documentBody(p,'',t.result.detail,'work-markdown'):h('p',t.result.detail,'journey-result'));
   row.append(detail);
  }
  showDeliveryFiles(p,t,row);
  if(t.path==='site'&&p.siteRev)btn(row,'Abrir site da documentação',()=>openProjectSite(p));
 }
 if(t.conversation?.length)row.append(conversationPanel(t.conversation).list);
 if(canArchive(p,t))btn(row,'Arquivar trabalho',()=>archiveWork(p,t));
}
function answeredRequests(p,parentId,container){
 const answered=journal(p).filter(x=>x.parent===parentId&&['Respondido','Resposta enviada','Encerrado pela sessão'].includes(x.status));if(!answered.length)return;
 const group=h('details',undefined,'task-history');group.append(h('summary','Pedidos desta execução ('+answered.length+')'));container.append(group);
 for(const entry of answered)ledgerCard(p,entry,group);
}
function taskSection(title,count){
 const box=h('details',undefined,'tasks-pending task-section'),summary=h('summary',title);
 summary.append(h('span',String(count)));summary.setAttribute('aria-label',title+' ('+count+')');
 box.append(summary);box.setAttribute('aria-label',title);
 content.append(box);return box;
}
function appendJourneyHistory(p,work){
 const past=work.history;
 if(!past.length)return;const box=taskSection('Histórico e resultados',past.length);
 for(const t of past){
  if(work.byId.has(t.id)){
   const section=work.byId.get(t.id).kind==='suggestion'?'Sugestões':'Pendentes';
   const summary='Ver em '+section+' · '+t.name;
   const link=btn(box,summary,()=>{
    const card=[...content.querySelectorAll('[data-record]')].find(node=>node.dataset.record===t.id);
    if(card){card.open=true;card.scrollIntoView({block:'nearest'});card.querySelector('summary')?.focus()}
   },'rr-back');
   link.dataset.delivery=t.id;
   link.setAttribute('aria-label',summary+' · '+t.result.title);
   answeredRequests(p,t.id,box);
  }else{
   ledgerCard(p,t,box);
   answeredRequests(p,t.id,box.lastElementChild);
  }
 }
}
const flowGuideText={
 'new/greenfield':['Quando você tem uma ideia e ainda não tem código.','Descreva para quem é o app e o que ele precisa fazer. Revise a proposta antes de construir.','Planejamento e especificações para começar o projeto.'],
 'docs/standard':['Quando você quer entender um projeto que já tem código.','Escolha a profundidade, revise o plano e acompanhe o mapeamento. Dúvidas ficam registradas conforme o modo de perguntas do projeto.','Documentação de arquitetura, regras e componentes na aba Documentação.'],
 'docs/reviewer':['Quando já existe documentação e você quer saber se ela ainda confere com o código.','Abra a revisão e confira as contradições e lacunas. A revisão cruzada, quando disponível, pede autorização.','Relatório de confiança e especificações revisadas.'],
 'docs/site':['Quando quer ler ou compartilhar a documentação em formato de site.','Prepare a documentação primeiro e confira as páginas que serão geradas.','Site navegável da documentação. Gerar o site não o coloca no ar.'],
 'docs/n8n':['Quando precisa entender uma automação existente.','Importe o arquivo exportado da automação e informe o que deve ser documentado.','Mapa das etapas, decisões e lacunas da automação.'],
 'bug/standard':['Quando sabe o que está dando errado e consegue mostrar um exemplo.','Diga o resultado obtido, o esperado e como repetir. Confira a causa, a proposta de correção e os testes.','Registro do defeito e evidência dos testes antes e depois da correção.'],
 'bug/inspect':['Quando uma área falha, mas você ainda não sabe apontar o defeito.','Indique a área e descreva os sintomas. Você decide quais achados viram registros de defeito.','Lista de achados confirmados, com evidência e prioridade.'],
 'feature/standard':['Quando vai acrescentar uma função e quer passar pelos requisitos, plano e implementação.','Descreva a função e dê um exemplo de como testar. Escolha se quer só planejar, concluir o código ou atualizar também a documentação.','Requisitos e tarefas; código testado e documentação conforme o caminho escolhido.'],
 'feature/quick':['Quando a alteração é pequena e tem um teste claro.','Diga o que muda. O Reversa verifica se cabe no caminho curto; se o escopo crescer, indica o ciclo completo.','Uma mudança pontual e verificada, ou um encaminhamento para o ciclo completo.'],
 'feature/amend':['Quando quer ajustar uma função que já foi entregue.','Identifique a função e o comportamento que precisa mudar. Confira se é um ajuste ou uma função nova.','Alteração ligada à entrega original e teste da regra ajustada.'],
 'brainstorm/idea':['Quando ainda está decidindo o que vale construir.','Descreva a ideia e os limites. Compare as alternativas e escolha um primeiro passo.','Uma decisão registrada, sem escrever código nem abrir deploy.'],
 'optimize/improve':['Quando uma parte do app funciona, mas está lenta ou difícil de manter.','Indique a área e o que quer melhorar. Compare as evidências antes de escolher uma ação.','Sugestões priorizadas e, se você aprovar uma mudança, comparação do antes com o depois.'],
 'optimize/interface':['Quando telas, caminhos ou componentes precisam de revisão.','Indique as telas e quem usa, com capturas ou exemplos. Confira a proposta antes de mudar a interface.','Diagnóstico de uso e proposta de redesenho.'],
 'migrate/migration':['Quando quer trocar a tecnologia ou arquitetura sem perder o que o projeto faz.','Informe origem, destino e o que deve ser preservado. Revise estratégia, dependências e etapas.','Plano de migração com pontos de conferência; não publica automaticamente.'],
 'migrate/rebuild':['Quando quer reconstruir o projeto usando as especificações como referência.','Escolha os documentos de origem e o que deve ser reconstruído. Resolva as lacunas que impedem a execução.','Plano e tarefas de reconstrução, com registro do que já foi conferido.'],
 'custom/request':['Quando o pedido não encaixa nos fluxos prontos.','Escreva com suas palavras o resultado que quer. “Me ajude a responder” é opcional; enviar é uma ação separada.','O pedido segue para o Reversa; acompanhe o trabalho e o resultado em Tarefas.'],
 'deploy/prepare':['Quando o projeto ainda não tem uma receita de atualização.','Em Preparar deploy, escolha Preparar do zero. Cadastre o destino em Ambiente e produção e confira o teste e o método de atualização.','Receita local pronta para registrar no Git. Preparar não envia nada nem instala o executor.'],
 'deploy/review':['Quando já existe uma receita ou mudou uma dependência, o destino ou a forma de publicar.','Em Preparar deploy, escolha Revisar deploy. Confira o destino, a receita, os testes e o que precisa mudar. A consulta ao servidor é opcional.','Diagnóstico da configuração, sem publicar. Revisar envio só transfere a revisão por SSH; Atualizar servidor também ativa e verifica a versão, se o destino estiver preparado.'],
 'deploy/local':['Quando a produção vai rodar no próprio computador, separada do ambiente de desenvolvimento.','Informe na pergunta do app qual túnel quer usar. As sugestões só aparecem se você clicar em “Me ajude a responder”.','Produção local preparada. Acesso pela internet requer uma integração compatível e permissão separada; não é aberto automaticamente.']
};
function flowGuideGroups(scope,family){
 const groups=[];
 for(const kind of flowOrder){
  if(kind==='custom'&&!scope)groups.push(['Preparar deploy','deploy',[['prepare','Preparar do zero'],['review','Revisar deploy'],['local','Deploy local']]]);
  if(scope&&kind!==scope)continue;
  if(kind==='extra'){
   for(const [label,entries] of family?[family]:catalogFamilies)groups.push([label,'extra',entries]);
  }else groups.push([flowNames[kind],kind,flowOptions(kind)]);
 }
 return groups;
}
function journeyGuide(parent,initial,scope=null,fixedFamily=null){
 const g=scope==='new'?(s.creationGuide??={}):(active().guideView??={});
 const panel=h('details',undefined,'route-guide'),body=h('div',undefined,'route-guide-inner flow-read');
 panel.open=!!g.open;
 const summary=h('summary','Como funcionam os fluxos');
 panel.append(summary,body);parent.append(panel);
 summary.onclick=event=>{event.preventDefault();panel.open=!panel.open;g.open=panel.open};
 body.append(h('p','Consulte quando usar cada fluxo, como ele funciona e o que entrega. Ler o guia não inicia nenhum trabalho.','rr-minor'));
 const cards=new Map();
 for(const [label,kind,options] of flowGuideGroups(scope,fixedFamily)){
  const section=h('section',undefined,'flow-read-group'),heading=h('h3',label),grid=h('div',undefined,'flow-read-grid');
  section.append(heading,grid);body.append(section);
  for(const [id,name,prompt,result] of options){
   const key=kind+'/'+id,route=specialistRoutes[id];
   const item=h('article',undefined,'flow-read-card');item.dataset.guideFlow=key;cards.set(key,item);
   if(name!==label)item.append(h('h4',name));
   if(flowGuideText[key]){
    const [when,how,expect]=flowGuideText[key];line('Quando usar',when);line('Como funciona',how);line('Resultado',expect);
   }else{
    line('O que faz',route?.about);
    line('O que informar',prompt||route?.prompt);
    line('Resultado',result||route?.result);
   }
   grid.append(item);
   function line(title,value){if(!value)return;const p=h('p');p.append(h('strong',title+': '),String(value));item.append(p)}
  }
 }
 function select(k,choice={}){
  const path=choice.path||workPaths[k]?.[0]?.[0];
  for(const [key,card] of cards)card.removeAttribute('data-current');
  (cards.get(k+'/'+path)||cards.get(flowCategory(k,path)+'/'+path)||cards.get('extra/'+path))?.setAttribute('data-current','true');
 }
 if(scope)select(initial);
 return {select};
}

function workBusy(p){return window.reversaWork.busyProject(p)}
function workAvailable(p){
 if(p!==active())return false;
 if(workBusy(p)){show('Sessão');return false}
 return true;
}
function canStartTask(t){return window.reversaWork.canStart(t)}
const reviewingFeatures=new WeakSet();
async function reviewFeatureTask(p,t){
 if(reviewingFeatures.has(t)||!workAvailable(p)||!canStartTask(t)||jTask(p,t.id)!==t)return;
 reviewingFeatures.add(t);
 try{
  const approved=await desktop['review-feature-docs']({key:projectKey(p),task:t.id});
  if(approved===true&&active()===p&&t.kind==='feature')openRecordedTask(p,t,true);
 }catch(error){
  if(active()===p)note('A tarefa continua guardada',error.message);
 }finally{reviewingFeatures.delete(t)}
}
function openRecordedTask(p,t,reviewed=false){
 if(!workAvailable(p)||!canStartTask(t)||jTask(p,t.id)!==t)return;
 if(p.pending!=null)parkPending(p);
 if(t.type==='Pergunta para depois'&&t.source!=='session'){
  const origin=jTask(p,t.parent)?.name||t.name,document='Respostas · '+origin;
  startJourney(p,t.kind,t.path,{deferredQuestion:{text:t.name,origin,agent:t.agent,document,previous:p.docs[document]||''}},t);return;
 }
 if(t.kind==='new'&&!t.started&&!t.fromProject&&t.source!=='session'){show('Criar');s.pendingCreation={project:s.id,task:t.id,subject:t.name};save();return}
 const checkpoint=['queue','idea','feature','paused'].includes(t.native?.family);
 const opts=checkpoint?{...t.native.options}:{subject:t.name,...t.launchOptions,...t.continuation};
 if(t.member&&t.kind==='docs'&&t.path==='standard')opts.moduleName=t.name.replace(/^Documentar /,'');
 if(t.member&&t.kind==='migrate'&&t.path==='rebuild')opts.buildTask=t.name;
 if(!checkpoint&&t.member&&t.kind==='feature'&&t.path==='standard')opts.featureName=t.name;
 if(t.kind==='bug'&&t.path==='standard'&&!opts.bugName)opts.bugName=t.name;
 startJourney(p,t.kind,t.path,opts,t,undefined,undefined,reviewed);
}

function restore(snapshot){
 const x=snapshot?.privateContent;
 if(!x||!Array.isArray(x.accounts))return;
 if(x.v===3){
  if(s.revision&&x.revision<=s.revision)return;
  if(!x.projects?.[x.id]?.engine&&!(desktop&&x.id===null&&x.projects&&!isProjectPage(x.page)))return;
  s=structuredClone(x);
 }else if((x.v===1||x.v===2)&&!s.revision){
  const next=defaults();
  next.accounts=structuredClone(x.accounts);next.github=Boolean(x.github);next.provider=x.provider||0;
  if(x.v===2&&x.projects?.[x.id]){
   next.id=x.id;next.projects=structuredClone(x.projects);next.page=x.page;next.section=x.section;next.area=x.area;
  }
  for(const p of Object.values(next.projects))p.engine=engine(x.global,Object.hasOwn(inventory,x.agent)?x.agent:'reversa');
  s=next;
 }else return;
 // Os esboços anteriores guardavam índices. O índice 2 era de uma conexão retirada.
 const retiredAccounts=new Set(s.accounts.filter(account=>!storedProvider(account.provider)).map(account=>account.id));
 s.accounts=s.accounts.filter(account=>!retiredAccounts.has(account.id));
 for(const account of s.accounts)account.provider=storedProvider(account.provider);
 s.provider=storedProvider(s.provider)||'openai';
 for(const p of Object.values(s.projects)){
  if(retiredAccounts.has(p.engine.defaultModel?.acct))p.engine.defaultModel=null;
  delete p.engine.overrides;
  for(const task of p.taskLedger||[]){
   if(task.type==='Sugestão do Reversa'&&task.status==='Pendente'&&!task.started)task.status='Sugerida';
   if(task.status==='Encerrada'&&task.result?.title==='Função preservada para retomada'){task.continuation={featureName:task.result.detail};task.status='Para continuar'}
   if(task.status==='Encerrada'&&task.result?.title==='Reconstrução preservada para retomada'){task.continuation={resumePlan:true};task.status='Para continuar'}
   if(task.member&&task.status==='Em andamento'&&!p.journey&&jTask(p,task.parent)?.result)task.status='Para continuar';
   if(task.status==='Pendente'&&task.path==='idea'&&jTask(p,task.parent)?.result?.title==='Decisão adiada'&&!task.continuation)task.continuation={ideaDecision:task.name.replace(/^Retomar o Brainstorm: /,'')};
  }
  Object.assign(stageInfo,p.engine.journeyLabels||{});
  if(p.journey){
   const run=p.journey;
   if(!Object.hasOwn(run,'modelSettings'))run.modelSettings=structuredClone(p.engine.defaultModel);
   if(!run.current&&run.source!=='session')run.current=replay(run).value;
   if(!run.current)run.current={id:'reconnect',type:'waiting',title:'Aguardando a sessão',fields:[]};
   if(!p.stage){p.stage='journey/'+encodeURIComponent(p.path)+'/'+run.id+'/restored';stageInfo[p.stage]=[run.current.agent||null,run.current.title,run.current.detail||'']}
   p.preparing=false;
  }
  if(p.journey?.source==='session'){
   const run=p.journey;p.engine.run=null;if(!projectSessions.has(projectKey(p))){run.idle=false;if(run.pendingMessage)run.pendingMessage.retry=true}
   if(run.sendingAnswer||run.sendingInteraction||run.hold?.resuming||run.launch?.sending){
    run.deliveryError='Aguardando confirmação da sessão após restaurar o trabalho.';
    delete run.sendingAnswer;delete run.sendingInteraction;if(run.hold)delete run.hold.resuming;
    if(run.launch){run.launch.sending=false;run.launch.retry=true}
   }
   if(!projectSessions.has(projectKey(p)))run.deliveryError='Aguardando a reconexão com a sessão deste projeto.';
  }
  if(p.preparing!==undefined||p.engine.run||p.engine.queue?.length)continue;
  const early=['discovery','docPlan','docAdjust','docDepth','docOrg','bug','feature','gate'];
  const history=p.engine.history||[];
  if(early.includes(p.stage)&&history.length<=1&&history.every(task=>task.steps.every(([stage])=>early.includes(stage)))){
   p.preparing=true;
   p.engine.history=[];
  }
 }
 if(!startingDesktop){loadScan();draw();scheduleEngines()}
}
try{const local=JSON.parse(localStorage.getItem('rs-workspace:'+location.pathname));if(local)restore({privateContent:local})}catch{}
restore(window.openai?.widgetState);
function openInitialRoute(){
try{
 const hash=location.hash.slice(1),entry=Object.keys(projectEntryLinks).find(page=>projectEntryLinks[page]===hash);
 if(entry)show(entry);
 else if(hash.startsWith('projeto/')){
  const [key,view]=hash.slice('projeto/'.length).split('/'),id=decodeURIComponent(key);
  if(s.projects[id]||discoveredFolders.some(entry=>!entry.group&&id==='local/'+entry.path)){
   openApp(id);const page=decodeURIComponent(view||'Projeto');
   if(['Modelos','Tarefas','Site','Sessão','Documentação'].includes(page))show(page);
  }
 }
}catch{}
}
if(!desktop){if(!discoveredFolders.length){loadScan();draw()}openInitialRoute()}
window.addEventListener('openai:set_globals',e=>restore(e.detail?.globals?.widgetState));
if(desktop){
 root.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="https://"]');
  if(anchor){event.preventDefault();void desktop['open-source'](anchor.href).catch(error=>note('Abrir referência',error.message))}
 });
 root.inert=true;
 void bootDesktop().then(firstUse=>{
  root.inert=false;
  if(firstUse)window.dispatchEvent(new Event('rs-first-use'));
 }).catch(error=>{root.inert=false;note('Não foi possível carregar os projetos',error.message)});
}

})();

