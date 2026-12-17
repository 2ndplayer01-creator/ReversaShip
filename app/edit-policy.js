// User-owned settings. A message can show the editor but never grants permission.
window.reversaEdits = (() => {
  function creation(parent, checked, change, h) {
    const label = h('label', undefined, 'edit-consent');
    const input = h('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.onchange = () => change(input.checked);
    const caption = h('span');
    caption.append(h('strong', 'Permitir que o Reversa crie e edite código'),
      h('small', 'Vale só para a nova pasta. Desmarque para começar apenas com planejamento e documentação.'));
    label.append(input, caption);
    parent.append(label);
    return input;
  }

  function request(text) {
    if (!/reversa-config\.json|allowLegacyEdits|allowedPaths/i.test(text) ||
        !/bloque|imped|recus|liber[ae]|autoriza|permissão|fora d[oa]|não (?:posso|consegui|permite)|salve (?:a|esta) configura/i.test(text)) return null;
    // Suggestions are inert until the user chooses them, reviews the paths and saves.
    for (const block of text.matchAll(/\x60{3}(?:json)?\s*(\{[\s\S]*?\})\s*\x60{3}/gi)) {
      try {
        const {allowedPaths, allowLegacyEdits} = JSON.parse(block[1]);
        if (allowLegacyEdits === true && Array.isArray(allowedPaths) && allowedPaths.length &&
            allowedPaths.every(x => typeof x === 'string' && x.trim() && !/[\r\n\0]/.test(x))) return {suggested:allowedPaths};
      } catch { /* Leave the original message visible for review. */ }
    }
    return {};
  }

  const descriptions = {
    blocked: 'O Reversa pode planejar e documentar. A edição do código fica bloqueada.',
    limited: 'Informe um caminho por linha. Use src/** para permitir uma pasta inteira ou app.js para um arquivo.',
    project: 'Permite criar e alterar código em toda a pasta deste projeto. As aprovações de cada fluxo continuam valendo.'
  };

  function open({desktop, key, folder, dlg, root, h, btn, suggested, onSaved, canResume}) {
    dlg.classList.add('edit-dialog');
    const controls = h('div'), status = h('p', 'Lendo a permissão atual…', 'rr-minor');
    status.setAttribute('role','status');
    const select = h('select'), paths = h('textarea'), help = h('small'), label = h('label', undefined, 'rr-label');
    const scope = h('label', undefined, 'rr-label');
    scope.append(h('span','Edição de código'), select);
    for (const [value, text] of [['blocked','Apenas planejar e documentar'],['limited','Somente pastas e arquivos escolhidos'],['project','Toda a pasta do projeto']]) {
      select.add(new Option(text, value));
    }
    label.append(h('span','Caminhos permitidos'), paths);
    paths.rows = 4;
    paths.spellcheck = false;
    paths.placeholder = 'src/**\ntest/**';
    const actions = h('div',undefined,'cm-model-actions');
    const save = btn(actions,'Salvar permissão',()=>commit(false),'rr-primary');
    const resume = canResume && btn(actions,'Salvar e continuar',()=>commit(true));
    const reload = btn(dlg,'Reler configuração',load);
    dlg.append(h('small',folder), controls, status, reload);
    controls.append(scope, help, label);
    const browse = btn(controls,'Adicionar pasta…',async()=>{
      browse.disabled=true;
      try {
        const value=await desktop['pick-folder'](key);
        if(value && dlg.open) addPaths([value]);
      } catch(error) { failure(error); }
      finally { browse.disabled=false; }
    });
    function addPaths(newPaths) {
      select.value='limited';
      paths.value=[...new Set([...paths.value.split(/\r?\n/).filter(Boolean), ...newPaths])].join('\n');
      update();
      paths.focus();
    }
    let current, pending = false;
    if (suggested) {
      const use = btn(controls,'Usar caminhos sugeridos pelo Reversa',()=>addPaths(suggested));
      use.title=suggested.join('\n');
    }
    controls.append(actions);
    function update() {
      help.textContent=descriptions[select.value];
      label.hidden=select.value!=='limited';
      browse.hidden=label.hidden;
      browse.disabled=pending;
      const disabled = pending || !current || (!label.hidden && !paths.value.trim());
      save.disabled = disabled;
      if (resume) resume.disabled = disabled || select.value==='blocked' || !canResume();
      for (const item of controls.querySelectorAll('select,textarea,button[title]')) item.disabled=pending;
    }
    function failure(error) {
      status.textContent=error.message || 'Não foi possível acessar a permissão.';
      status.className='entry-error';
      reload.hidden=false;
    }
    async function load() {
      if (pending) return;
      pending=true;
      reload.hidden=true;
      controls.hidden=true;
      status.className='rr-minor';
      status.textContent='Lendo a permissão atual…';
      try {
        current=await desktop['edit-policy'](key);
        select.value=current.mode;
        paths.value=current.paths.join('\n');
        controls.hidden=false;
        status.textContent=canResume?'Salvar e continuar informa a mudança ao Reversa na tarefa atual.':'A alteração vale apenas neste projeto.';
      } catch(error) { failure(error); }
      finally { pending=false; update(); }
    }
    async function commit(resumeAfter) {
      if (pending || !current || save.disabled || (resumeAfter && resume.disabled)) return;
      pending=true;
      update();
      status.className='rr-minor';
      status.textContent='Salvando permissão…';
      reload.hidden=true;
      try {
        current = await desktop['save-edit-policy']({key, revision:current.revision, mode:select.value,
          paths:paths.value.split(/\r?\n/).filter(x=>x.trim())});
      } catch(error) {
        failure(error);
        pending=false;
        update();
        return;
      }
      pending=false;
      if (!dlg.open) return;
      const send = resumeAfter && canResume();
      dlg.close();
      onSaved(current,send);
    }
    select.onchange=update;
    paths.oninput=update;
    root.append(dlg);
    dlg.showModal();
    void load();
  }
  return {creation, request, open};
})();
