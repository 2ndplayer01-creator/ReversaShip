// These are replies to the current turn. They never set the state of a task or send a message.
const { historical } = require('./decisions.cjs');
const { pricingInterview } = require('./pricing.cjs');

const field = label => ({ type: 'fields', fields: [['1', label]], verbatim: true });
const choice = (label, options, detail) => ({
  type: 'choices', groups: [{ label, options }], ...(detail && { detail })
});
const clean = text => text.replace(/[*\x60]/g, '').trim();
const title = s => s[0].toLocaleUpperCase('pt-BR') + s.slice(1);

function documentationQuestion(last) {
  // An answer about scope can make the second question irrelevant.
  const pair = last.match(/(A (?:spec|reimportação) [^?\n]*\?)\s+Se (?:sim|fizer|incluir a reimportação),\s+([^?\n]+\?)(?:\s+(?:Isso|A lista|A resposta) [^?]+[.])?$/i);
  if (pair && /reimportação/i.test(pair[1])) {
    const [, prompt, followup] = pair;
    const scope = /apenas a exportação ou também o contrato de reimportação\?$/i.test(prompt);
    if (!scope && !/^A reimportação faz parte (?:do|deste) contrato\b/i.test(prompt)) return;
    const yes = scope ? 'Também o contrato de reimportação' : 'Sim';
    const no = scope ? 'Apenas a exportação' : 'Não';
    return choice(prompt, [[no,no],[yes,yes]], { when:[yes], label:title(followup) });
  }
  if (/^Dúvida sobre [^?]+:\s/.test(last) && (last.match(/\?/g)||[]).length === 1) {
    const question = last.match(/(?:\.\s+|:\s+)([^.?!]+\?)$/);
    if (question) return field(question[1]);
  }
}

function brainstorm(last) {
  const timing = last.match(/^([^?]+?)(?:\s*:\s*|\s+)(logo após [^?]+?) ou ((?:só )?quando [^?]+)\?$/i);
  if (timing) return choice(timing[1]+'?', timing.slice(2).map(value => [value, title(value)]));
  const prompt = last.match(/^((?:Na última vez|Qual é o efeito|Em que situação|O que|Como|Quando|Quem)\b[^?]+\?)(?:\s+Se ainda não houver [^?]+[.])?$/i);
  if (prompt) return field(prompt[1]);
}

function migration(text, last) {
  // The two strategies are sometimes named in a table, sometimes in a list.
  // Never derive the options from the recommendation or from the letters alone.
  const pair=last.match(/^((?:Você escolhe a estratégia|Qual estratégia você escolhe,) A ou B\?) A skill reversa-migrate exige essa escolha antes de o Designer propor a topologia(?: da arquitetura)?\.$/);
  if (pair && (text.match(/\?/g)||[]).length===1 && !historical.test(text)) {
    const rows=text.split('\n').filter(s=>/^(?:\||[-*])\s*\*{0,2}[A-Z](?:\.| [—–-]) /.test(s));
    const options=rows.map((s,i)=>{
      const m=s.match(/^(?:\||[-*])\s*\*\*([AB])(?:\.| [—–-]) ([^*\n]+)\*\*/);
      if (m && m[1]==='AB'[i]) return [m[1],m[1]+' · '+m[2]];
    });
    if (options.length===2 && options.every(Boolean) && options[0][1].slice(4)!==options[1][1].slice(4)) return choice(pair[1],options);
    return;
  }
  if (/^Qual stack .+\?\s+Indique (?:a )?linguagem, framework e banco\./i.test(last)) {
    return field(last);
  }
  if (/capturas/i.test(last) && /indique o caminho para (?:eu )?retomar (?:do|a partir do) checkpoint\.$/i.test(last)) {
    return field('Onde estão as capturas no projeto?');
  }
  const ask = last.match(/(Qual dessas opções [^?]+\?)(?:\s+A escolha [^?]+[.])?$/i);
  if (!ask) return;
  // Preserve the whole alternative, including qualifications after the bold label.
  const rows = text.split(/\n\s*\n/).at(-2)?.split('\n').map(row => row.trim());
  if (!rows || rows.length < 4 || !/^\|\s*Alternativa\s*\|/i.test(rows[0]) ||
      !/^\|(?:\s*:?-+:?\s*\|){2}$/.test(rows[1])) return;
  const labels = rows.slice(2).map(row => clean(row.match(/^\|([^|]+)\|[^|]+\|$/)?.[1] || ''));
  if (labels.every(Boolean) && new Set(labels).size === labels.length) {
    return choice(ask[1], labels.map(value => [value,value]));
  }
}

function principles(text, last) {
  if (!/^Qual operação você quer fazer\?/.test(last)) return;
  const [active, menu] = text.split(/Operações disponíveis/i);
  if (!menu || !/Princípios ativos/i.test(active)) return;
  const operations = Array.from(menu.matchAll(/^\d+[.)]\s+\*\*(Adicionar|Alterar|Aposentar)\*\*/gm), m => m[1]);
  const entries = Array.from(active.matchAll(/^-\s+\*\*([IVXLCDM]+)\s+[—–-]\s+(.+?)\*\*/gm),
    ([,id,name]) => [id, id+' · '+name]);
  if (operations.length !== 3 || new Set(operations).size !== 3 || !entries.length ||
      new Set(entries.map(([id])=>id)).size !== entries.length) return;
  return choice('Qual operação você quer fazer?', operations.map(name=>[name,name]), {
    when:['Alterar','Aposentar'], label:'Qual princípio?', options:entries
  });
}

function screenGrouping(text, last) {
  if (!/^(?:Você prefere organizar as telas|Qual granularidade você quer usar\?)/i.test(last)) return;
  const names = new Map([['module','Por módulo'],['use-case','Por caso de uso'],['endpoint','Por endpoint'],
    ['hybrid','Organização híbrida'],['feature','Por função'],['custom','Pastas personalizadas']]);
  const ids = Array.from(text.split(/\n\s*\n/).at(-1).matchAll(/\x60([^\x60]+)\x60/g), m=>m[1]);
  if (ids.length < 2 || ids.some(id=>!names.has(id)) || new Set(ids).size !== ids.length) return;
  const detail = /indique os nomes/i.test(last) ? { when:['custom'], label:'Nomes das pastas' } : undefined;
  return choice('Como organizar as telas?', ids.map(id=>[id,names.get(id)]), detail);
}

function currentRequest(plain, skill) {
  const parts=plain.split(/\n\s*\n/);
  const last = clean(parts.at(-1));
  const count=(plain.match(/\?/g)||[]).length;
  if (['reversa','reversa-autonomous'].includes(skill) && count===2 &&
      /^A dúvida está registrada em \[questions\.md\]\./.test(last) && /aguarda essa resposta\.$/.test(last)) {
    const prompt=clean(parts.at(-2)||'');
    if (!historical.test(prompt)) return documentationQuestion(prompt);
  }
  // An example offered as a way of answering is not the question itself.
  if (skill==='reversa-brainstorm' && count===1 && /^Na última vez [^?]+\? Pode usar um exemplo [^?]+\.$/.test(last)) {
    return field(last.slice(0,last.indexOf('?')+1));
  }
  if (!last || historical.test(last) || /^>/.test(last)) return;
  if (skill?.startsWith('reversa-pricing-')) return pricingInterview(plain,skill);
  if (['reversa-brainstorm','reversa-arbiter','reversa-pre-spec'].includes(skill) && /^pre-spec\.md já existe\. Sobrescrever\? \(sim\/não\)\s+A skill reversa-pre-spec exige um sim explícito para sobrescrever o arquivo existente\.$/.test(clean(plain))) {
    return choice('Sobrescrever pre-spec.md?', [['sim','Sim, sobrescrever'],['não','Não sobrescrever']]);
  }
  if (skill==='reversa-debugger' || skill==='reversa-debugger-fix') {
    const classification=bugReview(plain,last);
    if (classification) return classification;
  }
  if (/\b(?:aprova|confirma|autoriza|execute|digite)\b/i.test(last)) return;
  switch (skill) {
    case 'reversa':
    case 'reversa-autonomous': return documentationQuestion(last);
    case 'reversa-brainstorm':
      if (count===1 && /^Se [^?]+, qual consequência [^?]+\?$/.test(last)) return field(last);
      return brainstorm(last);
    case 'reversa-new':
      if (count===1) {
        const gap=last.match(/(?:^|\. )Para completar a ideação, começo pela primeira lacuna: ([^?]+\?)$/i);
        if (gap) return field(title(gap[1]));
      }
      if (/^Qual nome devo usar para você\? A skill reversa-new pede esse dado antes de iniciar a entrevista\.$/.test(last)) return field('Qual nome devo usar para você?');
      break;
    case 'reversa-forward': {
      const prompt=last.match(/(?:^|\. )(Qual (?:é a )?nova feature (?:que )?você quer (?:registrar com \/reversa-requirements|construir)\? Descreva(?:-a)? em uma frase(?: para eu iniciar \/reversa-requirements)?\.)$/);
      if (prompt && (plain.match(/\?/g)||[]).length===1) return field(prompt[1]);
      break;
    }
    case 'reversa-code-express':
      if (/^(?:Qual é a próxima (?:feature|função) [^?]+|O que a próxima (?:feature|função) deve entregar)\? Descreva em uma frase [^?]+\.$/.test(last)) return field(last);
      break;
    case 'reversa-migrate': return migration(plain, last);
    case 'reversa-principles': return principles(plain, last);
    case 'reversa-visor': return screenGrouping(plain, last);
  }
}

function bugReview(plain,last) {
  if (historical.test(last) || (plain.match(/\?/g)||[]).length>1) return;
  const verdict=last.match(/^Confirme (spec-correta) para eu fechar o bug e atualizar as visualizações\. Se o veredito (?:do laboratório )?for (spec-desatualizada) ou (spec-gap), indique qual se aplica\.$/);
  if (verdict) return choice('Qual é o veredito sobre a especificação?',verdict.slice(1).map(value=>[value,value]));
  if (!/^Confirma (?:critical|high|medium|low) \/ P[0-3] ou prefere outra combinação\?$/.test(last)) return;
  const rows=plain.split(/\n\s*\n/).at(-2)?.split('\n')||[];
  const labels=['Severidade','Prioridade'];
  const expected=[['critical','high','medium','low'],['P0','P1','P2','P3']];
  if (rows.length!==2) return;
  const groups=rows.map((row,i)=>{
    if (!clean(row).startsWith('- '+labels[i]+': ')) return;
    const options=Array.from(row.matchAll(/\x60([^\x60]+)\x60 para ([^,.\n]+)(?:, |\.$)/g),([,id,help])=>[id,id+' · '+help]);
    if (options.length===4 && options.every(([id],j)=>id===expected[i][j]) && (row.match(/\x60/g)||[]).length===8) {
      return {label:labels[i],options};
    }
  });
  if (groups.every(Boolean)) return {type:'choices',groups};
}

// A delivered prompt may contain arbitrary instructions in its JSON. Only the
// text following the payload can offer a new, optional round of editing.
function presentation(text, plain, skill) {
  if (skill === 'reversa' && /^O checkpoint .+está salvo\b/i.test(plain) &&
      /\n\s*As escolhas foram preservadas\b/i.test(plain) && !/[?]|\b(?:responda|digite|escolha|informe|indique)\b/i.test(plain)) {
    return { notice:'checkpoint' };
  }
  if (skill !== 'reversa-image-prompt-json') return;
  const payload = text.trim().match(/^(?:\x60{3}|~~~)json\s+(\{[\s\S]*?\})\s*(?:\x60{3}|~~~)\s*([\s\S]*)$/i);
  if (!payload || !/^\*\*(?:Dica de )?uso no Antigravity\b/i.test(payload[2])) return;
  try { JSON.parse(payload[1]); } catch { return; }
  const footer = clean(plain);
  if (!footer.includes('?') && !/\b(?:responda|digite|informe|indique)\b/i.test(footer)) return { notice:'prompt' };
  const adjust = footer.match(/\n\s*Quer (ajustar algum campo), (trocar a proporção) ou (gerar variações)\?$/i);
  if (!adjust || historical.test(footer) || (footer.match(/\?/g)||[]).length !== 1) return;
  const options = adjust.slice(1).map(value=>[title(value),title(value)]);
  return { interaction:{ ...choice('Quer ajustar o resultado?', options, {
    when: options.slice(0,2).map(([key])=>key), label:'Descreva o ajuste desejado'
  }), optional:true } };
}

// A numbered migration review can mix confirmations and free answers.
// Preserve the whole row, including any conditions following its question.
function migrationReview(text) {
  const parts=text.split(/\n\s*\n/);
  if (!/^Antes de avançar ao [A-Za-z]+, a skill \x60?reversa-migrate\x60? pede sua decisão sobre estes pontos:$/.test(parts.at(-2))) return;
  const rows=parts.at(-1).split('\n');
  if (rows.length<2 || (text.match(/\?/g)||[]).length!==rows.length) return;
  const fields=rows.map((row,i)=>{
    const match=row.match(/^([1-9]\d*)\. (\*\*[^*\n]+\*\* [^?\n]+\?[^?\n]*)$/);
    if (!match || Number(match[1])!==i+1 || historical.test(row) || /(?:digite|responda|opcional|se sim|se não)\b/i.test(row)) return;
    return [match[1],clean(match[2])];
  });
  if (fields.every(Boolean)) return {type:'fields',numbered:true,fields};
}

module.exports = { currentRequest, presentation, migrationReview };
