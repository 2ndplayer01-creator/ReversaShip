// An offline route in the main window. No bridge to the desktop or live workspace.
(() => {
 'use strict';
 const {groups,tape,parts,chunks,draft}=window.reversaFilm;
 const launch=document.getElementById('rs-tutorial');
 const app=document.getElementById('rr-sessions');
 const chapterSizes=tape.reduce((sizes,{group})=>{sizes[group]=(sizes[group]||0)+1;return sizes},[]);
 const chapterSeen=[];
 const chapterPositions=tape.map(({group})=>{chapterSeen[group]=(chapterSeen[group]||0)+1;return chapterSeen[group]});
 const clamp=(value,min,max)=>Math.max(min,Math.min(value,max));
 const recordedAgents=[
  ['reversa-scout','Scout'],['reversa-archaeologist','Arqueólogo'],['reversa-detective','Detetive'],
  ['reversa-architect','Arquiteto'],['reversa-writer','Redator'],['reversa-design-system','Design System'],['reversa-reviewer','Revisor']
 ];
 const replayCounts={machine:2,machineAnalysis:4,machineReview:7};
 function replayMachine(scene,frame){
  const board=scene.querySelector('[data-film-machine]');
  if(!board)return null;
  // One agent active at a time, in the order from the recorded example.
  const count=replayCounts[frame];
  const events=recordedAgents.slice(0,count).map(([agent],i)=>({
   agent,level:i,from:i?[i-1]:[],state:i===count-1?'live':'done',status:i===count-1?'Trabalhando':'Concluído'
  }));
  const graph=window.reversaMachineCircuit.create(board,events,{name:id=>recordedAgents.find(a=>a[0]===id)[1]});
  graph.update(events);
  const [,agent]=recordedAgents[count-1];
  graph.node(count-1).dataset.film='19';
  const room=board.closest('.cm'),log=room.querySelector('.cm-log'),row=log.querySelector('.cm-list li');
  const cue=document.createElement('p');cue.className='cm-cue';cue.textContent='Em atividade agora · '+agent;
  log.querySelector('.cm-list').before(cue);
  const step=document.createElement('div');step.className='cm-event cm-summary';
  const title=document.createElement('strong');title.textContent={
   machine:'Examinar o código existente',machineAnalysis:'Organizar a arquitetura',machineReview:'Conferir a documentação'
  }[frame];
  const meta=document.createElement('span');meta.className='cm-meta';meta.textContent=agent+' · Trabalhando';
  step.append(title,meta);row.classList.remove('rr-minor');row.dataset.state='live';row.replaceChildren(step);
  log.querySelector('.cm-task small').textContent='Em andamento · '+(count-1)+(count===2?' etapa concluída':' etapas concluídas');
  room.querySelector('.cm-board .cm-foot span').textContent='1 agente trabalhando';
  return graph;
 }

 function replayDocumentation(scene){
  const parent=scene.querySelector('#rr-content');
  if(!parent)return;
  const old=parent.querySelector('.sdd-nav'),legacy=parent.querySelector('.film-doc-evidence');
  old?.remove();legacy?.remove();
  const docs={
   'README.md':'# Guia da Calculadora\n\n## Comece aqui\n- [Regras de cálculo](calculo/requirements.md)\n- [Arquitetura](architecture.md)\n- [Relatório de confiança](confidence-report.md)',
   'calculo/requirements.md':'# Regras de cálculo\n\n## Regra da soma\n2 + 3 deve retornar 5. O teste do exemplo retornou 6.',
   'calculo/design.md':'# Desenho do cálculo\n\nA operação selecionada deve aplicar somente a regra correspondente.',
   'calculo/tasks.md':'# Tarefas do cálculo\n\nInvestigar a soma e conferir o resultado com 2 + 3.',
   'architecture.md':'# Arquitetura\n\nA interface recebe os números; o cálculo aplica a operação selecionada.',
   'confidence-report.md':'# Relatório de confiança\n\nA soma retornou 6 no teste. As outras operações ficaram fora dessa revisão.'
  };
  const project={path:'C:\\Projetos\\Calculadora de exemplo',docs};
  const markdown=window.markdownit?.({html:false}).disable('image');
  window.reversaDocuments.navigation(parent,project,{level:'completo',complete:true},markdown,()=>{});
  parent.prepend(parent.querySelector('.sdd-nav'));
  const title=scene.querySelector('#rr-intro');title.textContent='6 documentos gerados e revisados nesta demonstração.';
 }

 function start(){
  if(app.inert||document.getElementById('rs-film')||app.querySelector('dialog[open]'))return;
  const priorFocus=app.contains(document.activeElement)?document.activeElement:null;
  const host=document.createElement('section');
  host.id='rs-film';
  host.setAttribute('role','dialog');
  host.setAttribute('aria-modal','true');
  host.setAttribute('aria-label','Tutorial do ReversaShip');
  const screen=host.attachShadow({mode:'open'});
  // Inherit only the installed visual rules. Isolate all IDs, forms and icons.
  const sheet=new CSSStyleSheet();
  const css=[...document.styleSheets].filter(s=>/\/(styles|tour|tour-browser)\.css$/.test(s.href||''));
  sheet.replaceSync(css.map(s=>[...s.cssRules].map(rule=>rule.cssText).join('\n')).join('\n'));
  screen.adoptedStyleSheets=[sheet];
  screen.innerHTML='<div class="film-scene" aria-hidden="true"></div>'+
   '<button class="film-ring" type="button" tabindex="-1"></button>'+
   '<section class="film-note"><header><div><strong></strong><small class="film-position"></small></div><button type="button" aria-label="Fechar tutorial" title="Fechar (Esc)">×</button></header>'+
   '<div role="region" aria-label="Descrição do passo" aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>'+
   '<footer><button type="button">Pular tutorial</button><button type="button">Voltar</button><button type="button">Próximo</button></footer></section>'+
   '<div class="film-cursor" aria-hidden="true"><span></span><svg viewBox="0 0 26 32"><path d="M2 2 23 16 14 18 19 28 14 30 9 20 3 26Z"/></svg></div>'+
   '<section class="film-done" hidden><strong></strong><h2>Você completou o tutorial</h2><p></p><button type="button">Ir ao aplicativo</button></section>';
  const get=s=>screen.querySelector(s);
  const scene=get('.film-scene'),ring=get('.film-ring'),box=get('.film-note'),cursor=get('.film-cursor'),end=get('.film-done');
  const [exit,skip,back,next]=box.querySelectorAll('button');
  const description=box.querySelector(':scope > div');
  const isScrollable=()=>description.scrollHeight>description.clientHeight;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,last='',target,marked=[],oldPoint=null,stopped=false,graph=null,browser=null;
  const stopMotion=()=>{for(const a of cursor.getAnimations({subtree:true}))a.cancel()};
  function leave(){
   if(stopped)return;
   stopped=true;
   stopMotion();
   window.removeEventListener('resize',layout);
   window.removeEventListener('keydown',keys,true);
   reduced.removeEventListener('change',motionPreference);
   graph?.dispose();
   browser?.dispose();
   host.remove();
   app.inert=false;
   const returnTo=[priorFocus,launch.closest('details')?.querySelector('summary'),app.querySelector('#rs-mobile-nav')].find(el=>el?.isConnected&&el.getClientRects().length);
   returnTo?.focus({preventScroll:true});
  }
  function keys(event){
   if(stopped)return;
   event.stopImmediatePropagation();
   if(event.key==='Escape'){event.preventDefault();leave();return}
   if(event.key==='Tab'){
    event.preventDefault();
    const stops=end.hidden?[exit,...(isScrollable()?[description]:[]),skip,back,next].filter(b=>!b.disabled):[end.querySelector('button')];
    const i=stops.indexOf(screen.activeElement);
    const destination=i<0?(event.shiftKey?stops.length-1:0):(i+(event.shiftKey?-1:1)+stops.length)%stops.length;
    stops[destination].focus({preventScroll:true});
   }else if(marked.length&&['PageDown','PageUp'].includes(event.key)&&screen.activeElement!==description){
    event.preventDefault();
    scene.scrollBy({top:scene.clientHeight*.75*(event.key==='PageDown'?1:-1)});
   }else if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();
    if(!event.repeat)go(index+(event.key==='ArrowRight'?1:-1));
   }
  }
  function point(x,y,play){
   const final='translate3d('+x+'px,'+y+'px,0)';
   const previous=oldPoint||'translate3d('+Math.floor(innerWidth*.45)+'px,'+Math.floor(innerHeight*.52)+'px,0)';
   stopMotion();cursor.style.transform=final;
   const duration=reduced.matches||!play?0:390;
   if(duration)cursor.animate([{transform:previous},{transform:final}],{duration,easing:'cubic-bezier(.2,.8,.25,1)'});
   if(play)cursor.lastElementChild.animate(reduced.matches?
    [{opacity:1},{opacity:.55},{opacity:1}]:
    [{scale:1},{scale:.76},{scale:1}],{duration:235,delay:duration});
   if(play)cursor.firstElementChild.animate(reduced.matches?[{opacity:0},{opacity:1},{opacity:0}]:
    [{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.27},{opacity:0,transform:'scale(1)'}],
    {duration:reduced.matches?260:410,delay:duration});
   oldPoint=final;
  }
  function motionPreference(event){
   if(reduced.matches)browser?.finish();
   layout(event);
  }
  function layoutBrowser(){
   const area=target.closest('.film-browser-stage');
   const W=host.clientWidth,H=host.clientHeight,pad=12;
   ring.hidden=false;cursor.hidden=true;
   box.style.removeProperty('--height');
   const w=box.offsetWidth,h=box.offsetHeight;
   if(W>=w+460){
    Object.assign(area.style,{inset:'0 '+(w+32)+'px 0 0'});
    Object.assign(box.style,{left:(W-w-pad)+'px',top:Math.max(pad,(H-h)/2)+'px'});
   }else{
    if(h>H*.48)box.style.setProperty('--height',Math.floor(H*.48)+'px');
    const top=H-box.offsetHeight-pad;
    Object.assign(area.style,{inset:'0 0 '+(H-top+6)+'px 0'});
    Object.assign(box.style,{left:Math.round((W-w)/2)+'px',top:top+'px'});
   }
   box.dataset.edge='pinned';
   description.tabIndex=isScrollable()?0:-1;
   area.style.setProperty('--browser-scale',Math.min(1,Math.max(.3,(area.clientHeight-16)/target.offsetHeight)));
   const b=target.getBoundingClientRect(),v=area.getBoundingClientRect();
   const left=Math.max(v.left,b.left),right=Math.min(v.right,b.right),top=Math.max(v.top,b.top),bottom=Math.min(v.bottom,b.bottom);
   Object.assign(ring.style,{left:(left-3)+'px',top:(top-3)+'px',width:(right-left+6)+'px',height:(bottom-top+6)+'px'});
  }
  function layout(event){
   if(stopped||!target||!end.hidden)return;
   const play=!event;
   if(browser){layoutBrowser();return}
   if(marked.length){layoutGroup(event);return}
   target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   const rects=(marked.length?marked:[target]).map(node=>node.getBoundingClientRect());
   const r={left:Math.min(...rects.map(rect=>rect.left)),top:Math.min(...rects.map(rect=>rect.top)),
    right:Math.max(...rects.map(rect=>rect.right)),bottom:Math.max(...rects.map(rect=>rect.bottom))};
   const W=host.clientWidth,H=host.clientHeight;
   const l=Math.max(5,r.left),t=Math.max(5,r.top),b=Math.min(H-5,r.bottom),right=Math.min(W-5,r.right);
   if(l>=right||t>=b){fail();return}
   Object.assign(ring.style,{left:(l-4)+'px',top:(t-4)+'px',width:(right-l+8)+'px',height:(b-t+8)+'px'});
   box.style.removeProperty('--height');
   const w=box.offsetWidth,h=box.offsetHeight,gap=20,pad=12,cx=(l+right)/2,cy=(t+b)/2;
   let x=clamp(cx-w/2,pad,W-w-pad),y=clamp(cy-h/2,pad,H-h-pad),edge;
   if(W-right>=gap+w+pad){x=right+gap;edge='left'}
   else if(l>=gap+w+pad){x=l-gap-w;edge='right'}
   else{
    const down=H-b>=h+gap+pad||H-b>=t;
    const available=(down?H-b:t)-gap-pad;
    if(available<Math.min(h,140)){
     // Keep controls reachable when a narrow viewport cannot fit the note beside the target.
     // The cursor still points to the target; Next remains usable if the note covers the ring.
     y=cy<H/2?H-h-pad:pad;edge='pinned';
    }else{
     if(available<h)box.style.setProperty('--height',available+'px');
     y=down?b+gap:t-gap-box.offsetHeight;edge=down?'top':'bottom';
    }
   }
   box.style.left=x+'px';box.style.top=y+'px';box.dataset.edge=edge;
   description.tabIndex=isScrollable()?0:-1;
   const side=edge==='left'||edge==='right';
   box.style.setProperty('--tip',(side?clamp(cy-y,18,box.offsetHeight-18):clamp(cx-x,18,w-18))+'px');
   const px=l+Math.min(right-l-6,Math.max(8,(right-l)*.82));
   const py=b-Math.min(8,(b-t)/4);
   point(Math.round(px)-2,Math.round(py)-2,play);
  }
  function layoutGroup(event){
   const W=host.clientWidth,H=host.clientHeight,pad=12,gap=14;
   if(event?.type!=='scroll'){
    scene.style.bottom='0px';
    box.style.removeProperty('--height');
    const h=box.offsetHeight,w=box.offsetWidth;
    const rects=marked.map(node=>node.getBoundingClientRect());
    const extent=rects.at(-1).bottom-rects[0].top;
    const start=Math.max(0,scene.scrollTop+rects[0].top-pad);
    const split=extent+gap+h+pad>H;
    if(split)scene.style.bottom=(h+8)+'px';
    scene.scrollTop=start;
    const b=Math.min(scene.clientHeight,marked.at(-1).getBoundingClientRect().bottom);
    box.style.left=clamp((W-w)/2,pad,W-w-pad)+'px';
    box.style.top=(split?H-h-4:Math.min(H-h-pad,Math.max(pad,b+gap)))+'px';
    box.dataset.edge='pinned';
    description.tabIndex=isScrollable()?0:-1;
   }
   const shown=marked.map(node=>node.getBoundingClientRect()).filter(r=>r.bottom>4&&r.top<scene.clientHeight-4);
   ring.hidden=!shown.length;cursor.hidden=!shown.length;
   if(!shown.length)return;
   const l=Math.max(5,Math.min(...shown.map(r=>r.left))),t=Math.max(5,shown[0].top);
   const r=Math.min(W-5,Math.max(...shown.map(r=>r.right))),b=Math.min(scene.clientHeight-5,shown.at(-1).bottom);
   Object.assign(ring.style,{left:(l-4)+'px',top:(t-4)+'px',width:(r-l+8)+'px',height:(b-t+8)+'px'});
   point(Math.round(l+(r-l)*.82)-2,Math.round(b)-8,!event);
  }
  function fail(){
   stopMotion();target=null;marked=marked.filter(Boolean);
   ring.hidden=cursor.hidden=true;
   box.style.cssText='top:50%;left:50%;transform:translate(-50%,-50%)';
   box.querySelector('h2').textContent='Cena indisponível';
   box.querySelector('p').textContent='Este passo não pôde ser exibido. Feche o tutorial e abra de novo em Ajuda.';
   back.disabled=next.disabled=true;
   skip.focus({preventScroll:true});
  }
  function go(to){
   if(stopped||to<0||to>tape.length)return;
   stopMotion();
   const reverse=to<index;
   index=to;
   if(index===tape.length){
    target=null;
    ring.hidden=box.hidden=cursor.hidden=true;
    graph?.dispose();graph=null;browser?.dispose();browser=null;scene.replaceChildren();last='';
    end.hidden=false;
    end.querySelector('strong').textContent=draft?'Prévia do tutorial':'ReversaShip';
    end.querySelector('p').textContent=draft?'As gravações do Reversa ainda estão pendentes. Você pode rever esta prévia em Ajuda → Tutorial.':'Para rever, abra Ajuda → Tutorial.';
    end.querySelector('button').focus({preventScroll:true});
    return;
   }
   end.hidden=true;ring.hidden=box.hidden=cursor.hidden=false;
   const item=tape[index];
   const frameKey=item.frame+":"+String(item.browser||"");
   if(last!==frameKey){
    // Only pre-rendered, audited frames bundled with this release.
    const template=document.createElement('template');
    const backdrop=item.browser==='local'?'request-bug':item.frame;
    template.innerHTML=parts[backdrop].map(i=>chunks[i]).join('');
    for(const node of template.content.children)node.inert=true;
    graph?.dispose();
    browser?.dispose();browser=null;
    scene.replaceChildren(template.content);
    graph=replayMachine(scene,item.frame);
    if(item.frame==='pending')replayDocumentation(scene);
    if(item.browser){
     const calc=document.createElement("template"),stage=document.createElement("div");
     calc.innerHTML=parts.reference.map(i=>chunks[i]).join("");
     stage.className="film-browser-stage";
     stage.append(calc.content);scene.append(stage);
     browser=window.reversaTourBrowser.mount(stage.firstElementChild,item.browser,{reduced:reduced.matches});
    }
    window.lucide.createIcons({root:scene,attrs:{width:16,height:16,'stroke-width':1.65}});
    last=frameKey;
   }
   scene.dataset.panorama=item.panorama||'';
   for(const node of marked)node.removeAttribute('data-film-mark');
   const byFilm=at=>scene.querySelector('[data-film="'+at+'"]');
   target=browser?scene.querySelector('.film-browser'):byFilm(item.at);
   marked=(item.together||[]).map(byFilm);
   if(!target||marked.some(node=>!node))return fail();
   for(const node of marked)node.setAttribute('data-film-mark','');
   scene.toggleAttribute('data-grouped',!!marked.length);
   ring.toggleAttribute('data-grouped',!!marked.length);
   scene.style.bottom='';
   const shell=scene.querySelector('#rr-sessions');
   if(shell)shell.dataset.rail=target.closest('.shell-rail')?'open':'closed';
   ring.setAttribute('aria-label',item.label+' · avançar no tutorial');
   box.querySelector('strong').textContent='Tutorial · '+groups[item.group];
   get('.film-position').textContent='Passo '+chapterPositions[index]+' de '+chapterSizes[item.group];
   box.querySelector('h2').textContent=item.label;
   box.querySelector('p').textContent=item.text;
   description.scrollTop=0;
   back.disabled=index===0;
   next.textContent=item.panorama==='open'?'Abrir Mais fluxos':index===tape.length-1?'Concluir':'Próximo';
   layout();
   (reverse&&!back.disabled?back:next).focus({preventScroll:true});
  }
  exit.onclick=skip.onclick=end.querySelector('button').onclick=leave;
  next.onclick=ring.onclick=()=>go(index+1);
  back.onclick=()=>go(index-1);
  window.addEventListener('keydown',keys,true);
  scene.addEventListener('scroll',event=>{if(marked.length)layout(event)},{passive:true});
  window.addEventListener('resize',layout);
  reduced.addEventListener('change',motionPreference);
  document.body.append(host);
  app.inert=true;
  try{go(0)}catch(error){leave();throw error}
 }
 launch.addEventListener('click',start);
 window.addEventListener('rs-first-use',start,{once:true});
})();
