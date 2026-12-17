const path = require('node:path');
const { localProjectFile, projectFile, readProject } = require('./projects.cjs');

// A work copy has its own plan and output tree. Never fall back to a
// like-named document from the parent project or serve .reversa as a site.
function artifactRoot(file) {
  if (typeof file !== 'string' || /[\\:\x00-\x1f]/.test(file)) return null;
  const parts = file.split('/');
  if (parts.some(part => !part || /[. ]$/.test(part) || (part.startsWith('.') && part !== '.reversa'))) return null;
  const root = parts.findIndex(part => /^_reversa_[a-z0-9_-]+$/i.test(part));
  if (root === 0 || (root >= 2 && parts[0] === '.reversa')) return parts.slice(0, root+1).join('/');
  if (parts[0] !== '.reversa') return null;
  const relative = parts.slice(parts.lastIndexOf('.reversa')+1).join('/');
  if (/^plan(?:[-_][^/]+)?\.md$/i.test(relative) ||
      /^(?:context|local-[^/]+|documentation)\/.+\.md$/i.test(relative) ||
      /^backups\/[^/]+\/manifest-sha256\.json$/i.test(relative) ||
      /^local-[^/]+\/evidence\/[^/]+\.(?:png|webp|jpe?g)$/i.test(relative)) return path.posix.dirname(file);
  return null;
}

async function openWorkResult(project, file, openSite) {
  const root = artifactRoot(file);
  if (!root) throw Error('Este link não aponta para um resultado do Reversa neste projeto.');
  if (!project.folder) throw Error('Vincule a pasta do projeto neste computador.');
  await localProjectFile(project.folder, file, true);
  const target = await projectFile(project, file);
  if (!target) throw Error('O arquivo ainda não está disponível na pasta do projeto.');
  if (/\.(html?|png|webp|jpe?g)$/i.test(file)) {
    const base = path.join(project.folder, root);
    await openSite(base, path.relative(base, target.file));
    return null;
  }
  if (!/\.(md|txt|jsonl?|ya?ml|csv|mmd|sql|toml)$/i.test(file)) throw Error('Este formato não tem uma prévia disponível.');
  const text = await readProject(project, file);
  if (text === null) throw Error('Não foi possível ler o arquivo de resultado.');
  return { title: path.basename(file), text, markdown: /\.md$/i.test(file) };
}

module.exports = { openWorkResult };
