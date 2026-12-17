// A pause may resolve part of an earlier question. Offer only choices that are
// still unambiguous. Unrecognized pauses always retain a free-text path.
(function (root, build) {
  const resume = build();
  if (typeof module === 'object' && module.exports) module.exports = resume;
  else root.reversaResume = resume;
})(globalThis, function () {
  'use strict';
  function areaOptions(run, previous) {
    const reason = run.hold?.detail || '';
    if (run.kind !== 'optimize' || run.path !== 'improve' || run.hold?.type !== 'paused' ||
        !/quando (?:você )?(?:indicar|escolher|definir) a área\b/iu.test(reason) ||
        !/\b(?:require-characterization|allow-unproven)\b/.test(reason)) return [];
    const lines = (previous?.detail || '').split(/\r?\n/).map(line => line.replace(/[*\x60]/g,'').trim()).filter(Boolean);
    const start = lines.findIndex(line => /^Qual área você quer otimizar\?$/iu.test(line));
    if (start < 0) return [];
    const areas = [];
    for (const line of lines.slice(start + 1)) {
      const match = line.match(/^(\d+)[.)]\s+(.+?)\s+[—–-]\s+(.+)$/u);
      if (!match || Number(match[1]) !== areas.length + 1) return [];
      if (/^outr[oa]$/i.test(match[2])) return areas.length ? areas : [];
      if (areas.some(area => area.name === match[2])) return [];
      areas.push({name:match[2], detail:match[3]});
    }
    return [];
  }

  function mount({run, areas, host, h, ready, save, submit, assist}) {
    const hold = run.hold;
    const panel = h('section',undefined,'resume-panel');
    panel.setAttribute('aria-label','Retomada do trabalho');
    const input = h('textarea');
    input.rows = 2;
    input.value = hold.draft || '';
    let select;
    const hint = h('p',undefined,'rr-minor');
    if (areas.length) {
      select = h('select');
      select.add(new Option('Escolha uma área',''));
      for (const area of areas) select.add(new Option(area.name,area.name));
      select.add(new Option('Outro fluxo ou tela','other'));
      select.value = hold.area || '';
      const label = h('label',undefined,'rr-label');
      const question = 'Qual área você quer otimizar?';
      select.setAttribute('aria-label',question);
      label.append(h('span',question),select);
      panel.append(label,hint);
    }
    const label = h('label',undefined,'rr-label');
    const caption = h('span');
    label.append(caption,input);
    panel.append(label);
    const button = h('button',undefined,'rr-primary');
    button.type = 'button';
    panel.append(button);
    host.append(panel);

    function value() {
      const chosen = areas.find(a => a.name === select?.value);
      return [chosen && 'Quero otimizar a área ' + chosen.name + '.', input.value.trim()].filter(Boolean).join('\n');
    }
    function refresh() {
      const chosen = areas.find(a => a.name === select?.value);
      const custom = select?.value === 'other';
      hint.textContent = chosen?.detail || (custom ? 'Descreva o que você quer analisar no campo abaixo.' : 'Escolha uma área acima ou escreva abaixo qual tela ou fluxo quer analisar.');
      caption.textContent = custom ? 'Qual tela ou fluxo?' : 'Orientação para o Reversa (opcional)';
      input.placeholder = areas.length ? 'Descreva a tela ou o fluxo que você quer analisar.' : 'Escreva o que o Reversa precisa saber para continuar.';
      input.disabled = !!hold.resuming;
      if (select) select.disabled = !!hold.resuming;
      button.textContent = hold.resuming ? 'Retomada solicitada' : value() ? 'Retomar com orientação' : 'Retomar trabalho';
      button.disabled = !ready() || (!!areas.length && !value());
    }
    function change() {
      hold.draft = input.value;
      if (select) hold.area = select.value;
      refresh();
      save();
    }
    input.oninput = change;
    if (select) select.onchange = change;
    button.onclick = () => { if (!button.disabled && ready()) submit(value()); };
    refresh();
    if (!hold.resuming) assist?.({input, original:button, field:'resume', caption:'Orientação para retomar o trabalho', ready});
  }

  return Object.freeze({areaOptions,mount});
});
