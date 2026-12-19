// The desktop owns every GitHub operation. The dialog only presents its next decision.
window.reversaGitHub = function ({ dlg, h, btn, info, project, key, desktop, link, saveIdentity, linked }) {
  dlg.classList.add('github-dialog');
  dlg.append(h('small', project.name));
  const label = (parent, caption, field) => {
    const wrap = h('label', undefined, 'rr-label');
    field.setAttribute('aria-label', caption);
    wrap.append(h('span', caption), field);
    parent.append(wrap);
    return field;
  };
  const account = label(dlg, 'Conta GitHub', h('select'));
  account.add(new Option('Escolher depois', ''));
  for (const item of info.accounts) account.add(new Option(item.login + ' · ' + item.host, item.id));
  account.value = info.accounts.find(item => item.id === project.github)?.id || info.suggested || '';
  const selected = () => info.accounts.find(item => item.id === account.value);
  const controls = h('div', undefined, 'cm-model-actions');
  const panel = h('section', undefined, 'gh-publication');
  const releases = h('section', undefined, 'gh-publication');
  dlg.append(controls, panel, releases);
  btn(controls, 'Vincular conta GitHub', link);
  btn(controls, 'Salvar', () => run('Salvando conta…', async () => {
    await saveIdentity(account.value || null);
    dlg.close();
  }));
  const status = h('p', '', 'gh-status');
  status.setAttribute('role', 'status');
  const actions = h('div', undefined, 'gh-actions');
  const row = (title, text) => {
    const line = h('div', undefined, 'gh-detail');
    line.append(h('small', title), h('span', text));
    return line;
  };
  if (info.local) {
    const local=info.local, summary=h('section');
    summary.append(row('Raiz Git',local.root || 'Sem raiz Git identificada'),row('Branch',local.branch || '—'));
    if (!local.remotes.length) summary.append(row('Remoto',local.root?'Git local sem remoto':'—'));
    for (const remote of local.remotes) {
      summary.append(row(remote.name+' · fetch',remote.fetch || 'Não reconhecido ou ambíguo'),
        row(remote.name+' · push',remote.push || 'Não reconhecido ou ambíguo'));
    }
    if (local.blocked) summary.append(h('small',local.blocked));
    dlg.insertBefore(summary,account.parentElement);
    if (!local.blocked) {
      const area=h('section',undefined,'gh-publication');
      dlg.insertBefore(area,panel);
      btn(area,'Vincular repositório existente',()=>{
        area.replaceChildren(h('h4','Vincular repositório existente'));
        repositoryForm({dlg,h,btn,desktop,area,account,key,initial:local.origin,complete:linked});
      });
    }
  }
  let busy = false;
  async function run(message, task, retry) {
    if (busy) return;
    busy = true;
    const enabled = [...dlg.querySelectorAll('button:enabled,input:enabled,select:enabled')];
    for (const element of enabled) element.disabled = true;
    status.textContent = message;
    try { await task(); }
    catch (error) {
      status.textContent = error.message;
      if (retry) retry();
    } finally {
      for (const element of enabled) element.disabled = false;
      busy = false;
      if (dlg.open) status.scrollIntoView({ block: 'nearest' });
    }
  }
  dlg.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  dlg.addEventListener('click', event => { if (busy && event.target === dlg) event.stopImmediatePropagation(); }, true);

  function existing(entry) {
    const { target, revision } = info;
    panel.append(h('h4', 'Enviar alterações'), row('Destino', target.url));
    if (revision) panel.append(row('Origem local', project.path + ' · ' + revision.branch), row('Commit', revision.commit),
      row('Branch de destino', 'refs/heads/' + revision.branch));
    panel.append(status, actions);
    if (!entry?.push) {
      status.textContent = entry?.reason || 'Escolha uma conta com permissão de escrita neste repositório.';
      return;
    }
    if (!revision) {
      status.textContent = 'Confira se a branch local tem um commit antes de enviar.';
      return;
    }
    status.textContent = 'O envio inclui o histórico da branch acima. Confira a conta, a origem e o destino.';
    btn(actions, 'Enviar alterações para o GitHub', () => {
      actions.replaceChildren();
      btn(actions, 'Cancelar', render);
      btn(actions, 'Confirmar envio', () => run('Enviando…', async () => {
        await saveIdentity(entry.id);
        const sent = await desktop['github-push']({ key, account: entry.id, url: target.url, ...revision });
        actions.replaceChildren();
        status.textContent = 'Envio concluído por ' + sent.account + ' na branch ' + sent.branch + '.' + (sent.warning ? ' ' + sent.warning : '');
      }, () => actions.replaceChildren()), 'rr-primary');
    });
  }

  function first(entry) {
    const local = info.initial;
    panel.append(h('h4', 'Primeiro envio privado'));
    if (!local || local.state === 'blocked' || !entry) {
      status.textContent = local?.message || 'Este projeto ainda não tem um destino GitHub. Escolha a conta proprietária para preparar o envio.';
      panel.append(status);
      return;
    }
    panel.append(h('small', 'Este projeto ainda não tem um destino padrão. A preparação preserva a pasta local e não envia arquivos.'));
    const restriction = local.pinned && row('Única versão permitida para o primeiro envio', local.pinned);
    if (restriction) panel.append(restriction);
    const repository = label(panel, 'Nome do repositório privado', h('input'));
    repository.maxLength = 100;
    repository.value = (entry.id === project.github && local.repository) || project.name.replace(/[^\w.-]+/g, '-').slice(0, 100);
    const destination = h('small');
    const details = h('div');
    panel.append(destination, status, details, actions);
    const payload = () => ({ key, account: entry.id, host: entry.host, owner: entry.login, repository: repository.value.trim() });
    function verify() {
      if (restriction) restriction.hidden = false;
      actions.replaceChildren();
      details.replaceChildren();
      btn(actions, 'Verificar destino', () => request('check'), 'rr-primary');
    }
    function reset() {
      destination.textContent = entry.host + '/' + entry.login + '/' + repository.value.trim();
      status.textContent = (entry.id === project.github ? '' : 'Ao verificar, você salva essa conta no projeto. ') +
        'Verifique um repositório existente ou consulte o nome antes de criar um novo.';
      verify();
    }
    function request(action, ticket, revision) {
      const loading = { check: 'Verificando destino…', create: 'Criando repositório privado…',
        disable: 'Desativando Actions…', review: 'Conferindo o envio…', send: 'Conferindo novamente e enviando…' };
      return run(loading[action], async () => {
        if (action === 'check' && project.github !== entry.id) await saveIdentity(entry.id);
        const reply = await desktop['github-first']({ ...payload(), action, ticket, ...revision });
        present(reply);
        if (dlg.open) actions.lastElementChild?.scrollIntoView({ block: 'nearest' });
      }, verify);
    }
    function present(reply) {
      const { state, ticket, revision } = reply;
      verify();
      status.textContent = reply.message;
      if (state === 'blocked') return;
      actions.replaceChildren();
      if (state === 'sent') return;
      btn(actions, 'Voltar', reset);
      if (state === 'unknown' || state === 'enabled') {
        const create = state === 'unknown';
        details.append(row(create ? 'Criar vazio e privado' : 'Desativar Actions somente neste repositório', reply.url));
        btn(actions, create ? 'Criar repositório privado' : 'Desativar GitHub Actions', () =>
          request(create ? 'create' : 'disable', ticket), 'rr-primary');
      } else if (state === 'ready') {
        if (!local.candidates.length) {
          details.append(h('p', 'Falta uma branch local com um único commit sem histórico anterior. Peça ao Reversa para preparar essa versão e reabra esta janela.'));
          return;
        }
        const candidate = label(details, 'Versão local', h('select'));
        candidate.add(new Option('Escolha o commit revisado', ''));
        local.candidates.forEach(({ source, commit }, i) => candidate.add(new Option(source + ' · ' + commit.slice(0, 12), String(i))));
        const sha = h('small');
        details.append(sha);
        const branch = label(details, 'Branch de destino no GitHub', h('input'));
        branch.value = 'main';
        const review = btn(actions, 'Revisar envio', () => request('review', ticket,
          { ...local.candidates[candidate.value], branch: branch.value.trim() }), 'rr-primary');
        candidate.onchange = branch.oninput = () => {
          sha.textContent = local.candidates[candidate.value]?.commit || '';
          review.disabled = !sha.textContent || !branch.value.trim();
        };
        review.disabled = true;
      } else if (state === 'review') {
        if (restriction) restriction.hidden = true;
        details.append(row('Origem local', reply.folder + ' · refs/heads/' + revision.source),
          row('Único commit', revision.commit), row('Destino privado', reply.url + ' · refs/heads/' + revision.branch),
          h('small', 'O envio inclui os arquivos desse commit. Nenhuma outra branch, tag ou alteração pendente será enviada.'));
        btn(actions, 'Confirmar envio', () => request('send', ticket, revision), 'rr-primary');
      }
    }
    repository.oninput = reset;
    reset();
  }
  function render() {
    panel.replaceChildren();
    actions.replaceChildren();
    status.textContent = '';
    if (info.target) existing(selected());
    else first(selected());
  }

  function releaseSection() {
    releases.replaceChildren(h('h4', 'GitHub Releases'), h('p',
      'Enviar alterações atualiza apenas a branch. Versões estáveis e instaladores ficam no GitHub Releases.'));
    const target = info.target;
    const visibility = info.accounts.find(account => account.repositoryVisibility === 'private' || account.repositoryVisibility === 'public')?.repositoryVisibility;
    if (!target) {
      releases.append(h('small', 'Sem destino GitHub vinculado. Conclua o primeiro envio privado para usar Releases neste projeto.'));
      return;
    }
    if (target.host !== 'github.com' || !/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(target.owner) ||
        !/^[A-Za-z0-9_.-]+$/.test(target.repository) || /^\.{1,2}$/.test(target.repository) ||
        target.url !== 'https://github.com/' + target.owner + '/' + target.repository + '.git') {
      releases.append(h('small', 'Destino incompatível com a abertura de Releases por aqui.'));
      return;
    }
    if (!visibility) {
      releases.append(h('small', 'O destino está vinculado, mas o acesso ao repositório ainda não foi verificado com uma conta GitHub.'));
      return;
    }
    if (visibility === 'private') releases.append(h('small', 'Repositório privado. As Releases só ficam disponíveis para quem tem acesso.'));
    const controls = h('div', undefined, 'gh-actions');
    const feedback = h('small', '', 'gh-status');
    feedback.setAttribute('role', 'status');
    releases.append(feedback, controls);
    btn(controls, 'Abrir GitHub Releases', async () => {
      feedback.textContent = '';
      try { await desktop['open-source'](target.url.slice(0, -4) + '/releases'); }
      catch (error) { feedback.textContent = error.message; }
    });
  }
  account.onchange = render;
  render();
  releaseSection();
  return account;
};


window.reversaImportGitHub = function ({dlg,h,btn,desktop,accounts,complete,login}) {
  dlg.classList.add('github-dialog');
  const account=h('select'),label=h('label',undefined,'rr-label');
  account.setAttribute('aria-label','Conta GitHub');
  account.add(new Option('Sem login · somente públicos',''));
  for (const item of accounts.filter(a=>a.host==='github.com')) account.add(new Option(item.login,item.id));
  label.append(h('span','Conta GitHub'),account);
  const area=h('section',undefined,'gh-publication');
  dlg.append(label);
  if (account.options.length===1) btn(dlg,'Vincular conta GitHub',login);
  dlg.append(area);
  repositoryForm({dlg,h,btn,desktop,area,account,complete});
};

function repositoryForm({dlg,h,btn,desktop,area,account,key,initial,complete}) {
  const linking=!!key;
  const field=(caption,tag='input')=>{
    const label=h('label',undefined,'rr-label'),input=h(tag);
    input.setAttribute('aria-label',caption);
    label.append(h('span',caption),input);
    area.append(label);
    return input;
  };
  const visibility=v=>v==='private'?'Privado':'Público';
  const list=h('div'),status=h('p','','gh-status'),review=h('div'),controls=h('div',undefined,'gh-actions');
  status.setAttribute('aria-live','polite');
  let ticket,working=false,confirming=false;
  function reset(){
    if (ticket) void desktop['github-cancel'](ticket).catch(()=>{});
    ticket=null;
    review.replaceChildren();
    status.textContent='';
  }
  async function run(message,task){
    if (working) return;
    working=true;
    const enabled=[...dlg.querySelectorAll('button:enabled,input:enabled,select:enabled')];
    for (const item of enabled) item.disabled=true;
    status.textContent=message;
    try { await task(); }
    catch(error){reset();status.textContent=error.message;}
    finally {
      for (const item of enabled) item.disabled=false;
      working=false;
      if (dlg.open) (review.lastChild || status).scrollIntoView({block:'nearest'});
    }
  }
  const repos=field('Meus repositórios','select');
  area.append(list);
  const url=field('URL do GitHub');
  url.placeholder='https://github.com/conta/projeto';
  url.value=initial || '';
  url.autocomplete='off';
  function chooseAccount(){
    reset();
    repos.replaceChildren(new Option('Escolha um repositório ou cole a URL',''));
    repos.parentElement.hidden=true;
    list.replaceChildren();
    if (account.value) btn(list,'Listar meus repositórios',()=>load(1));
  }
  function load(page){
    return run('Consultando a conta…',async()=>{
      const result=await desktop['github-repos']({account:account.value,page});
      repos.parentElement.hidden=false;
      for (const r of result.items) repos.add(new Option(r.full+' · '+visibility(r.visibility),r.url));
      list.replaceChildren();
      if (result.more) btn(list,'Carregar mais',()=>load(page+1));
      status.textContent=repos.options.length>1?'':'Nenhum repositório próprio acessível.';
    });
  }
  account.addEventListener('change',chooseAccount);
  chooseAccount();
  repos.onchange=()=>{reset();url.value=repos.value};
  url.oninput=()=>{
    reset();repos.value='';
    if (/:\/\/[^/]*@|[?#]/.test(url.value)) {
      url.value='';
      status.textContent='Use uma URL sem credenciais nem parâmetros.';
    }
  };
  let folder;
  if (linking) {
    area.append(h('small','Use a raiz Git do projeto. O vínculo não envia nem baixa commits.'));
    btn(controls,'Verificar vínculo',()=>preview('link'));
  } else {
    folder=field('Pasta de destino');
    folder.placeholder='Pasta nova ou vazia';
    folder.oninput=reset;
    btn(area,'Escolher pasta',async()=>{
      try {
        const choice=await desktop['pick-folder']();
        if (choice){reset();folder.value=choice}
      } catch(error){status.textContent=error.message}
    });
    area.append(h('p','Cole uma URL pública ou selecione uma conta com acesso. Para um projeto público de terceiros, você também pode criar uma cópia na sua conta.'));
    btn(controls,'Verificar origem',()=>preview('clone'));
    btn(controls,'Fazer fork e clonar',()=>preview('fork'));
  }
  area.append(controls,status,review);
  dlg.addEventListener('close',reset);
  dlg.addEventListener('cancel',event=>{if(confirming)event.preventDefault()});
  dlg.addEventListener('click',event=>{if(confirming && event.target===dlg)event.stopImmediatePropagation()},true);
  url.focus();
  function preview(mode){
    reset();
    return run('Verificando origem e acesso…',async()=>{
      const p=await desktop['github-preview']({mode,key,account:account.value || null,url:url.value.trim(),folder:folder?.value.trim()});
      if (!dlg.open) return desktop['github-cancel'](p.ticket);
      ticket=p.ticket;
      const captions={link:'Confirmar vínculo',clone:'Clonar e abrir',create:'Confirmar criação do fork e clonar',reuse:'Reutilizar fork e clonar'};
      const row=(caption,value)=>{
        const line=h('div',undefined,'gh-detail');
        line.append(h('small',caption),h('span',value));review.append(line);
      };
      status.textContent='Confira os dados antes de confirmar.';
      row('Conta',p.login || 'Sem login');
      row('Origem · '+visibility(p.visibility),p.url);
      if (p.destination) row(p.action==='create'?'Criar fork público':'Reutilizar fork público existente',p.destination);
      row(linking?'Raiz Git':'Pasta',p.folder);
      if (p.history) review.append(h('p',p.history));
      if (p.action==='create') review.append(h('small','Cancelar o clone não exclui um fork já solicitado.'));
      const actions=h('div',undefined,'gh-actions');
      review.append(actions);
      btn(actions,'Cancelar',reset);
      btn(actions,captions[p.action],()=>run(linking?'Vinculando…':p.action==='create'?'Aguardando o fork e preparando a cópia…':'Preparando a cópia local…',async()=>{
        confirming=true;
        actions.replaceChildren();
        if (!linking) btn(actions,'Cancelar operação',async e=>{
          e.currentTarget.disabled=true;
          status.textContent='Cancelando…';
          await desktop['github-cancel'](ticket).catch(()=>{});
        });
        try {
          const result=await desktop['github-confirm']({key,ticket,action:p.action});
          ticket=null;
          await complete({...result,account:account.value || null});
          dlg.close('ok');
        } finally { confirming=false; }
      }),'rr-primary');
    });
  }
}
