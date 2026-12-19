const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');

const phases = ['reconhecimento', 'escavacao', 'interpretacao', 'geracao', 'revisao'];
const featureSkills = new Set(['reversa-forward', 'reversa-forward-autonomous', 'reversa-code-express', 'reversa-add']);
const limit = 512 * 1024;
const core = ['README', 'inventory', 'architecture', 'domain', 'dependencies', 'questions', 'gaps',
  'confidence-report', 'traceability/code-spec-matrix', 'traceability/spec-impact-matrix'];

function requireValid(ok, reason) {
  if (!ok) throw Error(reason);
}

// Read the installed project in place. Never fall back to a different output folder.
async function inspectDocumentation(project) {
  requireValid(project.folder && project.key, 'Projeto local inválido.');
  const root = path.resolve(project.folder);
  const hash = createHash('sha256').update(root);
  const docs = new Map();
  let count = 0, bytes = 0;
  async function checked(relative) {
    const file = path.join(root, relative);
    const stat = await fs.lstat(file);
    requireValid(!stat.isSymbolicLink() && await fs.realpath(file) === file,
      'Há um atalho ou caminho indireto na documentação.');
    return stat;
  }
  async function read(relative, stat) {
    requireValid(stat.isFile() && stat.nlink === 1 && stat.size <= limit && (bytes += stat.size) <= 16 * 1024 * 1024,
      'Arquivo irregular ou documentação acima do limite de revisão.');
    const handle = await fs.open(path.join(root, relative), 'r');
    try {
      const opened = await handle.stat();
      requireValid(opened.dev === stat.dev && opened.ino === stat.ino && opened.size === stat.size,
        'Um arquivo mudou durante a revisão.');
      const buffer = Buffer.alloc(stat.size + 1);
      let offset = 0;
      while (offset < buffer.length) {
        const { bytesRead } = await handle.read(buffer, offset, buffer.length - offset, offset);
        if (!bytesRead) break;
        offset += bytesRead;
      }
      requireValid(offset === stat.size, 'Um arquivo mudou durante a revisão.');
      const body = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, offset));
      requireValid(!body.includes('\0'), 'A documentação contém dados binários.');
      hash.update(JSON.stringify([relative, createHash('sha256').update(buffer).digest('hex')]));
      return body;
    } finally { await handle.close(); }
  }
  requireValid((await checked('.reversa')).isDirectory(), 'Motor ausente.');
  const state = JSON.parse(await read('.reversa/state.json', await checked('.reversa/state.json')));
  const version = (await read('.reversa/version', await checked('.reversa/version'))).trim();
  requireValid(version && version === state.version && state.doc_level === 'completo' &&
    state.output_folder === '_reversa_sdd' && state.phase === null && !state.newproject_progress &&
    Array.isArray(state.completed) && !state.completed.length && Array.isArray(state.pending) &&
    state.pending.length === phases.length && phases.every(p => state.pending.includes(p)) &&
    state.checkpoints && typeof state.checkpoints === 'object' && !Array.isArray(state.checkpoints) &&
    !Object.keys(state.checkpoints).length, 'O estado não corresponde a uma descoberta inicial de nível completo.');

  async function walk(dir, prefix, depth) {
    requireValid(depth <= 8, 'Muitos níveis de pastas.');
    const names = await fs.readdir(dir);
    requireValid((count += names.length) <= 500, 'Há itens demais para uma revisão segura.');
    for (const name of names.sort()) {
      requireValid(!/[\\:\x00-\x1f]/.test(name), 'Nome de arquivo inseguro.');
      const key = prefix + name;
      const relative = state.output_folder + '/' + key;
      const stat = await checked(relative);
      if (stat.isDirectory()) await walk(path.join(root, relative), key + '/', depth + 1);
      else {
        if (stat.isFile() && stat.nlink === 1 && /^.+\.md(?:\.\d{3})?\.bak$/.test(name)) continue;
        requireValid(stat.isFile() && name.endsWith('.md'), 'O conjunto contém arquivos fora do formato Markdown.');
        docs.set(key, await read(relative, stat));
      }
    }
  }
  requireValid((await checked(state.output_folder)).isDirectory(), 'Pasta de documentação ausente.');
  await walk(path.join(root, state.output_folder), '', 0);
  function document(key) {
    const body = docs.get(key + '.md') || '';
    const content = body.replace(/<!--[\s\S]*?-->/g, '').replace(/^#+.*$/gm, '').trim();
    requireValid(/^#\s+\S/m.test(body) && content.length >= 80 && !/^(?:TODO|TBD|placeholder|a preencher)\b/i.test(content),
      'Documento ausente ou insuficiente em ' + key + '.md');
    return body;
  }
  for (const key of core) document(key);
  const index = document('README');
  for (const [, link] of index.matchAll(/\]\(([\w./-]+)\.md(?:#[^)]*)?\)/g)) {
    if (!link.startsWith('../')) document(link.replace(/^\.\//, ''));
  }
  const report = document('confidence-report');
  requireValid(typeof state.project === 'string' && state.project.trim() &&
    index.split('\n')[0].includes(state.project) && report.includes(state.project) &&
    /nível\s+completo/i.test(report) && /revisão/i.test(report) && /confiança/i.test(report),
    'Confira o projeto, o nível e as evidências de revisão.');
  const modules = new Set(Array.from(index.matchAll(/\]\(([a-z0-9_-]+)\/requirements\.md\)/gi), m => m[1]));
  requireValid(modules.size && [...modules].every(name => /^[a-z0-9_-]+$/.test(name)),
    'O índice não identifica as especificações.');
  for (const key of docs.keys()) {
    if (/(^|\/)(requirements|design|contracts|tasks)\.md$/.test(key))
      requireValid(modules.has(path.posix.dirname(key)), 'Há especificações fora do índice.');
  }
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const rows = normalize(report).split(/\r?\n/).filter(line => /^\|\s*[^|]+\|\s*\d+\s*\|.*%/.test(line));
  requireValid(rows.length === modules.size + 1 && rows.some(line => /^\|\s*total\s*\|/.test(line)),
    'O relatório de confiança não cobre as especificações.');
  for (const name of modules) {
    const requirements = document(name + '/requirements');
    requireValid(/\bR\d+\b/.test(requirements) && /critérios de aceitação/i.test(requirements) &&
      rows.some(line => line.split('|')[1].trim() === name) &&
      ['code-spec-matrix', 'spec-impact-matrix'].every(file =>
        normalize(document('traceability/' + file)).split('|').some(cell => cell.trim().split(/\s/)[0] === name)),
      'Cobertura ou rastreabilidade insuficiente em ' + name);
    for (const part of ['design', 'tasks', 'contracts']) document(name + '/' + part);
  }
  return { fingerprint: hash.digest('hex'), modules: [...modules], files: docs.size, version };
}

// Approval stays in this process and applies only to the selected feature task.
class FeatureReviews {
  #approved = new Map();

  async review(project, task, confirm) {
    requireValid(typeof task === 'string' && task.length > 0, 'Escolha uma tarefa.');
    this.#approved.delete(project.key);
    const snapshot = await inspectDocumentation(project);
    if (await confirm(snapshot) !== true) return false;
    requireValid((await inspectDocumentation(project)).fingerprint === snapshot.fingerprint,
      'O projeto mudou durante a confirmação. Revise novamente.');
    this.#approved.set(project.key, { task, fingerprint: snapshot.fingerprint });
    return true;
  }

  async verify(project, job) {
    const approval = this.#approved.get(project.key);
    if (!approval || approval.task !== job.task || !featureSkills.has(job.skill)) return null;
    try {
      const current = await inspectDocumentation(project);
      requireValid(current.fingerprint === approval.fingerprint, 'A documentação mudou. Revise novamente antes de continuar.');
      return current.version;
    } catch (error) {
      this.#approved.delete(project.key);
      throw error;
    }
  }
}

module.exports = { FeatureReviews, inspectDocumentation };
