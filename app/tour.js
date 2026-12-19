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
  const location=document.createElement('details'),summary=document.createElement('summary'),folder=document.createElement('p');
  summary.textContent='Onde está salvo';
  folder.textContent=project.path+'\\_reversa_sdd';
  location.append(summary,folder);parent.append(location);
  scene.querySelector('#rr-intro').textContent=Object.keys(docs).length+' documentos disponíveis para consulta.';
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
  let sweep=null,scrollFrame=null;
  const stopMotion=()=>{for(const a of cursor.getAnimations({subtree:true}))a.cancel()};
  const stopSweep=()=>{clearTimeout(sweep);sweep=null};
  function leave(){
   if(stopped)return;
   stopped=true;
   stopSweep();cancelAnimationFrame(scrollFrame);stopMotion();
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
    const {scroller,clip}=flowViewport();
    scroller.scrollBy({top:(clip.bottom-clip.top)*.75*(event.key==='PageDown'?1:-1),behavior:'instant'});
   }else if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();
    if(!event.repeat)go(index+(event.key==='ArrowRight'?1:-1));
   }
  }
  function point(x,y,play){
   const final='translate3d('+x+'px,'+y+'px,0)';
   const basis=getComputedStyle(cursor).transform;
   const previous=basis!=='none'?basis:oldPoint||'translate3d('+Math.floor(innerWidth*.45)+'px,'+Math.floor(innerHeight*.52)+'px,0)';
   stopMotion();cursor.style.transform=final;
   const duration=reduced.matches||!play?0:380;
   if(duration)cursor.animate([{transform:previous},{transform:final}],{duration,easing:'cubic-bezier(.23,.72,.29,1)'});
   if(play&&!reduced.matches){
    cursor.lastElementChild.animate([{scale:1},{scale:.82},{scale:1}],{duration:180,delay:duration});
    cursor.firstElementChild.animate([{opacity:0,transform:'scale(.3)'},{opacity:.85,offset:.2},{opacity:0,transform:'scale(1)'}],{duration:300,delay:duration});
   }
   oldPoint=final;
  }
  function motionPreference(event){
   if(reduced.matches){browser?.finish();stopSweep();}
   layout(event);
  }
  function layoutBrowser(){
   const area=target.closest('.film-browser-stage');
   const W=host.clientWidth,H=host.clientHeight,pad=12;
   const waiting=target.dataset.entrance==='waiting',opening=target.dataset.entrance==='opening';
   area.toggleAttribute('data-opening',opening);
   ring.hidden=opening;cursor.hidden=!waiting||reduced.matches;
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
   if(opening)return;
   const anchor=scene.querySelector('.film-browser-origin');
   const v=area.getBoundingClientRect();
   let b=(waiting?anchor:target).getBoundingClientRect();
   if(waiting){
    const overlaps=()=>{
     const note=box.getBoundingClientRect();
     return b.right>note.left&&b.left<note.right&&b.bottom+6>note.top&&b.top<note.bottom+6;
    };
    if(overlaps()&&b.top<box.offsetHeight+pad+6){
     anchor.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
     b=anchor.getBoundingClientRect();
    }
    if(overlaps())box.style.top=pad+'px';
   }
   const left=Math.max(waiting?0:v.left,b.left),right=Math.min(waiting?W:v.right,b.right),
    top=Math.max(waiting?0:v.top,b.top),bottom=Math.min(waiting?H:v.bottom,b.bottom);
   Object.assign(ring.style,{left:(left-3)+'px',top:(top-3)+'px',width:(right-left+6)+'px',height:(bottom-top+6)+'px'});
  }
  function layout(event){
   if(stopped||!target||!end.hidden)return;
   const play=!event;
   if(browser){layoutBrowser();return}
   if(marked.length){layoutGroup(event);return}
   const openingMore=scene.dataset.panorama==='open';
   if(!openingMore)target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   const W=host.clientWidth,H=host.clientHeight;
   let r=target.getBoundingClientRect();
   box.style.removeProperty('--height');
   const w=box.offsetWidth,h=box.offsetHeight,gap=20,pad=H<=360?6:12;
   const provider=target.previousElementSibling?.querySelector('select[aria-label="Provedor"]');
   const account=target.matches('.model-grid [aria-label="Modelo"]')&&scene.querySelector('.model-grid [aria-label="Conta"]');
   // At high zoom leave a separate strip for the note and its navigation.
   // Scroll the native pane (or dialog), keeping controls at their original size.
   if(!openingMore&&Math.max(r.left,W-r.right)<w+gap+pad&&Math.max(r.top,H-r.bottom)<Math.min(h,154)+gap+pad){
    (provider||account||target).scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
    r=target.getBoundingClientRect();
    if(r.top>H-r.bottom){
     target.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'});
     r=target.getBoundingClientRect();
    }
   }
   if(openingMore){
    const {scroller,clip}=flowViewport();
    if(play&&(r.top<clip.top||r.bottom>clip.bottom)){
     const top=r.top-(clip.top+clip.bottom-r.height)/2;
     scroller.scrollBy({top,behavior:reduced.matches?'instant':'smooth'});
     r=target.getBoundingClientRect();
    }
    const visibleTop=Math.max(clip.top,r.top),visibleBottom=Math.min(clip.bottom,r.bottom);
    ring.hidden=visibleTop>=visibleBottom;
    // Keep the cursor at the visible edge during native scrolling until the row arrives.
    const t=clamp(r.top,Math.max(6,clip.top),Math.min(H-17,clip.bottom-12));
    r={left:r.left,right:r.right,top:t,bottom:Math.max(t+11,Math.min(clip.bottom,r.bottom))};
   }
   const l=Math.max(5,r.left),t=Math.max(5,r.top),b=Math.min(H-5,r.bottom),right=Math.min(W-5,r.right);
   if(l>=right||t>=b){fail();return}
   Object.assign(ring.style,{left:(l-4)+'px',top:(t-4)+'px',width:(right-l+8)+'px',height:(b-t+8)+'px'});
   // Leave related controls readable when there is room around the whole row.
   const row=target.closest('.account-row,.rr-label');
   const context=(provider?.parentElement||account||row)?.getBoundingClientRect();
   const modal=target.closest('.film-modal')?.getBoundingClientRect();
   const cx=(l+right)/2,cy=(t+b)/2;
   let x=clamp(cx-w/2,pad,W-w-pad),y=clamp(cy-h/2,pad,H-h-pad),edge;
   if(modal&&W-modal.right>=gap+w+pad){x=modal.right+gap;edge='left'}
   else if(context&&context.top>=h+gap+pad){y=context.top-h-gap;edge='bottom'}
   else if(row&&H-b>=h+gap+pad){y=b+gap;edge='top'}
   else if(W-right>=gap+w+pad){x=right+gap;edge='left'}
   else if(l>=gap+w+pad){x=l-gap-w;edge='right'}
   else{
    const down=H-b>=h+gap+pad||H-b>=(context?.top??t);
    const available=(down?H-b:t)-gap-pad;
    if(available<Math.min(h,140)){
     box.style.setProperty('--height',Math.max(110,available+gap-6)+'px');
     y=down?H-box.offsetHeight-pad:pad;edge='pinned';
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
   const cursorLimit=(y>=b?y:H)-30;
   const py=provider?b+1:clamp(b-8,t+3,cursorLimit);
   point(Math.round(px)-2,Math.round(py)-2,play);
  }
  function flowViewport(){
   const main=scene.querySelector('.shell-main');
   const scroller=main&&/auto|scroll/.test(getComputedStyle(main).overflowY)?main:scene;
   const sceneRect=scene.getBoundingClientRect(),rect=scroller.getBoundingClientRect();
   return {scroller,clip:{left:Math.max(sceneRect.left,rect.left),right:Math.min(sceneRect.right,rect.right),
    top:Math.max(sceneRect.top,rect.top),bottom:Math.min(sceneRect.bottom,rect.bottom)}};
  }
  function visibleFlowCards(){
   const {clip}=flowViewport(),note=box.getBoundingClientRect();
   const xOverlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>0;
   return marked.filter(node=>{
    const b=node.getBoundingClientRect(),bottom=xOverlap(b,note)?Math.min(clip.bottom,note.top-6):clip.bottom;
    return b.width>0&&b.height>0&&xOverlap(b,clip)&&b.top>=clip.top&&b.bottom<=bottom;
   });
  }
  function pointToCard(card,animate){
   const b=card.getBoundingClientRect(),{clip}=flowViewport(),note=box.getBoundingClientRect();
   const edge=Math.min(b.bottom,clip.bottom,b.left<note.right&&b.right>note.left?note.top-4:clip.bottom);
   const left=Math.max(b.left,clip.left),right=Math.min(b.right,clip.right);
   point(Math.round(left+Math.min(34,(right-left)*.45)),Math.round((Math.max(b.top,clip.top)+edge)/2),animate);
  }
  function layoutGroup(event){
   const W=host.clientWidth,H=host.clientHeight,pad=12;
   if(event?.type!=='scroll'){
    box.style.removeProperty('--height');
    box.style.setProperty('--height',Math.min(H-24,Math.max(146,Math.floor(H*.42)))+'px');
    const h=box.offsetHeight,w=box.offsetWidth;
    box.style.left=Math.max(pad,W-w-pad)+'px';
    box.style.top=Math.max(pad,H-h-pad)+'px';
    box.dataset.edge='pinned';
    description.tabIndex=isScrollable()?0:-1;
    const {scroller,clip}=flowViewport(),first=marked[0].getBoundingClientRect();
    // Only reveal the first full-size card if the native opening position hides it.
    if(!event&&!visibleFlowCards().length){
     scroller.scrollBy({top:first.top-clip.top-pad,behavior:'instant'});
    }
   }
   const shown=visibleFlowCards();
   marked.forEach(node=>node.toggleAttribute('data-film-mark',shown.includes(node)));
   ring.hidden=true;
   if(event?.type==='scroll'){
    stopSweep();
    if(shown.length){cursor.hidden=false;pointToCard(shown[0],false)}
    return;
   }
   stopSweep();
   if(!shown.length)return;
   cursor.hidden=false;
   let pass=0;
   const advance=()=>{
    if(stopped||!marked.length||pass>=shown.length)return;
    const row=shown[pass++];
    if(!visibleFlowCards().includes(row))return;
    pointToCard(row,!event);
    if(!reduced.matches&&!event&&pass<shown.length)sweep=setTimeout(advance,510);
   };
   advance();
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
   stopSweep();
   const reverse=to<index;
   index=to;
   if(index===tape.length){
    target=null;
    ring.hidden=box.hidden=cursor.hidden=true;
    stopMotion();graph?.dispose();graph=null;browser?.dispose();browser=null;scene.replaceChildren();last='';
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
    const backdrop=({bug:'enter-bug',local:'request-bug',percentage:'request-feature'})[item.browser]||item.frame;
    template.innerHTML=parts[backdrop].map(i=>chunks[i]).join('');
    for(const node of template.content.children)node.inert=true;
    graph?.dispose();
    browser?.dispose();browser=null;
    const samePicker=item.panorama&&scene.dataset.panorama;
    const nextBody=samePicker&&template.content.querySelector('.work-body'),currentBody=samePicker&&scene.querySelector('.work-body');
    const continueBackdrop=item.browser&&last===backdrop+':';
    if(nextBody&&currentBody){
     currentBody.replaceWith(nextBody);
     const {scroller}=flowViewport();scroller.scrollTop=0;
    }else if(!continueBackdrop)scene.replaceChildren(template.content);
    graph=replayMachine(scene,item.frame);
    if(item.frame==='pending')replayDocumentation(scene);
    if(item.browser){
     const calc=document.createElement("template"),stage=document.createElement("div");
     calc.innerHTML=parts[item.browser==="remote"?"reference":item.frame].map(i=>chunks[i]).join("");
     stage.className="film-browser-stage";
     const origin=document.createElement('button');
     origin.className='rr-back film-browser-origin';
     origin.type='button';
     origin.innerHTML='<i data-lucide="external-link"></i>Abrir calculadora';
     const initialAnswer=scene.querySelector('#rr-actions [data-film="16"]');
     const serverProof=scene.querySelector('.film-modal .update-summary');
     if(initialAnswer){
      initialAnswer.textContent='Resposta enviada';
      initialAnswer.className='rr-back';
      initialAnswer.disabled=true;
      scene.querySelector('#rs-run-state').textContent='Teste pronto para conferir';
      scene.querySelector('.rail-project[aria-current] .rail-status')?.remove();
      initialAnswer.after(origin);
     }else if(serverProof)serverProof.after(origin);
     else scene.querySelector('.workspace-head').append(origin);
     origin.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
     stage.append(calc.content);scene.append(stage);
     browser=window.reversaTourBrowser.mount(stage.firstElementChild,item.browser,{
      reduced:reduced.matches,origin,
      guide(button){
       const r=button.getBoundingClientRect();
       cursor.hidden=false;point(Math.round((r.left+r.right)/2),Math.round((r.top+r.bottom)/2),true);
      },
      onEntrance(){
       if(!browser)return;
       stopMotion();layoutBrowser();
      }
     });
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
  scene.addEventListener('scroll',event=>{
   if(!marked.length&&scene.dataset.panorama!=='open')return;
   cancelAnimationFrame(scrollFrame);
   scrollFrame=requestAnimationFrame(()=>layout(event));
  },{capture:true,passive:true});
  window.addEventListener('resize',layout);
  reduced.addEventListener('change',motionPreference);
  document.body.append(host);
  app.inert=true;
  try{go(0)}catch(error){leave();throw error}
 }
 launch.addEventListener('click',start);
 window.addEventListener('rs-first-use',start,{once:true});
})();
