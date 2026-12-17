// Trabalho hands a request to the same service and approvals used in Ambiente e produção.
// No path, credentials, command, project, proof or approval can be supplied by the model.
const actions = ['consultar', 'testar', 'atualizar', 'retornar'];
const updateTool = {
  name: 'reversaship_atualizacao',
  description: 'Use somente a pedido da pessoa para consultar, testar ou atualizar o servidor deste projeto ou retornar à versão anterior. O ReversaShip escolhe o destino vinculado e pede os aceites diretamente à pessoa. Respeite uma recusa ou um bloqueio. Não repita uma operação incerta.',
  inputSchema: { type:'object', additionalProperties:false, required:['acao'],
    properties:{acao:{type:'string',enum:actions}} }
};

const missing = 'O projeto precisa de um destino SSH e de um procedimento de atualização versionado e aprovado. Nada foi enviado.';
const uncertain = 'Há uma operação sem confirmação. Use Consultar resultado em Ambiente e produção. Não repita a operação.';
const denied = 'A pessoa não autorizou esta etapa. Não faça outra tentativa.';
const titles = {
  prepare:'Testar a atualização em isolamento',
  apply:'Confirmar atualização do servidor',
  rollback:'Retornar à versão anterior'
};

function state(option) {
  const { completed:c, pending, publicationBlock:block, fault } = option;
  if (pending) return uncertain;
  if (option.plan?.privateRehearsal) {
    if (c.restore) return 'Ensaio privado aprovado. A versão em uso permaneceu intacta.';
    if (fault) return 'O ensaio privado parou. Confira a etapa em Ambiente e produção.';
    return c.stage?'Revisão depositada na área privada. Falta concluir os testes.':'O ensaio privado ainda não foi concluído.';
  }
  if (c.verifyRollback) return 'Retorno verificado. Versão anterior conferida pelo servidor.';
  if (c.rollback) return 'Retorno registrado. Falta verificar o serviço anterior.';
  if (c.verify) return 'Versão e saúde verificadas. O procedimento do projeto confirmou a preservação dos dados.';
  if (c.activate) return 'Ativação registrada. A saúde do serviço ainda não foi comprovada.';
  if (c.stage) return 'Revisão enviada. Ativação não confirmada.';
  if (fault) return 'Houve uma falha. Confira a etapa em Ambiente e produção antes de tentar novamente.';
  if (c.restore) return block || 'Testes e restauração aprovados. A atualização ainda aguarda autorização.';
  return 'A atualização ainda não passou por todos os testes.';
}

async function requestUpdate(service, project, args, ask, check, prepared=null) {
  if (!args || Object.keys(args).length!==1 || !actions.includes(args.acao)) throw Error('Pedido inválido.');
  check();
  if (!project.production) return missing;
  const review=async()=>{
    check();
    const data=await service.review(project);
    check();
    return data;
  };
  let data;
  try { data=prepared || await review(); }
  catch { check(); return 'Confira em Ambiente e produção a conexão, a receita versionada e se a revisão local está salva. Nenhuma etapa foi iniciada.'; }
  // A previous release may be listed solely to enable rollback after a new commit.
  const candidates = args.acao==='retornar'
    ? data.options.filter(o=>o.canRollback)
    : data.options.filter(o=>!o.plan.recovery);
  const options = candidates.length ? candidates : data.options;
  if (options.length!==1) return 'Escolha o ambiente correto em Ambiente e produção antes de prosseguir.';
  const option=options[0], plan=option.plan;
  if (!plan.automatic) return 'Este ambiente tem etapas manuais. Confira o procedimento em Ambiente e produção. Nenhum comprovante foi registrado.';
  const result=()=>plan.environment+' · '+plan.commit+' · '+state(option);
  if (args.acao==='consultar' || option.pending) return result();
  if (plan.privateRehearsal && args.acao==='retornar') return 'O ensaio privado não altera a versão ativa. '+result();
  let step;
  if (args.acao==='retornar') {
    if (!option.canRollback) return 'Retorno indisponível. '+result();
    step='rollback';
  } else if (plan.recovery) {
    return result();
  } else if (['test','preflight','backup','restore'].includes(option.next) || plan.privateRehearsal && option.next==='stage') {
    step='prepare';
  } else if (args.acao==='atualizar' && ['stage','activate'].includes(option.next) && option.publicationBlock===null) {
    step='apply';
  } else return result();

  const details=[project.name+' · '+plan.environment, data.server+' · '+plan.target.folder,
    'Revisão '+plan.commit,'Procedimento '+(plan.checkout||plan.commit)];
  if(plan.privateRehearsal) details.push(option.completed.stage?'Continuar o ensaio da revisão já enviada.':
    'Após os testes locais, enviar somente esta revisão à área privada de ensaio.','Referência refs/reversaship/releases/'+plan.commit,
    'O ensaio não ativa a versão nem altera a produção.');
  else if(step==='prepare') details.push('Executa os testes locais e confere a recuperação em uma cópia isolada. A versão ativa permanece em uso.');
  else details.push('Versão anterior '+option.completed.preflight.previous,
    'Cópia conferida '+option.completed.restore.snapshot,
    step==='apply'?'O servidor passará a usar a revisão indicada. O ReversaShip verificará o serviço.':
    'Confira a preservação de novas gravações antes de autorizar o retorno.');
  check();
  const title=plan.privateRehearsal?(option.completed.stage?'Continuar ensaio privado':'Testar e enviar para ensaio privado'):titles[step];
  const answer=await ask(title,details.join('\n'),[{id:'decision',label:'Decisão',approval:true,
    options:[{value:'cancel',label:'Não realizar esta etapa'},{value:step,label:title}]}]);
  check();
  if(answer?.decision!==step)return denied;
  // The service consumes a single-use ticket, and rechecks the revision, target and capabilities.
  try {
    await service.perform(project,{id:plan.id,ticket:data.ticket,step,confirmed:true});
  } catch {
    if (project.updateRuns?.[plan.id]?.pending) return uncertain;
    return 'A operação não foi confirmada. Consulte a etapa em Ambiente e produção. Não prossiga por conta própria.';
  }
  check();
  // A successful rollback disappears from the active plans. Its saved proof remains on that run.
  const completed=project.updateRuns?.[plan.id]?.completed;
  if (completed?.verifyRollback) return plan.environment+' · '+completed.preflight.previous+' · '+state({completed});
  const refreshed=await review();
  const after=refreshed.options.find(o=>o.plan.id===plan.id);
  if(!after) return 'A revisão mudou. Confira o resultado no histórico antes de continuar.';
  if (step==='prepare' && args.acao==='atualizar' && after.next==='stage' &&
      after.publicationBlock===null && after.completed.restore && !after.pending) {
    // Bind the second decision to the very same review, never to a newly selected revision.
    return requestUpdate(service,project,args,ask,check,refreshed);
  }
  return plan.environment+' · '+plan.commit+' · '+state(after);
}

module.exports={updateTool,requestUpdate};
