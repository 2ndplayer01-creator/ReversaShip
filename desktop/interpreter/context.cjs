// Read only the current turn. A category is a hint for a human, never an answer.
const compact = s => s.replace(/[*\x60“”"]/g,'').trim();

function contextOf(plain) {
  const parts=plain.split(/\n\s*\n/).map(compact).filter(Boolean);
  const last=parts.at(-1)||'';
  const tail=parts.slice(-2).join('\n');
  const line=last.split('\n').at(-1).replace(/^>\s*/,'');
  return {last,tail,line,parts};
}

function inactive({parts,line}) {
  // Examples can span several paragraphs, lists and fenced menus.
  const section=parts.findLast(part=>/^(?:#{1,6} *)?(?:exemplo(?: de (?:resposta|saída|comando))?|(?:pergunta|mensagem|instrução|resposta|etapa) anterior|histórico|transcrição|(?:pedido|pergunta|decisão) atual):(?:\s*\n|$)/i.test(part));
  if (section && !/^(?:#{1,6} *)?(?:pedido|pergunta|decisão) atual:/i.test(section)) return 'example';
  if (/^(?:exemplo(?: de (?:comando|resposta))?|(?:pergunta|mensagem|instrução) anterior|histórico):/i.test(line) ||
      /\b(?:já (?:respondeu|aprovou|confirmou)|(?:antes|anteriormente) (?:pedi|perguntei)|na etapa anterior (?:pedi|solicitei))\b[^.?!\n]*\b(?:digite|responda|escreva|aprov[ao]|confirma)\b/i.test(line)) return 'example';
  if (/\b(?:não (?:é (?:para|preciso) |precisa |deve |deverá |quero que |peço que )?(?:digite|digitar|responda|responder|escreva|escrever|confirme|aprove|autorize|envie|preencha|inicie)|aguarde antes de (?:responder|confirmar|aprovar)|não (?:permita|autorize) ainda)\b/i.test(line) ||
      /(?:^|[.!]\s+)(?:depois|só (?:após|quando)|somente (?:após|quando)|na próxima etapa|futuramente)\b[^.?!\n]*\b(?:digite|responda|escreva)\s+(?:com )?(?:INICIAR|CONTINUAR|RETOMAR|APROVO|ACEITO)\b/i.test(line)) return 'deferred-instruction';
}

function pendingContext(plain, skill, {last,tail}) {
  if (skill==='reversa-forward-autonomous' && /bloquead|recusad|impedid|allowedPaths/i.test(plain) &&
      /aguard(?:o|a|ando) (?:a )?sua decisão|posso [^?]*retomar[^?]*\?|precisa incluir\b/i.test(tail)) return 'queue';
  if (skill==='reversa-new' && /\bINICIAR\b/.test(last) && /\?|^1[.)] /m.test(plain)) {
    if (/inclua INICIAR (?:na mesma resposta |para )|respostas junto com INICIAR/i.test(last)) return 'briefing-start';
    if (/apresent(?:o|ar)[^.]*plano[^.]*confirmação[^.]*INICIAR|consolidar suas escolhas para revisão e então pedir INICIAR/i.test(last)) return 'briefing';
  }
  if (['reversa','reversa-autonomous','reversa-reviewer'].includes(skill) && /^Q-?\d+\s+[·—:-]/im.test(tail) && last.endsWith('?')) return 'clarification';
  if (/^reversa-debugger(?:-fix)?$/.test(skill) &&
      /(?:aguarda|depende d[oa]|falta)[^\n.]*veredito|confirma [^?]*veredito[^?]*\?/i.test(tail)) return 'verdict';
  if (skill==='reversa-migrate' && /capturas/i.test(tail) &&
      /indique onde|(?:pode |preciso que você )?anex[aá]|informar o caminho/i.test(last)) return 'screenshots';
  if (/\b(?:aprova|autoriza|confirma)\b[^?\n]*\?|(?:^|[.!]\s+)(?:posso|devo)\b[^?\n]*\?|\baguard(?:o|a|ando) (?:a )?sua (?:confirmação|autorização|aprovação)\b/i.test(last)) return 'decision';
  if (/\b(?:prefere|quer|qual (?:dessas |destas )?(?:opção|alternativa|caminho|stack))\b[^?\n]*\?|(?:aguard[ao]|aguardando) (?:a )?sua (?:escolha|decisão)/i.test(last)) return 'choice';
  if ((last.match(/\?/g)||[]).length>1 && last.endsWith('?')) return 'questions';
}

// These cues do not specify the full answer. Use them only after trying the
// native form and the complete menus. Do not turn a suggestion into consent.
function openSubject(plain, skill, {last,tail}) {
  if (skill==='reversa-autonomous' && /entrevista inicial/i.test(plain) && /\bINICIAR\b/.test(last)) {
    if (/depois de registrar suas escolhas, vou pedir/i.test(last)) return 'briefing';
    if (/se os padrões servirem, responda com/i.test(last)) return 'briefing-start';
  }
  if (skill==='reversa-new' && /responder só aos itens que quiser/i.test(plain)) return 'partial';
  if (skill==='reversa-depth-inspection') {
    if (/escolha o modo e confirme a execução/i.test(tail)) return 'mode-start';
    if (/aguardo essas escolhas/i.test(last)) return 'choice';
  }
  if (skill==='reversa-forward-autonomous' && /\bINICIAR\b/.test(last) &&
      /escolha a organização|fila aguarda apenas a confirmação/i.test(last)) return 'queue-start';
  if (skill==='reversa-forward' && /ainda falta escolher a organização/i.test(tail)) return 'choice';
  if (skill==='reversa-n8n') {
    if (/ou informar aqui o contrato/i.test(last)) return 'alternative';
    if (/você confirma\b[^?]+\?/i.test(tail) && /pede confirmação/i.test(last)) return 'decision';
  }
  if (skill==='reversa-migrate' && /pode responder [^.]*ou propor outro caminho/i.test(last)) return 'choice';
  if (skill==='reversa-debugger' && /evidências.+junto da opção/i.test(last)) return 'evidence';
  if (/^reversa(?:-reviewer|-autonomous)?$/.test(skill) &&
      /para fechar a lacuna,[^?]+\?|\?[\s\n]*\[Pergunta registrada no Reversa\]$/i.test(tail)) return 'clarification';
  if (/^(?:abra o plano e confirme se aprova|confirme o gate \d+ para|para fechar o [^,]+, posso )/i.test(last)) return 'decision';
}

function information(plain,skill,{last}) {
  if (/[?]|\b(?:responda|digite|confirme|aguardo|escolha uma|autorize|informe)\b/i.test(plain)) return;
  if (skill==='reversa-sync' && /sua escolha anterior de aguardar (?:continua|segue) valendo|opção 2(?: — Aguardar)? registrada|encerrado na opção Aguardar/i.test(compact(plain))) return 'sync-wait';
  if (/\brenderização\b[^.\n]+(?:sem (?:verificação|inspeção visual)|ainda (?:precisa ser conferida|não foi verificada))\b/i.test(last)) return 'verification-pending';
}

// A single affirmative button must never silently drop the second half.
function jointDecision({last}) {
  if (/exige sua aprovação do plano e do diff\b/i.test(last) && /aguardam essa aprovação/i.test(last)) return true;
  if ((last.match(/\b(?:aprova|autoriza|confirma)\b[^?\n]*\?/gi)||[]).length>1) return true;
  if (/\b(?:responda|digite|escreva)(?: com)? APROVO (?:O PLANO|O DIFF|A CORREÇÃO|OS TESTES) (?:e|ou)\b/i.test(last)) return true;
  return /\b(?:aprova|autoriza|confirma)\b[^?\n]*(?:\bplano\b[^?\n]*\b(?:e|ou)\b[^?\n]*\b(?:diff|patch|correção)\b|\b(?:diff|patch)\b[^?\n]*\b(?:e|ou)\b[^?\n]*\bplano\b|\b(?:dois|ambos os) diffs\b)[^?\n]*\?/i.test(last);
}

// A recorded verdict says nothing about the state of the work as a whole.
function recordedVerdict(plain,skill) {
  if (!/^reversa-debugger(?:-fix)?$/.test(skill)) return false;
  const text=compact(plain);
  if (!/\bBUG-\d{8}-[A-Z0-9]+\b/.test(text) ||
      /[?]|\b(?:aguard\w*|pendente|falta|confirme|responda|aprovação|digite|autorize|escolha|informe|indique|preciso|próxim[oa]|recomendo)\b/i.test(text)) return false;
  return /\bveredito (?:spec-(?:correta|desatualizada|gap) (?:já )?(?:(?:foi|está) )?(?:registrado|salvo|consta)|registrado no [^\n]+: spec-(?:correta|desatualizada|gap))\b/i.test(text) ||
    /\bencerrado com o veredito spec-(?:correta|desatualizada|gap)\b/i.test(text);
}

module.exports={contextOf,inactive,pendingContext,jointDecision,recordedVerdict,openSubject,information};
