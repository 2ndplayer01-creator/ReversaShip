window.reversaStorage = function ({root,desktop,key,h,btn,roomDialog,opener}) {
  const dialog=roomDialog('Espaço no PC',opener);
  dialog.classList.add('project-picker');
  const status=h('p','Conferindo o disco…','rr-minor');
  status.setAttribute('role','status');
  dialog.append(status);
  root.append(dialog);
  dialog.showModal();

  function size(bytes) {
    if (!Number.isFinite(bytes) || bytes<0) return 'Tamanho indisponível';
    const level=bytes>0?Math.min(4,Math.floor(Math.log(bytes)/Math.log(1024))):0;
    return (bytes/1024**level).toLocaleString('pt-BR',{maximumFractionDigits:1})+' '+['B','KiB','MiB','GiB','TiB'][level];
  }
  function age(at) {
    const days=Math.max(0,Math.floor((Date.now()-at)/86400000));
    return !at?'Data indisponível':days===0?'Hoje':days===1?'Há 1 dia':'Há '+days+' dias';
  }
  async function load(message) {
    const report=await desktop.storage(key);
    if (!dialog.open) return;
    const {cache,backups,builds=[],free,previous,blocked}=report;
    dialog.querySelector('.space-report')?.remove();
    const body=h('div',undefined,'space-report');
    dialog.append(body);
    status.textContent=message || 'Este espaço é compartilhado pelos projetos neste PC.';
    body.append(h('strong',size(free)+' livres na unidade do perfil'),
      h('h4','Limpeza automática'),
      h('p',cache==null?'Cache indisponível para medição.':size(cache)+' no cache temporário do aplicativo.'));
    const note=previous.deferred || blocked ? 'Limpeza adiada enquanto houver trabalho ou resultado por conferir.' :
      previous.protected?'Cache preservado por precaução.':previous.released?size(previous.released)+' liberados nesta abertura.':'Não havia nada para limpar nesta abertura.';
    body.append(h('p','Ao abrir, o ReversaShip limpa apenas o cache de páginas que pode recriar. '+note,'rr-minor'),
      h('p','Projetos, Git, bancos, anexos, sessões, credenciais, documentos e backups ficam fora da limpeza automática.','rr-minor'),
      h('h4','Artefatos de compilação'),
      h('p',builds.length ? size(builds.reduce((sum,build)=>sum+build.bytes,0))+' em cópias de compilação antigas que podem ser recriadas. Esta lista não remove nenhum arquivo.' :
        'Nenhuma cópia antiga de compilação reconhecida.','rr-minor'));
    for (const build of builds) body.append(h('p',build.name+' (cópia descompactada): '+size(build.bytes),'rr-minor'));
    body.append(h('h4','Backups deste computador'));
    const allowed=backups.filter(row=>row.reviewable);
    const text=allowed.length?size(allowed.reduce((total,b)=>total+b.bytes,0))+' para revisar. Só a cópia escolhida vai para a Lixeira, após confirmação.':'Nenhum backup disponível para remoção.';
    body.append(h('p',text+' A cópia mais recente com programa e perfil fica protegida.','rr-minor'));
    for (const row of backups) {
      const entry=h('div',undefined,'space-item'),description=h('span');
      const reason=row.latest?'Protegido · programa e perfil mais recentes':row.reviewable?'Cópia anterior':'Protegido · verificar origem e conteúdo';
      description.append(h('strong',row.name),h('small',age(row.at)+' · '+size(row.bytes)),h('small',reason));
      entry.append(description);body.append(entry);
      if (!row.reviewable) continue;
      const action=btn(entry,'Revisar',async()=>{
        if (action.disabled) return;
        for (const button of body.querySelectorAll('button')) button.disabled=true;
        action.textContent='Conferindo…';
        try {
          const ok=await desktop['storage-review']({key,name:row.name});
          if (ok && dialog.open) await load('Cópia enviada à Lixeira. O espaço será liberado quando você a esvaziar.');
        } catch(error) {
          entry.append(h('small',error.message,'rr-minor'));
        } finally {
          action.textContent='Revisar';
          for(const button of body.querySelectorAll('button'))button.disabled=blocked;
        }
      },'cm-tool');
      action.disabled=blocked;
      action.setAttribute('aria-label','Revisar '+row.name);
    }
  }
  void load().catch(error=>{status.textContent=error.message});
};
