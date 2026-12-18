// No login URL, account identifier or provider error body crosses the UI boundary.
const mismatch = 'A identidade do ChatGPT é diferente da conta escolhida. Confira a conta e tente novamente.';
function identityOf(account, expected) {
  if (!account) return null;
  const identity = account.email || account.name;
  if (account.type!=='chatgpt' || !identity || expected && expected!==identity) throw Error(mismatch);
  return identity;
}

async function login(driver, open, timeout=150000, signal) {
  const current = await driver.accountInfo().catch(()=>{throw Error('Não foi possível consultar a sessão do ChatGPT. Tente novamente.')});
  if (identityOf(current,driver.account?.identity)) return current;
  const rpc=driver.rpc;
  const previous=rpc.onEvent, closed=rpc.onClose;
  let resolve, timer, loginId;
  const finished=new Promise(done=>{resolve=done});
  const early=[];
  const abort=()=>resolve('cancelled');
  const cancelled=()=>Error('Login cancelado.');
  signal?.addEventListener('abort',abort,{once:true});
  function completed(data) {
    if (!loginId) early.push(data);
    else if (data?.loginId===loginId) resolve(data.success===true?'ok':'failed');
  }
  rpc.onEvent=(method,data)=>{
    if (method==='account/login/completed') completed(data);
    else previous?.(method,data);
  };
  rpc.onClose=error=>{resolve('closed');closed?.(error)};
  try {
    if(signal?.aborted)throw cancelled();
    const response=await rpc.call('account/login/start',{type:'chatgpt'}).catch(()=>{
      throw Error('O Codex não conseguiu iniciar o login. Confira se há outro login aberto e tente novamente.');
    });
    if (!response?.authUrl || !response.loginId) throw Error('O Codex não confirmou o início do login.');
    loginId=response.loginId;
    if(signal?.aborted)throw cancelled();
    for (const item of early) completed(item);
    try { await open(response.authUrl); }
    catch { throw Error('Não foi possível abrir o navegador padrão. Confira o navegador e tente novamente.'); }
    timer=setTimeout(()=>resolve('timeout'),timeout);
    const outcome=await finished;
    if (outcome==='cancelled') throw cancelled();
    if (outcome==='timeout') throw Error('O tempo para entrar com o ChatGPT terminou. Tente novamente.');
    if (outcome!=='ok') throw Error('O login não foi concluído. Confira a autorização no navegador e tente novamente.');
    const verified=await driver.accountInfo().catch(()=>{throw Error('Não foi possível conferir o resultado do login. Tente novamente.')});
    if (!identityOf(verified,driver.account?.identity)) throw Error('O Codex não confirmou a sessão da conta. Tente novamente.');
    return verified;
  } catch(error) {
    if (loginId && !rpc.closed) await rpc.call('account/login/cancel',{loginId},3000).catch(()=>{});
    if(signal?.aborted){
      // If authorization completed during cancellation, keep its real state. Never log out.
      const verified=await driver.accountInfo().catch(()=>null);
      if(identityOf(verified,driver.account?.identity))return verified;
    }
    throw error;
  } finally {
    signal?.removeEventListener('abort',abort);
    clearTimeout(timer);
    rpc.onEvent=previous;
    rpc.onClose=closed;
  }
}

// The native browser callback uses one local listener. Do not compete for it.
function singleLogin(connect) {
  let pending;
  const begin=async input=>{
    if (pending) throw Error('Outro login já está em andamento. Termine a autorização aberta antes de tentar novamente.');
    const attempt={id:input?.attempt,controller:new AbortController()};
    pending=attempt;
    attempt.done=Promise.resolve().then(()=>connect(input,attempt.controller.signal));
    try { return await attempt.done; }
    finally { if(pending===attempt)pending=null; }
  };
  begin.cancel=async id=>{
    const attempt=pending;
    if(!attempt||typeof id!=='string'||!id||attempt.id!==id)return false;
    attempt.controller.abort();
    await attempt.done.catch(()=>{});
    return true;
  };
  return begin;
}
module.exports={identityOf,login,singleLogin};
