'use strict';
// Run with Electron, not Node: electron scripts/test-tour-desktop.cjs
const {app,BrowserWindow,session}=require('electron');
const f=require('node:fs'),os=require('node:os'),p=require('node:path'),a=require('node:assert/strict');
const appDir=process.env.REVERSASHIP_TOUR_APP_DIR||p.resolve(__dirname,'../app');
const entry=[p.join(appDir,'index.html'),p.join(appDir,'app','index.html')].find(candidate=>f.existsSync(candidate));
a(entry,'app/index.html not found; REVERSASHIP_TOUR_APP_DIR must point to the package root or its renderer directory');
const profile=f.mkdtempSync(p.join(os.tmpdir(),'reversaship-tour-'));
app.setPath('userData',p.join(profile,'user'));
app.setPath('sessionData',p.join(profile,'sessions'));
app.disableHardwareAcceleration();
for(const flag of ['disable-background-networking','disable-component-update','disable-sync','disable-breakpad','noerrdialogs'])app.commandLine.appendSwitch(flag);
app.commandLine.appendSwitch('force-device-scale-factor','1');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function run(){
 const requests=[];
 session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(req,reply)=>{requests.push(req.url);reply({cancel:true})});
 const win=new BrowserWindow({show:false,skipTaskbar:true,focusable:false,width:730,height:590,useContentSize:true,webPreferences:{sandbox:true,offscreen:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const wc=win.webContents;
 try{
  wc.setWindowOpenHandler(()=>({action:'deny'}));
  await win.loadFile(entry);
  wc.debugger.attach('1.3');
  const act=(fn,...args)=>wc.executeJavaScript('('+fn+')(...'+JSON.stringify(args)+')');
  const key=async(key,v)=>{
   for(const type of ['keyDown','keyUp'])await wc.debugger.sendCommand('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:v});
   await delay(60);
  };
  const open=()=>act(()=>{
   const q=s=>document.querySelector(s);
   q('#rs-help').open=true;q('#rs-tutorial').focus();q('#rs-tutorial').click();
   return !!q('#rs-film')&&q('#rr-sessions').inert;
  });
  const state=()=>act(()=>{
   const r=document.querySelector('#rs-film')?.shadowRoot;
   return {active:document.activeElement.id,inert:document.querySelector('#rr-sessions').inert,open:!!r,
    complete:!!r&&!r.querySelector('.film-done').hidden,
    scene:r?.querySelector('.film-scene').firstElementChild?.outerHTML.length||0,
    label:r?.querySelector('.film-note h2').textContent,
    ring:!!r&&!r.querySelector('.film-ring').hidden};
  });
  const cardSizes=()=>act(()=>{
   const root=document.querySelector('#rs-film')?.shadowRoot||document;
   return Array.from(root.querySelectorAll('#rr-content :is(.doc-action,.task-row)')).map(row=>{
    const {width,height}=row.getBoundingClientRect();
    return [row.getAttribute('aria-label'),[width,height,getComputedStyle(row).display]];
   });
  });
  const nativeMain=new Map(await cardSizes());
  await act(()=>document.querySelector('#rr-content [aria-label="Mais fluxos"]').click());
  const nativeExtra=new Map(await cardSizes());
  await act(()=>document.querySelector('#rs-back-flows').click());
  // Exercise the bundled HTML after tour.js has mounted the real navigation and circuit.
  const inspectStep=i=>act(i=>{
   const root=document.querySelector('#rs-film').shadowRoot;
   const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
   const note=q('.film-note'),scene=q('.film-scene');
   const {frame,at,browser,panorama,label}=window.reversaFilm.tape[i];
   const errors=[],check=(ok,reason)=>{if(!ok)errors.push(frame+' / '+label+' · '+reason)};
   const rect=el=>el.getBoundingClientRect(),box=rect(note);
   const visible=el=>{
    if(!el)return false;
    const b=rect(el);
    const clip=rect(el.closest('.film-modal,.shell-main,.shell-rail')||scene);
    return b.width>0&&b.height>0&&b.left>=Math.max(0,clip.left)-1&&b.right<=Math.min(innerWidth,clip.right)+1&&
     b.top>=Math.max(0,clip.top)-1&&b.bottom<=Math.min(innerHeight,clip.bottom)+1&&
     (b.bottom<=box.top||b.top>=box.bottom||b.right<=box.left||b.left>=box.right);
   };
   check(q('.film-note h2').textContent===label,'passo incorreto');
   check(q('.film-note>div').clientHeight>=32,'descrição sem espaço');
   check(q('#rr-sessions')?.inert,'cena ativa');
   check(!/A implementar/.test(scene.textContent+note.textContent),'roteiro obsoleto');
   for(const el of [scene,q('#rr-sessions'),q('.shell-main'),q('.film-modal'),q('.film-note>div')].filter(Boolean)){
    check(el.scrollWidth<=el.clientWidth+1,(el.className||el.id)+' overflow '+el.scrollWidth+' > '+el.clientWidth);
   }
   if(browser){
    check(visible(q('.film-browser-origin')),'origem da calculadora coberta');
   }else if(!panorama){
    const target=q('[data-film="'+at+'"]'),ring=q('.film-ring');
    const b=rect(target),r=rect(ring);
    check(!ring.hidden&&visible(target)&&visible(ring)&&b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1,
     'alvo '+[b.x,b.y,b.width,b.height].map(Math.round)+' nota '+[box.x,box.y,box.width,box.height].map(Math.round));
   }
   const text=sel=>q(sel)?.textContent.trim(),labels=sel=>all(sel).map(el=>el.textContent.trim()).join('|');
   const account=q('.model-grid [aria-label="Conta"]'),model=q('.model-grid [aria-label="Modelo"]');
   const provider=q('select[aria-label="Provedor"]');
   if(['alias','login','claude','router'].includes(frame)){
    check(labels('[aria-label="Provedor"] option')==='OpenAI|OpenRouter|Claude','opções de cadastro');
    check(provider?.value===({claude:'anthropic',router:'openrouter'}[frame]||'openai'),'provedor selecionado');
    check(labels('#rr-content .rr-grid button')==='Conectar conta|Cancelar','ações do formulário');
    const alias=q('[aria-label="Nome para identificar a conta"]'),warning=q('#rr-content > .rr-minor');
    const secret=q('input[type=password]');
    if(frame==='claude'||frame==='router'){
     const claude=frame==='claude';
     check(secret?.id===(claude?'rs-anthropic-key':'rs-openrouter-key')&&!secret.value&&secret.autocomplete==='off'&&
      secret.dataset.private==='true'&&/fictício/.test(alias.value),'chave vazia e identificação fictícia');
     check(visible(warning)&&warning.textContent===(claude?'Usa a cota da API da Anthropic e pode gerar cobrança. Não usa a assinatura Claude.':
      'Cobrança separada pelo OpenRouter · modelos gratuitos e pagos'),'aviso visível');
     check(rect(provider).bottom<=rect(warning).top&&rect(warning).bottom<=rect(alias).top&&rect(alias).bottom<=rect(secret).top,'ordem do formulário');
     check(visible(provider),'provedor coberto');
     if(innerWidth>=730&&innerHeight>=590)check([alias,secret].every(visible),'campos de cadastro cobertos');
    }else check(!secret&&/ChatGPT no Codex/.test(warning.textContent)&&(frame!=='login'||alias.value==='Conta fictícia'),'login Codex');
   }
   if(frame==='connected')check(text('.account-title strong')==='OpenAI · Conta fictícia'&&text('.account-status[data-phase=connected]')==='Conectada','conta vinculada');
   if(frame==='assistants'){
    check(labels('.assistant-models strong')==='Sugestões de resposta|Interpretação de perguntas'&&
     labels('.assistant-models button')==='Configurar|Configurar'&&labels('.assistant-models .account-title span')==='Usar o modelo da tarefa|Usar o modelo da tarefa','preferências');
    check(labels('.account-section h3')==='IA do ReversaShip|GitHub'&&!account,'seções das contas');
   }
   if(['google','ollama','model'].includes(frame)){
    check(text('.model-picker h3')==='Modelo do projeto'&&text('#rs-nav [aria-current]')==='Casa de máquinas','lugar da seleção');
    check(labels('.model-grid label span')==='Conta|Modelo|Nível de raciocínio|Velocidade|Aprovações de operações','campos do projeto');
    check(labels('.model-grid [aria-label="Conta"] option')==='Escolha uma conta|OpenAI · Conta fictícia|Claude · Claude fictício|OpenRouter · Roteador fictício|Google · Conta gerida pelo Antigravity|Ollama · Neste computador','contas do projeto');
    const google=frame==='google',local=frame==='ollama',review=q('.model-grid [aria-label="Aprovações de operações"]');
    check(account.value===(google?'antigravity-personal':local?'ollama-local':'ficticia')&&model.value===(google?'gemini-4-neon':local?'lab:7b':'modelo-ficticio'),'seleção exata');
    check(rect(account).bottom<rect(model).top&&Math.abs(rect(account).width-rect(model).width)<1,'grade de modelos');
    if(at===2)check(visible(account)&&visible(model),'conta e modelo devem aparecer juntos');
    check(review.disabled===(google||local)&&review.value===(google||local?'user':'auto_review'),'aprovações');
    check(labels('.film-modal .cm-model-actions button:not([hidden])')===(google?'':'Vincular conta de IA|')+'Recarregar modelos|Salvar','ações do modelo');
    if(google)check([...model.options].slice(1).every(o=>o.textContent.endsWith(' · '+o.value))&&/Antigravity gerencia/.test(text('.film-modal .cm-model-current')),'nome e ID do catálogo');
    if(local)check(/64K/.test(text('.model-grid'))&&/sem download automático/.test(text('.film-modal .cm-model-current')),'modelo instalado');
   }
   if(frame==='offer'){
    check(q('.shell-main').firstElementChild===q('#rs-app-update')&&visible(q('#rs-app-update'))&&
     text('#rs-app-update span')==='ReversaShip 0.2.3 · Atualização disponível'&&labels('#rs-app-update button')==='Ver novidades|Atualizar|Depois','oferta simulada do app');
   }else check(!q('#rs-app-update:not([hidden])'),'oferta fora da cena');
   const hint=text('.film-note p');
   if(frame==='project'&&at===10){
    check(labels('#rr-content .task-row strong')==='Criar um projeto novo|Abrir projeto existente|Importar do GitHub|Varredura de projetos','opções de Iniciar projeto');
    check(/Iniciar projeto → Importar do GitHub.*conta.*URL.*Clonar e abrir.*Fazer fork e clonar.*separada/.test(hint),'importação e fork');
   }
   if(frame==='github')check(text('#rs-project-github')===label&&/raiz Git.*branch.*remoto.*Vincular repositório existente.*não envia/.test(hint),'inspeção e vínculo');
   if(frame==='github-empty'||frame==='github-done'){
    check(labels('.github-dialog section:first-of-type .gh-detail small')==='Raiz Git|Branch|origin · fetch|origin · push'&&
     text('.github-dialog .gh-publication button')==='Vincular repositório existente','resumo Git e vínculo');
    const target=q('[data-film="'+at+'"]');
    check(frame==='github-empty'?target.matches('select[aria-label="Conta GitHub"]'):
     target.textContent==='Salvar'&&/Primeiro envio privado.*separado/.test(hint),'escolha da conta sem envio');
   }
   if(frame==='work'&&label==='Trabalho')check(/perguntas e resultados.*Interrompida.*ponto salvo.*Retomar trabalho/.test(hint),'retomada em Trabalho');
   if(frame==='waiting')check(/avisos via MCP.*opcionais.*cliente compatível.*inscrever nesta tarefa/.test(hint),'avisos por inscrição');
   if(frame==='create')check(q('.edit-consent input[type=checkbox]')?.checked&&text('#rr-actions button')==='Criar projeto'&&
    rect(q('.edit-consent')).bottom<rect(q('#rr-actions')).top,'edição inicial');
   if(frame==='open')check(!q('.edit-consent')&&text('#rr-actions button')==='Abrir projeto'&&/Sem uma regra de edição/.test(text('#rr-intro')),'pasta existente');
   if(q('.film-modal[aria-label="Ambiente e produção"]'))check(/Espaço no PCEdição de código · Somente caminhos escolhidosPermissão de edição/.test(text('.film-modal')),'escopo preservado');
   if(frame==='permission')check(q('.edit-dialog select')?.value==='limited'&&q('.edit-dialog textarea')?.value==='app.js\ntest/**'&&
    text('.edit-dialog .rr-primary')==='Salvar permissão','configuração existente');
   if(frame==='docs')check(q('.pace-option input:checked')?.value==='auto'&&q('[aria-label="Tipo de documentação"]')?.value==='standard','configuração da documentação');
   if(frame==='pending')check(text('.sdd-meta strong')==='Completa'&&q('.sdd-tools input[type=search]')&&/Regras de cálculo/.test(text('.sdd-start'))&&
    text('#rr-actions button')==='Preparar site da documentação'&&text('#rr-content > details summary')==='Onde está salvo','navegador de documentos');
   if(['enter-feature','enter-bug','configure-feature','configure-bug','deploy-entry'].includes(frame))
    check(!q('.gate-hint')&&!/O pedido fica guardado/.test(scene.textContent),'bloqueio depois da revisão');
   if(frame==='deploy-pick')check(/conector compatível/.test(text('[aria-label="Deploy local"] small')),'descrição local');
   if(frame==='deploy-new')check(q('[aria-label="Como atualizar"]')?.value==='automatic'&&text('option[value=project]')==='Com executor na pasta do projeto','executor na pasta');
   if(frame==='managed-confirm')check(text('.update-action button')==='Confirmar atualização'&&q('[data-step=stage][aria-current=step]'),'confirmação do servidor');
   if(frame==='managed-result')check(text('.update-summary strong')==='Atualização verificada'&&!q('.update-action .rr-primary'),'entrega final');
   return {errors,kind:q('.film-browser')?.dataset.kind};
  },i);
  async function inspectReplay(factor){
   wc.setZoomFactor(factor);await delay(180);
   a(await open());
   const errors=[],frames=await act(()=>window.reversaFilm.tape.map(s=>s.frame));
   a.equal(frames.length,84,'passos da calculadora');
   for(const name of ['alias','login','connected','claude','router','assistants','offer','project','create','open','permission','github','github-empty','github-done','work','waiting','google','ollama','model','pending','deploy-new','managed-result'])
    a(frames.includes(name),'cena ausente: '+name);
   for(let i=0;i<frames.length;i++){
    await delay(45);
    let step;
    try{step=await inspectStep(i)}
    catch(error){throw Error('Falha ao inspecionar '+frames[i]+' ('+i+')',{cause:error})}
    errors.push(...step.errors);
    const {kind}=step;
    if(kind){
     const result=await act(async()=>{
      const root=document.querySelector('#rs-film').shadowRoot;
      const popup=root.querySelector('.film-browser');
      const start=performance.now();
      while(popup.dataset.phase!=='verified'&&performance.now()-start<12000)await new Promise(resolve=>setTimeout(resolve,50));
      const b=popup.getBoundingClientRect(),note=root.querySelector('.film-note').getBoundingClientRect();
      return {phase:popup.dataset.phase,value:popup.querySelector('#display').value,
       visible:b.width>0&&b.width<innerWidth&&b.top>=0&&b.left>=0&&b.right<=innerWidth&&(b.bottom<=note.top||b.right<=note.left)};
     });
     a.deepEqual(result,{phase:'verified',value:({bug:'6',local:'5',percentage:'20',remote:'5'})[kind],visible:true},kind+' a '+factor*100+'%');
    }
    await act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-note footer button:last-child').click());
   }
   a((await state()).complete);
   await key('Escape',27);
   a.deepEqual(errors,[],'replay a '+factor*100+'%');
  }
  await inspectReplay(1);
  await inspectReplay(2);
  wc.setZoomFactor(1);await delay(180);a(await open());
  const first=await state();
  const flow=()=>act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot,q=s=>r.querySelector(s);
   const scene=q('.film-scene'),note=q('.film-note').getBoundingClientRect();
   const cards=Array.from(r.querySelectorAll('[data-film-mark]'));
   const shown=cards.every(card=>{const x=card.getBoundingClientRect();return x.top>=0&&x.bottom<=innerHeight&&
    !(x.bottom>note.top&&x.top<note.bottom&&x.right>note.left&&x.left<note.right)});
   return {phase:scene.dataset.panorama,marked:cards.length,shown,full:scene.clientHeight===innerHeight,
    action:q('.film-note footer button:last-child').textContent};
  });
  const compareSizes=async(native,label)=>{
   const shared=(await cardSizes()).filter(([key])=>native.has(key));a(shared.length>=5,label);
   for(const [key,size] of shared)a.deepEqual(size,native.get(key),label+' · '+key);
  };
  const jumpToFlows=()=>act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot;
   for(const item of window.reversaFilm.tape){
    if(item.panorama==='main')break;
    r.querySelector('.film-note footer button:last-child').click();
   }
  });
  await jumpToFlows();
  const main=await flow();
  a(main.phase==='main'&&main.marked>0&&main.marked<8&&main.shown&&main.full,'only fully visible rows receive outlines; the native viewport stays full-size');
  a.equal(main.action,'Próximo');
  await compareSizes(nativeMain,'native flow dimensions');
  await act(()=>{window.tourShelf=document.querySelector('#rs-film').shadowRoot.querySelector('.shell-main')});
  const wasMoving=await act(()=>!!document.querySelector('#rs-film').shadowRoot.querySelector('.film-cursor').getAnimations().length);
  a(wasMoving,'the persistent cursor is animated when the main flows arrive');
  await key('ArrowRight',39);
  a.deepEqual(await flow(),{phase:'open',marked:0,shown:true,full:true,action:'Abrir Mais fluxos'});
  await delay(480);
  a((await state()).ring,'a rolagem nativa revela o controle Mais fluxos antes do clique');
  await act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-ring').click());
  const extra=await flow();
  a(extra.phase==='extra'&&extra.marked>0&&extra.marked<5&&extra.shown&&extra.full,'additional routes retain native full-size layout');
  a.equal(extra.action,'Próximo');
  await compareSizes(nativeExtra,'native additional flow dimensions');
  a(await act(()=>{const same=window.tourShelf===document.querySelector('#rs-film').shadowRoot.querySelector('.shell-main');delete window.tourShelf;return same}),'the same native-sized shell remains mounted when the tutorial operates Mais fluxos');
  await key('ArrowLeft',37);
  a.equal((await flow()).phase,'open');
  await key('Escape',27);
  a(await open());
  const {final,recorded}=await act(()=>{
   const q=s=>document.querySelector('#rs-film').shadowRoot.querySelector(s);
   const recorded=[],tape=window.reversaFilm.tape;
   for(const [i,item] of tape.entries()){
    if(['machine','machineAnalysis','machineReview'].includes(item.frame)){
     const plot=q('.cm-plot'),tiles=Array.from(plot.querySelectorAll('.cm-node'));
     const active=tiles.find(tile=>tile.dataset.state==='live'),ring=q('.film-ring');
     const tile=active.getBoundingClientRect(),spot=ring.getBoundingClientRect();
     recorded.push({roles:tiles.map(tile=>tile.querySelector('strong').textContent),active:active?.querySelector('strong').textContent,
      statuses:tiles.map(tile=>tile.querySelector('small').textContent),wires:plot.querySelectorAll('.cm-link').length,
      painted:tile.height>0&&tile.width>0,gold:tile.left>=spot.left&&tile.right<=spot.right&&tile.top>=spot.top&&tile.bottom<=spot.bottom,
      inert:plot.closest('#rr-sessions').inert});
    }
    if(i<tape.length-1)q('.film-note footer button:last-child').click();
   }
   const final=q('.film-note h2').textContent;
   q('.film-note footer button:last-child').click();
   return {final,recorded};
  });
  const roles=['Scout','Arqueólogo','Detetive','Arquiteto','Redator','Design System','Revisor'];
  a.deepEqual(recorded,[2,4,7].map(n=>({roles:roles.slice(0,n),active:roles[n-1],statuses:[...Array(n-1).fill('Concluído'),'Trabalhando'],
   wires:n-1,painted:true,gold:true,inert:true})),'native circuit tiles, recorded states and golden spotlight per fictional scene');
  a((await state()).complete);
  await key('ArrowLeft',37);
  const returned=await state();
  a(!returned.complete&&returned.scene>0&&returned.ring,'ArrowLeft from completion must restore the final scene');
  a.equal(returned.label,final);
  await key('ArrowRight',39);
  a((await state()).complete);
  await act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-done button').click());
  a.deepEqual(await state(),{active:'rs-tutorial',inert:false,open:false,complete:false,scene:0,label:undefined,ring:false});
  a(await open());a.equal((await state()).label,first.label);
  await act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-note footer button:first-child').click());
  a.equal((await state()).active,'rs-tutorial');a(!(await state()).open);

  const browserState=()=>act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot, b=r.querySelector('.film-browser');
   if(!b)return null;
   const pane=b.getBoundingClientRect(),scene=r.querySelector('.film-scene').getBoundingClientRect();
   const origin=r.querySelector('#rr-sessions .film-browser-origin');
   const motion=b.getAnimations().find(a=>a.effect?.getKeyframes().some(frame=>frame.scale==='0.14'));
   return {phase:b.dataset.phase,kind:b.dataset.kind,address:b.querySelector('.film-browser-address').textContent,
    origin:origin?.textContent.trim(),originShown:!!origin?.getClientRects().length,
    startsFromButton:motion?motion.effect.getKeyframes()[0].translate!=='0px':false,
    display:b.querySelector('#display').value,proof:b.querySelector('.film-browser-footer strong').textContent,
    backdrop:!!r.querySelector('.film-scene #rr-sessions'),inside:pane.width<scene.width&&pane.height<scene.height&&pane.left>=scene.left&&pane.right<=scene.right};
  });
  const jumpToBrowser=kind=>act(kind=>{
   const r=document.querySelector('#rs-film').shadowRoot,n=r.querySelector('.film-note footer button:last-child');
   for(const [i,step] of window.reversaFilm.tape.entries()){
    if(step.browser===kind)break;
    const finishedAnswer=window.reversaFilm.tape[i+1]?.browser===kind&&kind==='percentage';
    if(finishedAnswer){
     const old=r.querySelector('.film-scene #rr-sessions'),answer=old.querySelector('#rr-actions [data-film="16"]');
     const text=answer.textContent;n.click();
     return {kept:old===r.querySelector('.film-scene #rr-sessions'),text,after:answer.textContent};
    }
    n.click();
   }
  },kind);
  const cases=[
   ['bug','127.0.0.1:3000','6',/esperado 5/,['2','3']],
   ['local','127.0.0.1:3000','5',/2 \+ 3 = 5/,['2','3']],
   ['percentage','127.0.0.1:3000','20',/200 × 10% = 20/,['200','10']],
   ['remote','calculadora.example','5',/2 \+ 3 = 5/,['2','3']]
  ];
  win.setContentSize(1180,680);await delay(180);
  for(const [kind,address,expected,proof,operands] of cases){
   a(await open());
   const handoff=await jumpToBrowser(kind);
   if(kind==='percentage')a.deepEqual(handoff,{kept:true,text:'Enviar resposta',after:'Resposta enviada'});
   const stages=new Set(),results=new Set();let grewFromButton=false;
   for(let i=0;i<220;i++){
    const state=await browserState();
    a(state?.backdrop&&state.kind===kind&&state.originShown&&state.origin==='Abrir calculadora');
    if(state.phase!=='opening')a(state.inside,'fictional browser is a compact popup above the recorded native screen');
    grewFromButton ||= state.startsFromButton;
    stages.add(state.phase);
    if(state.phase==='calculating')results.add(state.display);
    if(state.phase==='verified'){a.equal(state.address,address);a.equal(state.display,expected);a.match(state.proof,proof);break}
    await delay(36);
   }
   for(const p of ['launch','opening','typing','loading','calculating','verified'])a(stages.has(p),kind+' '+p);
   a(grewFromButton,kind+' expands from the labelled native-scene button');
   a(operands.every(n=>results.has(n)),kind+' clicks operands in sequence');
   await key('ArrowLeft',37);
   a.equal(await browserState(),null,'leaving a browser scene removes the popup');
   await key('ArrowRight',39);
   a.equal((await browserState()).phase,'launch','returning replays from its labelled launcher');
   await act(()=>{const r=document.querySelector('#rs-film').shadowRoot;window.discardedTourPopup=r.querySelector('.film-browser')});
   await key('ArrowLeft',37);
   await delay(420);
   a.equal(await act(()=>{const phase=window.discardedTourPopup.dataset.phase;delete window.discardedTourPopup;return phase}),'launch','leaving cancels the pending replay');
   await key('Escape',27);
  }
  await wc.debugger.sendCommand('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  win.setContentSize(398,711);await delay(180);

  a(await open());
  await jumpToFlows();
  a.equal((await flow()).phase,'main');
  a.equal(await act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-cursor').getAnimations({subtree:true}).length),0,
   'the overview honors reduced motion without animating the simulated cursor');
  await key('Escape',27);
  for(const [kind,address,expected,proof] of cases){
   a(await open());await jumpToBrowser(kind);
   const state=await browserState();
   a(state?.inside&&state.backdrop,kind+' stays framed over the app on a compact viewport');
   a.equal(state.phase,'verified');a.equal(state.address,address);a.equal(state.display,expected);a.match(state.proof,proof);
   await key('Escape',27);
  }
  win.setContentSize(730,590);await delay(180);
  await wc.debugger.sendCommand('Emulation.setEmulatedMedia',{features:[]});
  wc.setZoomFactor(2);await delay(150);a(await open());
  await act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot;
   const next=r.querySelector('.film-note footer button:last-child');
   for(const step of window.reversaFilm.tape){
    if(step.panorama==='main')break;
    next.click();
   }
  });
  const scroll=()=>act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-scene').scrollTop);
  const before=await scroll();
  await key('PageDown',34);
  a((await scroll())>before,'the original-sized cards scroll from the keyboard');
  await key('Escape',27);
  a(await open());
  const zoom=await act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot,q=s=>r.querySelector(s),n=window.reversaFilm.tape.length;
   const invalid=[],positions=[],clippedCards=[];let scrollable=-1;
   const totals=Object.groupBy(window.reversaFilm.tape,item=>item.group),seen={};
   for(let i=0;i<n;i++){
    const desc=q('.film-note>div');
    const group=window.reversaFilm.tape[i].group;
    seen[group]=(seen[group]||0)+1;
    const pos=q('.film-position');
    if(!pos||pos.getBoundingClientRect().height<=0||pos.textContent.match(/\d+/g)?.map(Number).join('/')!==[seen[group],totals[group].length].join('/'))positions.push(i);
    if(desc.scrollHeight>desc.clientHeight+4&&scrollable<0)scrollable=i;
    for(const el of [q('.film-note'),...r.querySelectorAll('.film-note button')]){
     const b=el.getBoundingClientRect();
     if(b.top<0||b.left<0||b.bottom>innerHeight+1||b.right>innerWidth+1)invalid.push(i);
    }
    const scene=q('.film-scene');
    for(const card of r.querySelectorAll('[data-film-mark]')){
     const b=card.getBoundingClientRect(),note=q('.film-note').getBoundingClientRect();
     const covered=Math.min(note.right,b.right)>Math.max(note.left,b.left)&&Math.min(note.bottom,b.bottom)>Math.max(note.top,b.top);
     if(!b.height||covered||b.top<0||b.left<0||b.bottom>scene.clientHeight+1||b.right>innerWidth+1)clippedCards.push({name:card.getAttribute('aria-label'),i,covered,top:b.top,bottom:b.bottom});
    }
    q('.film-note footer button:last-child').click();
   }
   q('.film-done button').click();
   return {invalid,positions,clippedCards,scrollable,n};
  });
  a.deepEqual(zoom.clippedCards,[],'only visible cards receive highlights at 200%');
  a.deepEqual(zoom.positions,[],'each visible position reflects its true chapter position');
  a.deepEqual(zoom.invalid,[],'all tutorial controls visible at 200% zoom');
  a(zoom.scrollable>=0,'test must exercise actual description overflow');
  a(await open());
  await act(i=>{const r=document.querySelector('#rs-film').shadowRoot;while(i-->0)r.querySelector('.film-note footer button:last-child').click()},zoom.scrollable);
  const read=()=>act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot,d=r.querySelector('.film-note>div');
   return {active:r.activeElement===d,top:d.scrollTop};
  });
  for(let i=0;i<5&&!(await read()).active;i++)await key('Tab',9);
  a((await read()).active,'scrollable description reachable using Tab');
  await key('End',35);
  await delay(160);a((await read()).top>0,'description scrolls via keyboard');
  await key('Escape',27);a(!(await state()).open);
  a(['rs-tutorial','rs-mobile-nav'].includes((await state()).active),'focus restored to the launcher or its visible mobile menu');a.equal(BrowserWindow.getAllWindows().length,1);a.deepEqual(requests,[]);
  console.log('Tutorial: '+zoom.n+' passos a 100% e 200%, com conteúdo, geometria, calculadora, conclusão, volta, pulo, replay e teclado, sem rede.');
 }finally{win.destroy()}
}
app.whenReady().then(run).then(()=>app.exit(0),err=>{console.error(err);app.exit(1)});
app.on('will-quit',()=>{try{f.rmSync(profile,{recursive:true,force:true})}catch{}});
