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
    let target=fragment?[...article.querySelectorAll('[data-doc-anchor]')].find(h=>h.dataset.docAnchor===fragment.normalize('NFC')):
      line&&blocks.findLast(block=>Number(block.dataset.sourceLine)<=line);
    if(!target)return;
    if(line&&target.dataset.codeStart){
      // Markdown places fence attributes on code and indented block attributes on pre.
      const code=target.matches('code')?target:target.querySelector('code');
      const start=Number(target.dataset.codeStart);
      const lines=code.textContent.split('\n');
      code.replaceChildren();
      for(const [i,text] of lines.entries()){
        if(i)code.append('\n');
        if(!text&&i===lines.length-1)break;
        const span=element('span',text);
        span.dataset.sourceLine=String(start+i);
        code.append(span);
        if(start+i===line)target=span;
      }
    }
    if(line)target.closest('.document-diagram details')?.setAttribute('open','');
    article.querySelector('.cited-block')?.classList.remove('cited-block');
    if(line)target.classList.add('cited-block');
    target.scrollIntoView({block:'start'});
    if(focus){target.tabIndex=-1;target.focus({preventScroll:true})}
    return true;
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
  // Use the reader's Markdown parser and resolver. Only existing file keys are
  // eligible for navigation. The index cannot request a file or open a URL.
  function references(markdown,folder,text,source){
    const refs=[];
    if(!markdown)return refs;
    let heading=null,subject=null;
    const tokens=markdown.parse(text,{});
    for(const [i,token] of tokens.entries()){
      if(token.type!=='inline')continue;
      if(tokens[i-1]?.type==='heading_open'){
        heading={line:token.map?.[0]+1,label:token.content};
        if(tokens[i-1].tag==='h1')subject=null;
        else if(tokens[i-1].tag==='h2'||!subject)subject=token.content;
      }
      const children=token.children||[];
      for(const [i,child] of children.entries()){
        if(child.type!=='link_open')continue;
        try{
          const {file,fragment,line}=resolveLink(child.attrGet('href'),source,folder);
          const close=children.findIndex((part,j)=>j>i&&part.type==='link_close');
          const caption=children.slice(i+1,close<0?i+1:close).map(part=>part.content||'').join('').trim();
          if(file)refs.push({...heading,file,caption,fragment,destinationLine:line,subject});
        }catch{/* An invalid link stays in the original reader. */}
      }
    }
    return refs;
  }
  function action(parent,label,run,cls='sdd-link'){
    const button=element('button',label);
    button.type='button';button.className=cls;button.onclick=run;
    parent.append(button);return button;
  }
  function group(parent,tag,cls,label){
    const node=element(tag);
    node.className=cls;if(label)node.setAttribute('aria-label',label);
    parent.append(node);return node;
  }
  const filePreferences=new WeakMap();
  function fileTree(parent,project,map,indexLinks,open){
    const prefs=filePreferences.get(project)||{mode:'subject',expanded:new Set()};
    filePreferences.set(project,prefs);
    const tree=group(parent,'details','sdd-tree');
    const disclosure=element('summary','Todos os arquivos');
    tree.append(disclosure);
    tree.open=!!prefs.open;
    const toolbar=group(tree,'fieldset','sdd-file-modes');
    toolbar.append(element('legend','Organizar arquivos'));
    const contents=group(tree,'div','sdd-file-content');
    const caption=group(contents,'p','sdd-file-count');
    const files=group(contents,'div','sdd-file-list');
    let rendered=false;
    function switchMode(mode,checked){
      const label=group(toolbar,'label','');
      const input=element('input');
      input.type='radio';input.name='sdd-file-order';input.value=mode;input.checked=prefs.mode===mode;
      label.append(input,element('span',checked));
      input.onchange=()=>{if(input.checked){prefs.mode=mode;render()}};
    }
    switchMode('subject','Por assunto');
    switchMode('folder','Ver por pasta');
    function fileLink(parent,file,title,path){
      const item=action(parent,title,()=>open({file}));
      item.dataset.sourceFile=file;
      if(path)item.append(element('small',path));
      return item;
    }
    function folderView(){
      const dirs=new Map([['',files]]);
      for(const [file,name] of map.sources){
        const parts=name.split('/'),leaf=parts.pop();
        let container=files,path='';
        for(const part of parts){
          path+=part+'/';
          if(!dirs.has(path)){
            const node=group(container,'details','sdd-file-folder');
            node.append(element('summary',part));
            dirs.set(path,node);
          }
          container=dirs.get(path);
        }
        fileLink(container,file,leaf);
      }
    }
    function subjectView(){
      for(const bucket of window.reversaSdd.catalog(project.docs,map,indexLinks)){
        const details=group(files,'details','sdd-file-subject');
        const summary=element('summary'),caption=element('span',bucket.label);
        const count=bucket.entries.length;
        summary.setAttribute('aria-label',bucket.label+', '+count+(count===1?' arquivo':' arquivos'));
        summary.append(caption,element('small',String(count)));
        details.append(summary);
        details.open=prefs.expanded.has(bucket.label);
        details.ontoggle=()=>details.open?prefs.expanded.add(bucket.label):prefs.expanded.delete(bucket.label);
        const list=group(details,'ul','sdd-file-group');
        for(const {file,title,path} of bucket.entries){
          const item=element('li');
          list.append(item);fileLink(item,file,title,path);
        }
      }
    }
    function render(){
      rendered=true;
      files.replaceChildren();
      files.dataset.order=prefs.mode;
      caption.textContent=map.sources.size===1?'1 arquivo no acervo':map.sources.size+' arquivos no acervo';
      if(prefs.mode==='folder')folderView();else subjectView();
    }
    disclosure.onclick=()=>{if(!tree.open&&!rendered)render()};
    tree.ontoggle=()=>{
      prefs.open=tree.open;
      if(tree.open&&!rendered)render();
    };
    if(tree.open)render();
  }

  const queries=new WeakMap();
  function navigation(parent,project,meta,markdown,open,visual){
    const docs=project.docs;
    const map=window.reversaSdd.build(docs,meta,(body,source)=>references(markdown,project.path,body,source));
    const section=Object.hasOwn(docs,project.docSection)?project.docSection:null;
    const nav=group(parent,'section','sdd-nav','Navegação da documentação');
    nav.dataset.reader=section?'true':'false';
    const row=group(nav,'div','sdd-meta');
    const level=element('span','Nível · ');
    level.append(element('strong',map.level));row.append(level);
    const evidence=group(row,'details','sdd-evidence');
    evidence.append(element('summary',map.coverage));
    if(map.partial)evidence.classList.add('is-partial');
    for(const line of map.evidence)evidence.append(element('p',line));
    if(meta.folder)evidence.append(element('p','Pasta de origem · '+meta.folder));
    else if(!map.evidence.length)evidence.append(element('p','Ainda não há arquivos Markdown para consultar.'));
    if(visual&&!section)action(row,'Abrir versão visual',visual,'rr-back');
    if(!map.sources.size)return null;

    function jump(entry){
      if(nav.isConnected&&Object.hasOwn(docs,entry.file))open(entry);
    }
    function links(parent,entries){
      for(const entry of entries){
        const b=action(parent,entry.label,()=>jump(entry));
        const area=parent.closest('.sdd-area,.sdd-options nav')?.getAttribute('aria-label');
        if(area)b.setAttribute('aria-label',entry.label+' · '+area);
        if(entry.file===section)b.setAttribute('aria-current','page');
      }
    }
    if(section){
      const bar=group(nav,'div','sdd-options');
      action(bar,'Voltar ao mapa',()=>open(null),'rr-back');
      if(visual)action(bar,'Abrir versão visual',visual,'rr-back');
      const caption=group(bar,'span','sdd-reader-caption');
      const current=docs[section].match(/^#\s+(.+)$/m)?.[1]?.trim()||map.sources.get(section);
      caption.textContent=current;
      const area=map.areas.find(x=>x.items.some(i=>i.file===section));
      if(area){
        const other=group(bar,'nav','sdd-links',area.name);
        links(other,area.items);links(other,area.related);
      }
      return section;
    }

    const tools=group(nav,'div','sdd-tools');
    const input=element('input');input.type='search';input.placeholder='Buscar na documentação';input.maxLength=180;
    input.setAttribute('aria-label',input.placeholder);
    tools.append(input);
    const clear=action(tools,'Limpar',()=>{input.value='';input.dispatchEvent(new Event('input'));input.focus()},'sdd-clear');
    clear.hidden=true;
    const helper=group(nav,'p','sdd-search-hint');
    helper.textContent='Busque por um assunto, um título ou pelo nome de um arquivo.';
    const results=group(nav,'div','sdd-results');
    const list=group(nav,'div','sdd-map');
    const indexLinks=map.index?references(markdown,project.path,docs[map.index],map.index):[];
    if(map.index){
      const start=group(list,'section','sdd-start','Comece aqui');
      start.append(element('h3','Comece aqui'));
      const article=docs[map.index];
      const heading=article.match(/^#\s+(.+)$/m)?.[1]?.trim();
      action(start,!heading||heading.toLowerCase()==='comece aqui'?'Abrir guia do projeto':heading,()=>jump({file:map.index}));
      const used=new Set();
      const destinations=indexLinks.filter(link=>{
        const id=[link.file,link.fragment,link.destinationLine].join(':');
        if(!link.caption||link.file===map.index||!map.sources.has(link.file)||used.has(id))return false;
        used.add(id);return true;
      });
      const sections=new Set();
      const first=destinations.filter(link=>{if(sections.has(link.label))return false;sections.add(link.label);return true});
      const shortcuts=[...first,...destinations.filter(link=>!first.includes(link))].slice(0,6);
      if(shortcuts.length){
        const quick=group(start,'nav','sdd-start-links','Atalhos do guia');
        for(const {file,caption,label,fragment,destinationLine} of shortcuts){
          const b=action(quick,caption,()=>jump({file,fragment,line:destinationLine}));
          if(label&&label.toLowerCase()!=='comece aqui'){
            const category=element('small',label);
            category.className='sdd-start-category';
            category.setAttribute('aria-hidden','true');
            b.prepend(category);
          }
        }
      }
    }
    const overview=map.overview.filter(entry=>entry.file!==map.index);
    if(overview.length){
      list.append(element('h3','Visão geral'));
      links(group(list,'nav','sdd-links','Visão geral do projeto'),overview);
    }
    if(map.areas.length){
      const heading=group(list,'div','sdd-catalog-title');
      heading.append(element('h3','Áreas e fluxos'),element('span',map.areas.length===1?'1 área':map.areas.length+' áreas'));
      const catalog=group(list,'div','sdd-catalog');
      const compact=map.areas.length>8;
      for(const area of map.areas){
        const line=group(catalog,compact?'details':'section','sdd-area',area.name);
        const name=group(line,compact?'summary':'div','sdd-name');
        name.append(element('strong',area.name));
        if(area.absent.length)name.append(element('small','Indisponível · '+area.absent.join(', ')));
        const parts=group(line,'div','sdd-links');
        links(parts,area.items);
        if(area.related.length)links(group(parts,'div','sdd-related'),area.related);
      }
    }
    fileTree(nav,project,map,indexLinks,jump);
    const loose=!map.areas.length&&!map.overview.some(x=>/\/(readme|index|prd)\.md$/i.test('/'+x.file));
    function filter(){
      const query=input.value.trim();
      results.replaceChildren();list.hidden=!!query;clear.hidden=!query;
      if(loose)for(const el of nav.parentElement.querySelectorAll(':scope > .rs-document,:scope > .document-location,:scope > .rr-label'))el.hidden=!!query;
      if(!query)return;
      const hits=window.reversaSdd.search(docs,query);
      const status=element('p',hits.length?hits.length===1?'1 documento encontrado':hits.length+' documentos encontrados':'Nenhum resultado. Tente outra palavra.');
      status.setAttribute('role','status');results.append(status);
      for(const entry of hits){
        const b=action(results,entry.label||map.sources.get(entry.file),()=>jump(entry));
        b.append(element('small',map.sources.get(entry.file)+' · linha '+entry.line));
      }
    }
    let timer;
    input.oninput=()=>{
      queries.set(project,input.value);
      clearTimeout(timer);timer=setTimeout(()=>{if(nav.isConnected)filter()},120);
    };
    input.value=queries.get(project)||'';
    if(input.value)queueMicrotask(()=>{if(nav.isConnected)filter()});
    return loose?map.sources.keys().next().value:null;
  }
  return Object.freeze({options,diagrams,resolveLink,locate,navigation});
})();
