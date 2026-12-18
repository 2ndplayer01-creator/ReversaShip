// UI-only history. Neither earlier suggestions nor the explanation are session answers.
window.reversaAnswerHelp = (() => {
  const panels = new WeakMap();
  const mcpTargets = new WeakMap();
  const active = parent => [...parent.querySelectorAll('.answer-help[data-open]:not([data-explain])')]
    .some(el=>!el.previousElementSibling?.hidden);
  function helping(run) {
    return !!panels.get(run.current)?.size;
  }
  function mount({ run, draftOwner, request, input, original, ready, update, h, btn, icon, desktop, anchor, selection, explain=false }) {
    const compose = request.mode==='compose';
    const key = JSON.stringify([run?.token, request.document || request.followup || request.question, request.field, request.caption]);
    const owner = draftOwner || (request.document ? run : run.current);
    if (!panels.has(owner)) panels.set(owner, new Map());
    const cache = panels.get(owner);
    const state = cache.get(key) || { replies:[], open:false };
    const el = h('section', undefined, 'answer-help');
    el.setAttribute('aria-label',compose?'Ajuda para escrever o pedido':'Ajuda para responder');
    (anchor || input.closest('label')).after(el);
    const contextOnly=!!selection || explain;
    let preference;
    if (contextOnly) {
      request.mode=explain?'explain':'choice';
      el.toggleAttribute('data-explain',explain);
      preference=h('label',undefined,'rr-label');
      input=h('textarea');
      input.rows=2;
      input.value=state.preference || '';
      input.addEventListener('input',()=>{state.preference=input.value});
      preference.append(h('span',explain?'Sua dúvida (opcional)':'Sua dúvida ou preferência (opcional)'),input);
    }
    const selected=()=>selection?.filter(o=>o.type==='checkbox'?o.checked:o.selected).map(o=>o.value);
    const focus=()=> (anchor?.querySelector('select,input,button') || (contextOnly?ask:input)).focus();
    const tools = h('div', undefined, 'help-tools');
    const ask = btn(tools, '', () => void generate(), 'help-ask');
    const askText = h('span');
    ask.append(icon(compose?'wand-sparkles':'message-circle-question-mark'),askText);
    ask.title = compose ? 'A IA do ReversaShip melhora o texto em uma conversa separada. Você decide o que enviar.' : 'A pergunta e o rascunho vão para uma conversa separada. Escolha o modelo em Contas conectadas → IA do ReversaShip.';
    const close = btn(tools, 'Fechar ajuda', () => {
      reset();
      render();
      focus();
    }, 'help-close');
    const note = h('div', undefined, 'help-note');
    note.setAttribute('role','status');
    const result = h('div', undefined, 'help-result');
    const options = h('div', undefined, 'help-options');
    const accept = btn(options, 'Aceitar sugestão', () => decide(true), 'rr-primary');
    const own = btn(options, compose?'Usar meu texto':'Usar resposta que escrevi', () => decide(false), 'rr-back');
    const hint = h('small',undefined,'help-hint');
    hint.textContent = compose ? 'A sugestão só altera o rascunho. Confira o pedido antes de enviar.' :
      explain ? 'A decisão é sua. Use os controles originais para continuar.' :
      selection ? 'Aceitar apenas marca a sugestão. Confira e confirme no formulário.' :
      request.document ? 'Sua escolha fica no campo. Só o botão Enviar encaminha as respostas marcadas ao Reversa.' :
      'Sua escolha preenche este campo. Confira o texto antes de enviar.';
    el.append(tools,note,result,options,hint);
    if (preference) tools.after(preference);

    function reset() {
      cache.delete(key);
      const id = state.pending;
      if (id) void desktop['cancel-answer-help'](id).catch(()=>{});
      state.externalDone?.('cancelada_no_app');
      delete state.externalDone;
      state.pending = null;
      state.open = false;
      state.error = '';
      state.replies = [];
      if (preference) state.preference=input.value='';
    }
    function decide(useSuggestion) {
      if (!el.isConnected || input.disabled || !ready() || !state.open || useSuggestion && state.pending) return;
      if (explain || anchor?.hidden) return;
      if (selection) {
        const values=state.replies.at(-1)?.selection;
        if (!values?.length || !values.every(id=>selection.some(o=>o.value===id))) return;
        const target=selection[0].closest('select') || selection[0];
        if (target.disabled || (!(target.multiple || target.type==='checkbox') && values.length!==1)) return;
        for (const option of selection) {
          if (option.type==='checkbox') option.checked=values.includes(option.value);
          else option.selected=values.includes(option.value);
        }
        reset();
        target.dispatchEvent(new Event('change',{bubbles:true}));
        render();
        focus();
        return;
      }
      const text = useSuggestion ? state.replies.at(-1)?.suggestion : input.value;
      if (!text?.trim()) return;
      // Choosing text only edits the draft. The form owns submission.
      reset();
      input.value = text;
      render();
      input.dispatchEvent(new Event('input', {bubbles:true}));
      input.focus();
    }
    async function generate(externalDone) {
      if (!el.isConnected || input.disabled || ask.disabled || !ready() || state.pending) {externalDone?.('indisponivel_no_app');return;}
      const draft = externalDone ? '' : input.value;
      const marked=selected();
      const id = crypto.randomUUID();
      cache.set(key,state);
      state.open = true;
      state.error = '';
      state.pending = id;
      state.externalDone=externalDone;
      render();
      let externalResult='indisponivel_no_app';
      try {
        const prior=externalDone?undefined:state.replies.at(-1);
        const reply = await desktop['answer-help']({ ...request, id, draft, selected:marked, previous:prior?.suggestion || prior?.guidance });
        if (state.pending !== id) return;
        if(externalDone&&!ready()){externalResult='cancelada_no_app';return;}
        state.replies.push({ ...reply, draft, marked });
        externalResult='disponivel_no_app';
      } catch (error) {
        if (state.pending === id) state.error = error.message || 'Tente novamente ou use sua resposta.';
      } finally {
        if (state.pending === id) {
          state.pending = null;
          delete state.externalDone;
          externalDone?.(externalResult);
          state.render(true);
        }
      }
    }
    function controls() {
      const last = state.replies.at(-1);
      const pending = !!state.pending;
      const canWrite = ready();
      const changed=last && ((input.value.trim() && input.value!==last.draft) ||
        (selection && JSON.stringify(selected())!==JSON.stringify(last.marked)));
      askText.textContent = pending ? 'Preparando ajuda…' : state.error ? 'Tentar novamente' :
        last ? (explain?'Revisar orientação':'Revisar sugestão') : compose?'Me ajude a escrever':'Me ajude a responder';
      ask.disabled = pending || !canWrite || compose && !input.value.trim() || !!last && !state.error && !changed;
      if (preference) preference.hidden=!state.open;
      close.hidden = !state.open;
      close.textContent = pending ? 'Cancelar ajuda' : 'Fechar ajuda';
      accept.hidden = explain || !last?.suggestion || !!selection && !last?.selection?.length;
      accept.disabled = pending || !canWrite;
      own.hidden = contextOnly;
      options.hidden = !state.open || accept.hidden && own.hidden;
      own.disabled = !canWrite || !input.value.trim();
      note.textContent = pending ? 'Consultando o modelo. Nada foi enviado ao Reversa.' :
        state.error || (last ? !changed
          ? 'Para revisar, escreva no campo acima o que você quer mudar.'
          : 'Há alterações. Peça uma revisão para considerá-las.' : '');
      note.hidden = !note.textContent;
      note.classList.toggle('help-error', !!state.error);
    }
    function describe(parent,reply,index) {
      const suggested = !explain && reply.suggestion;
      if (reply.guidance) parent.append(h('strong',compose ? 'Como melhorar o pedido' : suggested ? 'Como pensar na resposta' : 'O que considerar'),
        h('p',reply.guidance,'help-guidance'));
      if (suggested) parent.append(h('strong',(compose?'Pedido sugerido ':'Sugestão ') + index),h('p',reply.suggestion,'help-suggestion'));
    }
    function render(reveal=false) {
      el.toggleAttribute('data-open', state.open);
      if (original) original.hidden = state.open;
      options.hidden = hint.hidden = !state.open;
      const last = state.replies.at(-1);
      result.hidden = !last;
      result.replaceChildren();
      if (last) {
        if (state.replies.length > 1) {
          const past = h('details');
          past.append(h('summary',(explain?'Orientações':'Sugestões')+' anteriores (' + (state.replies.length - 1) + ')'));
          state.replies.slice(0,-1).forEach((item,i)=>describe(past,item,i+1));
          result.append(past);
        }
        describe(result,last,state.replies.length);
      }
      controls();
      update?.();
      if (reveal && el.isConnected && (document.activeElement===ask || document.activeElement===document.body)) {
        el.scrollIntoView({block:'nearest'});
      }
    }
    state.render = render;
    if(!compose&&!contextOnly&&!request.document&&!request.followup&&owner===run.current&&request.question){
      let targets=mcpTargets.get(run.current);
      if(!targets)mcpTargets.set(run.current,targets=new Map());
      targets.set(request.field,done=>{
        if(!el.isConnected||!ready()||input.disabled){done('indisponivel_no_app');return;}
        if(state.pending){done('consulta_ja_aberta_no_app');return;}
        if(state.replies.length){done('disponivel_no_app');return;}
        void generate(done);
      });
    }
    input.addEventListener('input',controls);
    if(selection) anchor.addEventListener('change',controls);
    render();
  }
  function forSelect(input) {
    return {anchor:input.closest('label'), selection:[...input.options].filter(o=>o.value)};
  }
  function requestMcp(current,field,done){
    const target=mcpTargets.get(current)?.get(field);
    if(target)target(done);else done('indisponivel_no_app');
  }
  return { mount, active, helping, forSelect, requestMcp };
})();
