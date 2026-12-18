// Shared visual circuit for the live Casa de Máquinas and its offline replay.
(() => {
 'use strict';
 const ns='http://www.w3.org/2000/svg',svg=tag=>document.createElementNS(ns,tag);
 const h=(tag,classes)=>{const node=document.createElement(tag);if(classes)node.className=classes;return node};
 function create(body,events,{name,onAgent}){
  const plot=h('div','cm-plot'),wires=svg('svg'),rows=[],nodeMap=new Map(),links=[];
  wires.classList.add('cm-wires');wires.setAttribute('aria-hidden','true');plot.append(wires);body.append(plot);
  function geometry(){
   if(!plot.isConnected)return;
   const rect=plot.getBoundingClientRect();if(!rect.width)return;
   links.forEach(l=>{
    const a=nodeMap.get(l.from),b=nodeMap.get(l.to);if(!a||!b)return;
    const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect(),x=ar.x+ar.width/2-rect.x,y=ar.bottom-rect.y,xx=br.x+br.width/2-rect.x,yy=br.y-rect.y;
    const mid=(y+yy)/2,d='M '+x+' '+y+' C '+x+' '+mid+', '+xx+' '+mid+', '+xx+' '+(yy-2);
    l.path.setAttribute('d',d);l.tip.setAttribute('d','M '+(xx-2.8)+' '+(yy-6)+' l 2.8 4 2.8 -4');
    l.motion.setAttribute('path',d);
   });
  }
  events.forEach((a,i)=>{
   if(!a.agent)return;
   const same=!a.from.length&&[...nodeMap.values()].findLast(n=>n.dataset.agent===a.agent);
   if(same){nodeMap.set(i,same);return}
   let level=rows[a.level];if(!level){level=h('div','cm-level');rows[a.level]=level;plot.append(level)}
   const b=h('button','cm-node');b.type='button';b.dataset.agent=a.agent;
   if(onAgent)b.addEventListener('click',ev=>onAgent(a.agent,ev.currentTarget));
   const label=h('strong');label.textContent=name(a.agent);b.append(label,h('small'));level.append(b);nodeMap.set(i,b);
   a.from.forEach(from=>{
    const g=svg('g'),path=svg('path'),tip=svg('path'),dot=svg('circle'),motion=svg('animateMotion');
    g.classList.add('cm-link');path.classList.add('cm-line');tip.classList.add('cm-line');dot.classList.add('cm-packet');dot.setAttribute('r','3.3');
    motion.setAttribute('dur','1.6s');motion.setAttribute('repeatCount','2');motion.setAttribute('begin','indefinite');motion.setAttribute('fill','remove');
    motion.addEventListener('endEvent',()=>{dot.style.visibility='hidden'});dot.append(motion);g.append(path,tip,dot);wires.append(g);links.push({from,to:i,g,path,tip,dot,motion,wasLive:false});
   });
  });
  const ro=new ResizeObserver(geometry);ro.observe(plot);geometry();
  function update(events){
   const display=new Map(),priority={future:0,past:0,done:1,wait:2,live:3};
   nodeMap.forEach((b,i)=>{const row=events[i],prior=display.get(b);if(row&&(!prior||priority[row.state]>=priority[prior.state]))display.set(b,row)});
   display.forEach((a,b)=>{b.dataset.state=a.state;const waiting=events.some(row=>row.agent===a.agent&&row.status==='Aguarda sua resposta');const state=a.state==='live'&&waiting?'Trabalhando · aguarda resposta':a.status;b.lastChild.textContent=state;b.setAttribute('aria-label',name(a.agent)+' · '+state+' · ver agente')});
   for(const l of links){
    const state=events[l.to]?.state||'future';l.g.dataset.state=state;
    const playing=state==='live';if(!playing||!l.wasLive)l.dot.style.visibility='hidden';
    if(playing&&!l.wasLive&&!matchMedia('(prefers-reduced-motion: reduce)').matches){geometry();l.dot.style.visibility='visible';l.motion.beginElement?.()}
    l.wasLive=playing;
   }
  }
  function mark(index){
   nodeMap.forEach(b=>{b.dataset.marked=String(b===nodeMap.get(index))});
   links.forEach(l=>{l.g.dataset.selected=String(l.to===index)});
  }
  return {update,mark,node:i=>nodeMap.get(i),dispose:()=>ro.disconnect()};
 }
 window.reversaMachineCircuit=Object.freeze({create});
})();
