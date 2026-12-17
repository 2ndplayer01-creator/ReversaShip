// An action is always tied to the current request. Never reuse an approval from history.
const literals = new Map([
  ['APROVO O PLANO', 'Aprovar plano'], ['APROVO OS TESTES', 'Aprovar testes'],
  ['APROVO A CORREÇÃO', 'Aprovar correção'], ['APROVO O DIFF', 'Aprovar alteração'],
  ['ACEITO', 'Aceitar proposta'], ['INICIAR', 'Iniciar'], ['CONTINUAR', 'Continuar'],
  ['CONTINUAR ATÉ O TO-DO', 'Continuar até o plano de ações'],
  ['INICIAR ATÉ O TO-DO', 'Iniciar até o plano de ações'], ['RETOMAR','Retomar']
]);

const historical = /\b(?:exemplo|não (?:responda|digite|escreva|aprova|autoriza|aprove|autorize|confirma|confirme)|depois (?:digite|responda)|futuramente|na próxima etapa|já respondeu|já aprovou|ainda não (?:peço|solicito)|pergunta anterior|antes perguntei)\b/i;

function instructions(text) {
  const lines = text.replace(/[*\x60“”"]/g, '').split(/\r?\n/);
  const actions = [];
  for (const line of lines) {
    if (historical.test(line) || /^\s*(?:\[\d+\]|\d+[.)])\s+/.test(line)) continue;
    const match = line.match(/\b(?:digite|escreva|responda(?: com)?|aguarda)\s+((?:APROVO (?:O PLANO|OS TESTES|A CORREÇÃO|O DIFF)|ACEITO|(?:CONTINUAR|INICIAR)(?: até o to-do)?|RETOMAR|APROVO CHG-\d+))(?=[.,:;!?)]|\s|$)/i);
    if (!match || !/^[A-Z]/.test(match[1])) continue;
    const suffix=line.slice(match.index+match[0].length);
    if (/^\s*(?:junto com|acompanhad[oa] d[aeo]|seguid[oa] d[aeo]|\+)/i.test(suffix)) continue;
    if (/^\s+(?:até|apenas|somente|sem|exceto|mas|e (?:o |a |os |as )?(?:diff|patch|plano|correção|testes))(?=\s|[.!?,]|$)/i.test(suffix)) continue;
    if (match[1]==='RETOMAR' && !/^[.! ]*$/.test(suffix)) continue;
    const value = match[1];
    if (actions.some(a => a.value === value)) continue;
    const label = literals.get(value.toUpperCase()) || value;
    const next = value === 'CONTINUAR' && /próxima oportunidade/i.test(line);
    actions.push({ value, label: next ? 'Próxima oportunidade' : label });
    if (value === 'INICIAR' && /\bou GUIADO\b/.test(line)) actions.push({ value: 'GUIADO', label: 'Guiado' });
  }
  return actions;
}

// Only offer a second route if the message names it and spells out its
// purpose. Both buttons send literal text to the current conversation.
function nextRoutes(last,skill) {
  const line=last.split('\n').at(-1).trim();
  if (historical.test(last) || !/^(?:> )?Digite CONTINUAR para /.test(line)) return;
  const pair=(label,other,value)=>({type:'actions',optional:true,actions:[
    {label,value:'CONTINUAR'},{label:other,value}
  ]});
  if (['reversa-add','reversa-code-express','reversa-forward','reversa-new','reversa-sync'].includes(skill) &&
      /(?:prosseguir com|abrir uma nova feature com) \/reversa-forward(?: \(nova feature\)| para uma nova feature)?,? ou (?:digite )?\/reversa (?:quando quiser(?: fazer)?|para iniciar) a re-extração completa\.$/.test(line)) {
    return pair('Criar outra função','Documentar o projeto novamente','/reversa');
  }
  if (skill==='reversa-add' && /prosseguir com \/reversa-sync \(convergência da entrega na extração\) ou chame \/reversa-add de novo para a próxima emenda\.$/.test(line)) {
    return pair('Sincronizar a entrega','Fazer outra emenda','/reversa-add');
  }
  if (skill==='reversa-n8n' && /processar outro workflow, ou \/reversa para iniciar o pipeline principal\.$/.test(line)) {
    return pair('Processar outra automação','Documentar o projeto','/reversa');
  }
  if (skill==='reversa-depth-inspection' && /corrigir o bug(?: de maior impacto)? com \/reversa-debugger-fix, ou rode \/reversa-debugger-graph para ver o panorama\.$/.test(line)) {
    return pair('Seguir para a correção','Ver panorama de defeitos','/reversa-debugger-graph');
  }
}

function directChoice(last, skill, text) {
  if (historical.test(last) || /^\s*>/m.test(last)) return;
  const actions = (...pairs) => ({ type:'actions', actions:pairs.map(([label,value])=>({label,value})) });
  if (skill==='reversa-reconstructor') {
    if (/^Pela skill reversa-reconstructor, a execução aguarda seu comando e avança uma tarefa por vez\. Diga INICIAR para começar [^.?!]+\.$/.test(last)) {
      return {type:'command',command:'INICIAR'};
    }
    const first=last.match(/^Para aprovar a execução, diga (execute a tarefa \d+)\.$/i);
    if (first) return actions(['Aprovar e '+first[1],first[1]]);
    const start=last.match(/^Digite INICIAR ou (execute a tarefa \d+) para começar\b/);
    if (start) return actions(['Iniciar','INICIAR'],['Executar a tarefa '+start[1].split(' ').at(-1),start[1]]);
  }
  if (skill==='reversa-image-prompt-json' && /\bJSON\b/.test(last)) {
    const approval=last.match(/\bSe (?:estiver tudo certo|esses detalhes estiverem de acordo), (?:pode|basta) responder [“"](Pode gerar(?: o JSON)?)[”"]\.$/);
    if (approval && !/\bou\b/i.test(last) && (last.match(/\?/g)||[]).length<=1) {
      return actions(['Autorizar a geração do JSON',approval[1]]);
    }
  }
  if (skill==='reversa-docs' && /\bdigite CONTINUAR para [^?\n]+ ou cancelar para (?:parar|encerrar)\b/i.test(last)) {
    return actions(['Continuar','CONTINUAR'],['Cancelar','cancelar']);
  }
  if (skill==='reversa-debugger-debate' && /^O debate ainda não começou\. Confirme com ACEITO para iniciar\.$/.test(last)) {
    return actions(['Autorizar o debate','ACEITO']);
  }
  if (skill==='reversa-debugger' || skill==='reversa-debugger-fix') {
    if (!text.includes('?') && /^Responda OK para aprovar o diff e executar a correção\. A skill reversa-debugger-fix exige essa aprovação conjunta antes de editar o código\.$/.test(last)) {
      return actions(['Aprovar alteração e executar a correção','OK']);
    }
    if (/^A skill .*exige aprovação explícita do diff .*\. Responda OK para aprovar a aplicação e a validação local\.$/.test(last)) {
      return actions(['Aprovar aplicação e validação local','OK']);
    }
    if (/\bconfirme com APROVO O PLANO para eu apresentar o diff do teste\.$/.test(last)) {
      return actions(['Aprovar plano','APROVO O PLANO']);
    }
  }
  if (skill==='reversa-new' && (text.match(/\?/g)||[]).length===1 && /^A skill reversa-researcher pede a validação da jornada antes de salvar personas\.md\. Essa jornada faz sentido\? Responda APROVADO para registrar a persona ou indique o ajuste\.(?: O PRD vem no gate seguinte\.)?$/.test(last)) {
    return {type:'confirmation',label:'Aprovar e registrar a persona',value:'APROVADO',alternative:'Indicar um ajuste'};
  }
  if (skill==='reversa-depth-inspection') {
    const registration=last.match(/^Registrar (BUG-\d{8}-[A-Z0-9]+) ou encerrar a inspeção sem registrar o bug\?$/);
    if (registration) {
      const yes='Registrar '+registration[1], no='Encerrar a inspeção sem registrar o bug';
      return {type:'choices',groups:[{label:'Como concluir a inspeção?',options:[[yes,yes],[no,no]]}]};
    }
    const finding = last.match(/\bregistrar (F-[A-Z]+-\d+)(?: como bug)? ou mantê-lo apenas no relatório(?: de inspeção)?\?$/i);
    if (finding) {
      const id = finding[1];
      return {type:'choices',groups:[{label:'O que fazer com '+id+'?',options:[
        ['Registrar '+id+' como bug.','Registrar como defeito'],
        ['Manter '+id+' apenas no relatório.','Manter apenas no relatório']
      ]}]};
    }
  }
  if (skill==='reversa-visor') {
    const modules = last.match(/^Confirma ([\w-]+) ou prefere ([\w-]+)\? Aguardo sua escolha para salvar a captura original e documentar a tela\.$/);
    if (modules && modules[1]!==modules[2]) return {type:'choices',groups:[
      {label:'Em qual módulo salvar a captura?',options:modules.slice(1).map(id=>[id,id])}
    ]};
  }
}

function decision(text, skill, kind='question') {
  const closing = text.trim().split(/\r?\n[\t ]*\r?\n/);
  const tail = closing.slice(-2).join('\n').replace(/[*\x60]/g, '');
  const last = closing.at(-1).replace(/[*\x60]/g, '');
  const routes=nextRoutes(last,skill);
  if (routes) return routes;
  if (kind==='question') {
    if (skill==='reversa-forward' &&
        /^Digite CONTINUAR junto com a descrição para prosseguir com \/reversa-requirements(?: conforme a sugestão acima)?[.!]?$/.test(last)) {
      return {type:'command',command:'CONTINUAR',argument:'Descreva a função que você quer criar'};
    }
    const current = directChoice(last,skill,text);
    if (current) return current;
  }
  const pair = closing.at(-1).match(/\bresponda(?: com)? (\*\*|\x60)([^*\x60\n]{1,65})\1 ou \1([^*\x60\n]{1,65})\1[.!]?$/i);
  if (pair && !historical.test(last) && !/^(?:APROVO|INICIAR|CONTINUAR)\b/.test(pair[2])) {
    const options = pair.slice(2).map(value=>[value, value]);
    return { type:'choices', groups:[{label:'Escolha uma resposta', options}] };
  }
  const actions = instructions(last);
  // The optimization report separates the diff from the optional next opportunity by links.
  if (['reversa-optimize','reversa-refactor'].includes(skill) && actions[0]?.label==='Próxima oportunidade') {
    const approval=instructions(closing.slice(-3,-1).join('\n')).find(a=>a.value==='APROVO O DIFF');
    if (approval) actions.unshift(approval);
  }
  // A separate suggestion to continue after a proposed change must not hide its approval.
  if (actions.length > 1) return { type: 'actions', actions };
  if (actions.length === 1) {
    const [{ value, label }] = actions;
    if (/^(CONTINUAR|INICIAR|RETOMAR)(?: até o to-do)?$/i.test(value) && label!=='Próxima oportunidade') return {type:'command',command:value};
    return { type: 'actions', actions };
  }
  if (historical.test(tail)) return null;
  const single = (label, value) => ({ type: 'actions', actions: [{ label, value }] });
  if (/continuamos de onde paramos\?\s*\(CONTINUAR para seguir\)\s*$/i.test(last)) {
    return { type: 'command', command: 'CONTINUAR' };
  }
  if (skill === 'reversa' && /(?:podemos|posso) (?:começar com|iniciar) o Scout\b[^?\n]*\?$/i.test(last) && !/\bou\b/i.test(last)) {
    return single('Iniciar o Scout', 'Pode iniciar o Scout.');
  }
  if (/\b(?:abra e aprove o plano|aprova (?:o|este) plano\b[^?\n]*\?|exige aprovação do plano\. Você aprova\?)/i.test(last)) {
    return single('Aprovar plano', 'Aprovo o plano apresentado.');
  }
  if (/\b(?:aprova|autoriza aplicar) (?:a aplicação (?:do |des[st]e )|(?:o |este |esse ))?(?:diff|patch)\b[^?\n]*\?/i.test(last)) {
    if (/diff de (?:caracterização|testes)/i.test(tail)) return single('Aprovar testes', 'Aprovo apenas o diff de testes apresentado.');
    return single('Aprovar alteração', 'Aprovo o diff apresentado.');
  }
  const verdict = last.match(/\bconfirma o veredito\s+(spec-(?:correta|gap|desatualizada))\s*\?/i);
  if (verdict) return single('Confirmar ' + verdict[1], 'Confirmo o veredito ' + verdict[1] + '.');
  if (skill === 'reversa-debugger-debate') {
    if (/^(?:O debate (?:ainda não começou|aguarda sua autorização explícita)\.\s+)?Para (?:autorizar|iniciar com) (?:essa|esta) configuração, responda AUTORIZO[.!]?$/.test(last)) {
      return single('Autorizar o debate', 'AUTORIZO');
    }
    if (/autoriza iniciar com essa configuração\?/i.test(last)) {
      return single('Autorizar o debate', 'Autorizo iniciar o debate com a configuração apresentada.');
    }
  }
  if (skill === 'reversa-image-prompt-json' && /\b(?:posso (?:montar|gerar)|aprova gerar)[^?\n]{0,45}\bJSON\b[^?\n]*\?/i.test(last)) {
    return single('Aprovar resumo e gerar JSON', 'Aprovo o resumo. Gere somente o JSON do prompt.');
  }
  const deviations = last.match(/\baprova (DEV-\d+(?: a DEV-\d+)?) para avançar ao Inspector\?/i);
  if (skill === 'reversa-migrate' && deviations) {
    return single('Aprovar ' + deviations[1], 'Aprovo ' + deviations[1] + ' para avançar ao Inspector.');
  }
  if (/\?\s*\(sim\s*\/\s*não\)[.!]?\s*$/i.test(last) || /responda sim para [^?\n]+ ou não para [^?\n]+$/i.test(last)) {
    return { type: 'choices', groups: [{ label: 'Escolha uma resposta', options: [['sim', 'Sim'], ['não', 'Não']] }] };
  }
  if (skill === 'reversa-pricing-size') {
    const prompt = tail.match(/(?:^|[.]\s+)(Deseja recalcular(?: [^?\n]+)?\?)\s+S\/N\s*\n- S(?: para|:) ([^\r\n]+)\r?\n- N(?: para|:) ([^\r\n]+)$/);
    if (prompt) {
      const caption = s => s[0].toLocaleUpperCase('pt-BR') + s.slice(1);
      return { type: 'choices', groups: [{ label: prompt[1], options: [['S', caption(prompt[2])], ['N', caption(prompt[3])]] }] };
    }
  }
  const yesNo = last.match(/(?:\?\s*|\()([sy])\s*\/\s*(n)\)?[.?!]?\s*$/i) ||
    (/^- N:/mi.test(last) && /^- S:/mi.test(last) && tail.match(/\?\s*(S)\/(N)\s*\n/i));
  if (yesNo) return { type: 'choices', groups: [{ label: 'Escolha uma resposta', options: [[yesNo[1].toLowerCase(), 'Sim'], ['n', 'Não']] }] };
  return null;
}

function triage(text, groups) {
  if (groups.length !== 1 || !/política de fechamento/i.test(groups[0].label) || !/triagem/i.test(text)) return null;
  const named = (label, pattern) => {
    const line = text.split(/\r?\n/).find(line => line.includes(label)) || '';
    return { label, options: [...new Set(line.match(pattern))].map(value => [value, value]) };
  };
  const severity = named('Severidade', /\b(?:critical|high|medium|low)\b/g);
  const priority = named('Prioridade', /\bP[0-3]\b/g);
  if (severity.options.length < 2 || priority.options.length < 2) return null;
  return { type: 'choices', groups: [groups[0], severity, priority] };
}

function findings(text, previous) {
  if (!/(?:seleção dos IDs|indicar os IDs|quais (?:IDs|achados)|escolha (?:os|quais) (?:IDs|achados))/i.test(text)) return null;
  const pattern = /\bF-(?:[A-Z]+-)?\d{1,4}\b/g;
  const ids = [...new Set(text.match(pattern))];
  // Only carry references from the immediately preceding, still unanswered selection.
  const repeat = !ids.length && previous?.type === 'findings' && /aguardo sua seleção dos IDs/i.test(text);
  if (repeat) ids.push(...previous.ids);
  if (!ids.length || ids.length > 80) return null;
  const context = /confirmar|confirmação/i.test(text) && /contexto/i.test(text) && /política/i.test(text);
  return { type: 'findings', ids, context, none: /\bou [*\x60]*nenhum\b/i.test(text) || Boolean(repeat && !context && previous.none) };
}

module.exports = { decision, findings, triage, historical };
