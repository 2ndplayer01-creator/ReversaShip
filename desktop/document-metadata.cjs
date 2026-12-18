'use strict';
const path = require('node:path');
const {readProject, outputFolder} = require('./projects.cjs');

// list_specs.py generates this optional index for the visual edition. Its
// entries can order known areas. They never supply a path for a disk read.
async function indexedAreas(project, folder) {
  try {
    const raw = await readProject(project, '_reversa_docs/assets/data/features-index.json');
    if (!raw) return [];
    const index = JSON.parse(raw.replace(/^\uFEFF/, ''));
    if (index?.schemaVersion !== 1 || !Array.isArray(index.specs) ||
        typeof index.sddRoot !== 'string' || !index.sddRoot ||
        path.relative(path.resolve(project.folder, folder), path.resolve(project.folder, index.sddRoot))) return [];
    return index.specs.flatMap(spec => {
      const id = spec?.id;
      if (typeof id !== 'string' || !id || /[\\/:\u0000-\u001f]/.test(id) || id === '..' || id === '.') return [];
      if (typeof spec.path !== 'string' ||
          path.relative(path.resolve(project.folder, folder, id), path.resolve(project.folder, spec.path))) return [];
      return [id];
    });
  } catch { return []; } // A malformed or obsolete optional index cannot block the reader.
}

async function documentMetadata(project, state, collection, complete) {
  const folder = outputFolder(state).replaceAll('\\','/').replace(/^\.\/|\/+$/g,'');
  const required = new Set(['reconhecimento','escavacao','interpretacao','geracao','revisao']);
  const pending = Array.isArray(state?.pending) ? state.pending.filter(key=>required.has(key)) : [];
  const progress = state?.redator_progress;
  const writing = [progress?.completed,progress?.total].every(n=>Number.isSafeInteger(n)&&n>=0) &&
    progress.completed < progress.total ? {done:progress.completed,total:progress.total} : null;
  const level = ['essencial','completo','detalhado'].find(x=>x===state?.doc_level) || null;
  const recorded = new Set();
  if (Array.isArray(state?.created_files)) for (const raw of state.created_files) {
    if (typeof raw !== 'string') continue;
    const name = raw.replaceAll('\\','/').replace(/^\.\//,'');
    if (!name.startsWith(folder+'/') || /[:\u0000-\u001f]/.test(name) ||
        name.split('/').some(part=>!part || part==='.' || part==='..')) continue;
    const match = /^(.+)\/(?:requirements|design|tasks)\.md$/i.exec(name.slice(folder.length+1));
    if (match) recorded.add(match[1]);
  }
  return {folder,level,complete,pending,writing,recorded:[...recorded],omitted:collection.omitted,
    order:await indexedAreas(project,folder)};
}
module.exports = {documentMetadata};
