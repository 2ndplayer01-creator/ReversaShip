/* A fictional browser inside the tutorial. No navigation or network APIs. */
(() => {
 'use strict';
 const LOCAL='127.0.0.1:3000', REMOTE='calculadora.example';
 const CURSOR='<svg viewBox="0 0 24 29" aria-hidden="true"><path d="M2 2v21l6-5 4 8 4-2-4-8 8-1Z"/></svg>';
 function mount(calculator,kind,{reduced=false}={}){
  const remote=kind==='remote',address=remote?REMOTE:LOCAL;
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
  const stopAnimations=()=>{for(const a of pointer.getAnimations({subtree:true}))a.cancel()};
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
   omnibox.textContent=address;
   calculator.hidden=false;
   loading.hidden=pointer.hidden=true;
   browser.removeAttribute('data-typing');
   display('5','2 + 3 =');
   verdict.textContent='✓  2 + 3 = 5';
   setPhase('verified');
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
   pointer.animate([{transform:start},{transform:end}],{duration:240,easing:'cubic-bezier(.18,.84,.24,1)'});
   if(!await wait(240))return false;
   pointer.lastChild.animate([{scale:1},{scale:.8},{scale:1}],{duration:180});
   ripple.animate([{opacity:1,scale:.16},{opacity:0,scale:1}],{duration:240});
   target.dataset.filmPressed='';
   const alive=await wait(174);
   delete target.dataset.filmPressed;
   return alive;
  }
  async function replay(){
   if(reduced){finish();return}
   calculator.hidden=true;
   display('0');
   caption.textContent='Nova aba';
   omnibox.textContent='Digite o endereço';
   setPhase('blank');
   if(!await wait(380)||!await click(omnibox))return;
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
   for(const [key,result,prompt] of [['2','2','2'],['+','2','2 +'],['3','3','2 + 3'],['=','5','2 + 3 =']]){
    const selector=key==='='?'[data-action="equals"]':'[data-key="'+key+'"]';
    if(!await click(calculator.querySelector(selector)))return;
    display(result,prompt);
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
