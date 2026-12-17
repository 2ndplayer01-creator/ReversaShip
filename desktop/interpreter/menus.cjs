// Match complete, skill-specific sets. Recommendations never become initial values.
const { historical } = require('./decisions.cjs');
const plain = text => text.replace(/[*\x60]/g,'').trim();
const choices = groups => ({ type:'choices', groups });
const matches = (group, patterns) => group?.options.length === patterns.length &&
  group.options.every(([key, value], i) => key === String(i+1) && patterns[i].test(plain(value)));
const other = /^outr[oa]\b/i;

// All three rounds can restart the numbering or continue from the previous
// round. Examples inside a question do not turn the whole form into an example.
function imageRound(text, groups) {
  const header = text.match(/^(?:#{1,6} )?(?:\*\*)?Rodada ([123]) de 3\b/im);
  if (!header || groups.length!==1 || historical.test(text.slice(0,header.index))) return;
  const round=Number(header[1]), fields=groups[0].options;
  if (fields.length!==[0,5,4,7][round] || !['1',String([0,1,6,10][round])].includes(fields[0][0])) return;
  if (!fields.every(([,label],i)=>label.includes('?') ||
      (round===3 && i===3 && /^resolução\b.*\b\d+K\b/i.test(plain(label))))) return;
  const tail=plain(text.slice(text.lastIndexOf(fields.at(-1)[1])+fields.at(-1)[1].length));
  if (tail && (!/^Se (?:preferir|quiser|tiver preferência|esses padrões servirem)/i.test(tail) ||
      historical.test(tail) || /[?]|\b(?:já|encerrada|aprove|confirme)\b/i.test(tail))) return;
  const shortcut=text.match(/\b(?:pode responder|responda) \*\*“(aceito os padrões|segue com os padrões|pode seguir com os padrões|segue com o padrão)”\*\*/i);
  return {type:'fields',fields,numbered:true,...(shortcut && {shortcut:shortcut[1]})};
}

// A later CONTINUAR is conditional on this menu. Read only the native text
// fence, even when its question sits immediately above it. Never run its text.
function specMenu(input, skill, markdown) {
  if (!/^reversa(?:-forward(?:-autonomous)?|-code-express|-new|-add)?$/.test(skill)) return;
  const heading = 'Como você quer organizar as specs deste projeto?';
  if (!input.includes(heading) || !/(?:\x60{3}|~~~)/.test(input)) return;
  const lines=input.split(/\r?\n/);
  const menus=markdown.parse(input,{}).filter(token=>token.type==='fence' &&
    (token.content.includes(heading) || lines.slice(0,token.map[0]).join('\n').trimEnd().endsWith(heading)));
  if (!menus.length) return;
  // A recognized but incomplete prerequisite must not expose a later command.
  if (menus.length !== 1 || input.split(heading).length !== 2 || /(?:exemplo|menu anterior|anteriormente|já (?:escolheu|definiu)|não responda|histórico)\b/i.test(input)) return null;
  const [block]=menus;
  if (block.level || !/^(?:text|plaintext)?$/i.test(block.info.trim()) ||
      lines[block.map[1]-1].trim()!==block.markup) return null;
  const rows = block.content.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if (rows[0] === heading) rows.shift();
  const range=rows.at(-1)?.match(/^Escolha \(1 a (\d+)\):?$/i);
  if (range) rows.pop();
  if (rows.length<2 || rows.length!==(range?Number(range[1]):6)) return null;
  const options=rows.map(row=>row.match(/^\[(\d+)\] (Por módulo(?: de código)?|Por caso de uso|Por endpoint\/contrato|Híbrida \(módulo na raiz, casos de uso aninhados\)|Por features|Customizada)$/i)?.slice(1));
  if (!options.every((option,i)=>option && option[0]===String(i+1)) ||
      new Set(options.map(([,name])=>name.toLowerCase())).size!==options.length) return null;
  return { ...choices([{label:heading,options}]),
    guidance:'Escolha a organização das especificações. Esta resposta envia somente o número escolhido.' };
}

function siteMenu(text, groups) {
  const compact = [...plain(text).matchAll(/^([123])\. (Público|Profundidade|Estilo) [—–-] (.+)$/gm)];
  if (compact.length===3 && compact.every(([_,n],i)=>n===String(i+1))) {
    groups = compact.map(([, ,label,row])=>({ label, options:row.split(/\s+·\s+/).map(x=>{
      const item=x.match(/^(\d+)\. (.+)$/);
      return item ? item.slice(1) : ['',''];
    }) }));
  }
  if (groups.length!==3 || !/público|pa?ra quem|quem vai ler/i.test(groups[0].label) ||
      !/profundidade/i.test(groups[1].label) || !/estilo/i.test(groups[2].label) ||
      !matches(groups[0],[/^novo dev/i,/^stakeholder/i,/^time externo/i,other]) ||
      !matches(groups[1],[/^visão geral/i,/^sistema completo/i,/^(só (?:as )?)?(specs|features) /i,other]) ||
      !matches(groups[2],[/^sóbrio/i,/^premium/i,/^denso/i,/^exploratório/i,other])) return;
  const [audience,depth,style]=groups;
  return choices([{...audience,label:'Público do site'},
    {...depth,label:'Profundidade', followup:{value:'3',label:'Quais especificações devem entrar no site?'}},
    {...style,label:'Estilo visual'}]);
}

function policyMenu(text, groups) {
  // Some transcripts number the two headings, then restart [1] beneath each.
  const nested=plain(text).split(/\r?\n\s*\r?\n/).at(-2);
  if (/^1\. Modo de controle[ \t]*\r?\n\s*\[1\]/i.test(nested) && /^2\. Rede de segurança[ \t]*\r?\n/im.test(nested)) {
    const sections=nested.split(/^\d\. (?:Modo de controle|Rede de segurança)[ \t]*\r?\n/im).slice(1);
    groups=sections.map((block,i)=>({
      label:i?'Rede de segurança':'Modo de controle',
      options:block.trim().split(/\r?\n/).map(row=>row.trim().match(/^\[(\d+)\]\s+(.+)$/)?.slice(1) || ['',''])
    }));
  }
  const [control,safety]=groups;
  if (groups.length!==2 || !/controle/i.test(control.label) || !/rede de segurança/i.test(safety.label) ||
      !matches(control,[/^gated\b/,/^supervised\b/,/^autonomous\b/]) ||
      !matches(safety,[/^require-characterization\b/,/^allow-unproven\b/])) return;
  const prefixes = /A1 \+ B1/.test(text) ? ['A','B'] : /controle 1, rede 1/i.test(text) ? ['controle ','rede '] : ['',''];
  return choices(groups.map((g,i)=>({label:i?'Rede de segurança':'Modo de controle',
    options:g.options.map(([id,name])=>[prefixes[i]+id,name])})));
}

function projectMenu(text, skill, groups) {
  const last = plain(text.split(/\r?\n\s*\r?\n/).at(-1));
  const one = groups.length===1 ? groups[0] : null;
  const menu = (label,followup) => choices([{...one,label,...(followup && {followup})}]);
  // Only the Reviewer's current, complete invitation can present consent.
  if (['reversa-reviewer','reversa'].includes(skill) && !historical.test(text) &&
      /(?:quer|deseja|autoriza|posso)[^?\n]*\bCodex\b[^?\n]*\?/i.test(text) &&
      /revisão (?:independente|cruzada)/i.test(text) &&
      matches(one,[/^sim\b.*\bCodex\b/i,/^não\b.*\brevis/i]) &&
      last.endsWith(plain(one.options[1][1]))) {
    return {...menu('Autorizar a revisão cruzada?'),crossReview:true,
      guidance:'A revisão cruzada envia as especificações ao Codex. Você pode continuar só com o Revisor.'};
  }
  if (skill==='reversa-new' && /^A partir de qual agente(?: você quer re-?executar)?\?$/.test(plain(one?.label||'')) &&
      matches(one,[/^reversa-ideator\b/,/^reversa-researcher\b/,/^reversa-drafter\b/,/^reversa-spec-sdd\b/]) &&
      /^Após sua escolha, vou indicar quais artefatos (?:seriam|serão) sobrescritos e pedir confirmação(?: antes de executar)?\.$/.test(last)) {
    return {...menu('A partir de qual agente?'),guidance:'Esta escolha indica o ponto de retomada. O Reversa ainda vai pedir confirmação antes de sobrescrever arquivos.'};
  }
  if (skill==='reversa-docs') {
    if (/(?:responda na ordem|pode responder|três escolhas)/i.test(text) && !historical.test(last.replace(/,\s*por exemplo,?\s*1, 2, 1/i,''))) {
      const site=siteMenu(text,groups);
      if (site) return site;
    }
    // Offer exactly the named page, never the broader regeneration options.
    if (!historical.test(last) && matches(one,[/^manter tudo/i,/^regenerar tudo/i,/^regenerar por agente/i,
        /^regenerar (?:uma )?(?:única )?página/i,/^refazer a entrevista/i,other])) {
      const page=last.match(/\b(?:confirma |responda )(4 — ([a-z0-9_-]+\.html))[?.]/i);
      if (page && !/\bou\b/i.test(last) && !/^>/m.test(last) &&
          !historical.test(one.label) && !/não (?:confirme|regener|sobrescrev)/i.test(last)) return {type:'actions',
        actions:[{label:'Regenerar somente '+page[2],value:page[1]}]};
    }
  }
  if (/(?:^|\n)\s*>/.test(last) || historical.test(last)) return;
  if (skill==='reversa-refactor' && /(?:quais opções você escolhe|responda 1(?:, | e )1|qual combinação você escolhe)/i.test(last)) {
    return policyMenu(text,groups);
  }
  if (!one) return;
  if (skill==='reversa' && /Como prefere continuar\?$/.test(plain(one.label)) &&
      matches(one,[/^retomar a migração\b/i,/^retomar o fluxo do Reversa\b/i,/^cancelar\b/i,other]) &&
      !historical.test(one.label) && (text.match(/\?/g)||[]).length===1 && /descreva o que prefere fazer\.$/i.test(last)) {
    return menu('Como prefere continuar?');
  }
  if (skill==='reversa-sync' && matches(one,[/^sincronizar parcial/i,/^aguardar\b/i,other]) &&
      /aç(?:ão|ões) (?:em )?abert/i.test(text) && /(?:até sua escolha|à espera da sua escolha)/i.test(last) &&
      !historical.test(one.label.split(':')[0])) return menu('Como tratar as ações em aberto?');
  if (historical.test(one.label)) return;
  switch(skill) {
    case 'reversa-debugger':
      if (matches(one,[/^expresso\b/i,/^completo\b/i,other])) return menu('Como registrar o defeito?');
      if (matches(one,[/^correção direta\b/i,/^debate multiagente\b/i,other])) return menu('Qual estratégia de correção você prefere?');
      break;
    case 'reversa-new':
      if (matches(one,[/^guiado\b/i,/^expresso\b/i,other]) && /como você quer executar/i.test(one.label)) return menu('Como conduzir a criação do projeto?');
      break;
    case 'reversa-depth-inspection':
      if (/registro está pendente de aprovação.*confirme uma opção/i.test(one.label) &&
          matches(one,[/^aprovar BUG-[\w-]+ no contexto/i,/^manter apenas a inspeção, sem registrar o bug/i,other])) {
        return menu('Como tratar o registro deste defeito?');
      }
      break;
    case 'reversa-brainstorm':
      if (/Qual manchete mais preocupa você\?/i.test(one.label) &&
          matches(one,[/^\S/,/^\S/,/^\S/,/^Outro \(descreva o que você quer\)\.?$/i]) &&
          one.options.slice(0,3).every(([,label])=>/^\*\*[^*]+\*\* [^?]+$/.test(label))) {
        return menu('Qual manchete mais preocupa você?');
      }
      if (matches(one,[/^continuar\b/i,/^abrir uma sessão nova/i,/^reabrir um estágio/i,other])) {
        return menu('Qual sessão de ideias usar?',{value:'3',label:'Qual estágio deseja reabrir?'});
      }
      if (/como você quer decidir\?/i.test(one.label) &&
          matches(one,[/^aceit(?:ar|o)/i,/^escolh(?:er|o) outra/i,/^(?:nenhuma\. )?voltar/i,/^adiar/i,other])) {
        return menu('Como você quer decidir?',{value:'2',label:'Qual alternativa você escolheu?'});
      }
      break;
    case 'reversa-migrate':
      if ((/\bescolhe e por quê\?/i.test(text) ||
          /^Qual abordagem você escolhe [^?\n]+\?$/.test(plain(one.label)) &&
          /exige a escolha e a justificativa do usuário\b/.test(last) &&
          (text.match(/\?/g)||[]).length===1 && !last.includes('\n')) && one.options.length>=2) {
        return {...menu('Qual opção você escolhe?'),requireContext:'Por que você escolheu essa opção?'};
      }
      break;
  }
  if (['reversa-new','reversa-migrate'].includes(skill) &&
      matches(one,[/^continuar\b/i,/^recriar\b/i,/^re(?:criar|-?executar).*agente específico/i,/^cancelar/i])) {
    return menu('Como retomar o projeto?',{value:'3',label:'A partir de qual agente?'});
  }
}

module.exports = { specMenu, projectMenu, imageRound };
