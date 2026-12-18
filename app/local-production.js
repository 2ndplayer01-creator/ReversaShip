'use strict';

window.reversaLocalProduction = function ({body,actions,status,dlg,h,btn,action,field,request,
  live,key,desktop,icon,refreshIcons,model,back}) {
  const label='O que você deseja utilizar para o túnel de acesso externo?';
  const text=message=>h('p',message,'rr-minor');
  let preference='';
  const reset=()=>{
    body.replaceChildren();actions.replaceChildren();status.textContent='';
    body.append(h('h4','Deploy local'));
    dlg.scrollTop=0;
  };
  function question() {
    reset();
    const wrap=h('label',undefined,'rr-label'),input=h('textarea');
    input.rows=3;input.value=preference;
    input.setAttribute('aria-label','Sua resposta');
    wrap.append(h('strong',label),h('span','Sua resposta'),input);body.append(wrap);
    const cancel=()=>body.querySelector('.help-close:not([hidden])')?.click();
    dlg.addEventListener('close',cancel,{once:true});
    action('Voltar',()=>{cancel();back()});
    const next=action('Continuar',()=>{
      if(!input.value.trim()||window.reversaAnswerHelp.active(body))return;
      preference=input.value.trim();
      request('Conferindo a produção neste PC…',()=>desktop['local-production']({key,choice:preference}),review);
    },true);
    const update=()=>{next.disabled=!input.value.trim()||window.reversaAnswerHelp.active(body)};
    input.oninput=update;
    window.reversaAnswerHelp.mount({draftOwner:wrap,desktop,h,btn,icon,input,ready:()=>live()&&input.isConnected,update,
      request:{mode:'tunnel',project:key,caption:label,model}});
    refreshIcons();update();input.focus();
  }
  function review(state,notice='') {
    reset();
    const {commit,dev,saved,running}=state;
    const short=id=>id.slice(0,12);
    const args={key,choice:preference};
    const summary=title=>{
      const box=h('div',undefined,'update-summary');
      box.append(h('strong',title));body.append(box);
      return box;
    };
    const change=(op,target,done)=>request('Conferindo o serviço local…',
      ()=>desktop['local-web']({...args,action:op,current:running?.id??null,confirmed:true,...target}),
      result=>review(result,done));
    action('Voltar',question);
    action('Conferir novamente',()=>request('Conferindo o site e a revisão…',()=>desktop['local-production'](args),review));
    body.append(h('strong','Produção neste computador'));
    if(notice)status.textContent=notice;
    if(running){
      const box=summary((running.verified?'Site em execução':'Verificação HTTP pendente')+' · '+short(running.commit));
      box.append(h('small',running.url+(running.verified?' · HTTP 200 e conteúdo conferido':'')),
        h('small','O site roda neste PC. Consulte o estado do túnel para saber se está acessível de fora.'));
      const controls=h('div',undefined,'cm-model-actions');
      if(running.previous)btn(controls,'Voltar para '+short(running.previous),
        ()=>change('rollback',{commit:running.previous},'Versão anterior restaurada.'),'rr-back');
      btn(controls,'Desligar site',()=>change('stop',{},'Site desligado. A porta foi liberada.'),'rr-back');
      box.append(controls);
    }
    if(state.supported)body.append(text('Cloudflare Tunnel experimental. A integração ainda não foi homologada em um domínio público.'));
    if(state.supported)action('Consultar acesso externo',()=>request('Conferindo o vínculo…',()=>desktop['local-access'](args),access));
    else body.append(text('Sem integração de túnel confirmada. O site fica privado neste PC.'));
    if(state.ssh)body.append(text('O cadastro SSH aponta para este PC. Isso não confirma acesso pela internet.'));
    if(state.reason){body.append(text(state.reason));return}
    if(running?.commit===commit)return;
    const box=summary((saved?'Versão preparada · ':'Versão a preparar · ')+short(commit));
    if(dev.ports.length)box.append(h('small','Portas de desenvolvimento · '+dev.ports.join(', ')));
    if(saved) {
      box.append(h('small','Produção local · http://127.0.0.1:'+saved.port+'/'));
      if(saved.host)box.append(h('small','Endereço pretendido · https://'+saved.host));
      if(!saved.site){
        body.append(text('Esta cópia privada não tem saída estática revisada. Prepare uma nova revisão com a pasta pública do site.'));
        return;
      }
      box.append(h('small','Saída pública · '+saved.site.folder+'/ · '+saved.site.total.toLocaleString('pt-BR')+' bytes'));
      const files=h('div');
      files.style.cssText='max-height:8em;overflow:auto';
      files.tabIndex=0;
      files.setAttribute('aria-label','Arquivos do site');
      for(const file of saved.site.files)files.append(h('div',file));
      box.append(files);
      body.append(text('Confira os arquivos acima. Só eles serão servidos nesta porta, sem abrir um túnel.'+
        (running?' Você poderá voltar à versão atual enquanto o site estiver ligado.':' O site desliga ao encerrar o ReversaShip.')));
      action(running?'Ativar nesta porta':'Iniciar site neste PC',()=>change(running?'activate':'start',
        {commit,port:saved.port,hash:saved.site.hash},'Versão '+short(commit)+' selecionada.'),true);
      return;
    }
    body.append(text('Somente sites estáticos com index.html e arquivos públicos já prontos. Se o projeto precisa de backend, esta opção não inicia a aplicação.'));
    const site=field('Pasta pública no Git',null,'');
    body.append(text('Informe a saída do site na raiz do projeto (public, dist, site, out, www, wwwroot ou build).'));
    const preview=dev.unknown?field('Porta da prévia de desenvolvimento',null,''):null;
    const port=field('Porta exclusiva da produção local',null,running?.port??'');
    port.readOnly=!!running;
    const host=field('Domínio HTTPS já configurado (opcional)',null,'');
    body.append(text('Preparar separa os arquivos para revisão. A versão em uso continua como está.'));
    for(const field of [port,host,preview,site])if(field)field.oninput=()=>{status.textContent=''};
    action('Preparar versão local',()=>request('Separando esta versão no PC…',()=>desktop['local-prepare']({
      ...args,commit,site:site.value.trim(),preview:preview?.value.trim(),port:port.value.trim(),host:host.value.trim()
    }),review),true);
  }
  function access(result) {
    reset();
    action('Voltar',question);
    const args={key,choice:preference};
    if(result.state==='unavailable'){
      body.append(h('strong','Sem integração de túnel confirmada'),text('O app não tem uma conexão verificada para essa escolha. O acesso externo continua sem confirmação. Nenhum túnel foi aberto pelo ReversaShip.'));
      return;
    }
    body.append(text('Cloudflare Tunnel experimental. Use primeiro com um site de teste, sem dados sensíveis.'));
    action('Consultar status',()=>request('Consultando…',()=>desktop['local-access'](args),access));
    if(result.state==='on'||result.state==='unverified'){
      body.append(h('strong',result.state==='on'?'Túnel ativo e verificado por HTTPS':'Conector em execução, acesso HTTPS não confirmado'));
      if(result.origin)body.append(text(result.origin));
      action('Desligar túnel',()=>request('Desligando…',()=>desktop['local-switch']({...args,action:'stop'}),access));
    } else if(result.state==='stopped')body.append(h('strong','Túnel desligado'));
    else if(result.state==='off'&&result.ticket){
      body.append(h('strong','Túnel desligado'),text('Somente o site público desta versão ficará disponível pela internet. Se o PC ou a rede desligar, o acesso cai.'),
        text('Versão · '+result.commit.slice(0,12)),text('Serviço de produção · '+result.endpoint),text('Endereço público · '+result.origin));
      const start=action('Autorizar e ligar túnel',()=>{
        start.disabled=true;
        return request('Conferindo e ligando…',()=>desktop['local-switch']({...args,action:'start',ticket:result.ticket,confirmed:true}),access);
      },true);
    }
  }
  question();
};
