const test=require('node:test');
const assert=require('node:assert/strict');
const {driverFor,outcome}=require('../desktop/providers.cjs');
const {TurnMessages}=require('../desktop/interpreter/turn-messages.cjs');
const {captureTurn,resolveTurn,lastDecision,interpret}=require('../desktop/interpreter/index.cjs');
const {Sessions}=require('../desktop/sessions.cjs');
const work=require('../app/work-manager.js');

const answer=(id,text,phase='final_answer')=>({type:'agentMessage',id,phase,text});
const frame=(kind,text)=>JSON.stringify({kind,title:'Teste',text});
const ask=(skill,text,kind='question')=>interpret({kind,text},{skill});

test('um item final repetido no encerramento não duplica a resposta e comentário não vira ação',()=>{
  const history=[];
  const messages=new TurnMessages((text,phase)=>history.push([phase,text]));
  const older=answer('a',frame('completed','Concluí a etapa.'));
  const current=answer('b',frame('question','Qual prazo?'));
  const note=answer('c','Digite INICIAR.','commentary');
  for(const part of [older,current,note,current])messages.add(part);
  const result=messages.finish({id:'turno',items:[older,current,note]});
  assert.equal(result.text,'Qual prazo?');
  assert.equal(result.kind,'question');
  assert.deepEqual(result.source,{format:'json',phase:'final_answer',turnId:'turno',itemId:'b',answers:2});
  assert.deepEqual(history,[['commentary','Digite INICIAR.'],['context','Concluí a etapa.']]);
  const currentStep={type:'question',id:'aberta'};
  assert.equal(lastDecision({events:[currentStep,...history.map(([phase,text])=>({type:'message',phase,text}))]}),currentStep);
});

test('sem resposta final, o progresso, uma ferramenta ou uma fase desconhecida não podem encerrar a tarefa',()=>{
  const messages=new TurnMessages();
  messages.add(answer('a',frame('completed','Etapa pronta.'),'commentary'));
  messages.add(answer('b',frame('completed','Fim.'),'other'));
  messages.add({type:'commandExecution',text:'Responda APROVO O PLANO.'});
  const result=messages.finish({id:'id'});
  assert.equal(result.source.phase,'missing');
  assert.equal(result.kind,'message');
  const decision=resolveTurn(captureTurn({skill:'reversa'},result),{});
  assert(!decision.interaction && !decision.attention && !decision.delivery);
});

test('a resposta do encerramento é recuperada mesmo sem notificação e aceita executores sem fase',()=>{
  const messages=new TurnMessages();
  const result=messages.finish({items:[{type:'agentMessage',text:'~~~json\n'+frame('paused','Ponto salvo')+'\n~~~'}]});
  assert.equal(result.kind,'paused');
  assert.equal(result.source.phase,'untagged');
  assert.equal(result.source.format,'fenced');
  const second=new TurnMessages();
  second.add(answer('a','Texto original'));
  second.add({type:'agentMessage',text:'Sem marcação'});
  assert.equal(second.finish().text,'Texto original');
});

test('a leitura conserva formatação e não trata um exemplo ou JSON parcial como comando',()=>{
  for(const raw of ['  Exemplo\n~~~json\n'+frame('completed','Fim.')+'\n~~~\n','  nota\r\n  - texto  ',
      '{"kind":"question","text":"Digite INICIAR.',frame('unknown','Digite INICIAR.'),frame('completed','')]) {
    const result=outcome(raw);
    assert.equal(result.text,raw);
    assert.equal(result.kind,'message');
    const d=resolveTurn(captureTurn({skill:'reversa'},result),{});
    assert(!d.interaction&&!d.delivery&&!d.attention);
  }
});

test('a cópia original conserva listas independentes, numeração e proveniência permitida',()=>{
  const job={turns:1,turnLog:[{number:7}]};
  const input={kind:'question',text:'Escolha',fields:[{id:'item',options:[['a','Teste']]}],
    source:{turnId:'t',itemId:'i',answers:1,phase:'final_answer',format:'json',tools:['fora']},token:'fora'};
  const saved=captureTurn(job,input);
  input.fields[0].options[0][0]='b';
  assert.equal(saved.original.fields[0].options[0][0],'a');
  assert(Object.isFrozen(saved.original.fields[0].options[0]));
  assert.equal(saved.number,8);
  assert(!JSON.stringify(saved).includes('fora'));
  assert.equal(captureTurn(JSON.parse(JSON.stringify(job)),input).number,9);
});

test('o adaptador isola notificações adiantadas, solicitações de outro turno e falhas',async()=>{
  const history=[];
  const driver=new driverFor.openai({}, {message:(text,phase)=>history.push([text,phase])});
  driver.requireAccount=async()=>{};
  driver.session='atual';
  const item=answer('a',frame('completed','Somente a etapa'));
  const start=()=>{
    driver.event('turn/completed',{threadId:'outra',turn:{id:'nova',status:'completed'}});
    driver.event('turn/completed',{threadId:'atual',turn:{id:'velha',status:'completed'}});
    driver.event('item/completed',{threadId:'atual',turnId:'velha',item});
    return {turn:{id:'nova'}};
  };
  driver.rpc={call:async()=>start()};
  const promised=driver.turn({text:'Teste'});
  await new Promise(resolve=>setImmediate(resolve));
  await assert.rejects(driver.serverRequest('item/tool/call',{turnId:'velha',tool:'reversaship_etapa'}),/outro turno/);
  driver.event('item/completed',{turnId:'nova',item});
  driver.event('turn/completed',{turn:{id:'nova',status:'interrupted'}});
  await assert.rejects(promised,/interrompida/);
  assert.deepEqual(history,[['Somente a etapa','context']]);
  assert.equal(driver.pending,null);
});

test('a pergunta estruturada mantém explicações sem incluí-las na resposta do protocolo',async()=>{
  let captured;
  const driver=new driverFor.openai({}, {ask:async(title,detail,fields)=>{
    captured=fields;return {rota:'Segunda',nota:'Uma observação',unrelated:'Ignorar'};
  }});
  const value=await driver.serverRequest('item/tool/requestUserInput',{questions:[
    {id:'rota',header:'Destino',question:'Qual opção?',options:[
      {label:'Primeira',description:'Apenas uma prévia.'},{label:'Segunda',description:'Gerar localmente.'}]},
    {id:'nota',header:'Comentário'}
  ]});
  assert.equal(captured[0].header,'Destino');
  assert.deepEqual(captured[0].descriptions,['Apenas uma prévia.','Gerar localmente.']);
  assert.deepEqual(value,{answers:{rota:{answers:['Segunda']},nota:{answers:['Uma observação']}}});
});

test('somente o pedido ativo autoriza selecionar um arquivo',()=>{
  const job={project:'p',task:'t',token:'r',skill:'reversa-visor',events:[]};
  const service=new Sessions({data:{sessions:{r:job},projects:{p:{folder:process.cwd(),key:'p'}}}});
  const target={project:'p',task:'t',session:'r'};
  const text='Envie capturas de tela.';
  service.record(job,{type:'question',id:'q',detail:text});
  service.record(job,{type:'message',phase:'commentary',text:'Verificando'});
  assert.equal(service.attachmentContext(target).answerQuestion,'q');
  service.record(job,{type:'message',phase:'context',text:'Anterior'});
  assert.equal(service.attachmentContext(target).answerQuestion,'q');
  for(const event of [{type:'failed',detail:text},{type:'message',phase:'final',text},
      {type:'question',detail:'Mensagem anterior:\n\n'+text},{type:'question',detail:text,fields:[{id:'x'}]}]){
    service.record(job,event);
    assert.throws(()=>service.attachmentContext(target),/solicitação de arquivos/);
  }
});

test('avisos mudam a descrição, sem substituir a pergunta, a entrega ou uma interrupção',()=>{
  const t={id:'t',status:'Em andamento'},run={id:t.id,idle:true,current:{type:'waiting'},lastMessage:{notice:'sync-wait'}};
  const view=()=>work.view({taskLedger:[t],journey:run});
  assert.equal(view().status,'Sincronização aguardando outra etapa');
  assert(!view().request&&!view().delivered);
  run.current.type='question';
  assert.equal(view().status,'Aguarda sua resposta');
  run.current.type='result';run.outcome=true;
  assert(view().delivered&&!view().notice);
  run.hold={status:'Interrompida'};
  assert.equal(view().status,'Interrompida');
});

test('a evidência da dúvida continua sob a pergunta condicional na documentação',()=>{
  const question='A reimportação faz parte do contrato que devemos documentar? Se sim, o importador conhece o tipo?';
  const detail='A dúvida está registrada em [questions.md]. A escavação aguarda essa resposta.';
  const v=ask('reversa-autonomous',question+'\n\n'+detail);
  assert.deepEqual(v.interaction.detail,{when:['Sim'],label:'O importador conhece o tipo?'});
  assert(!ask('reversa-autonomous',question+'\n\n'+detail+' Deseja executar?').interaction);
  assert(!ask('reversa-autonomous',question+'\n\n'+detail,'completed').interaction);
});

test('as duas estratégias exigem alternativas completas na mesma proposta de migração',()=>{
  const prompt='Você escolhe a estratégia A ou B? A skill reversa-migrate exige essa escolha antes de o Designer propor a topologia.';
  const rows='- **A — Comparar.** Avaliar lado a lado.\n- **B — Substituir.** Trocar gradualmente.';
  const choices=t=>ask('reversa-migrate',t+'\n\n'+prompt).interaction;
  assert.deepEqual(choices(rows).groups[0].options.map(([id])=>id),['A','B']);
  for(const t of [rows.split('\n')[0],rows.replace('B —','A —'),rows+'\n- **C — Outra.**']) assert(!choices(t));
});

test('uma autorização literal exige a skill, o escopo e a pergunta correspondentes',()=>{
  const text='Responda OK para aprovar o diff e executar a correção. A skill reversa-debugger-fix exige essa aprovação conjunta antes de editar o código.';
  assert.equal(ask('reversa-debugger',text).interaction.actions[0].value,'OK');
  assert(!ask('reversa-debugger',text,'completed').interaction);
  assert(!ask('reversa-migrate',text).interaction);
  assert(!ask('reversa-debugger','Exemplo:\n\n'+text).interaction);
  assert(!ask('reversa-debugger','Qual plano você prefere?\n\n'+text).interaction);
  assert(!ask('reversa-debugger',text.replace('OK','CONFIRMADO')).interaction);
});
