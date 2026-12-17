const { createHash } = require('node:crypto');
const { join } = require('node:path').posix;
const markdown = require('markdown-it')({ html: false });
const { outputFolder, readProject } = require('./projects.cjs');

const digest = text => createHash('sha256').update(text).digest('hex');
const answerField = /^([ \t]*(?:\*\*(?:Resposta|Answer)\s*:\*\*|\*\*(?:Resposta|Answer)\*\*\s*:|(?:Resposta|Answer)\s*:))[ \t]*(.*)$/i;
const confirmed = /(?:✅[\s*]*(?:Respondida|Answered)\b|^[\t ]*🟢[\s*]*(?:CONFIRMAD[AO]|CONFIRMED)\b)/imu;

async function readDocumentationReview(project, state) {
  const file = join(outputFolder(state).replace(/\\/g, '/'), 'questions.md');
  const body = await readProject(project, file, 512 * 1024);
  if (!body?.trim()) return null;
  const lines = body.split(/\r?\n/);
  const tokens = markdown.parse(body, {});
  const headings = tokens.flatMap((token, index) => token.type === 'heading_open' && token.level === 0 && /^h[23]$/.test(token.tag)
    ? [{ row: token.map[0], start: token.map[1], title: tokens[index + 1].content }] : []);
  const breaks = tokens.filter(token => token.type === 'hr' && token.level === 0).map(token => token.map[0]);
  const fenced = tokens.filter(token => token.type === 'fence' || token.type === 'code_block').map(token => token.map);
  const sections = [];
  const occurrences = new Map();
  for (const [index, heading] of headings.entries()) {
    const next = headings[index + 1]?.row ?? lines.length;
    const end = breaks.find(row => row >= heading.start && row < next) ?? next;
    const offset = lines.slice(heading.start, end).findIndex((line, offset) => answerField.test(line) &&
      !fenced.some(([start, end]) => heading.start + offset >= start && heading.start + offset < end));
    if (offset < 0) continue;
    const row = heading.start + offset;
    const [, label, inline] = lines[row].match(answerField);
    const context = lines.slice(heading.start, row).join('\n').trim();
    const response = [inline, ...lines.slice(row + 1, end)].join('\n').replace(/<!--[\s\S]*?-->/g, '').replace(/^> ?/gm, '').trim();
    const key = digest(heading.title + '\n' + context);
    const count = (occurrences.get(key) || 0) + 1;
    occurrences.set(key, count);
    sections.push({ id: key + '-' + count, title: heading.title, context, status: !response ? 'pending' : confirmed.test(context) ? 'applied' : 'saved', row, label });
  }
  const questions = sections.map(({ row, label, ...section }) => section);
  return { publicData: { file, revision: digest(body), questions }, body, sections, lines };
}

function fillDocumentationAnswers(review, revision, answers) {
  if (!review || review.publicData.revision !== revision) throw Error('O Reversa atualizou as perguntas. Confira a versão atual e envie novamente.');
  if (!Array.isArray(answers)) throw Error('Informe as respostas que quer salvar.');
  const lines = review.lines.slice();
  const newline = review.body.includes('\r\n') ? '\r\n' : '\n';
  const seen = new Set();
  for (const { id, answer } of answers) {
    const entry = review.sections.find(question => question.id === id && question.status === 'pending');
    if (!entry || seen.has(id) || typeof answer !== 'string' || !answer.trim()) throw Error('Confira quais perguntas ainda precisam de resposta.');
    seen.add(id);
    const quote = answer.trim().split(/\r?\n/).map(line => '> ' + line.replaceAll('<', '&lt;'));
    lines[entry.row] = [entry.label, '', ...quote, ''].join(newline);
  }
  if (!seen.size && !review.sections.some(question => question.status === 'saved')) throw Error('Responda pelo menos uma pergunta para continuar.');
  return seen.size ? lines.join(newline) : review.body;
}

function requestsDocumentationReview(text, complete = false, questions = []) {
  // Reviewer may quote several outstanding questions verbatim after a partial answer.
  // Only ignore question marks on rows whose IDs belong to the current document.
  const pending = new Set(questions.filter(q=>q.status!=='applied')
    .map(q=>q.title.match(/\bQ-?\d+\b/i)?.[0].toUpperCase()).filter(Boolean));
  if (/\b(?:não (?:preencha|responda|altere|edite)|exemplo de (?:resposta|preenchimento)|pergunta anterior)\b/i.test(text)) return false;
  // Never silently consume an unknown question as a continuation of the visible form.
  const rows=Array.from(text.matchAll(/^\s*(?:[-*•]|\d+[.)])\s+[*\x60]*(Q-?\d+)\b[^\n]*\?/gim));
  if (rows.some(([,id])=>!pending.has(id.toUpperCase()))) return false;
  const closing = text.trim().split(/\r?\n[\t ]*\r?\n/).slice(-3).join('\n')
    .split('\n').filter(line=>{
      const id = line.match(/^\s*(?:[-*•]|\d+[.)])\s+[*\x60]*(Q-?\d+)\b/i)?.[1];
      return !id || !pending.has(id.toUpperCase());
    }).join('\n');
  if (/\b(?:aprova|autoriza|confirma|qual opção|quer que|devo|posso|prefere)[^\n?]{0,120}\?|(?:digite|responda)\s+[*\x60]*(?:INICIAR|CONTINUAR)|aguardando (?:aprovação|decisão)/i.test(closing)) return false;
  const file = /\bquestions\.md\b/i.test(closing) && /\b(?:respost\w*|respond\w*|preench\w*|answer\w*)\b/i.test(closing);
  const fields = questions.some(q=>q.status==='pending') &&
    /(?:preencha os campos|responda no campo) Resposta\b/i.test(closing.replace(/[*\x60]/g,'')) &&
    /respondi as perguntas|\[Perguntas pendentes\]/i.test(closing);
  const remaining = /\b(?:pendentes?|restam|em aberto|sem resposta|aguardam validação)\b/i.test(text) &&
    /(?:perguntas?|respostas?|questões|\bQ-?\d+\b)/i.test(text);
  const incorporated = /\bQ-?\d+\b/i.test(text) && /(?:incorporad|aplicad|respondid|atualizei o relatório)/i.test(text);
  if (/\?/.test(closing) && !/preench\w*[^?\n]*questions\.md[^?\n]*\?/i.test(closing)) return false;
  return file || fields || complete && (remaining || incorporated);
}

module.exports = { readDocumentationReview, fillDocumentationAnswers, requestsDocumentationReview };
