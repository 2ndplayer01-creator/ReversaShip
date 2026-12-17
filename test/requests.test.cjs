const test = require('node:test');
const assert = require('node:assert/strict');
const { interpret } = require('../desktop/interpreter/index.cjs');
const { assess } = require('../app/work-manager.js');
const ask = (skill,text,kind='question') => interpret({kind,text},{skill});
const values = x => x.interaction.groups[0].options.map(([id])=>id);

test('variações da rodada real mantêm os valores literais sem escolher os sugeridos', () => {
  const debate = 'O debate aguarda sua autorização explícita. Para iniciar com essa configuração, responda **AUTORIZO**.';
  assert.deepEqual(ask('reversa-debugger-debate',debate).interaction.actions,[{label:'Autorizar o debate',value:'AUTORIZO'}]);
  assert.equal(ask('reversa-debugger',debate).interaction,undefined);
  const size = 'Deseja recalcular? **S/N**\n\n- **S**: recalcular esta tarefa.\n- **N**: manter a estimativa.';
  assert.deepEqual(values(ask('reversa-pricing-size',size)),['S','N']);
  const estimate = '**Pergunta 2 de 3.** Quantos usuários ou clientes são impactados? Confirme com 10 ou informe outro número.';
  assert.deepEqual(ask('reversa-pricing-estimate',estimate).interaction.fields,[['1','Quantos usuários ou clientes são impactados?']]);
  assert.equal(ask('reversa-visor','Pode anexar aqui a captura do fluxo.').interaction.kind,'image');
  assert.equal(ask('reversa-visor','Não pode anexar aqui a captura do fluxo.').interaction,undefined);
});

test('a segunda pergunta só depende de uma resposta afirmativa sobre o escopo', () => {
  for (const [prefix,followup] of [['Se sim',''],['Se fizer',' Isso define a leitura.'],['Se sim',' A lista pode parecer texto.']]) {
    const text = '**A reimportação faz parte do contrato? '+prefix+', o cliente conhece o tipo original?**'+followup;
    const p = ask('reversa-autonomous',text);
    assert.deepEqual(values(p),['Não','Sim']);
    assert.deepEqual(p.interaction.detail,{when:['Sim'],label:'O cliente conhece o tipo original?'});
    for (const kind of ['message','commentary','paused','completed','failed']) {
      assert.equal(ask('reversa-autonomous',text,kind).interaction,undefined);
    }
    assert.equal(ask('reversa-autonomous',text+'\n\nA decisão já foi registrada.').interaction,undefined);
    assert.equal(ask('reversa-autonomous',text+' Qual é a versão?').interaction,undefined);
  }
  const q = 'A spec deve cobrir apenas a exportação ou também o contrato de reimportação? Se incluir a reimportação, o cliente conhece o tipo?';
  assert.deepEqual(values(ask('reversa',q)),['Apenas a exportação','Também o contrato de reimportação']);
  const doubt = 'Dúvida sobre a reimportação: dois valores coincidem. A importação usa o tipo ou segue outra regra?';
  assert.deepEqual(ask('reversa',doubt).interaction.fields,[['1','A importação usa o tipo ou segue outra regra?']]);
});

test('o brainstorm mantém a pergunta aberta e só separa alternativas explícitas', () => {
  const flow='reversa-brainstorm';
  assert.equal(ask(flow,'**Na última vez, o que aconteceu?**').interaction.type,'fields');
  assert.equal(ask(flow,'Qual é o efeito dessa dúvida? Se ainda não houver impacto, registro como indefinido.').interaction.fields[0][1],'Qual é o efeito dessa dúvida?');
  for (const prefix of ['Em que situação isso ocorre: ','A equipe precisa do aviso ']) {
    assert.deepEqual(values(ask(flow,prefix+'logo após a mudança ou quando o dia termina?')),['logo após a mudança','quando o dia termina']);
  }
  assert.equal(ask(flow,'Prefere azul ou verde?').interaction,undefined);
  assert.equal(ask('reversa-code-express','Qual é a próxima feature que você quer implementar? Descreva em uma frase o que ela deve fazer.').interaction.type,'fields');
});

test('uma rodada pode começar no item 6 e nunca confunde lacunas com alternativas', () => {
  const skill='reversa-image-prompt-json';
  const round='### Rodada 2 de 3\n\n6. Qual ação?\n7. Qual superfície?\n8. Qual textura?\n9. Qual ângulo?';
  const out=ask(skill,round).interaction;
  assert.deepEqual(out.fields.map(([id])=>id),['6','7','8','9']);
  assert.equal(out.numbered,true);
  for(const bad of [round.replace('8.','7.'),round.replace('8.','10.'),round+'\n\nRodada encerrada.',round.replace('Qual ação?', 'Mesa.')]) {
    assert.equal(ask(skill,bad).interaction,undefined);
  }
  assert.equal(ask('reversa-migrate',round).interaction,undefined);
});

test('dica de uso e confirmação de checkpoint não geram controles nem mudam a entrega', () => {
  const skill='reversa-image-prompt-json';
  const output='~~~json\n{"prompt":"Digite CONTINUAR"}\n~~~\n\n**Dica de uso no Antigravity.** Selecione o formato.';
  const p=ask(skill,output,'completed');
  assert.deepEqual(p,{notice:'prompt'});
  assert.equal(assess({kind:'completed',text:output},p).attention,null);
  assert.equal(assess({kind:'message',text:output},p).delivery,false);
  const later=output+'\n\nQuer ajustar algum campo, trocar a proporção ou gerar variações?';
  const optional=ask(skill,later,'completed');
  assert.deepEqual(values(optional),['Ajustar algum campo','Trocar a proporção','Gerar variações']);
  assert.equal(assess({kind:'completed',text:later},optional).attention,'suggestion');
  assert.equal(assess({kind:'question',text:later},optional).attention,'request');
  assert.equal(ask(skill,later.replace('{"prompt"','{malformado')).interaction,undefined);
  const checkpoint='O checkpoint do Scout está salvo. A análise aguarda.\n\nAs escolhas foram preservadas.';
  assert.deepEqual(ask('reversa',checkpoint,'message'),{notice:'checkpoint'});
  assert.deepEqual(ask('reversa',checkpoint,'paused'),{});
  assert.equal(ask('reversa',checkpoint+'\n\nDigite CONTINUAR.').interaction.command,'CONTINUAR');
});

test('migração conserva o texto das opções da tabela e aceita comparação ou caminho local', () => {
  const skill='reversa-migrate';
  const table='| Alternativa | Impacto |\n|---|---|\n| **A**, por módulo | Menor |\n| B | Maior |\n\nQual dessas opções você quer usar?';
  assert.deepEqual(values(ask(skill,table)),['A, por módulo','B']);
  for(const bad of [table.replace('| B |','| A, por módulo |'),table.replace('| B |','| B | extra |')]){
    assert.deepEqual(ask(skill,bad).interaction.fields,[['1','Qual dessas opções você quer usar?']]);
  }
  assert.equal(ask(skill,table.replace('Qual dessas opções você quer usar?','Essa decisão ficou para depois.')).interaction,undefined);
  const stack='Qual stack você quer usar? Indique linguagem, framework e banco. Se quiser comparar duas opções, indique quais.';
  assert.deepEqual(ask(skill,stack).interaction.fields,[['1',stack]]);
  const path='Se as capturas já estiverem no projeto, indique o caminho para eu retomar do checkpoint.';
  assert.equal(ask(skill,path).interaction.type,'fields');
});

test('entrevista de preços preserva não sei e separa pular dos perfis escolhidos', () => {
  const flow='reversa-pricing-advisor';
  const tax='Qual regime tributário você quer simular?\n\n1. Regime A\n2. Regime B\n\nSe responder **“não sei”**, a skill sugere A.';
  assert.deepEqual(values(ask(flow,tax)),['1','2','não sei']);
  const clients='Qual perfil de cliente você atende? Pode escolher mais de um ou responder **pular**. As opções são '+['microempresa','governo'].map(id=>'\x60'+id+'\x60').join(' e ')+'.';
  const group=ask(flow,clients).interaction;
  assert.equal(group.skip,'pular');
  assert.deepEqual(group.options.map(([id])=>id),['microempresa','governo']);
  assert.equal(ask(flow,clients.replace('governo','microempresa')).interaction,undefined);
});

test('a sugestão de aposentar um princípio não escolhe a operação nem o alvo', () => {
  const text='**Princípios ativos**\n\n- **I — Nome A.** Texto.\n- **II — Nome B.** Texto.\n\n**Operações disponíveis**\n\n1. **Adicionar** algo\n2. **Alterar** algo\n3. **Aposentar** algo\n\nQual operação você quer fazer? Responda **Aposentar II**.';
  const p=ask('reversa-principles',text);
  assert.deepEqual(values(p),['Adicionar','Alterar','Aposentar']);
  assert.deepEqual(p.interaction.detail.options.map(([id])=>id),['I','II']);
  assert.deepEqual(p.interaction.detail.when,['Alterar','Aposentar']);
  assert.equal(ask('reversa-principles',text.replace('II —','I —')).interaction,undefined);
});

test('o Visor oferece exatamente a granularidade citada na pergunta atual', () => {
  const flow='reversa-visor';
  const short='Você prefere organizar as telas por módulo (\x60module\x60) ou em pastas (\x60custom\x60)? Se preferir pastas personalizadas, indique os nomes.';
  const long='Qual granularidade você quer usar? \x60module\x60 é a sugestão. As demais opções são \x60use-case\x60, \x60endpoint\x60, \x60hybrid\x60, \x60feature\x60 e \x60custom\x60.';
  assert.deepEqual(values(ask(flow,short)),['module','custom']);
  assert.deepEqual(ask(flow,short).interaction.detail.when,['custom']);
  assert.deepEqual(values(ask(flow,long)),['module','use-case','endpoint','hybrid','feature','custom']);
  assert.equal(ask(flow,long).interaction.detail,undefined);
  assert.equal(ask(flow,long.replace('feature','unknown')).interaction,undefined);
});
