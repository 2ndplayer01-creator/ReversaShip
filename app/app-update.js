'use strict';
(async function showUpdate(desktop,bar) {
  if (!desktop || !bar) return;
  const offer=await desktop['app-update-check']().catch(()=>null);
  if (!offer) return;
  const label=document.createElement('span');
  bar.append(label);
  function button(text,click) {
    const item=document.createElement('button');
    item.type='button';
    item.textContent=text;
    item.onclick=click;
    bar.append(item);
    return item;
  }
  button('Ver novidades',async ()=>{
    try { await desktop['app-update-notes'](); }
    catch { label.textContent='Não foi possível abrir as novidades no navegador.'; }
  });
  const install=button('Atualizar',async event=>{
    if (!event.isTrusted || install.disabled) return;
    render('Preparando a atualização…',true);
    try { await desktop['app-update-install']({version:offer.version,confirmed:true}); }
    catch (error) { render(error.message,false); }
  });
  install.id='rs-install-update';
  const later=button('Depois',()=>{
    if (later.disabled) return;
    off();
    bar.hidden=true;
  });
  function render(message,busy) {
    label.textContent='ReversaShip '+offer.version+' · '+(message || 'Atualização disponível');
    install.disabled=busy || !!offer.error;
    later.disabled=busy;
  }
  const off=desktop.onEvent(event=>{
    if (event.kind==='app-update') render(event.message,!event.failed);
  });
  render(offer.error || offer.message,offer.installing);
  bar.hidden=false;
})(window.reversaDesktop,document.getElementById('rs-app-update'));
