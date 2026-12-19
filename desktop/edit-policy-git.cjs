'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { git } = require('./delivery.cjs');

const rule = '/.reversa/reversa-config.json';
const policy = '.reversa/reversa-config.json';
const unsafe = () => Error('Não foi possível confirmar a raiz Git isolada e a ausência da política. Confira o Git e a permissão de edição deste projeto.');
const same = (a,b) => a && b && a.dev === b.dev && a.ino === b.ino;

async function entry(file) {
  try { return await fs.lstat(file,{bigint:true}); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

async function checked(file, directory = false) {
  const item = await entry(file);
  if (!item && !directory) return;
  if (!item || item.isSymbolicLink() ||
      (directory ? !item.isDirectory() : !item.isFile() || item.nlink !== 1n) ||
      (process.geteuid && item.uid !== BigInt(process.geteuid())) ||
      path.relative(file,await fs.realpath(file))) throw unsafe();
  return item;
}

// A missing executable or a failed Git command is not evidence of a non-Git folder.
async function repository(folder) {
  for (let here = folder; ; here = path.dirname(here)) {
    if (await entry(path.join(here,'.git'))) {
      if (here !== folder) throw unsafe();
      return true;
    }
    if (await entry(path.join(here,'HEAD')) && await entry(path.join(here,'objects'))) throw unsafe();
    if (here === path.dirname(here)) return false;
  }
}

async function paths(folder) {
  const gitDir = path.join(folder,'.git'), info = path.join(gitDir,'info');
  const dirs = [folder,gitDir,info];
  const identities = [];
  for (const dir of dirs) identities.push(await checked(dir,true));
  const verify = async () => {
    for (const [i,dir] of dirs.entries()) {
      if (!same(identities[i],await checked(dir,true))) throw unsafe();
    }
    // The primary worktree also shares info/exclude with every linked checkout.
    for (const name of ['commondir','worktrees']) {
      if (await entry(path.join(gitDir,name))) throw unsafe();
    }
  };
  const absent = async () => {
    const dir = path.join(folder,'.reversa');
    if (await entry(dir)) {
      await checked(dir,true);
      if (await entry(path.join(dir,'.git')) || await entry(path.join(folder,policy))) throw unsafe();
    }
  };
  const exclude = path.join(info,'exclude');
  const run = async (...args) => (await git({folder},['-c','safe.directory=','-c','core.fsmonitor=false',
    '--no-optional-locks','--no-lazy-fetch','--no-replace-objects',...args])).stdout;
  const succeeds = async (...args) => {
    try { await run(...args); return true; }
    catch (error) { if (error.code === 1) return false; throw error; }
  };
  const inspect = async () => {
    await verify();
    await absent();
    if (await entry(path.join(gitDir,'index.lock'))) throw unsafe();
    await checked(exclude);
    const actual = (await run('rev-parse','--is-inside-work-tree','--show-toplevel','--absolute-git-dir',
      '--path-format=absolute','--git-common-dir','--git-path','info/exclude')).trimEnd().split(/\r?\n/);
    if (actual.length !== 5 || actual[0] !== 'true' ||
        [folder,gitDir,gitDir,exclude].some((file,i) => path.relative(file,actual[i+1]))) throw unsafe();

    const trees = (await run('worktree','list','--porcelain','-z')).split('\0').filter(s=>s.startsWith('worktree '));
    if (trees.length !== 1 || path.relative(folder,trees[0].slice(9))) throw unsafe();

    // Include HEAD for a staged deletion. Only a genuinely unborn branch may lack HEAD.
    const args = ['ls-files','--cached','-z'];
    if (await succeeds('rev-parse','--verify','--quiet','HEAD')) args.push('--with-tree=HEAD');
    else {
      const ref = (await run('symbolic-ref','HEAD')).trimEnd();
      if (!ref.startsWith('refs/heads/') || await succeeds('show-ref','--verify','--quiet',ref)) throw unsafe();
    }
    if (await run(...args,'--',':(icase,literal)'+policy)) throw unsafe();
    const ignored = await succeeds('check-ignore','-q','--',policy);
    await verify();
    await absent();
    return ignored;
  };
  return {exclude,verify,inspect};
}

// Keep the user's bytes and file identity. Roll back only a proven append on this handle.
async function appendRule({exclude,verify,inspect}, link, prepared) {
  const original = await checked(exclude);
  const flags = fs.constants;
  const handle = await fs.open(exclude,original
    ? flags.O_RDWR | flags.O_APPEND | (flags.O_NOFOLLOW || 0)
    : 'ax+');
  try {
    const owned = await handle.stat({bigint:true});
    if (original && !same(original,owned)) throw unsafe();
    if (owned.size > 1024n*1024n) throw Error('O arquivo .git/info/exclude excede 1 MiB. Confira a política de edição manualmente.');
    const before = await handle.readFile();
    if (!original && before.length) throw unsafe();
    const addition = Buffer.from((before.length && before.at(-1)!==10 ? '\n' : '')+rule+'\n');
    const current = async () => {
      await verify();
      if (!same(owned,await checked(exclude))) throw unsafe();
      return fs.readFile(exclude);
    };
    const expected = Buffer.concat([before,addition]);
    let writing = false;
    try {
      await prepared();
      if (!(await current()).equals(before)) throw unsafe();
      writing = true;
      await handle.writeFile(addition);
      await handle.sync();
      if (!await inspect() || !(await current()).equals(expected)) throw unsafe();
      await link();
    } catch (error) {
      try {
        const bytes = await current();
        if (bytes.length < before.length || bytes.length > expected.length ||
            !bytes.equals(expected.subarray(0,bytes.length)) ||
            (!writing && !bytes.equals(before))) throw unsafe();
        if (!original) await fs.unlink(exclude);
        else if (bytes.length !== before.length) {
          // Windows denies ftruncate on an append-only handle. Keep that handle
          // open and revalidate both the identity and bytes before shortening.
          const recovery = await fs.open(exclude,flags.O_RDWR | (flags.O_NOFOLLOW || 0));
          try {
            if (!same(owned,await recovery.stat({bigint:true})) ||
                !(await current()).equals(bytes)) throw unsafe();
            await recovery.truncate(before.length);
            await recovery.sync();
            if (!(await current()).equals(before)) throw unsafe();
          } finally {
            await recovery.close();
          }
        }
      } catch {
        throw Error('A criação da política falhou. Confira a regra '+rule+' em .git/info/exclude. Não foi possível restaurar o arquivo com segurança.');
      }
      throw error;
    }
  } finally {
    await handle.close();
  }
}

async function withPolicyExclusion(folder, publish) {
  if (await entry(path.join(folder,'.reversa','.git'))) throw unsafe();
  if (!await repository(folder)) return publish(async link => {
    if (await repository(folder)) throw unsafe();
    await link();
  });
  const repo = await paths(folder);
  const ignored = await repo.inspect();
  return publish(async (link, prepared) => {
    if (ignored) {
      if (!await repo.inspect()) throw unsafe();
      return link();
    }
    await repo.verify();
    const lock = repo.exclude+'.lock';
    const handle = await fs.open(lock,'wx');
    try {
      const owned = await handle.stat({bigint:true});
      try {
        if (await repo.inspect()) return await link();
        if (!same(owned,await checked(lock))) throw unsafe();
        await appendRule(repo,link,prepared);
      } finally {
        await repo.verify();
        const current = await checked(lock);
        if (same(owned,current) && current.size === 0n) await fs.unlink(lock);
      }
    } finally {
      await handle.close();
    }
  });
}

module.exports = { withPolicyExclusion };
