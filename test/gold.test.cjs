const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveTurn, captureTurn } = require('../desktop/interpreter/index.cjs');
const { allowedSuggestion, present } = require('../desktop/interpreter/gold.cjs');
const { view } = require('../app/work-manager.js');

const turn = (skill,text,kind='question')=>resolveTurn(captureTurn({skill},{kind,text}),{});
const control = (skill,text)=>turn(skill,text).interaction;
const options = c=>c?.groups?.map(g=>g.options.map(([id])=>id));

test('a descrição pedida junto com CONTINUAR faz parte da mesma resposta',()=>{
  const prompt='Descreva em uma frase a feature que você quer construir.\n\nDigite **CONTINUAR** junto com a descrição para prosseguir com /reversa-requirements conforme a sugestão acima.';
  const request=control('reversa-forward',prompt);
  assert.equal(request.command,'CONTINUAR');
  assert.match(request.argument,/Descreva/);
  assert.notEqual(control('reversa-forward','Digite CONTINUAR junto com os arquivos.')?.type,'command');
  assert.equal(control('reversa-forward','Digite CONTINUAR para prosseguir.').argument,undefined);
});

test('uma entrega com duas saídas envia apenas a rota escolhida e mantém a entrega livre',()=>{
  const phrase='Digite **CONTINUAR** para prosseguir com /reversa-forward (nova feature) ou digite /reversa quando quiser a re-extração completa.';
  const done=turn('reversa-sync',phrase,'completed');
  assert.deepEqual(done.interaction.actions.map(a=>a.value),['CONTINUAR','/reversa']);
  assert.equal(done.attention,'suggestion');
  assert.equal(turn('reversa-sync',phrase).attention,'request');
  assert.equal(turn('reversa-sync',phrase,'paused').interaction,undefined);
  assert.equal(control('reversa-sync',phrase.replace('/reversa quando','/outro quando')).actions,undefined);
  assert.equal(control('reversa-reconstructor','Para aprovar a execução, diga **execute a tarefa 2**.').actions[0].value,'execute a tarefa 2');
});

test('a organização das specs vem antes de CONTINUAR, com título dentro ou fora do bloco',()=>{
  const title='Como você quer organizar as specs deste projeto?';
  const body='[1] Por módulo de código\n[2] Por caso de uso\n[3] Por endpoint/contrato\n[4] Híbrida (módulo na raiz, casos de uso aninhados)\n[5] Por features\n[6] Customizada\n\nEscolha (1 a 6):';
  const tail='\n\nApós confirmar a organização, digite **CONTINUAR** para prosseguir.';
  const text='~~~text\n'+title+'\n\n'+body+'\n~~~'+tail;
  for(const source of [text,title+'\n\n~~~text\n'+body+'\n~~~'+tail]){
    const r=turn('reversa-forward',source);
    assert.deepEqual(options(r.interaction),[['1','2','3','4','5','6']]);
    assert.equal(r.attention,'request');assert.equal(r.delivery,false);
  }
  for(const bad of [text.replace('[4]','[5]'),text.replace('~~~text','~~~js'),text.replace('[6] Customizada',''),
      text.replace('Customizada','Customizada\n[7] Nova'), 'Exemplo:\n'+text, text.replace('~~~'+tail,'')]) {
    assert.equal(control('reversa-forward',bad),undefined);
  }
});

test('um exemplo, uma decisão recusada ou um pedido de outro agente não ganham botões de autorização',()=>{
  for(const text of ['Exemplo de resposta:\n\nResponda APROVO O DIFF.', 'Mensagem anterior:\n\nDigite RETOMAR.',
    'Não responda OK para aprovar a aplicação e a validação local.', 'Antes perguntei se você aprova o plano?']){
    assert.equal(control('reversa-debugger',text),undefined);
  }
  const t='O debate ainda não começou. Confirme com **ACEITO** para iniciar.';
  assert.equal(control('reversa-debugger-debate',t).actions[0].value,'ACEITO');
  assert.equal(control('reversa-debugger',t),undefined);
  assert.equal(turn('reversa-debugger-debate',t,'paused').interaction,undefined);
  assert.equal(control('reversa-arquitetura-3d','Não envie o JSON nesta etapa.'),undefined);
  assert.equal(control('reversa-n8n','Não coloque os exports em _reversa_n8n/workflows.'),undefined);
});

test('site conserva cancelar, o agente, a página e os detalhes de cada escolha',()=>{
  const skill='reversa-docs';
  const go='Digite **CONTINUAR** para iniciar o Mapper ou **cancelar** para encerrar.';
  assert.deepEqual(control(skill,go).actions.map(a=>a.value),['CONTINUAR','cancelar']);
  assert.equal(control(skill,'Digite CONTINUAR para iniciar o Mapper.').command,'CONTINUAR');
  const prompt='Faça três escolhas.\n\n1. Público — 1. Novo dev · 2. Stakeholder · 3. Time externo · 4. Outro.\n2. Profundidade — 1. Visão geral · 2. Sistema completo · 3. Specs selecionadas · 4. Outra.\n3. Estilo — 1. Sóbrio · 2. Premium · 3. Denso · 4. Exploratório · 5. Outro.\n\nPode responder na ordem, por exemplo 1, 2, 1.';
  const site=control(skill,prompt);
  assert.deepEqual(site.groups.map(g=>g.options.length),[4,4,5]);
  assert.equal(site.groups[1].followup.value,'3');
  assert.equal(control(skill,prompt.replace('2. Premium','3. Premium')),undefined);
  const regen='1. Manter tudo\n2. Regenerar tudo\n3. Regenerar por agente\n4. Regenerar uma única página\n5. Refazer a entrevista\n6. Outro\n\nConfirma 4 — resumo.html?';
  assert.deepEqual(control(skill,regen).actions.map(a=>a.value),['4 — resumo.html']);
  assert.equal(control(skill,regen.replace('resumo','../pagina')),undefined);
});

test('o uso opcional da precificação conserva os IDs que foram impressos, inclusive 1, 2 e 4',()=>{
  const price='Próximo passo sugerido: **nenhum obrigatório**.\n\n1. Recalcular o modelo com /reversa-pricing-advisor.\n2. Recalcular o perfil com /reversa-pricing-profile.\n4. Precificar outra feature. Ative pelo /reversa-forward e volte ao /reversa-pricing.\n\nDigite o número da opção, ou o nome do skill direto (por exemplo, /reversa-pricing-research).';
  const done=turn('reversa-pricing',price,'completed');
  assert.equal(done.attention,'suggestion');assert(done.delivery);
  assert.deepEqual(options(done.interaction),[['1','2','4']]);
  assert.equal(turn('reversa-pricing',price).attention,'request');
  for(const bad of [price.replace('4. Precificar','2. Precificar'),price.replace('pricing-profile','pricing-product')]){
    assert.equal(control('reversa-pricing',bad),undefined);
  }
  assert.equal(control('reversa-pricing-advisor','Liste de 3 a 5 preços por mês em BRL, separados por vírgula.').type,'fields');
  assert.deepEqual(options(control('reversa-pricing-product','O aluguel é cobrado 1) por mês 2) por ano')), [['1','2']]);
});

test('refatoração separa o modo de controle da rede de segurança mesmo com itens aninhados',()=>{
  const question='1. **Modo de controle**\n   [1] gated pede aprovação.\n   [2] supervised avisa.\n   [3] autonomous mantém as exceções.\n2. **Rede de segurança**\n   [1] require-characterization exige testes.\n   [2] allow-unproven permite riscos.\n\nResponda 1 e 1 para confirmar os padrões.';
  assert.deepEqual(options(control('reversa-refactor',question)),[['1','2','3'],['1','2']]);
  assert.equal(control('reversa-refactor',question.replace('[2] supervised','[3] supervised')),undefined);
  const migrate='Qual opção você escolhe e por quê?\n\n1. Preservar\n2. Modernizar';
  assert.match(control('reversa-migrate',migrate).requireContext,/Por que/);
});

test('a última rodada de imagem admite exemplos e formatos, preserva a numeração e o atalho literal',()=>{
  const body='### Rodada 3 de 3\n\n10. Qual luz?\n11. Qual fundo? Por exemplo, branco.\n12. Quais cores?\n13. **Resolução** — 2K ou 4K.\n14. Qual proporção?\n15. Qual acabamento?\n16. Algum detalhe?';
  const c=control('reversa-image-prompt-json',body+'\n\nSe preferir, responda **“pode seguir com os padrões”**.');
  assert.deepEqual(c.fields.map(([id])=>id),['10','11','12','13','14','15','16']);
  assert.equal(c.shortcut,'pode seguir com os padrões');
  assert.equal(control('reversa-image-prompt-json',body.replace('11.','12.')),undefined);
  assert.equal(control('reversa-image-prompt-json',body+'\n\nRodada encerrada.'),undefined);
});

test('Ouro recusa controles com ambiguidade, alternativas ausentes ou dependências sem origem',()=>{
  const group={label:'Opções',options:[['1','Sim'],['2','Não']]};
  const ambiguous=[
    {type:'choices',groups:[{...group,followup:{value:'4',label:'Qual?'}}]},
    {type:'choices',groups:[group,group],requireContext:'Por quê?'},
    {type:'choices',groups:[{...group,options:[['1','**A**'],['2','A']]}]},
    {type:'actions',actions:[{value:'1',label:'Aceitar'},{value:'2',label:'Aceitar'}]},
    {type:'command',command:'CONTINUAR',actions:[{label:'Executar',value:'AUTORIZO'}]},
    {type:'fields',numbered:true,fields:[['5','Nome'],['7','Idade']]},
    {type:'fields',numbered:true,fields:[['1','Nome']],shortcut:'AUTORIZO'}
  ];
  for(const c of ambiguous)assert.equal(present({intent:'request',control:c}).interaction,undefined);
  assert(!allowedSuggestion({type:'choices',inferred:true,groups:[{...group,followup:{value:'1',label:'Qual?'}}]}));
});

test('troca de pergunta, espera, sincronização e entrega removem a indicação de decisão anterior',()=>{
  const run={id:'1',token:'s',current:{type:'question',interaction:{type:'choices',groups:[{},{}]}}};
  const p={taskLedger:[{id:'1'}],journey:run};
  assert.equal(view(p).request,'2 escolhas solicitadas');
  run.awaitingReplay=true;
  assert.equal(view(p).request,null);
  delete run.awaitingReplay;
  run.current={type:'question',interaction:{type:'attachment'}};
  assert.equal(view(p).request,'Aguarda um arquivo');
  run.current.interaction.alternative='Responder sobre a exportação que falta';
  assert.equal(view(p).request,'Aguarda arquivo ou resposta');
  run.hold={status:'Pausada'};
  assert.equal(view(p).request,null);
  delete run.hold;
  run.current={type:'result'};run.outcome=true;
  assert.equal(view(p).request,null);assert.equal(view(p).current,null);
});
