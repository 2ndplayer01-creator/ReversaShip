// Keep sign-in and review state ephemeral. A saved screen never initiates OAuth.
window.reversaAccountSession=(()=>{
 const reviews=new WeakMap();
 const pending=new Map();

 function mountAccount({desktop,account,h,btn,row,text,linked}){
  const status=h('small',undefined,'account-status');
  status.setAttribute('role','status');
  text.append(status);
  const connect=btn(row,'Entrar com ChatGPT',()=>start(true));
  function paint(phase,message){
   status.dataset.phase=phase;
   status.textContent=message;
   connect.hidden=!['missing','failure'].includes(phase);
   connect.textContent=phase==='failure'?'Tentar novamente':'Entrar com ChatGPT';
   connect.disabled=connect.hidden;
   for(const button of row.querySelectorAll('button'))if(button!==connect)button.disabled=phase==='login';
  }
  async function start(login){
   if(login&&pending.has(account.id))return;
   const action=pending.get(account.id);
   paint(login||action?'login':'checking',login||action?'Aguardando autorização no navegador…':'Conferindo conta…');
   try{
    let result;
    if(login||action){
     const request=action||desktop['connect-account']({existingId:account.id,provider:account.provider,name:account.name});
     pending.set(account.id,request);
     try{
      const verified=await request;
      if(verified?.id!==account.id)throw Error('A conta mudou durante o login.');
      if(login)linked(verified);
      result={connected:true};
     }finally{if(pending.get(account.id)===request)pending.delete(account.id)}
    }else result=await desktop['account-state'](account.id);
    if(result.connected)paint('connected','Conectada');
    else paint('missing','Entre para usar esta conta no ReversaShip. O Desktop continua aberto.');
   }catch(error){paint('failure',error.message||'Não foi possível confirmar a conta.')}
  }
  void start(false);
 }

 function waiting(hold,accountId){
  const state=reviews.get(hold);
  if(!state?.busy||state.preview?.accountId!==accountId)return false;
  state.progress='Autorize o login no navegador. O pedido continuará aqui em seguida.';
  return true;
 }
 function busy(hold){return reviews.get(hold)?.busy===true}
 function mountRecovery({hold,after,receipt,ready,current,request,submit,refresh,host,h,primary}){
  let state=reviews.get(hold);
  if(!state||state.after!==after){
   state={after};
   reviews.set(hold,state);
  }
  const fresh=()=>current()&&reviews.get(hold)===state;
  const panel=h('section',undefined,'resume-panel recovery-review');
  host.append(panel);
  function error(err){
   state.busy=false;state.loading=false;
   state.error=err.message||'Não foi possível conferir a sessão. O pedido foi preservado.';
  }
  async function preview(){
   if(!ready()||!fresh()||state.loading)return;
   state.loading=true;delete state.error;
   try{
    const result=await request('preview-recovery',{after});
    if(!result?.text||!result.hash||!result.accountId)throw Error('O pedido salvo não pôde ser confirmado.');
    state.preview=result;state.loading=false;
   }catch(err){error(err)}
   if(fresh())refresh();
  }
  async function resume(){
   if(!ready()||!fresh()||state.busy||!receipt&&!state.preview)return;
   state.busy=true;delete state.error;
   state.progress=receipt?'Procurando o resultado salvo…':'Conferindo o histórico e a conta…';
   refresh();
   try{
    const {hash,accountId}=state.preview||{};
    const result=await request('check-recovery',{after,...(receipt?{}:{approval:{hash,accountId}})});
    if(!fresh()||!ready()||!result?.ticket||!!result.receipt!==receipt||!receipt&&result.text!==state.preview.text){
     throw Error('O pedido mudou. Confira o trabalho antes de retomar.');
    }
    state.busy=false;
    submit(result.ticket);
   }catch(err){error(err);if(fresh())refresh()}
  }
  if(receipt){
   panel.append(h('strong','Conferir o resultado'),h('p','O ReversaShip só recupera uma resposta confirmada. O pedido não será reenviado.'));
  }else if(state.preview){
   panel.append(h('strong','Pedido salvo'),h('p',state.preview.text,'recovery-text'),
    h('small','Conta OpenAI · '+state.preview.name+'. Ao retomar, o pedido seguirá em uma sessão separada. Se faltar login, autorize no navegador. As aprovações anteriores não serão reutilizadas.'));
  }else if(!state.error){
   panel.append(h('p','Carregando pedido salvo…'));
   if(ready()&&!state.loading)void preview();
   return;
  }
  if(state.error||state.busy||hold.resuming){
   const message=h('p',state.error||(hold.resuming?'Retomando a tarefa…':state.progress),'recovery-status');
   message.setAttribute('role',state.error?'alert':'status');
   panel.append(message);
  }
  const retryPreview=!receipt&&!state.preview;
  const label=retryPreview?'Conferir novamente':receipt?'Recuperar resultado':'Retomar pedido';
  const button=primary(label,retryPreview?()=>{void preview();refresh()}:resume);
  button.disabled=!ready()||state.busy||state.loading;
 }
 return Object.freeze({mountAccount,mountRecovery,waiting,busy});
})();
