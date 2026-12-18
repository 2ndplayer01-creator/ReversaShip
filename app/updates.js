window.reversaUpdates = function ({dlg,approval,controls,result,desktop,key,h,btn}) {
  const labels = {test:'Testes locais',preflight:'Pré-checagem do destino',backup:'Backup',
    restore:'Ensaio de restauração isolado',stage:'Enviar revisão por SSH',activate:'Ativar revisão',
    verify:'Verificar serviço',rollback:'Retornar à versão anterior',verifyRollback:'Verificar retorno'};
  const methods = {ssh:'Nativo · SSH',git:'Nativo · Git',compose:'Nativo · Docker Compose',
    node:'Node.js local',recipe:'Receita do projeto',manual:'Manual com comprovante'};
  let selected, busy = false;
  dlg.classList.add('update-dialog');
  const open = btn(controls,'Atualizar servidor',()=>refresh(),'rr-primary');
  dlg.addEventListener('cancel',event=>{if(busy)event.preventDefault()});
  dlg.addEventListener('click',event=>{if(busy && event.target===dlg)event.stopImmediatePropagation()},true);
  async function refresh(message) {
    if (busy) return;
    approval.replaceChildren();
    open.disabled = true;
    result.textContent = 'Conferindo a revisão e o destino…';
    try {
      const data = await desktop['update-review'](key);
      if (!dlg.open) return;
      const select = h('select');
      select.setAttribute('aria-label','Ambiente da atualização');
      for (const {plan} of data.options) select.add(new Option(plan.environment + (plan.recovery ? ' · retomada da versão anterior' : ''),plan.id));
      if (data.options.some(o=>o.plan.id===selected)) select.value = selected;
      const panel=h('section');
      approval.append(h('h4','Plano da atualização'),select,panel);
      function render() {
        selected = select.value;
        const option = data.options.find(o=>o.plan.id===selected);
        const {plan,approved,completed,next,pending,canRollback,publicationBlock} = option;
        panel.replaceChildren(h('p',data.server+' · '+plan.target.folder));
        const details=plan.automatic?h('details',undefined,'update-proof'):panel;
        if(plan.automatic)details.append(h('summary','Conferir versão e comprovantes'));
        details.append(h('small',plan.destination),h('small','Commit · '+plan.commit));
        if (option.executor) details.append(h('small','Registro do executor · '+option.executor));
        if (plan.adapter) details.append(h('small','Adaptador no servidor · '+plan.adapter+(plan.executorSha256?' · Executor da pasta v1 · '+plan.executorSha256:' · reversaship-ops v1')));
        if (plan.methods.test==='node') details.append(h('small','Teste local · node --test .reversaship/test.cjs'));
        if (plan.methods.test==='compose') {
          details.append(h('small','Docker Compose local · .reversaship/compose.yaml · run --build --rm testes'));
          if (!plan.automatic && approved && !plan.recovery) btn(panel,'Abrir ambiente local',()=>execute(null));
        }
        const list=h('ol',undefined,'update-steps');
        const summary=h('div',undefined,'update-summary');
        panel.append(summary,list);
        if (plan.automatic) {
          const previous=completed.preflight?.previous;
          if (previous) details.append(h('small','Versão anterior · '+previous));
          if (plan.release) details.append(h('small','Receita local · '+plan.checkout+' · não será enviada'));
          if (completed.backup)details.append(h('small','Backup conferido · '+completed.backup.snapshot));
          for(const [step,receipt] of Object.entries(completed))details.append(h('small',labels[step]+' · '+receipt.proof));
          panel.append(details);
          const title=pending?'Conferir o resultado no servidor':plan.privateRehearsal?
            (completed.restore?'Ensaio privado aprovado':completed.stage?'Revisão recebida na área privada':'Testar em área privada'):
            completed.verifyRollback?'Versão anterior restaurada e verificada':
            next==='verifyRollback'?'Retorno aguardando verificação':next==='verify'?'Versão ativada · falta verificar o serviço':
            completed.verify?'Atualização verificada':publicationBlock?(completed.stage?'Revisão enviada · ativação bloqueada':'Ensaio aprovado'):
            next==='activate'?'Revisão enviada · falta ativar':
            next==='stage'?'Testes aprovados · aguardando sua confirmação':'Testar antes de atualizar';
          summary.append(h('strong',title),h('small',plan.project+' · '+(previous?previous.slice(0,12)+' → ':'')+plan.commit.slice(0,12)));
          if (publicationBlock) summary.append(h('p',publicationBlock));
          if (option.fault) summary.append(h('p','Atenção em '+labels[option.fault.step]+'. Confira o resultado antes de seguir.'));
        }
        const steps=plan.privateRehearsal ? ['test','stage','preflight','backup','restore'] : Object.keys(labels);
        for (const id of steps) {
          const label=plan.privateRehearsal && id==='stage'?'Enviar à área privada':labels[id];
          if (publicationBlock && !plan.privateRehearsal && !completed[id]) continue;
          if (plan.automatic && ['rollback','verifyRollback'].includes(id) && !completed.rollback && pending!=='rollback') continue;
          if (plan.automatic && id==='verify' && !completed.verify && completed.rollback) continue;
          const row=h('li'), done=completed[id];
          if (next===id) row.setAttribute('aria-current','step');
          const prefix=done?'✓ ':pending===id?'A confirmar · ':next===id?'Agora · ':id==='rollback'?'Se necessário · ':'';
          row.dataset.step=id;
          row.append(h('span',prefix+label),h('small',plan.automatic ? (done ? new Date(done.at).toLocaleTimeString('pt-BR') : next===id?'Próxima etapa':'') : methods[plan.methods[id]]));
          if (done) row.title = new Date(done.at).toLocaleString('pt-BR')+' · '+done.proof;
          list.append(row);
        }
        const status=h('p',message || data.notice || '', 'rr-minor');
        status.setAttribute('role','status');
        panel.append(status);
        const area=h('div',undefined,'update-action');
        panel.append(area);
        async function execute(step,manual={}) {
          if (busy) return;
          busy = true;
          const enabled=[...dlg.querySelectorAll('button:enabled,input:enabled,select:enabled')];
          for (const item of enabled) item.disabled=true;
          status.textContent='Aguardando confirmação da operação…';
          const off=desktop.onEvent(event=>{
            if(event.kind!=='update-progress'||event.project!==key||event.id!==plan.id)return;
            status.textContent=(labels[event.step]||'Conferindo o plano')+'…';
            for(const row of list.children){
              if(row.dataset.step===event.step)row.setAttribute('aria-current','step');
              else row.removeAttribute('aria-current');
            }
          });
          let receipt;
          try {
            if (!step) {
              await desktop['environment-start'](key);
              receipt='Ambiente local aberto.';
            } else {
              const result=await desktop['update-step']({key,id:plan.id,ticket:data.ticket,step,confirmed:true,...manual});
              receipt = result?.notStarted ? 'O servidor confirmou que a etapa não iniciou. Confira e confirme novamente se quiser executá-la.' : result?.cancelled ? 'Troca cancelada. Nada enviado.' : result?.registered ? 'Executor atualizado. Continue a verificação com o novo pacote. A versão em uso foi preservada.' : plan.automatic ? (result?.returned && step==='apply'?'O serviço falhou na verificação. A versão anterior voltou e foi conferida.':'') :
                step==='approve'?'Plano aprovado. Cada operação aguarda sua escolha.':
                step==='stage'?'Revisão registrada no servidor. A ativação aguarda confirmação.':
                  'Etapa confirmada · '+labels[step==='status'?pending:step]+'.';
            }
          } catch(error) { receipt=error.message; }
          finally { off();busy=false; for (const item of enabled) item.disabled=false; }
          if (dlg.open) await refresh(receipt);
        }
        function decision(step) {
          area.replaceChildren(h('h4',labels[step]));
          const manual=plan.methods[step]==='manual';
          if (manual) {
            const label=h('label',undefined,'rr-label'),input=h('input'),ack=h('label',undefined,'update-ack'),check=h('input');
            check.type='checkbox';
            input.maxLength=64;
            input.autocomplete='off';
            input.setAttribute('aria-label','SHA-256 do comprovante');
            label.append(h('span','SHA-256 do comprovante'),input);
            ack.append(check,h('span','Atesto que concluí e conferi esta etapa para a revisão e o ambiente indicados.'));
            area.append(h('small','Execute o procedimento aprovado fora do aplicativo. Informe apenas o resumo SHA-256 do comprovante, sem dados privados.'),label,ack);
            const attest=btn(area,'Registrar comprovante',()=>execute(step,{attested:check.checked,proof:input.value.toLowerCase()}),'rr-primary');
            input.oninput=check.onchange=()=>{attest.disabled=!check.checked||!/^[a-f0-9]{64}$/i.test(input.value)};
            attest.disabled=true;
          } else {
            area.append(h('p',plan.environment+' · '+data.server+' · '+plan.target.folder),h('small',plan.commit));
            if (step==='stage') area.append(h('small','Somente a referência refs/reversaship/releases/'+plan.commit+'. A ativação será separada.'));
            if (step==='rollback') area.append(h('small',plan.automatic?'Voltar para '+completed.preflight.previous+' e verificar a saúde do serviço.':'Use o backup conferido nesta atualização. A verificação do retorno vem em seguida.'));
            const caption=step==='stage'?labels.stage:step==='activate'?'Confirmar ativação':step==='rollback'?'Confirmar retorno':'Confirmar etapa';
            btn(area,caption,()=>execute(step),'rr-primary');
          }
          btn(area,'Cancelar',actions);
          area.scrollIntoView({block:'nearest'});
        }
        function automatic() {
          if (option.registration?.checking) {
            area.append(h('p','Falta conferir o registro do executor. A consulta não repete a instalação.'));
            btn(area,'Consultar registro',()=>execute('registration-status'),'rr-primary');
          } else if (option.registration) {
            area.append(h('p','O backup não foi concluído. Se houver uma correção assinada, escolha o pacote e confira a origem antes de substituir o executor. A publicação continua separada.'),
              h('small','Executor atual · '+option.registration.hash));
            btn(area,'Escolher pacote assinado',()=>execute('replace-executor'),'rr-primary');
            btn(area,'Continuar com o executor atual',()=>execute('prepare'));
          } else if (pending) {
            area.append(h('p','Falta confirmar o resultado. A consulta não repete a operação.'));
            btn(area,'Consultar resultado',()=>execute('status'),'rr-primary');
          } else if (plan.privateRehearsal) {
            if (!completed.restore) {
              area.append(h('p',completed.stage?'Continuar com a revisão depositada.':'O envio ocorre somente após os testes locais. Confira o destino e a revisão.'),
                h('small',data.server+' · '+plan.target.folder),h('small','refs/reversaship/releases/'+plan.commit));
              btn(area,completed.stage?'Continuar ensaio privado':'Testar e enviar para ensaio privado',()=>execute('prepare'),'rr-primary');
            }
          } else if (['test','preflight','backup','restore'].includes(next)) {
            area.append(h('p','Testa no PC, confere o servidor, cria o backup e testa a restauração em isolamento. A versão em uso continua no ar.'));
            btn(area,next==='test'?'Testar atualização':'Continuar verificação',()=>execute('prepare'),'rr-primary');
          } else if (publicationBlock) {
            btn(area,'Conferir destino novamente',()=>refresh());
          } else if (['stage','activate'].includes(next)) {
            area.append(h('p',(next==='stage'?'Enviar, ativar e verificar':'Ativar e verificar')+' a revisão acima. Se o serviço falhar e o retorno for seguro para os dados, a versão anterior voltará automaticamente.'));
            btn(area,'Confirmar atualização',()=>execute('apply'),'rr-primary');
          } else if (next) btn(area,labels[next],()=>execute('health'),'rr-primary');
          if (canRollback) btn(area,labels.rollback,()=>decision('rollback'));
        }
        function actions() {
          area.replaceChildren();
          if (plan.automatic) return automatic();
          if (!approved) {
            area.append(h('small','Confira a receita e os arquivos do commit. A aprovação verifica o servidor e as capacidades. Cada etapa exige outra ação.'));
            btn(area,'Aprovar plano',()=>execute('approve'),'rr-primary');
          } else if (pending) {
            area.append(h('p','Falta confirmar o resultado. A consulta não repete a operação.'));
            btn(area,'Consultar resultado',()=>execute('status'),'rr-primary');
          } else {
            if (next) {
              const manual=plan.methods[next]==='manual';
              const caption=manual?'Atestar · '+labels[next]:next==='test'?'Rodar testes locais':next==='stage'?'Revisar envio':labels[next];
              btn(area,caption,()=>manual||['stage','activate','rollback','backup','restore'].includes(next)?decision(next):execute(next),'rr-primary');
            } else if (completed.verifyRollback || completed.verify) area.append(h('strong',completed.verifyRollback?'Retorno verificado':'Atualização verificada'));
            if (canRollback) btn(area,labels.rollback,()=>decision('rollback'));
          }
        }
        actions();
        area.scrollIntoView({block:'nearest'});
      }
      select.onchange=()=>{message='';render()};
      result.textContent='';
      render();
    } catch(error) { result.textContent=[message,error.message].filter(Boolean).join(' '); }
    finally { open.disabled=false; }
  }
};
