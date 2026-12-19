'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');

const budget = 3_000_000_000;
const margin = 500_000_000;
const floor = budget + margin;
class BuildSpaceError extends Error {}

async function availableBytes(folder) {
  const { bavail, bsize } = await fs.statfs(folder, { bigint:true });
  if (bsize <= 0n) throw Error('Volume inválido');
  return bavail * bsize;
}

// Resolve a missing output without creating it or following a redirected ancestor.
async function existing(folder) {
  if (!path.isAbsolute(folder)) throw Error('Destino relativo');
  for (;;) {
    let stat;
    try { stat = await fs.lstat(folder); }
    catch (error) {
      const parent = path.dirname(folder);
      if (error.code !== 'ENOENT' || parent === folder) throw error;
      folder = parent;
      continue;
    }
    if (!stat.isDirectory() || stat.isSymbolicLink() || path.relative(folder,await fs.realpath(folder))) {
      throw Error('Destino inválido');
    }
    return folder;
  }
}

function requireBytes(destination, free, cost = budget, reserve = margin) {
  if (!(typeof free === 'bigint' || Number.isSafeInteger(free)) || free < 0) throw unavailable(destination);
  const missing = BigInt(cost) + BigInt(reserve) - BigInt(free);
  if (missing <= 0n) return;
  const mib = (missing + 1048575n) / 1048576n;
  const amount = missing === 1n ? 'falta 1 byte' : 'faltam ' + missing + ' bytes';
  throw new BuildSpaceError('Espaço insuficiente em ' + destination + ' — ' + amount + ' (' + mib +
    ' MiB, arredondado para cima). A build não foi iniciada.');
}

function unavailable(destination) {
  return new BuildSpaceError('Não foi possível verificar o espaço disponível em ' + destination + '. A build não foi iniciada.');
}

async function checkSpace(destinations, read = availableBytes, cost, reserve) {
  for (const destination of new Set(destinations)) {
    let free;
    try { free = await read(await existing(destination)); }
    catch { throw unavailable(destination); }
    requireBytes(destination,free,cost,reserve);
  }
}

// Only use the local filesystem for a local, native engine. Docker Desktop's
// Linux path belongs to the VM, never to the project or the Windows host.
async function checkComposeSpace({ docker, host, env, run, platform = process.platform, read }) {
  let destination = 'armazenamento da build do Docker';
  let free;
  try {
    if (env.BUILDX_BUILDER || env.BUILDKIT_HOST || env.DOCKER_CONTEXT || env.DOCKER_HOST) throw Error();
    const { stdout } = await run(docker,[...host,'info','--format','{{json .DockerRootDir}}']);
    const root = JSON.parse(stdout.trim());
    if (typeof root !== 'string' || !/^\/[a-zA-Z0-9_./-]+$/.test(root) || path.posix.normalize(root) !== root) throw Error();
    destination += ' (' + root + ')';
    if (platform === 'win32' && host.length) {
      const system = path.win32.join(env.SystemRoot,'System32','wsl.exe');
      const result = await run(system,['-d','docker-desktop','--exec','df','-Pk',root]);
      const fields = result.stdout.trim().split(/\r?\n/).at(-1).split(/\s+/);
      if (fields.length !== 6 || !fields[0].startsWith('/dev/') || !/^\d+$/.test(fields[3]) ||
          fields[5] === '/' || !(root === fields[5] || root.startsWith(fields[5] + '/'))) throw Error();
      free = BigInt(fields[3]) * 1024n;
    } else if (platform === 'linux' && !host.length) {
      const context = await run(docker,['context','show']);
      if (context.stdout.trim() !== 'default' || await existing(root) !== root) throw Error();
      free = await (read || availableBytes)(root);
    } else throw Error();
  } catch { throw unavailable(destination); }
  requireBytes(destination, free);
}

module.exports = { BuildSpaceError, checkSpace, checkComposeSpace, floor };
