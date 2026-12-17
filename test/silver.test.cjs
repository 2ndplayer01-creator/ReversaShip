const test=require('node:test');
const assert=require('node:assert/strict');
const {captureTurn,resolveTurn,reviewRequest}=require('../desktop/interpreter/index.cjs');
const manager=require('../app/work-manager.js');

function read(skill,text,context={},kind='question') {
  const saved=captureTurn({skill},{kind,text});
  const decision=resolveTurn(saved,context);
  assert.notEqual(saved.interpretation.rule,'unrecognized');
  assert.equal(saved.original.text,text);
  return {...decision,rule:saved.interpretation.rule};
}

test('a pergunta atual não recicla comandos de exemplos, comentários ou autorizações antigas',()=>{
  const ask=text=>read('reversa-debugger-fix',text);
  for (const body of ['Mensagem anterior:\n\nA etapa foi aberta.\n\nResponda APROVO O DIFF.',
    'Somente após a conferência, digite INICIAR.', 'Não é para responder RETOMAR.',
    'Não digite RETOMAR.', 'Na etapa anterior solicitei que responda APROVO OS TESTES.',
    '~~~log\nDigite RETOMAR.', '<!--\nDigite RETOMAR.', '    Digite RETOMAR.',
    'Digite INICIAR até o plano de testes.', 'Responda APROVO O PLANO e o diff.']) {
    const d=ask(body);
    assert(!d.interaction && !d.ambiguous && !d.delivery,body);
    assert.equal(d.attention,'request');
  }
  const d=ask('Exemplo:\n\nResponda APROVO O DIFF.\n\nPedido atual:\n\nResponda APROVO OS TESTES.');
  assert.deepEqual(d.interaction.actions.map(a=>a.value),['APROVO OS TESTES']);
});

test('aprovação conjunta não oferece aprovação parcial nem fecha o trabalho',()=>{
  for(const text of ['Você aprova o plano e o diff acima?','Você aprova os dois diffs?',
    'Confirma o plano? Autoriza o patch?','Você autoriza o patch e o plano?']) {
    const d=read('reversa-refactor',text);
    assert.equal(d.responseKind,'joint');
    assert(!d.interaction && !d.delivery && !d.ambiguous);
    for(const kind of ['message','completed','paused']) {
      const info=read('reversa-refactor',text,{},kind);
      assert(!info.responseKind && !info.interaction);
      assert.equal(info.delivery,kind==='completed');
    }
  }
  const stage=read('reversa-refactor','Você aprova o plano? Depois, apresento o diff.');
  assert.equal(stage.interaction.actions[0].label,'Aprovar plano');
});

test('entrevista distingue autorização nesta resposta, confirmação futura e confirmação já solicitada',()=>{
  const prefix='1. Qual é a ideia?\n2. Quem usa?\n\n';
  const ask=last=>read('reversa-new',prefix+last);
  const later=ask('Com essas respostas, apresento o plano para a confirmação única INICIAR.');
  const now=ask('Inclua INICIAR na mesma resposta para autorizar a execução.');
  assert.equal(later.responseKind,'briefing');
  assert.equal(now.responseKind,'briefing-start');
  for(const d of [now,later])assert(!d.interaction && !d.ambiguous && !d.delivery);
  assert.equal(ask('Digite INICIAR para executar esse plano.').interaction.command,'INICIAR');
  assert.equal(read('reversa-new','Qual nome devo usar para você? A skill reversa-new pede esse dado antes de iniciar a entrevista.').interaction.verbatim,true);
});

test('fila bloqueada distingue solicitação de permissão e início restrito',()=>{
  const skill='reversa-forward-autonomous';
  const text='A fila está bloqueada. Inclua o arquivo em allowedPaths e responda RETOMAR.';
  const d=read(skill,text);
  assert.equal(d.responseKind,'queue');
  assert(!d.interaction && !d.delivery);
  const plan='Confirme a fila com **INICIAR até o to-do** para começar o planejamento.';
  assert.equal(read(skill,plan).interaction.actions[0].value,'INICIAR até o to-do');
  assert(!read(skill,plan,{batch:{status:'Bloqueada'}}).interaction);
  assert(!read(skill,plan,{batch:{warning:true}}).interaction);
  assert(!read('reversa',plan).interaction);
  assert.equal(read(skill,'Responda INICIAR até o to-do.').interaction.command,'INICIAR até o to-do');
});

test('aviso de veredito preserva o tipo recebido e uma decisão diferente tem precedência',()=>{
  const saved='O veredito spec-correta já está registrado no BUG-20261211-ZXKF.';
  for(const kind of ['message','completed','question']) {
    const d=read('reversa-debugger',saved,{},kind);
    assert.equal(d.rule,'recorded-verdict');
    assert.equal(d.delivery,kind==='completed');
    assert.equal(d.attention,kind==='question'?'request':null);
    assert(!d.responseKind && !d.interaction);
  }
  assert.notEqual(read('reversa-debugger',saved+' Aguardo a aprovação do plano.').rule,'recorded-verdict');
  assert.equal(read('reversa-debugger',saved+'\n\nVocê aprova o plano?').interaction.actions[0].label,'Aprovar plano');
  const ask='Confirme spec-correta para eu fechar o bug e atualizar as visualizações. Se o veredito for spec-desatualizada ou spec-gap, indique qual se aplica.';
  assert.deepEqual(read('reversa-debugger',ask).interaction.groups[0].options.map(x=>x[0]),['spec-correta','spec-desatualizada','spec-gap']);
  assert(!read('reversa-debugger',ask.replace('spec-gap','outro')).interaction);
});

test('severidade e prioridade só viram dois seletores com ambas as listas completas',()=>{
  const text='- **Severidade:** §critical§ para grave, §high§ para alto, §medium§ para moderado, §low§ para baixo.\n- **Prioridade:** §P0§ para agora, §P1§ para alta, §P2§ para normal, §P3§ para baixa.\n\nConfirma low / P3 ou prefere outra combinação?'.replaceAll('§','\x60');
  const ask=t=>read('reversa-debugger',t).interaction;
  const {groups}=ask(text);
  assert.deepEqual(groups.map(g=>g.options.map(p=>p[0])),[['critical','high','medium','low'],['P0','P1','P2','P3']]);
  for(const t of [text.replace('P2','P0'),text.replace('high','unexpected'),text.replace('P2',''),text.replace('grave,','grave, §other§ para outro,'.replaceAll('§','\x60'))])assert(!ask(t));
});

test('migração mantém as condições de cada item e recusa um formulário cortado',()=>{
  const header='Antes de avançar ao Strategist, a skill reversa-migrate pede sua decisão sobre estes pontos:\n\n';
  const text=header+'1. **Cancelamento.** Quem cancela? Explique os prazos.\n2. **Identificação.** Confirma manter a regra?';
  const ask=t=>read('reversa-migrate',t);
  const d=ask(text);
  assert(d.interaction.numbered);
  assert.deepEqual(d.interaction.fields,[['1','Cancelamento. Quem cancela? Explique os prazos.'],['2','Identificação. Confirma manter a regra?']]);
  for(const t of [text.replace('2.','3.'),text.replace('Quem cancela?','Se sim, quem cancela?'),text+'\n3. **Extra.**'])assert(!ask(t).interaction);
});

test('formulário de documentação só consome evidência da mesma revisão',()=>{
  const skill='reversa-autonomous';
  const ctx={state:{answer_mode:'file'},complete:false,questions:[{title:'Q-001',status:'pending'}]};
  const ask=(text,extra)=>read(skill,text,{...ctx,...extra});
  for(const text of ['Preencha os campos **Resposta** que puder validar e diga “respondi as perguntas”.',
    'Quando puder, responda no campo **Resposta**. [Perguntas pendentes](./questions.md)']) {
    const decision=ask(text);
    assert(decision.reviewFile && !decision.delivery);
    assert.equal(ask(text,{complete:true}).delivery,true);
    assert(!ask(text,{questions:[]}).reviewFile);
    assert(!ask(text,{questions:[{title:'Q-001',status:'applied'}]}).reviewFile);
    assert(!ask(text,{state:{answer_mode:'chat'}}).reviewFile);
    assert(!ask(text+'\n\nConfirma o plano e o diff?').reviewFile);
    assert(!ask('Não preencha nada. '+text).reviewFile);
    assert(!ask(text+'\n\n- Q-999 — Quem valida?').reviewFile);
    const event={type:'question',id:'pergunta-1',detail:text};
    assert(reviewRequest(event,skill,ctx.state,false,ctx.questions));
    assert(!reviewRequest({...event,responseKind:'joint'},skill,ctx.state,true,ctx.questions));
    assert(!reviewRequest({...event,reviewFile:true},skill,ctx.state,true,[]));
  }
});

test('a orientação pertence à pergunta ativa e não sobrepõe um pedido nativo',()=>{
  const current={type:'question',responseKind:'joint'};
  const p={journey:{id:'id',current},taskLedger:[{id:'id'}]};
  assert.equal(manager.view(p).request,'Decisão em conjunto');
  assert.match(manager.responseHint(current),/mais de uma alteração/);
  for (const extra of [{type:'result'},{interaction:{type:'choices'}},{reviewFile:true},{responseKind:'constructor'}])assert(!manager.responseHint({...current,...extra}));
  p.journey.sendingAnswer=true;
  assert.equal(manager.view(p).request,'Enviando resposta');
  p.journey.hold={status:'Pausada'};
  assert.equal(manager.view(p).request,null);
});

test('a escolha de sobrescrever exige uma decisão atual no fluxo de ideias',()=>{
  const text='§pre-spec.md§ já existe. Sobrescrever? (sim/não)\n\nA skill §reversa-pre-spec§ exige um **sim** explícito para sobrescrever o arquivo existente.'.replaceAll('§','\x60');
  for (const skill of ['reversa-brainstorm','reversa-arbiter','reversa-pre-spec']) {
    assert.deepEqual(read(skill,text).interaction.groups[0].options.map(x=>x[0]),['sim','não']);
    assert(!read(skill,text,{},'completed').interaction);
    assert(!read(skill,'Exemplo:\n\n'+text).interaction);
  }
  assert(!read('reversa-forward',text).interaction);
});

test('preços guardam os valores sugeridos no enunciado e exigem uma resposta escrita',()=>{
  const skill='reversa-pricing-estimate';
  const text='**2 de 3.** Você confirma que **10 usuários** seriam impactados pela função de contagem?';
  assert.deepEqual(read(skill,text).interaction,{type:'fields',fields:[['1',text.replaceAll('*','')]],verbatim:true});
  assert(!read(skill,text.replace('contagem?','contagem ou autoriza publicar?')).interaction);
  assert(!read(skill,text,{},'completed').interaction);
});

test('tabela de regimes mantém os cinco itens e não inventa a resposta não sei',()=>{
  const rows=['mei','simples','presumido','autonomo','outro'].map((key,i)=>'| '+(i+1)+' | \x60'+key+'\x60 | X | Fonte |');
  const text='Qual regime tributário você quer usar? Responda com o número, a chave ou “não sei”.\n\n'+
    '| Nº | Regime | Reserva aproximada | Fonte |\n|---|---|---:|---|\n'+rows.join('\n')+
    '\n\nOs percentuais são reservas didáticas.';
  const ask=t=>read('reversa-pricing-profile',t).interaction;
  assert.deepEqual(ask(text).groups[0].options.map(x=>x[0]),['1','2','3','4','5','não sei']);
  for(const t of [text.replace('“não sei”','o nome'),text.replace('| 4 |','| 3 |'),
    text.replace(rows[1],''),text.replace(rows[1],rows[1]+'\n'+rows[1])]) assert(!ask(t));
});

test('ações do resumo e da inspeção ficam no escopo e no turno corretos',()=>{
  const text='A skill exige confirmação antes de montar o JSON. Se esses detalhes estiverem de acordo, basta responder **“Pode gerar”**.';
  assert.equal(read('reversa-image-prompt-json',text).interaction.actions[0].value,'Pode gerar');
  assert(!read('reversa-visor',text).interaction);
  assert(!read('reversa-image-prompt-json',text,{},'message').interaction);
  const prompt='Registrar BUG-20261212-TEST ou encerrar a inspeção sem registrar o bug?';
  const controls=read('reversa-depth-inspection',prompt).interaction;
  assert.deepEqual(controls.groups[0].options.map(x=>x[0]),['Registrar BUG-20261212-TEST','Encerrar a inspeção sem registrar o bug']);
  assert(!read('reversa-depth-inspection',prompt.replace('TEST','?')).interaction);
});
