const test = require('node:test');
const assert = require('node:assert/strict');
const { captureTurn, resolveTurn, interpret, allowedSuggestion } = require('../desktop/interpreter/index.cjs');
const { classify } = require('../desktop/interpreter/silver.cjs');
const { present } = require('../desktop/interpreter/gold.cjs');

test('Bronze preserva o retorno e a numeração de uma sessão anterior à integração', () => {
  const job={project:'projeto',token:'sessão',task:'tarefa',turns:6,version:'1.3.7',skill:'reversa-visor'};
  const original={kind:'question',title:'Organização',text:'Qual granularidade você quer usar? \x60module\x60 ou \x60feature\x60.'};
  const result={...original,toolOutput:'fora do contrato'};
  const saved=captureTurn(job,result);
  result.text='Outro turno';
  assert.deepEqual(saved.original,original);
  assert(Object.isFrozen(saved.original));
  assert.equal(job.turns,7);
  const decision=resolveTurn(saved,{skill:'reversa-debugger'});
  assert.equal(decision.interaction.type,'choices');
  assert.deepEqual(job.turnLog[0].interpretation,{intent:'request',rule:'interview',control:'choices',attention:'request'});
  assert.equal(job.turnLog.length,1);
  assert.deepEqual(resolveTurn(JSON.parse(JSON.stringify(saved)),{}),decision);
  assert.equal(captureTurn(job,original).number,8);
  assert.equal(job.turnLog[0].original.text,original.text);
});

test('Prata respeita o protocolo e deixa o formulário nativo com o executor', () => {
  const job={skill:'reversa'};
  const form={kind:'question',fields:[{id:'nativo'}],text:'Digite CONTINUAR.'};
  const saved=captureTurn(job,form);
  form.fields[0].id='alterado';
  assert.equal(saved.original.fields[0].id,'nativo');
  assert.equal(resolveTurn(saved,{}).interaction,undefined);
  for(const kind of ['commentary','step','paused','github_push','failed','blocked','unknown']){
    const raw={kind,text:'Responda APROVO O PLANO.'};
    assert.equal(classify(raw,job).intent,'passthrough');
    const view=resolveTurn(captureTurn(job,raw),{});
    assert.equal(view.interaction,undefined);
    assert.equal(view.delivery,false);
  }
});

test('Ouro rejeita controles incompletos por inteiro e limita as sugestões do observador', () => {
  const group={ label:'Qual?',options:[['1','A'],['2','B']] };
  for(const control of [
    {type:'command',command:''}, {type:'unknown'}, {type:'actions',actions:[{label:'aprovar'}]},
    {type:'choices',groups:[group,{label:'Incompleto',options:[]}]},
    {type:'choices',groups:[{...group,options:[['1','A'],['1','B']]}]},
    {type:'choices',groups:[group],detail:{when:['3'],label:'Outro'}},
    {type:'multiple',label:'Escolha',options:group.options,skip:'1'},
    {type:'fields',fields:[['x','']]},{type:'attachment',kind:'exe'}
  ]) assert.deepEqual(present({intent:'request',control}),{});
  assert(!allowedSuggestion({inferred:true,type:'command',command:'CONTINUAR'}));
  assert(!allowedSuggestion({inferred:true,type:'actions',actions:[{label:'Aprovar',value:'APROVO'}]}));
  assert(allowedSuggestion({inferred:true,type:'choices',groups:[group]}));
});

test('erro de interpretação preserva a pergunta, sem aprovar, encerrar ou consultar o observador', () => {
  const job={skill:'reversa-autonomous'};
  const result={kind:'question',text:'Como quer prosseguir?'};
  const receipt=captureTurn(job,result);
  const view=resolveTurn(receipt,{state:{get answer_mode(){throw Error('Leitura simulada')}}});
  assert.equal(view.attention,'request');
  assert.equal(view.delivery,false);
  assert(!view.ambiguous&&!view.interaction&&!view.reviewFile);
  assert.equal(receipt.interpretation.rule,'unrecognized');
  assert.deepEqual(receipt.original,result);
  assert.equal(interpret({kind:'question',text:'Prefere azul ou verde?'},job).ambiguous.text,'Prefere azul ou verde?');
});
