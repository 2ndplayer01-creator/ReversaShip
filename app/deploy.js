'use strict';

window.reversaDeploy = async function ({root,desktop,key,h,btn,roomDialog,opener,name,configure,available,icon,refreshIcons,model}) {
  const dlg = roomDialog('Preparar deploy',opener);
  dlg.classList.add('update-dialog');
  const status = h('p','','rr-minor'), body = h('section'), actions = h('div',undefined,'cm-model-actions');
  status.setAttribute('role','status');
  dlg.append(h('small',name),body,status,actions);
  root.append(dlg);
  dlg.showModal();
  const live = () => dlg.open && dlg.isConnected && available();
  const tests = {node:'Node.js · test.cjs',compose:'Docker Compose · compose.yaml',manual:'Comprovante manual'};
  const sentence = text => h('p',text,'rr-minor');
  const action = (label,fn,primary=false) => btn(actions,label,fn,primary?'rr-primary':'rr-back');
  const next = () => action('Conferir novamente',()=>load(true));
  function field(label,options,value) {
    const wrap=h('label',undefined,'rr-label'), input=h(options?'select':'input');
    input.setAttribute('aria-label',label);
    if (options) for (const [key,text] of options) input.add(new Option(text,key));
    else {input.autocomplete='off';input.maxLength=48}
    if(value!==undefined)input.value=value;
    wrap.append(h('span',label),input);body.append(wrap);
    return input;
  }
  let busy=false;
  async function request(pending,call,done) {
    if (busy||!live()) return;
    busy=true;
    const controls=[...body.querySelectorAll('input,select,button'),...actions.querySelectorAll('button')].filter(c=>!c.disabled);
    controls.forEach(c=>c.disabled=true);
    status.textContent=pending;
    try {
      const value=await call();
      if(live()){status.textContent='';done(value)}
    } catch (error) {
      if(live()){
        status.textContent=error.message;
        if(!actions.childElementCount)next();
      }
    } finally {
      busy=false;
      controls.forEach(c=>c.disabled=false);
    }
  }
  function create(state) {
    body.append(h('h4','Preparar do zero'),sentence('Salvar cria .reversaship/delivery.json no PC. O plano passa a substituir o envio simples por SSH. Para usá-lo, inclua a receita e os testes em um commit do Git.'));
    const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^[^a-z]+/,'').slice(0,48);
    const project=field('Identificador do projeto',null,slug);
    const environment=field('Ambiente',null,'producao');
    const mode=field('Como atualizar', [['','Escolha uma opção'],['automatic','Com executor no servidor'],['project','Com executor na pasta do projeto'],['manual','Com etapas manuais e comprovantes']]);
    const adapter=field('Identificador do adaptador no servidor',null,'');
    const hash=field('SHA-256 do executor revisado',null,'');
    hash.maxLength=64;
    const test=field('Teste local',[]);
    const hint=sentence('');body.append(hint);
    next();
    const save=action('Salvar receita local',()=>request('Salvando somente a receita local…',
      ()=>desktop['deploy-prepare']({key,revision:state.revision,projectId:project.value.trim(),
        environment:environment.value.trim(),mode:mode.value,adapter:adapter.value.trim(),test:test.value,executorSha256:hash.value.trim().toLowerCase()}),
      updated=>render(updated,true,true)),true);
    function settings() {
      const scoped=mode.value==='project',automatic=mode.value==='automatic'||scoped;
      hash.parentElement.hidden=!scoped;
      adapter.parentElement.hidden=!automatic;
      const list=[...state.tests];
      if(mode.value==='manual')list.push('manual');
      test.replaceChildren(...list.map(k=>new Option(tests[k],k)));
      test.parentElement.hidden=!mode.value||!list.length;
      save.disabled=!mode.value||!list.length;
      hint.textContent=!mode.value?'Use letras minúsculas, números e hífen. Os identificadores precisam corresponder ao procedimento do servidor.':
        !automatic?'O app confere o SSH. Backup, restauração, ativação, verificação e retorno exigem comprovantes manuais.':
        !list.length?'Falta o teste do projeto. Prepare .reversaship/test.cjs ou .reversaship/compose.yaml e confira novamente.':
        scoped?'Ao salvar, você confia neste arquivo para o destino indicado. Confira o hash com quem preparou o arquivo .git/reversaship-ops/v1-<sha256>.py. O app exige Python 3 no servidor e não instala nada.':
        'Use o identificador fornecido pelo responsável pelo executor. O app não instala o executor ao salvar.';
    }
    mode.onchange=settings;settings();
  }
  function review(state) {
    body.append(h('h4','Revisar deploy'),sentence('O destino cadastrado e a receita do commit coincidem. Esta leitura local não consulta o servidor.'));
    const select=field('Ambiente da atualização',state.plans.map(p=>[p.id,p.environment]));
    const summary=h('div',undefined,'update-summary');
    body.append(summary);
    const pin=field('Confirmar SHA-256 se ainda não autorizado neste PC',null,'');
    pin.maxLength=64;
    next();
    action('Conferir servidor por SSH',()=>request('Conferindo destino e capacidades por SSH…',
      ()=>desktop['deploy-probe']({key,id:select.value,confirmedHash:pin.value.trim().toLowerCase()}),message=>{status.textContent=message}),true);
    function show() {
      const plan=state.plans.find(p=>p.id===select.value);
      status.textContent='';
      pin.value='';pin.parentElement.hidden=!plan.executorSha256;
      const type=plan.mode==='manual'?'Com etapas manuais':plan.mode==='rehearsal'?'Somente ensaio':'Plano com executor';
      summary.replaceChildren(h('strong',type+' · '+plan.commit.slice(0,12)),
        h('small','Teste local · '+tests[plan.test]),h('small',plan.adapter?'Adaptador · '+plan.adapter:'Comprovantes manuais'));
      if(plan.executorSha256)summary.append(sentence('Executor da pasta · SHA-256 '+plan.executorSha256+'. Se ainda não autorizado, confira o hash fora do repositório antes de confirmar.'));
      if(plan.previous&&!plan.attempted)summary.append(sentence('A revisão mudou. Os comprovantes anteriores não valem para este plano.'));
      summary.append(sentence('A consulta usa o SSH cadastrado. Para conferir as etapas e testar, abra Ambiente e produção → Atualizar servidor.'));
    }
    select.onchange=show;show();
  }
  function render(state,reviewing,saved=false) {
    body.replaceChildren();actions.replaceChildren();
    if(!reviewing){
      const row=btn(body,'',()=>window.reversaLocalProduction({body,actions,status,dlg,h,btn,action,field,request,
        live,key,desktop,icon,refreshIcons,model,back:()=>load(false)}),'task-row');
      row.setAttribute('aria-label','Deploy local');
      const text=h('span',undefined,'task-text');
      text.append(h('strong','Deploy local'),h('small','Preparar a produção neste computador. Acesso público depende de um conector compatível.'));
      row.append(icon('monitor'),text,h('span','›','arrow'));
      body.append(h('h4','Produção por SSH'));
      refreshIcons();
    }
    if (saved)body.append(h('h4','Receita salva neste PC'));
    if(state.destination)body.append(sentence(state.destination));
    if(!state.destination&&(!state.existing||reviewing)){
      body.append(sentence(state.reason));
      action('Configurar destino SSH',()=>{if(live()){dlg.close();configure()}},true);
    } else if(!state.existing&&!reviewing){
      body.append(sentence('Configure o envio para o servidor cadastrado, sem publicar.'));
      action('Preparar do zero',()=>load(true),true);
    } else if(!state.existing)create(state);
    else if(!reviewing){
      body.append(h('h4','Configuração existente'),sentence('Confira a receita, os testes e o destino da revisão atual. A receita existente será preservada.'));
      action('Revisar deploy',()=>load(true),true);
    } else if(state.status==='reviewed')review(state);
    else {
      if(!saved)body.append(h('h4','Revisar deploy'));
      body.append(sentence(state.reason));
      next();
    }
    dlg.scrollTop=0;
  }
  function load(reviewing){
    return request('Conferindo a pasta e a receita local…',()=>desktop['deploy-inspect'](key),state=>render(state,reviewing));
  }
  await load(false);
};
