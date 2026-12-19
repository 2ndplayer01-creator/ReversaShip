'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');

// Match the entire spelling before parsing. URL normalization would erase
// userinfo, dot segments and other evidence of an ambiguous destination.
function repositoryURL(raw) {
  if (typeof raw !== 'string' || /[\s\\]/.test(raw)) return null;
  const match = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([a-z0-9][a-z0-9-]{0,38})\/([\w.-]{1,104})\/?$/i.exec(raw);
  if (!match) return null;
  const name = match[2].replace(/\.git$/i, '');
  if (!name || name.length > 100 || /^\.{1,2}$|\.git$/i.test(name)) return null;
  const full = match[1] + '/' + name;
  return { full, url:'https://github.com/' + full + '.git' };
}

const lines = value => value.replace(/\r?\n$/, '').split(/\r?\n/);
async function inspectLocal(github, project, proposed) {
  const git = async (...args) => (await github.git(project, args)).stdout;
  const unavailable = {root:null, branch:null, remotes:[], blocked:'Git indisponível ou sem repositório local.'};
  let root;
  try {
    root = (await git('rev-parse','--show-toplevel')).trimEnd();
    if (!root || !path.isAbsolute(root)) return unavailable;
  } catch (error) {
    if (error.code === 128 && /not a git repository|não é um repositório git/i.test(error.stderr))
      return {...unavailable,blocked:'Sem Git nesta pasta. Abra uma raiz Git para vincular.'};
    return unavailable;
  }
  const local = {...unavailable,root,blocked:null};
  try {
    const [branch, names, config, dir] = await Promise.all([
      git('branch','--show-current'), git('remote'), git('config','--null','--list'), git('rev-parse','--absolute-git-dir')
    ]);
    local.branch = branch.trim() || 'HEAD destacado';
    local.commit = await git('rev-parse','--verify','HEAD').then(s=>s.trim(),()=>null);
    const settings = config.split('\0').filter(Boolean);
    const values = key => settings.filter(s=>s.startsWith(key+'\n')).map(s=>s.slice(key.length+1));
    for (const name of lines(names).filter(Boolean)) {
      const row = {name:/^[\w.-]+$/.test(name)?name:'Remoto',fetch:null,push:null};
      local.remotes.push(row);
      if (!/^[\w][\w.-]*$/.test(name)) continue;
      const raw = values('remote.'+name+'.url'), push = values('remote.'+name+'.pushurl');
      const read = async (urls, flags) => {
        if (urls.length !== 1 || !repositoryURL(urls[0])) return null;
        const effective = lines(await git('remote','get-url',...flags,'--all',name));
        return effective.length===1 && effective[0]===urls[0] ? urls[0] : null;
      };
      row.fetch = await read(raw,[]);
      row.push = await read(push.length ? push : raw,['--push']);
    }
    const origin = local.remotes.find(r=>r.name==='origin');
    const fetchURL=repositoryURL(origin?.fetch)?.url, pushURL=repositoryURL(origin?.push)?.url;
    const target=proposed || fetchURL;
    const redirects=target && settings.some(setting=>{
      const rule=/^url\..*\.(?:push)?insteadof\n(.*)$/i.exec(setting);
      return rule && target.startsWith(rule[1]);
    });
    if (path.relative(project.folder, root)) local.blocked='Abra a raiz Git indicada para vincular.';
    else if (path.relative(path.join(root,'.git'),dir.trimEnd()) ||
        !(await fs.lstat(path.join(root,'.git'))).isDirectory() ||
        path.relative(root,await fs.realpath(root)) ||
        path.relative(dir.trimEnd(),(await git('rev-parse','--path-format=absolute','--git-common-dir')).trimEnd()))
      local.blocked='O diretório Git precisa pertencer a esta raiz.';
    else if (project.githubFirstCommit) local.blocked='Há um primeiro envio de commit específico em preparação.';
    else if (local.remotes.length && (!fetchURL || !pushURL || fetchURL.toLowerCase()!==pushURL.toLowerCase()))
      local.blocked='Remoto desconhecido, ambíguo ou divergente. Confira fetch e push no Git.';
    else if (redirects)
      local.blocked='Confira as regras de redirecionamento de URL no Git antes de vincular.';
    else local.origin=fetchURL || null;
  } catch { local.blocked='Não foi possível confirmar a configuração do Git nesta raiz.'; }
  return local;
}

async function bindOrigin(github, project, local, url, account) {
  if (!local.origin) {
    // Don't rediscover a parent repository if the checkout disappears.
    const dir=path.join(local.root,'.git');
    try {
      const config=await fs.lstat(path.join(dir,'config'));
      if (!config.isFile() || config.nlink!==1 || path.relative(dir,await fs.realpath(dir))) throw Error();
      await github.git(project,['--git-dir='+dir,'--work-tree='+local.root,'remote','add','origin',url]);
    }
    catch { throw Error('Não foi possível adicionar origin. Confira a configuração local.'); }
  }
  const current = await inspectLocal(github,project);
  if (current.blocked || current.origin?.toLowerCase() !== url.toLowerCase())
    throw Error('O Git não confirmou a origem. Confira os remotos antes de continuar.');
  await github.select(project,account);
  github.first.forget(project);
}
module.exports={repositoryURL,inspectLocal,bindOrigin};
