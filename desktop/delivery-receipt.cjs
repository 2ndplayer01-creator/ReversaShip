async function recordedDelivery({project,slot,identity,save,send,readback}) {
  const same = entry => entry && Object.keys(identity).every(key=>entry.identity?.[key]===identity[key]);
  const warning = 'Envio confirmado, mas o comprovante local n\u00e3o foi salvo. N\u00e3o repita o envio.';
  const uncertain = 'O destino ainda n\u00e3o confirmou o envio anterior. Confira o servidor antes de tentar novamente.';
  const prior = project[slot];
  if (prior?.pending && !same(prior)) throw Error(uncertain);
  if (same(prior) && prior.receipt) return prior.receipt;
  const confirm = async receipt => {
    project[slot] = { identity, receipt };
    try { await save(receipt); }
    catch { project[slot].receipt = { ...receipt, warning }; }
    return project[slot].receipt;
  };
  const reconcile = async () => {
    const receipt = await readback().catch(()=>null);
    if (!receipt) throw Error(uncertain);
    return confirm(receipt);
  };
  if (prior?.pending) return reconcile();
  // Do not dispatch unless we can remember it may have taken effect after a crash.
  project[slot] = { identity, pending:true };
  try { await save(); }
  catch(error) {
    if (prior) project[slot]=prior;
    else delete project[slot];
    throw error;
  }
  let receipt;
  try { receipt = await send(); }
  catch { return reconcile(); }
  return confirm(receipt);
}
module.exports = { recordedDelivery };
