/* A fictional browser inside the tutorial. No navigation or network APIs. */
(() => {
 'use strict';
 const LOCAL='127.0.0.1:3000', REMOTE='calculadora.example';
 const CURSOR='<svg viewBox="0 0 24 29" aria-hidden="true"><path d="M2 2v21l6-5 4 8 4-2-4-8 8-1Z"/></svg>';
 function mount(calculator,kind,{reduced=false,origin,guide,onEntrance}={}){
  const remote=kind==='remote',bad=kind==='bug',percentage=kind==='percentage',address=remote?REMOTE:LOCAL;
  const sequence=percentage?[
   ['2','2','2'],['0','20','20'],['0','200','200'],['*','200','200 ×'],
   ['1','1','200 × 1'],['0','10','200 × 10'],['%','0,1','200 × 10%'],['=','20','200 × 10% =']
  ]:[
   ['2','2','2'],['+','2','2 +'],['3','3','2 + 3'],['=',bad?'6':'5','2 + 3 =']
  ];
  const [,result,calculation]=sequence.at(-1);
  const duration=percentage?170:240;
  const browser=document.createElement('section');
  browser.className='film-browser';
  browser.dataset.kind=kind;
  browser.dataset.film='0';
  browser.inert=true;
  browser.innerHTML='<div class="film-browser-chrome"><div class="film-browser-tabline">'+
   '<span class="film-browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>'+
   '<span class="film-browser-tab">Calculadora</span><span class="film-browser-environment"></span></div>'+
   '<div class="film-browser-bar"><span class="film-browser-nav" aria-hidden="true">‹ ›</span>'+
   '<span class="film-browser-address"></span><span class="film-browser-go" aria-hidden="true">↵</span></div></div>'+
   '<div class="film-browser-viewport"><div class="film-browser-loading"><span></span></div></div>'+
   '<div class="film-browser-footer"><span>Simulação do tutorial</span><strong></strong></div>'+
   '<div class="film-browser-pointer" aria-hidden="true"><i></i>'+CURSOR+'</div>';
  const q=s=>browser.querySelector(s);
  const viewport=q('.film-browser-viewport'),input=calculator.querySelector('#display');
  const expression=calculator.querySelector('.film-expression');
  const omnibox=q('.film-browser-address'),pointer=q('.film-browser-pointer'),ripple=pointer.firstChild;
  const loading=q('.film-browser-loading'),caption=loading.firstChild,verdict=q('.film-browser-footer strong');
  input.removeAttribute('data-film');
  calculator.replaceWith(browser);
  viewport.append(calculator);
  q('.film-browser-environment').textContent=remote?'Servidor fictício':'Neste computador';
  let stopped=false,timer,release,point=null;
  const stopAnimations=()=>{for(const a of browser.getAnimations({subtree:true}))a.cancel()};
  const setPhase=phase=>{browser.dataset.phase=phase};
  const wait=ms=>new Promise(resolve=>{
   if(stopped)return resolve(false);
   release=resolve;
   timer=setTimeout(()=>{release=null;resolve(!stopped)},ms);
  });
  function display(value,prompt=''){
   input.value=value;
   expression.textContent=prompt || '\u00a0';
  }
  function finish(){
   stopAnimations();
   browser.dataset.entrance='open';
   omnibox.textContent=address;
   calculator.hidden=false;
   loading.hidden=pointer.hidden=true;
   browser.removeAttribute('data-typing');
   display(result,calculation);
   verdict.textContent=bad?'Mostrou 6 · esperado 5':'✓  '+calculation+' '+result;
   setPhase('verified');
   onEntrance?.();
  }
  async function click(target){
   if(stopped||!browser.isConnected)return false;
   const a=target.getBoundingClientRect(),b=browser.getBoundingClientRect();
   const scale=b.width/browser.offsetWidth || 1;
   const end='translate('+Math.round((a.left-b.left+a.width/2)/scale)+'px,'+Math.round((a.top-b.top+a.height/2)/scale)+'px)';
   const start=point||'translate('+Math.round(browser.offsetWidth*.81)+'px,'+Math.round(browser.offsetHeight*.51)+'px)';
   point=end;
   browser.dataset.pointerActive='';
   pointer.style.transform=end;
   pointer.animate([{transform:start},{transform:end}],{duration,easing:'cubic-bezier(.18,.84,.24,1)'});
   if(!await wait(duration))return false;
   pointer.lastChild.animate([{scale:1},{scale:.8},{scale:1}],{duration:180});
   ripple.animate([{opacity:1,scale:.16},{opacity:0,scale:1}],{duration:240});
   target.dataset.filmPressed='';
   const alive=await wait(percentage?138:174);
   delete target.dataset.filmPressed;
   return alive;
  }
  async function replay(){
   if(reduced){finish();return}
   calculator.hidden=true;
   display('0');
   caption.textContent='Nova aba';
   omnibox.textContent='Digite o endereço';
   setPhase('launch');
   browser.dataset.entrance='waiting';
   if(!await wait(205))return;
   guide?.(origin);
   if(!await wait(405))return;
   origin.dataset.filmPressed='';
   if(!await wait(135))return;
   delete origin.dataset.filmPressed;
   const launch=origin.getBoundingClientRect(),panel=browser.getBoundingClientRect();
   const fromX=Math.round(launch.left+launch.width/2-panel.left-panel.width/2);
   const fromY=Math.round(launch.top+launch.height/2-panel.top-panel.height/2);
   browser.dataset.entrance='opening';
   setPhase('opening');
   onEntrance?.();
   browser.animate([
    {opacity:.42,scale:.14,translate:fromX+'px '+fromY+'px'},
    {opacity:1,scale:1,translate:'0 0'}
   ],{duration:420,easing:'cubic-bezier(.2,.76,.27,1)'});
   if(!await wait(420))return;
   browser.dataset.entrance='open';
   setPhase('blank');
   onEntrance?.();
   if(!await wait(245)||!await click(omnibox))return;
   setPhase('typing');
   browser.dataset.typing='';
   omnibox.textContent='';
   for(let i=1;i<=address.length;i++){
    omnibox.textContent=address.slice(0,i);
    if(!await wait(35))return;
   }
   if(!await wait(230)||!await click(q('.film-browser-go')))return;
   browser.removeAttribute('data-typing');
   caption.textContent=remote?'Abrindo a calculadora no servidor…':'Abrindo a calculadora local…';
   setPhase('loading');
   if(!await wait(560))return;
   loading.hidden=true;
   calculator.hidden=false;
   setPhase('calculating');
   if(!await wait(220))return;
   for(const [key,value,prompt] of sequence){
    const selector=key==='='?'[data-action="equals"]':'[data-key="'+key+'"]';
    if(!await click(calculator.querySelector(selector)))return;
    display(value,prompt);
   }
   finish();
  }
  void replay();
  return {dispose(){
   stopped=true;
   clearTimeout(timer);
   release?.(false);
   stopAnimations();
  },finish(){
   stopped=true;
   clearTimeout(timer);
   release?.(false);
   finish();
  }};
 }
 window.reversaTourBrowser={mount};
})();
