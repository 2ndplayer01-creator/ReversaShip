const markdown = require('markdown-it')({ html: false });
const { pricing } = require('./interpreter/pricing.cjs');
const { decision, findings, triage, historical } = require('./interpreter/decisions.cjs');
const { projectMenu, specMenu, imageRound } = require('./interpreter/menus.cjs');

// Reversa sometimes places a numbered menu in a text fence. Keep only a complete,
// trailing menu with the same explicit range and no program or command lines.
function menuFence(token, lines) {
  if (token.type !== 'fence' || !/^(?:text|plaintext)?$/i.test(token.info.trim()) ||
      lines.slice(token.map[1]).some(line => line.trim())) return false;
  const rows = token.content.trim().split(/\r?\n/).map(row=>row.trim()).filter(Boolean);
  const range = rows.pop()?.match(/^Escolha \(1 a (\d+)\):?$/i);
  return !!range && rows.shift()?.endsWith('?') && rows.length === Number(range[1]) &&
    rows.every((row, i) => row.startsWith('[' + (i + 1) + '] '));
}

function prose(text) {
  const lines = text.split(/\r?\n/);
  for (const token of markdown.parse(text, {})) {
    if (token.type !== 'fence' && token.type !== 'code_block') continue;
    const menu = menuFence(token, lines);
    lines.fill('', ...token.map);
    if (menu) lines[token.map[0]] = token.content;
  }
  return lines.join('\n').replace(/\]\([^\n)]*\)/g, ']').replace(/<!--[^]*?(?:-->|$)/g, '').trim();
}

function optionLists(text, continuedInterview = false) {
  const rows = text.split(/\r?\n/).map(row => row
    .replace(/^\s*[◉○]\s+\*\*(\d+)\.\s+(.+?)\*\*/, '$1. **$2**')
    .replace(/^\s*(?:[-*]\s+)?(?:\*\*)?\[(\d+)\](?:\*\*)?\s+(.+)$/, '$1. $2')
    .replace(/^\s*[-*]\s+\*\*(\d+)\*\*\s+(.+)$/, '$1. $2'));
  const tokens = markdown.parse(rows.join('\n'), {});
  const headings = tokens.filter(token => token.type === 'heading_open' && token.level === 0);
  const groups = [];
  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'ordered_list_open' || token.level !== 0) continue;
    const start = Number(token.attrGet('start') ?? 1);
    if (start !== 1 && (!continuedInterview || start < 1)) continue;
    const listRows = tokens.slice(index + 1).filter(item => item.map && item.level === 1 && item.type === 'list_item_open' && item.map[0] < token.map[1]);
    const options = listRows.map((item, i) => {
      const row = rows[item.map[0]].match(/^\s*(\d+)[.)]\s+(.+)$/);
      return row && Number(row[1]) === i + start ? [row[1], row[2]] : null;
    });
    if (options.some(option => !option)) continue;
    if (/\b0[*\x60]* para cancelar/i.test(text) && !options.some(([value]) => value === '0')) options.push(['0', 'Cancelar']);
    if (options.length < 2) continue;
    const heading = headings.findLast(item => item.map[0] < token.map[0]);
    const previous = rows.slice(heading?.map[0] ?? 0, token.map[0]).filter(line => line.trim()).at(-1) || '';
    groups.push({ label: previous.replace(/^#{1,6}\s+/, '').trim(), options });
  }
  return groups;
}

function nativeInteraction(input, skill, previous, kind = 'question') {
  const text = typeof input === 'string' ? prose(input) : '';
  if (typeof text !== 'string' || !text.trim()) return null;
  const attachmentRequest = !historical.test(text) && !/\bnão (?:envie|anexe|forneça|coloque|adicione|inclua|importe|mande|selecione|precisa|pode)\b/i.test(text);
  if (attachmentRequest && skill === 'reversa-n8n' && /_reversa_n8n[\\/]workflows/i.test(text) && /\b(?:coloque|adicione|envie|inclua|importe)\b/i.test(text)) {
    const upload = { type: 'attachment', kind: 'n8n', label: 'Selecionar exportações do n8n', action: 'Enviar automações ao Reversa' };
    // O adaptador pode faltar. A decisão de registrar a lacuna continua com a pessoa.
    if (/\b(?:confirme|diga|informe)\b[^.!?\n]{0,100}\blacuna\b/i.test(text)) {
      upload.alternative = 'Responder sobre a exportação que falta';
    }
    return upload;
  }
  if (attachmentRequest && skill === 'reversa-visor' &&
      /\b(?:envie|anexe|mande|selecione|pode anexar)\b.{0,35}\b(?:screenshots?|capturas?|imagens?)\b/i.test(text)) {
    return { type: 'attachment', kind: 'image', label: 'Selecionar capturas de tela', action: 'Enviar capturas ao Reversa' };
  }
  if (attachmentRequest && skill === 'reversa-arquitetura-3d' && /(?:anexe|envie|forneça|preciso de|pede um)\b.{0,35}\bJSON\b/i.test(text)) {
    return { type: 'attachment', kind: 'json', label: 'Selecionar o arquivo JSON', action: 'Enviar JSON ao Reversa' };
  }
  const closing = text.trim().split(/\r?\n[\t ]*\r?\n/).at(-1);
  const imageInterview = skill === 'reversa-image-prompt-json' && /rodada \d+ de \d+/i.test(text);
  const groups = optionLists(text, imageInterview);
  if (kind==='question') {
    if (imageInterview) return imageRound(text,groups) || null;
    const menu = projectMenu(text,skill,groups);
    if (menu) return menu;
    // A partial interview cannot be represented as a shorter generic menu.
    if (groups.length && skill==='reversa-docs' && /três escolhas|três perguntas/i.test(text) && /profundidade/i.test(text)) return null;
    if (groups.length && skill==='reversa-refactor' && /require-characterization|allow-unproven/.test(text) && /supervised/.test(text)) return null;
  }
  if (historical.test(closing.replace(/(?:responda|responder na ordem), por exemplo,/gi, 'responda'))) return null;
  if (/(?:\baprova (?:o|este) plano|\bplano est[aá] aprovado)[^\n?]{0,64}\bou (?:você )?(?:quer |prefere )?ajustar[^\n?]*\?/i.test(closing)) {
    return { type: 'confirmation', label: 'Aprovar plano', value: 'Aprovo o plano.', alternative: 'Pedir ajustes no plano' };
  }

  const price = pricing(text, skill, groups);
  if (price) return price;
  if (skill === 'reversa-n8n' && groups.length === 1 && /(?:número|nome do arquivo)/i.test(closing) && /\btodos\b/i.test(closing) &&
      groups[0].options.every(([,name]) => /\.json\b/i.test(name))) {
    groups[0].options.push(['todos', 'Todos os arquivos']);
    return { type: 'choices', groups };
  }
  if (skill === 'reversa-depth-inspection') {
    const selection = findings(text, previous);
    if (selection) return selection;
  }
  if (skill === 'reversa-debugger') {
    const classification = triage(text, groups);
    if (classification) return classification;
  }
  const explicit = decision(text, skill, kind);
  if (explicit) return explicit;
  if (groups.length === 1 && ((skill === 'reversa-depth-inspection' && /qual contexto devo usar\?/i.test(text)) ||
      (skill === 'reversa-arbiter' && /como você quer decidir\?/i.test(text)))) {
    return { type: 'choices', groups };
  }
  if (groups.length > 1 && /(?:escolhas|opções) na ordem|responda com as (?:duas|três|quatro) escolhas|(?:responda|responder) na ordem/i.test(text)) {
    return { type: 'choices', groups };
  }
  if (groups.length === 1 && groups[0].options.every(([, label]) => label.includes('?')) &&
      /\bresponder em bloco|responda em bloco|responder (?:tudo )?em uma (?:única )?mensagem/i.test(text)) {
    return { type: 'fields', fields: groups[0].options };
  }
  if (groups.length === 1 && !groups[0].options.every(([,label]) => label.includes('?')) &&
      /(?:qual|quais) (?:modo|modelo|pol[ií]tica|opção|nível|alternativa|profundidade|estilo|feature|função|estratégia|caminho|rota|workflow)[^\n?]{0,160}\?|\b(?:digite|responda(?: com)?)\s+[\x60*]*1[\x60*]*[, ]|escolha (?:uma |a )(?:opção|alternativa|rota)|exige a escolha da estratégia|responda com a opção escolhida|como você quer (?:seguir|proceder)\?|digite o número da lista|escolha \(?1 a \d|como você quer organizar|responda com o número|aguardando sua escolha|responder com o número/i.test(text)) {
    // Preserve mixed questions when the agent asked for details in addition to the choice.
    if (/\b(?:informe|descreva|diga|conte)\b/i.test(text.split(/(?:\r?\n){2}/).at(-1) || '') && !/\b(?:outro|outra)\b/i.test(text.split(/(?:\r?\n){2}/).at(-1) || '')) return null;
    return { type: 'choices', groups };
  }
  return null;
}

// A condition is not an authorization. Choosing a path here only prepares a reply.
function conditionalOptions(text, batch) {
  if (!/\ballowedPaths\b/i.test(text) || !/bloquead|recusad|fora d[oa]|impedid/i.test(text)) return null;
  const closing = text.trim().split(/\r?\n\s*\r?\n/).at(-1);
  if (historical.test(closing) || /exemplo|já (?:escolheu|confirmou)/i.test(text)) return null;
  // A conditional skip must agree with both records in the current batch.
  if (batch?.status==='Bloqueada' && !batch.warning && !/\bnão\b/i.test(closing)) {
    const line=closing.replace(/[*\x60]/g,'').replace(/\s+/g,' ');
    const commands=Array.from(closing.matchAll(/\b(?:responda(?: com)?|digite|escolher)\s+(\*\*|\x60)(RETOMAR|ATÉ O TO-DO)\1/g),m=>m[2]);
    if (commands.length===2 && new Set(commands).size===2 && /allowedPaths/.test(line)) {
      const options=commands.map(value=>[value,value==='RETOMAR'?'Retomar após a liberação do arquivo':'Limitar ao planejamento']);
      return {type:'choices',groups:[{label:'Como tratar o bloqueio?',options}],
        guidance:'Retome apenas se já tiver liberado o arquivo. O ReversaShip não altera as permissões.'};
    }
    const skip=line.match(/\bpode (?:optar por )?pular (?:a |o )?(?:feature|função|item) (\d+)\. Nesse caso, confirme (?:também )?se quer incluir ([A-Za-z_]\w*),? que (?:ficou|foi) adiad[ao][.?]$/i);
    if (skip && /allowedPaths/i.test(line)) {
      const blocked=batch.items.filter(i=>i.state==='blocked');
      const deferred=batch.items.filter(i=>i.state==='pending' && i.title.split('(')[0].trim()===skip[2]);
      const id=blocked[0]?.folder?.split('/').at(-1)?.match(/^(\d+)-/)?.[1];
      if (blocked.length===1 && id===skip[1] && deferred.length===1 && /adiad[ao]/i.test(deferred[0].note)) {
        return {type:'queueDecision',blocked:id,deferred:skip[2],
          guidance:'O Reversa aguarda sua decisão. As permissões de escrita permanecem como estão.'};
      }
    }
  }
  const rows=closing.split(/\r?\n/).map(line=>line.trim());
  if (rows.length<2 || rows.length>5 || !rows.every((line,i)=>line.startsWith((i+1)+'. '))) return null;
  const groups=optionLists(closing);
  if (groups.length!==1 || groups[0].options.length!==rows.length) return null;
  const choices=groups[0].options;
  if (!choices.some(([,s])=>/allowedPaths|permissão|liber[ae]|autoriza/i.test(s)) ||
      !choices.some(([,s])=>/limitar|planejamento|encerrar|adiar|pular|parar/i.test(s))) return null;
  const options=choices.map(([id,s])=>[id,s.match(/^\*\*(.+?)\*\*/)?.[1]||s]);
  return { type:'choices', groups:[{label:'Como tratar o bloqueio?',options}],
    requireContext:'Explique ao Reversa o que você decidiu ou o que ainda falta. A interface não muda as permissões.' };
}

module.exports = { nativeInteraction, prose, conditionalOptions, specMenu:(text,skill)=>specMenu(text,skill,markdown) };
