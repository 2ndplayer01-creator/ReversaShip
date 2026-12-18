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
  a(await open());
  const first=await state();
  const flow=()=>act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot,q=s=>r.querySelector(s);
   return {phase:q('.film-scene').dataset.panorama,marked:r.querySelectorAll('[data-film-mark]').length,
    action:q('.film-note footer button:last-child').textContent};
  });
  await act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot;
   for(const item of window.reversaFilm.tape){
    if(item.panorama==='main')break;
    r.querySelector('.film-note footer button:last-child').click();
   }
  });
  a.deepEqual(await flow(),{phase:'main',marked:8,action:'Próximo'});
  const main=await act(()=>{
   const r=document.querySelector('#rs-film').shadowRoot;
   const cards=Array.from(r.querySelectorAll('[data-film-mark]'));
   return {
    title:getComputedStyle(cards[0]).display,
    order:cards.every((card,i)=>!i||card.getBoundingClientRect().top>=cards[i-1].getBoundingClientRect().bottom-1),
    descriptions:cards.every(card=>card.querySelector('.action-copy,small').getBoundingClientRect().height>0),
    illustration:cards[0].querySelector('.paper-stack').getBoundingClientRect().height>0
   };
  });
  a.deepEqual(main,{title:'grid',order:true,descriptions:true,illustration:true},'overview preserves the app card layout and descriptions');
  await key('ArrowRight',39);
  a.deepEqual(await flow(),{phase:'open',marked:0,action:'Abrir Mais fluxos'});
  await act(()=>document.querySelector('#rs-film').shadowRoot.querySelector('.film-ring').click());
  a.deepEqual(await flow(),{phase:'extra',marked:5,action:'Próximo'});
  await key('ArrowLeft',37);
  a.equal((await flow()).phase,'open');
  await key('Escape',27);
  a(await open());
  const {final,recorded}=await act(()=>{
   const q=s=>document.querySelector('#rs-film').shadowRoot.querySelector(s);
   const recorded=[],tape=window.reversaFilm.tape;
   for(const [i,item] of tape.entries()){
    if(['machine','machineAnalysis','machineReview'].includes(item.frame)){
     const rows=Array.from(q('.film-doc-evidence').querySelectorAll('li'));
     const active=rows.find(row=>row.classList.contains('film-agent-current'));
     recorded.push({roles:rows.map(row=>row.querySelector('strong').textContent),active:active?.querySelector('strong').textContent,painted:active?.getBoundingClientRect().height>0});
    }
    if(i<tape.length-1)q('.film-note footer button:last-child').click();
   }
   const final=q('.film-note h2').textContent;
   q('.film-note footer button:last-child').click();
   return {final,recorded};
  });
  const roles=['Scout','Arqueólogo','Detetive','Arquiteto','Redator','Design System','Revisor'];
  a.deepEqual(recorded,[2,4,7].map(n=>({roles:roles.slice(0,n),active:roles[n-1],painted:true})),'recorded roles and active agent per scene');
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
     card.scrollIntoView({block:'center',inline:'nearest'});
     const b=card.getBoundingClientRect(),note=q('.film-note').getBoundingClientRect();
     const covered=Math.min(note.right,b.right)>Math.max(note.left,b.left)&&Math.min(note.bottom,b.bottom)>Math.max(note.top,b.top);
     if(!b.height||covered||b.top<0||b.left<0||b.bottom>scene.clientHeight+1||b.right>innerWidth+1)clippedCards.push({name:card.getAttribute('aria-label'),i,covered,top:b.top,bottom:b.bottom});
    }
    q('.film-note footer button:last-child').click();
   }
   q('.film-done button').click();
   return {invalid,positions,clippedCards,scrollable,n};
  });
  a.deepEqual(zoom.clippedCards,[],'every highlighted card can be scrolled fully into view at 200%');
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
  console.log('OURO: '+zoom.n+' steps fit at 200%; completion, backward navigation, skip, replay and keyboard scrolling passed offline.');
 }finally{win.destroy()}
}
app.whenReady().then(run).then(()=>app.exit(0),err=>{console.error(err);app.exit(1)});
app.on('will-quit',()=>{try{f.rmSync(profile,{recursive:true,force:true})}catch{}});
