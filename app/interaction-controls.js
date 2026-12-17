// Presentation only. The caller pins the project, task and question and owns submission.
window.renderReversaDecision = function renderReversaDecision({ interaction, host, draft, ready, answer, save, h, btn, attachments, assist }) {
 const { type } = interaction;
 if (type==='attachment' ? !attachments : !['command','actions','confirmation','fields','choices','findings','multiple','queueDecision'].includes(type)) return false;
 const panel = h('section', undefined, 'work-panel work-response');
 const head = h('div', undefined, 'work-panel-head');
 const heading = h('h3', interaction.optional ? (interaction.detail?'Ajustes opcionais':'Próximo passo opcional') : interaction.inferred ? (type==='fields'?'Perguntas identificadas':'Opções identificadas') : 'Sua decisão');
 head.append(heading);
 panel.setAttribute('aria-label', heading.textContent);
 panel.append(head);
 const form = h(type==='attachment'?'div':'form', undefined, 'journey-fields work-decision');
 if (interaction.guidance) form.append(h('p',interaction.guidance,'work-panel-status'));
 panel.append(form);
 host.append(panel);
 const plain = text => text.replace(/[*\x60]/g,'').trim();
 const labeled = (name, field, target = form) => {
  const label = h('label', undefined, 'rr-label');
  field.setAttribute('aria-label', name);
  label.append(h('span', name), field);
  target.append(label);
  return label;
 };
 const choiceNotes = [];
 const selectors = [];
 function write(key, caption, target) {
  const input = h('textarea');
  input.rows = 2;
  input.value = draft[key] || '';
  labeled(caption, input, target);
  if (type==='choices' && !target) choiceNotes.push({field:key,caption,input});
  input.oninput = () => { draft[key] = input.value; save(); };
  return input;
 }
 function submit(parent, label, value) {
  const send = h('button', label, 'rr-primary');
  send.type = 'submit';
  parent.append(send);
  const check = () => { send.disabled = !ready() || !value() || window.reversaAnswerHelp.active(parent); };
  parent.oninput = check;
  parent.onchange = check;
  parent.onsubmit = event => {
   event.preventDefault();
   const text = value();
   if (ready() && text && !window.reversaAnswerHelp.active(parent)) answer(text);
  };
  check();
  return { send, check };
 }
 function choose(key,caption,options) {
  const select=h('select');
  labeled(caption,select);
  for (const [value,name] of [['','Selecione'],...options]) {
   const option=h('option',plain(name));
   option.value=value;
   select.append(option);
  }
  select.value=draft[key] || '';
  const describe=()=>{select.title=select.selectedOptions[0]?.textContent||''};
  describe();
  select.onchange=()=>{ describe(); draft[key]=select.value; save(); };
  if(type==='choices') selectors.push({input:select,field:key,caption});
  return select;
 }
 if (type==='attachment') {
  attachments(form);
 } else if (type==='queueDecision') {
  const {blocked,deferred}=interaction;
  const route=choose('route','Como tratar a função '+blocked+'?',[
   ['permission','Responder sobre a permissão de escrita'],
   ['skip','Pular a função '+blocked]
  ]);
  const permission=write('permission','O que você quer informar ao Reversa sobre a permissão?');
  const next=choose('deferred','E a função adiada '+deferred+'?',[
   ['include','Incluir na retomada'],['keep','Manter adiada']
  ]);
  const preview=h('p','','work-panel-status');
  preview.setAttribute('aria-live','polite');
  form.append(preview);
  submit(form,'Enviar decisão',()=>{
   permission.parentElement.hidden=route.value!=='permission';
   next.parentElement.hidden=route.value!=='skip';
   const decided=route.value==='skip' && next.value;
   preview.hidden=!decided;
   preview.textContent=decided?'Pule a função '+blocked+'. '+(next.value==='include'
    ?'Inclua '+deferred+' na retomada.':'Mantenha '+deferred+' adiada.'):'';
   return route.value==='permission'?permission.value.trim():preview.textContent;
  });
 } else if (type==='command' && interaction.argument) {
  const argument = write('argument', interaction.argument);
  submit(form, 'Continuar', () => {
   const description = argument.value.trim();
   return description ? interaction.command + '\n' + description : '';
  });
 } else if (['command', 'actions', 'confirmation'].includes(type)) {
  const items = type==='actions' ? interaction.actions : (type === 'command'
    ? [{ label: interaction.command[0] + interaction.command.slice(1).toLowerCase(), value: interaction.command }]
    : [interaction]);
  const line = h('div', undefined, 'work-panel-actions');
  for (const item of items) {
   const action = btn(line, item.label, () => answer(item.value), items.length === 1 ? 'rr-primary' : 'rr-back');
   action.title = item.value;
   action.disabled = !ready();
  }
  form.append(line);
 } else if (type === 'fields') {
  if (interaction.shortcut) {
   const shortcut=btn(form,'Usar os padrões desta rodada',()=>answer(interaction.shortcut),'rr-back');
   shortcut.title=interaction.shortcut;
   shortcut.disabled=!ready();
  }
  const fields = interaction.fields.map(([id, name]) => {
   const caption = (interaction.numbered ? id + '. ' : '') + plain(name);
   return { caption, field: write('native-' + id, caption) };
  });
  const control = submit(form, fields.length === 1 ? 'Enviar resposta' : 'Enviar respostas', () => {
   if (fields.some(({field}) => !field.value.trim())) return '';
   if (fields.length === 1) return fields[0].field.value.trim();
   return fields.map(({caption,field},i) => (interaction.numbered ? interaction.fields[i][0]+'.' : caption) + ' ' + field.value.trim()).join('\n');
  });
  fields.forEach(({caption,field},i)=>assist?.({
   input:field, field:'native-'+interaction.fields[i][0], caption, ready, update:control.check,
   original:fields.length===1 ? control.send : undefined
  }));
 } else if (type === 'choices') {
  const inputs = interaction.groups.map((group, index) => {
   const caption=plain(group.label);
   const label=caption && (caption.length<=110||caption.endsWith('?')) ? caption : 'Escolha uma opção';
   return choose('choice'+index,label,group.options);
  });
  const detail = interaction.detail;
  // An answer to a hidden branch may stay in the draft but must never be sent.
  const branches = new Map((detail?.when || []).map(value => {
   const key = 'detail-' + value;
   const control = detail.options ? choose(key,detail.label,detail.options) : write(key,detail.label);
   return [value,control];
  }));
  // A site interview may contain several independent "Outro" choices. Bind
  // each additional answer to both its own question and its own option.
  const extra = interaction.groups.map(({label,options,followup,otherOptional},i)=>{
   const controls = new Map();
   for (const [id,name] of options) {
    if (branches.has(id) || interaction.requireContext) continue;
    const other = /^outr[oa]\b/i.test(plain(name));
    if (followup?.value!==id && !other) continue;
    const key=other && inputs.length===1 ? 'other' : 'extra-'+i+'-'+id;
    const description='Descreva a outra opção'+(otherOptional?' (opcional)':'');
    const question=followup?.value===id ? followup.label :
     inputs.length===1 ? description : plain(label)+' · '+description;
    const field=write(key,question);
    field.required=followup?.value===id || !otherOptional;
    controls.set(id,field);
    inputs[i].parentElement.after(field.parentElement);
   }
   return controls;
  });
  const context=interaction.requireContext && write('other',interaction.requireContext);
  const control=submit(form, inputs.length > 1 ? 'Confirmar escolhas' : 'Confirmar escolha', () => {
   const branch = branches.get(inputs[0].value);
   for (const control of branches.values()) {
    control.parentElement.hidden = control !== branch;
    control.disabled = control !== branch;
   }
   const notes=[];
   let complete=inputs.every(x=>x.value);
   for(const [i,controls] of extra.entries()) {
    for(const [id,field] of controls) {
     field.disabled=field.parentElement.hidden=inputs[i].value!==id;
     if(field.disabled)continue;
     const value=field.value.trim();
     if(!value){if(field.required)complete=false;continue}
     notes.push(inputs.length===1?value:plain(interaction.groups[i].label)+' — '+value);
    }
   }
   if(context)notes.push(context.value.trim());
   if (!complete || (context && !context.value.trim())) return '';
   if (branch) {
    const extra = branch.value.trim();
    if (!extra) return '';
    return inputs[0].value + (detail.options ? ' ' : '\n') + extra;
   }
   return [inputs.map(x => x.value).join(', '),...notes].join('\n');
  });
  for (const field of choiceNotes) assist?.({...field,ready,update:control.check});
  if(interaction.crossReview)assist?.({anchor:head,field:'decision',caption:'O que envolve a revisão cruzada?',ready,explain:true});
  else for (const item of selectors) assist?.({...item,...window.reversaAnswerHelp.forSelect(item.input),ready,update:control.check});
 } else {
  const list = h('fieldset', undefined, 'work-findings');
  const findings = type === 'findings';
  list.append(h('legend',findings ? 'Quais achados você quer registrar?' : interaction.label));
  const options = findings ? interaction.ids.map(id=>[id,id]) : interaction.options;
  const boxes = options.map(([id, caption]) => {
   const box = h('input');
   box.type = 'checkbox';
   box.value = id;
   box.checked = draft.selected?.includes(id) || false;
   const label = h('label');
   label.append(box, h('span',caption));
   list.append(label);
   box.onchange = () => { draft.selected = boxes.filter(x=>x.checked).map(x=>x.value); save(); };
   return box;
  });
  form.append(list);
  const notes = interaction.context && write('context','Contexto e política de fechamento');
  const control=submit(form, findings ? 'Registrar selecionados' : 'Confirmar escolhas', () => {
   const ids = boxes.filter(x=>x.checked).map(x=>x.value);
   if (!ids.length || (notes && !notes.value.trim())) return '';
   if (!findings) return ids.join(', ');
   return 'Aprovo o registro somente de ' + ids.join(', ') + '.' + (notes ? '\n'+notes.value.trim() : '');
  });
  if (interaction.none) btn(form, 'Não registrar nenhum', () => answer('Nenhum.'), 'rr-back').disabled = !ready();
  if (interaction.skip) btn(form, 'Pular', () => answer(interaction.skip), 'rr-back').disabled = !ready();
  assist?.({anchor:list,field:'selected',caption:list.querySelector('legend').textContent,ready,update:control.check,
   ...(findings?{explain:true}:{selection:boxes})});
  if(notes)assist?.({input:notes,field:'context',caption:'Contexto e política de fechamento',ready,update:control.check});
 }
 if (['command','actions','confirmation','queueDecision','attachment'].includes(type)) {
  assist?.({anchor:head,field:'decision',caption:'O que preciso decidir antes de continuar?',ready,explain:true});
 }
 const other = h('details', undefined, 'work-followup');
 other.open=!!draft.customResponse || (type==='attachment' && !!interaction.alternative);
 other.append(h('summary', interaction.alternative || 'Responder de outra forma'));
 const custom = h('form', undefined, 'journey-fields work-decision');
 const input = write('customResponse', type === 'confirmation' ? 'Quais ajustes você quer no plano?' : 'Escreva sua resposta', custom);
 const otherControl=submit(custom, type === 'confirmation' ? 'Enviar ajustes' : 'Enviar texto', () => input.value.trim());
 if (!interaction.crossReview && ['fields','choices','multiple','findings'].includes(type)) assist?.({
  input, field:'customResponse', caption:'Resposta livre à pergunta completa', ready, original:otherControl.send, update:otherControl.check
 });
 if (window.reversaAnswerHelp.active(custom)) other.open=true;
 other.append(custom);
 panel.append(other);
 return true;
};
