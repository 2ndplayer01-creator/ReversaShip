// Presentation only. Files keep their original relative path as identity.
window.reversaDocuments=(()=>{
  // Codex cites Windows files as path:line[:column] or path#L12. Keep
  // the position separate from the exact project-relative file identity.
  function resolveLink(href,section,folder){
    const origin='https://documentacao.local';
    const base=new URL('/'+section.split('/').map(encodeURIComponent).join('/'),origin);
    if(/^(?:file:\/\/\/|\/)?[a-z]:(?:\/|%5C)/i.test(href)){
      const local=new URL('file:///'+href.replace(/^(?:file:\/\/\/|\/)/i,'').replace(/%5C/ig,'/'));
      const path=decodeURIComponent(local.pathname.slice(1));
      const prefix=folder?.replaceAll('\\','/').replace(/\/$/,'')+'/';
      if(!folder||!path.toLowerCase().startsWith(prefix.toLowerCase()))throw Error('O arquivo pertence a outra pasta. Abra o projeto correspondente.');
      href='/'+path.slice(prefix.length).split('/').map(encodeURIComponent).join('/')+local.hash;
    }
    const url=new URL(href,base);
    if(url.origin!==origin)return {external:url.href};
    const path=decodeURIComponent(url.pathname.slice(1));
    const suffix=path.match(/:([1-9]\d*)(?::\d+)?$/);
    const hash=decodeURIComponent(url.hash.slice(1));
    const anchor=hash.match(/^L([1-9]\d*)(?:C\d+)?(?:-L?\d+)?$/i);
    return {file:suffix?path.slice(0,suffix.index):path,fragment:anchor?'':hash,line:Number(anchor?.[1]||suffix?.[1])||null};
  }

  function locate(article,{line,fragment},focus=false){
    const blocks=[...article.querySelectorAll('[data-source-line]')];
    const target=fragment?[...article.querySelectorAll('[data-doc-anchor]')].find(h=>h.dataset.docAnchor===fragment.normalize('NFC')):
      line&&blocks.findLast(block=>Number(block.dataset.sourceLine)<=line);
    if(!target)return;
    article.querySelector('.cited-block')?.classList.remove('cited-block');
    if(line)target.classList.add('cited-block');
    target.scrollIntoView({block:'start'});
    if(focus){target.tabIndex=-1;target.focus({preventScroll:true})}
  }

  function options(docs){
    const rows=Object.entries(docs).map(([path,body])=>{
      const first=String(body).replace(/^\uFEFF/,'').replace(/^---\r?\n[\s\S]*?\r?\n---\s*\r?\n/,'').trimStart();
      const heading=first.split(/\r?\n/,1)[0].match(/^#[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/)?.[1]?.trim();
      const name=path.split('/').at(-1).replace(/\.md$/i,'').replace(/[-_]/g,' ');
      return [path,heading||name.charAt(0).toUpperCase()+name.slice(1)||path];
    });
    const count=new Map();
    for(const [,label] of rows)count.set(label,(count.get(label)||0)+1);
    return rows.map(([path,label])=>[path,count.get(label)>1?label+' · '+path:label]);
  }
  function element(tag,text){
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    return node;
  }
  function expand(image,opener,width,height){
    const dialog=element('dialog'),bar=element('header'),title=element('strong',image.alt);
    dialog.className='diagram-viewer';
    dialog.setAttribute('aria-label',image.alt);
    const controls=element('div'),canvas=element('div'),copy=image.cloneNode();
    const zoom=element('output');
    function control(label,action){
      const button=element('button',label);
      button.className='rr-back';button.type='button';button.onclick=action;
      controls.append(button);
      return button;
    }
    let scale=1;
    function resize(factor){
      scale=Math.min(4,Math.max(.02,factor));
      copy.style.width=Math.round(width*scale)+'px';
      zoom.textContent=Math.round(scale*100)+'%';
      minus.disabled=scale<=.02;plus.disabled=scale>=4;
    }
    const minus=control('−',()=>resize(scale/1.25));
    minus.setAttribute('aria-label','Diminuir diagrama');
    controls.append(zoom);
    const plus=control('+',()=>resize(scale*1.25));
    plus.setAttribute('aria-label','Aumentar diagrama');
    control('Ver inteiro',()=>resize(Math.min((canvas.clientWidth-42)/width,(canvas.clientHeight-42)/height)));
    control('Fechar',()=>dialog.close());
    bar.append(title,controls);
    canvas.tabIndex=0;
    canvas.append(copy);
    dialog.append(bar,canvas);
    dialog.onclose=()=>{dialog.remove();if(opener.isConnected)opener.focus()};
    opener.closest('article').append(dialog);dialog.showModal();resize(1);
  }
  function preview(code,index){
    const pre=code.parentElement;
    const box=element('figure'),details=element('details'),summary=element('summary','Ver código do diagrama');
    box.className='document-diagram';
    const status=element('p','Preparando o diagrama…');
    status.setAttribute('role','status');
    const title=Array.from(pre.closest('article').querySelectorAll('h1,h2,h3,h4')).findLast(h=>h.compareDocumentPosition(pre)&Node.DOCUMENT_POSITION_FOLLOWING);
    pre.before(box);
    details.append(summary,pre);
    box.append(status,details);
    function fallback(){
      status.textContent='Não foi possível desenhar este diagrama. O código original está disponível abaixo.';
      details.open=true;
    }
    return ({svg,width,height}={})=>{
      if(typeof svg!=='string'||!svg.startsWith('<svg'))return fallback();
      const image=element('img');
      image.alt='Diagrama de '+(title?.textContent||'documentação '+(index+1));
      const open=element('button','Ampliar diagrama'),preview=element('div');
      open.type='button';
      preview.tabIndex=0;
      preview.append(image);
      open.onclick=()=>expand(image,open,width,height);
      image.onerror=fallback;
      image.onload=()=>{
        if(!(width>0&&height>0)){width=image.naturalWidth;height=image.naturalHeight}
        image.style.width=Math.ceil(width)+'px';
        status.replaceWith(open,preview);
      };
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    };
  }
  function diagrams(article){
    const codes=Array.from(article.querySelectorAll('pre > code.language-mermaid'));
    if(!codes.length)return;
    const sources=codes.map(code=>code.textContent);
    const remaining=new Map(codes.map((code,i)=>[i,preview(code,i)]));
    const frame=element('iframe');
    frame.setAttribute('sandbox','allow-scripts');
    frame.setAttribute('aria-hidden','true');
    frame.tabIndex=-1;frame.className='diagram-renderer';
    const {port1,port2}=new MessageChannel();
    function finish(){
      clearTimeout(timer);
      port1.close();frame.remove();
      for(const fallback of remaining.values())fallback();
      remaining.clear();
    }
    const timer=setTimeout(finish,30000);
    port1.onmessage=({data})=>{
      if(!article.isConnected)return finish();
      remaining.get(data.index)?.(data);
      remaining.delete(data.index);
      if(!remaining.size)finish();
    };
    frame.onload=()=>{
      if(!frame.isConnected)return finish();
      frame.contentWindow.postMessage({sources,dark:matchMedia('(prefers-color-scheme:dark)').matches},'*',[port2]);
    };
    frame.onerror=finish;
    frame.src='rs-diagram://local/diagram.html';
    article.append(frame);
  }
  return Object.freeze({options,diagrams,resolveLink,locate});
})();
