'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { available, execute, desktopDockerHost } = require('./process.cjs');

const trialLabel = 'br.reversaship.trial';
const buildLabel = 'br.reversaship.trial-build';
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const containerId = /^[a-f0-9]{64}$/;
const imageId = /^sha256:[a-f0-9]{64}$/;
const name = id => 'rs-test-' + id;
const tag = id => name(id) + ':trial';
const empty = list => Array.isArray(list) && !list.length;
const validPid = pid => Number.isSafeInteger(pid) && pid > 0;

function gone(pid) {
  if (!validPid(pid)) return false;
  try { process.kill(pid, 0); return false; }
  catch (error) { return error.code === 'ESRCH'; }
}

function requireLocal(ok) {
  if (!ok) throw Error('Confira o contexto e o Docker local antes de testar.');
}

// Resolve the CLI context without contacting its daemon. Pin every subsequent
// engine command to a known socket, even if the selected context changes.
async function local(docker, env, exec = execute, desktop = desktopDockerHost) {
  async function cli(...args) {
    return (await exec(docker, args, { env, timeout:9000, windowsHide:true, maxBuffer:4194304 })).stdout.trim();
  }
  const host = ['--host', desktop || 'unix:///var/run/docker.sock'];
  const call = (...args) => cli(...host, ...args);
  async function identity() {
    requireLocal(!Object.keys(env).some(key => env[key] &&
      /^(DOCKER_(HOST|CONTEXT|TLS|TLS_VERIFY)|BUILDX_BUILDER|BUILDKIT_HOST)$/i.test(key)));
    const context = await cli('context','show');
    requireLocal(context === 'default' || (desktop && context === 'desktop-linux'));
    const endpoint = JSON.parse(await cli('context','inspect',context,'--format','{{json .Endpoints.docker.Host}}'));
    const alias = desktop && context === 'default' && endpoint === 'npipe:////./pipe/docker_engine';
    requireLocal(endpoint === host[1] || alias);
    const info = ['info','--format','{{.ID}}'];
    const daemon = await call(...info);
    requireLocal(/^[a-z0-9:-]{12,128}$/i.test(daemon) && (!alias || daemon === await cli('--host',endpoint,...info)));
    return JSON.stringify([context, endpoint, host[1], daemon]);
  }
  const key = await identity();
  return { host, key, call, check: async () => requireLocal(await identity() === key) };
}

async function inspect(engine, type, ref) {
  const list = JSON.parse(await engine.call(type,'inspect',ref));
  requireLocal(Array.isArray(list) && list.length === 1);
  return list[0];
}

function owned(c, id) {
  const labels = c.Config?.Labels;
  return containerId.test(c.Id) && imageId.test(c.Image) && c.Name === '/' + name(id) &&
    labels?.[trialLabel] === id && labels['com.docker.compose.service'] === 'testes' &&
    labels['com.docker.compose.oneoff']?.toLowerCase() === 'true';
}

// Include stopped consumers. Fail closed on partial listings or inspect errors.
async function unused(engine, target) {
  const rows = (await engine.call('container','ls','-aq','--no-trunc')).split(/\r?\n/);
  if (!rows.includes(target.Id) || !rows.every(id => containerId.test(id))) return false;
  const references = value => typeof value === 'string' && value.length > 0 &&
    (target.Id.startsWith(value) || target.Name === '/' + value || target.Name === value);
  for (const id of rows) {
    if (id === target.Id) continue;
    const c = await inspect(engine,'container',id);
    const h = c.HostConfig;
    if (c.Id !== id || !h || !('VolumesFrom' in h) || !('Links' in h)) return false;
    for (const mode of [h.NetworkMode,h.PidMode,h.IpcMode]) {
      if (typeof mode !== 'string' || (mode.startsWith('container:') && references(mode.slice(10)))) return false;
    }
    if ([...(h.VolumesFrom || []), ...(h.Links || [])].some(ref => references(ref.split(':')[0]))) return false;
  }
  return true;
}

function disposable(c, record) {
  const state = c.State;
  return owned(c,record.id) && c.Id === record.container && c.Image === record.source &&
    state?.Status === 'exited' && state.Running === false && state.Restarting === false &&
    state.Paused === false && state.Pid === 0 && empty(c.Mounts) &&
    ['', 'no'].includes(c.HostConfig?.RestartPolicy?.Name);
}

async function clean(engine, record, save) {
  if (record.engine !== engine.key || record.status !== 'closed') return;
  await engine.check();
  if (record.container) {
    const current = () => inspect(engine,'container',record.container);
    const c = await current();
    if (!disposable(c,record) || !await unused(engine,c)) return;
    // A writable layer can contain a database even without a volume.
    if (await engine.call('container','diff',record.container)) return;
    if (!disposable(await current(),record)) return;
    await engine.check();
    await engine.call('container','rm',record.container);
    record.container = null;
    await save();
  }
  if (!record.image || !record.build || (record.source && record.source !== record.image)) return;
  const consumers = await engine.call('container','ls','-aq','--no-trunc','--filter','ancestor=' + record.image);
  if (consumers) return;
  const image = await inspect(engine,'image',record.image);
  if (image.Id !== record.image || image.Config?.Labels?.[buildLabel] !== record.id ||
      !Array.isArray(image.RepoTags) || image.RepoTags.length !== 1 || image.RepoTags[0] !== tag(record.id) ||
      !Array.isArray(image.RepoDigests) || image.RepoDigests.some(ref =>
        !ref.startsWith(name(record.id) + '@') || !imageId.test(ref.slice(name(record.id).length + 1)))) return;
  await engine.check();
  await engine.call('image','rm','--no-prune',record.image);
  record.image = null;
  await save();
}

function registry(folder, id) {
  const file = path.join(folder,id + '.json');
  return {
    async save(record) {
      const tmp = file + '.' + randomUUID();
      await fs.writeFile(tmp,JSON.stringify(record),{flag:'wx',mode:0o600});
      await fs.rename(tmp,file);
    },
    async read() {
      const stat = await fs.lstat(file);
      requireLocal(stat.isFile() && stat.size < 4096 && stat.nlink === 1);
      const r = JSON.parse(await fs.readFile(file,'utf8'));
      requireLocal(r.version === 1 && r.id === id && validPid(r.owner) &&
        ['running','closed'].includes(r.status) && typeof r.build === 'boolean' &&
        (r.source === null || (typeof r.source === 'string' && imageId.test(r.source))) &&
        (r.container === null || (typeof r.container === 'string' && containerId.test(r.container) && r.source)) &&
        (r.image === null || (r.build && typeof r.image === 'string' && imageId.test(r.image))));
      return r;
    },
    remove: () => fs.unlink(file)
  };
}

// Only the generated one-off name and optional private build tag are queried.
// Recovery never discovers candidates from Docker names or labels.
async function capture(engine, r, save) {
  await engine.check();
  let changed = false;
  if (!r.container) {
    const c = await inspect(engine,'container',name(r.id)).catch(() => null);
    if (c && owned(c,r.id)) {
      r.container = c.Id;
      r.source = c.Image;
      changed = true;
    }
  }
  if (r.build && !r.image) {
    const img = await inspect(engine,'image',tag(r.id)).catch(() => null);
    if (img && imageId.test(img.Id) && img.Config?.Labels?.[buildLabel] === r.id) {
      r.image = img.Id;
      changed = true;
    }
  }
  if (changed) await save();
}

function createTrials({ exec = execute, find = available, desktop = desktopDockerHost,
  env = process.env, ended = gone } = {}) {
  let folder;
  const connect = (docker, environment) => local(docker,environment,exec,desktop);

  async function open(base) {
    folder = path.join(base,'docker-trials');
    try {
      await fs.mkdir(folder,{recursive:true,mode:0o700});
      requireLocal((await fs.lstat(folder)).isDirectory());
      let engine;
      for (const file of await fs.readdir(folder)) {
        const id = file.slice(0,-5);
        if (!file.endsWith('.json') || !uuid.test(id)) continue;
        const entry = registry(folder,id);
        const r = await entry.read().catch(() => null);
        if (!r || !ended(r.owner) || (r.status === 'running' && !ended(r.child))) continue;
        if (!r.container && !r.image) continue;
        engine ||= await connect(await find('docker'),env);
        if (engine.key !== r.engine) continue;
        r.status = 'closed';
        const save = () => entry.save(r);
        await save();
        await clean(engine,r,save).catch(() => {});
        if (!r.container && !r.image) await entry.remove();
      }
    } catch { /* Docker offline or registry unavailable. Retry on a later launch. */ }
  }

  async function run(engine, compose) {
    requireLocal(folder && (await fs.lstat(folder)).isDirectory());
    const id = randomUUID();
    const entry = registry(folder,id);
    await engine.check();
    const config = JSON.parse((await compose(['config','--format','json'])).stdout);
    const service = config.services?.testes;
    requireLocal(service);
    const build = Boolean(service.build && !service.image && !service.build.tags?.length &&
      !service.build.outputs?.length && !service.build.cache_to?.length);
    const r = {version:1,id,engine:engine.key,owner:process.pid,child:null,status:'running',
      build,container:null,source:null,image:null};
    const save = () => entry.save(r);
    await save();
    const override = path.join(folder,id + '.compose.yaml');
    const options = [];
    if (build) {
      const testes = {image:tag(id),pull_policy:'build',build:{labels:{[buildLabel]:id}}};
      await fs.writeFile(override,JSON.stringify({services:{testes}}),{flag:'wx',mode:0o600});
      options.push('-f',override);
    }
    let timer, sampling = Promise.resolve(), finished = false;
    try {
      await engine.check();
      const job = compose(['run','--build','--name',name(id),'--label',trialLabel + '=' + id,'testes'],options);
      r.child = job.child?.pid || null;
      // Persist real IDs during long runs too. Never queue overlapping probes.
      sampling = save().catch(() => {});
      const sample = async () => {
        await capture(engine,r,save).catch(() => {});
        if (!finished && (!r.container || (build && !r.image))) schedule();
      };
      const schedule = () => {
        timer = setTimeout(() => { sampling = sampling.then(sample); },2000);
      };
      schedule();
      return await job;
    } finally {
      finished = true;
      clearTimeout(timer);
      if (build) await fs.unlink(override).catch(() => {});
      await sampling;
      try {
        await capture(engine,r,save);
        if (!r.child || ended(r.child)) {
          r.status = 'closed';
          await save();
          await clean(engine,r,save);
          if (!r.container && !r.image) await entry.remove();
        }
      } catch { /* Keep the receipt and the original test result. */ }
    }
  }
  return { local:connect, open, run };
}

module.exports = { dockerTrials:createTrials(), createTrials };
