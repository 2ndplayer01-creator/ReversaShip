const { historical } = require('./decisions.cjs');

// The native pricing menu may omit 3 when there is no product track.
// Keep the printed numbers. Other lists must still pass the sequential parser.
function pricingRoute(text) {
  const sections = text.replace(/[*\x60]/g,'').split(/\r?\n\s*\r?\n/);
  const last = sections.at(-1);
  const header = sections.at(-3);
  const hint = 'Se preferir outro skill, digite o nome direto (por exemplo, /reversa-pricing-research).';
  const target = last.match(/^Digite CONTINUAR para iniciar (\/reversa-(?:pricing-(?:advisor|product|profile|size|estimate|research)|forward))\. (.+)$/);
  if (target && target[2]===hint && sections.at(-2)?.split('\n')[0].trim()==='Próximo passo sugerido: '+target[1]) {
    return {type:'command',command:'CONTINUAR',alternative:'Indicar outro comando do Reversa'};
  }
  if (!/^Próximo passo sugerido: nenhum obrigatório\.?$/.test(header) ||
      last!=='Digite o número da opção, ou o nome do skill direto (por exemplo, /reversa-pricing-research).') return;
  const patterns=[
    /^1\. Recalcular .+\/reversa-pricing-advisor\.?$/,
    /^2\. Recalcular .+\/reversa-pricing-profile\.?$/,
    /^3\. Recalcular .+\/reversa-pricing-product\.?$/,
    /^[34]\. Precificar outra feature.+\/reversa-forward.+\/reversa-pricing\.?$/
  ];
  const lines=sections.at(-2).split(/\r?\n/);
  if(![2,3,4].includes(lines.length) || !patterns[0].test(lines[0]) || !patterns[1].test(lines[1])) return;
  if(lines.length===3 && !patterns[2].test(lines[2]) && !patterns[3].test(lines[2])) return;
  if(lines.length===4 && (!patterns[2].test(lines[2]) || !patterns[3].test(lines[3]) || lines[3][0]!=='4')) return;
  return {type:'choices',optional:true,alternative:'Indicar outro comando do Reversa',
    groups:[{label:'Qual cálculo quer fazer agora?',options:lines.map(line=>[line[0],line.slice(3)])}]};
}

function profileQuestion(text, groups) {
  const last = text.split(/\n\s*\n/).at(-1);
  if (historical.test(text)) return;
  if (groups.length === 1 && /^Qual regime tributário [^?]+\?/i.test(groups[0].label) &&
      /^Se responder [*“"]*não sei\b/i.test(last)) {
    const group = groups[0];
    return { type:'choices', guidance:last.replace(/[*\x60]/g,''),
      groups:[{ label:group.label.split('?')[0]+'?', options:[...group.options, ['não sei', 'Não sei']] }] };
  }
  const profiles = last.replace(/\*/g,'').match(/^(Qual perfil de cliente [^?]+\?)\s+Pode escolher mais de um ou responder (pular)\.\s+As opções são (.+)\.$/i);
  if (!profiles) return;
  const ids = profiles[3].split(/,\s+|\s+e\s+/).map(v=>v.match(/^\x60([a-z][a-z_]+)\x60$/)?.[1]);
  if (ids.length < 2 || !ids.every(Boolean) || new Set(ids).size !== ids.length || ids.includes(profiles[2])) return;
  return { type:'multiple', label:profiles[1], options:ids.map(id=>[id,id.replaceAll('_',' ')]),
    skip:profiles[2] };
}

function advisorModels(text) {
  if (!/quais modelos voc[eê] quer precificar\?/i.test(text) || !/pode escolher mais de um/i.test(text)) return null;
  const rows = text.split(/\r?\n/).map(row => row.split('|').map(s=>s.replace(/[*\x60]/g,'').trim()));
  const header = rows.findIndex(cells=>cells[1]==='#' && cells[2]==='Modelo' && cells[3]==='Viável');
  if (header < 0) return null;
  if (rows[header+7]?.[1]?.match(/^\d+$/)) return null;
  const options = rows.slice(header+2,header+7).map(([,key,name,viable], i) =>
    Number(key)===i+1 && name && /^(?:sim|não)$/i.test(viable) ? [key,name+' · Viável? '+viable] : null);
  if (options.length!==5 || options.some(x=>!x)) return null;
  return { type:'multiple', label:'Quais modelos você quer precificar?', options };
}

// Native pricing interviews use both Markdown lists and a single numbered sentence.
function pricing(text, skill, groups) {
  if (!/^reversa-pricing(?:-|$)/.test(skill)) return null;
  if (/-(?:advisor|profile)$/.test(skill)) {
    const profile = profileQuestion(text, groups);
    if (profile) return profile;
  }
  const models = advisorModels(text);
  if (models) return models;
  const rows = text.replace(/[*\x60]/g,'').split(/\r?\n/);
  const last = rows.filter(s=>s.trim()).at(-1)?.trim() || '';
  if (/-(?:product|advisor)$/.test(skill) && !historical.test(last)) {
    const prices = last.match(/^(Liste de 3 a 5 pre[cç]os por (?:m[eê]s|ano|licen[cç]a) em BRL, separados por v[ií]rgula\.)(?: Para confirmar [^.]+\.)?$/i);
    if (prices) return {type:'fields',fields:[['prices',prices[1]]],verbatim:true};
    const period = rows.find(row=>/^O aluguel [eé] cobrado 1\) por m[eê]s 2\) por ano[?]?$/i.test(row));
    if (period && (last===period || /^Para o cenário .+confirme com [12]\.$/.test(last))) {
      return {type:'choices',groups:[{label:'Como o aluguel é cobrado?',options:[['1','Por mês'],['2','Por ano']]}]};
    }
    const research = last.match(/(Quer que eu pesquise preços de produtos parecidos para montar as escadas de preços\?) S\/N\b[^?]*$/i);
    if (research) return {type:'choices',groups:[{label:research[1],options:[['S','Sim'],['N','Não']]}]};
  }
  if (skill==='reversa-pricing-profile' && groups.length===1 && /pesquise referências de mercado\?/i.test(groups[0].label) &&
      /^1\. Sei informar\s+2\. Pesquisar$/m.test(rows.join('\n').trim()) && groups[0].options.length===2 && last==='2. Pesquisar') {
    return {type:'choices',groups};
  }
  if (groups.length === 1 && /\b[1-6] de 6\b/i.test(text)) return { type:'choices', groups };
  if (skill === 'reversa-pricing-estimate') {
    const count = rows.at(-1).match(/^(?:Pergunta \d+ de \d+\.\s+)?(Quantos [^?]+\?)\s+Confirme (?:com|o valor (?:fictício )?respondendo apenas) \d+,?\s+ou informe outro número\.$/);
    if (count) return { type:'fields', fields:[['1', count[1]]] };
  }
  const row = rows.findLast(line => /\s1\) .+\s2\) /.test(line));
  if (row && (row.includes('?') || /prefere receber/i.test(row))) {
    const [label, ...items] = row.split(/\s+(\d+)\)\s+/);
    const options = [];
    for (let i=0;i<items.length;i+=2) {
      if (Number(items[i])!==options.length+1) return null;
      const name=items[i+1].replace(/(?:\s+ou|[.,?])$/,'').trim();
      if (!name) return null;
      options.push([items[i],name]);
    }
    if (options.length>=2) return { type:'choices', groups:[{ label, options }] };
  }
  const ask = rows.findLast(s => s.includes('?'))?.trim();
  if (ask && /(?:em BRL|qual o custo|quantos meses|custo mensal|em qual pa[ií]s|moeda|código ISO|apenas (?:com )?o número)/i.test(ask) &&
      !/1\)|(?:autoriza|confirma|escolha|aprova)\b/i.test(ask)) {
    return { type:'fields', fields:[['1',ask.slice(0,ask.indexOf('?')+1)]] };
  }
  return null;
}

// Values in the question are suggestions. Leave the answer empty until the user types it.
function pricingInterview(text,skill) {
  const line=text.replace(/[*\x60]/g,'').trim();
  const field=label=>({type:'fields',fields:[['1',label]],verbatim:true});
  if (skill==='reversa-pricing-estimate' &&
      /^Mini-entrevista · \d+ de \d+\s+Quantos [^?\n]+\? Responda \d+ para confirmar [^?\n]+, outro número para ajustá-lo ou 0 se não souber\.$/.test(line)) {
    return field(line.split('\n').at(-1));
  }
  if (skill==='reversa-pricing-estimate' &&
      /^[1-3] de 3\. Você confirma (?:que \d+ usuários|R\$ [0-9.,]+ (?:por mês )?como (?:economia|custo)) [^?\n]+\?$/.test(line) &&
      !/\bou\b/i.test(line)) return field(line);
  if (skill==='reversa-pricing-product' &&
      /^Pergunta 6 de 6\. Liste de 3 a 5 preços por mês em BRL, separados por vírgula\. Para confirmar a escada que você informou, digite \d+(?:, \d+){2,4}\.$/.test(line)) {
    return field('Preços por mês em BRL, separados por vírgula');
  }
  if (!/-(?:advisor|profile)$/.test(skill) || historical.test(text) || (line.match(/\?/g)||[]).length!==1) return;
  const parts=text.split(/\n\s*\n/);
  const question=parts.at(-3)?.replace(/\*/g,'').match(/^(Qual regime tributário [^?]+\?)/);
  if (!question || !/“?não sei/i.test(parts.at(-3)+' '+parts.at(-1)) ||
      !/^(?:Você também pode responder \*\*não sei\*\*\.|Os percentuais são reservas didáticas)/.test(parts.at(-1))) return;
  const rows=parts.at(-2).split('\n');
  if (rows.length!==7 || !/^\| (?:Opção|Nº) \| Regime \|/.test(rows[0]) || !/^\|(?:-+:?\|){4}$/.test(rows[1])) return;
  const options=[];
  for (const row of rows.slice(2)) {
    const cells=row.split('|').map(c=>c.trim());
    if (cells.length!==6 || cells[0] || cells[5] || cells[1]!==String(options.length+1) ||
        !/\x60[a-zA-Z_]+\x60/.test(cells[2])) return;
    options.push([cells[1],cells[2]]);
  }
  options.push(['não sei','Não sei']);
  return {type:'choices',groups:[{label:question[1],options,otherOptional:true}]};
}

module.exports = { pricing, pricingRoute, pricingInterview };
