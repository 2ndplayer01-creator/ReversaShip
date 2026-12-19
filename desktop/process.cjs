const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { createInterface } = require('node:readline');
const { access, realpath } = require('node:fs/promises');
const path = require('node:path');

const execute = promisify(execFile);
const isWindows = process.platform === 'win32';
const desktopDockerHost = isWindows ? 'npipe:////./pipe/dockerDesktopLinuxEngine' : null;
const tracked = new Set();

function spawnTracked(command, args, options = {}) {
  const child = spawn(command, args, { windowsHide: true, ...options });
  tracked.add(child);
  child.once('close', () => tracked.delete(child));
  return child;
}

function shutdownProcesses() {
  for (const child of tracked) child.kill();
}

async function available(command, fallbacks = []) {
  if (path.isAbsolute(command)) {
    await access(command);
    return command;
  }
  try {
    const { stdout } = await execute(isWindows ? 'where.exe' : 'which', [command], { windowsHide: true });
    const found = stdout.split(/\r?\n/).find(Boolean);
    if (found) return found.trim();
  } catch {}
  for (const candidate of fallbacks.filter(Boolean)) {
    try {
      await access(candidate);
      return candidate;
    } catch {}
  }
  throw Error('Ferramenta indisponível no computador: ' + command + '.');
}

async function registeredPython(env) {
  const reg = path.join(env.SystemRoot, 'System32', 'reg.exe');
  const { stdout } = await execute(reg, ['query', 'HKCU\\Software\\Python\\PythonCore', '/s', '/v', 'ExecutablePath'],
    { windowsHide: true, timeout: 3000 });
  return stdout.split(/\r?\n/).flatMap(line => {
    const match = line.match(/^\s*ExecutablePath\s+REG_SZ\s+(.+?\\python\.exe)\s*$/i);
    return match ? [match[1]] : [];
  });
}

// Windows execution aliases may be visible to the workspace but fail when started.
// Preserve custom interpreters and let the Reversa skill handle missing/ambiguous runtimes.
async function prepareWindowsPython(env, registered = registeredPython) {
  if (!isWindows || !env.LOCALAPPDATA || env.VIRTUAL_ENV || env.CONDA_PREFIX || env.PYTHONHOME) return;
  const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH');
  if (!key || !env[key]) return;
  const parts = env[key].split(';');
  const aliases = path.join(env.LOCALAPPDATA, 'Microsoft', 'WindowsApps');
  const at = parts.findIndex(dir => dir && path.relative(aliases, dir.replaceAll('"', '')) === '');
  if (at < 0) return;
  try {
    await access(path.join(aliases, 'python.exe'));
    const paths = [...new Set(await registered(env))];
    if (paths.length !== 1 || !path.isAbsolute(paths[0]) || paths[0].includes(';')) return;
    const exe = await realpath(paths[0]);
    const relative = path.relative(env.LOCALAPPDATA, exe);
    if (!/^Python\\pythoncore-3\.\d+-(?:32|64|arm64)\\python\.exe$/i.test(relative) ||
        path.relative(paths[0], exe) !== '') return;
    for (const entry of parts.slice(0, at)) {
      const dir = entry.replaceAll('"', '');
      if (!path.isAbsolute(dir) || dir.startsWith('\\\\')) continue;
      try { await access(path.join(dir, 'python.exe')); return; } catch { /* Try the next PATH entry. */ }
    }
    parts.splice(at, 0, path.dirname(exe));
    env[key] = parts.join(';');
    if (!Object.keys(env).some(k => k.toUpperCase() === 'PYTHONUTF8')) env.PYTHONUTF8 = '1';
  } catch { /* The optional scorer has a native manual mode. */ }
}

class JsonRpc {
  constructor(command, args, options = {}) {
    this.child = spawnTracked(command, args, { ...options, stdio: ['pipe', 'pipe', 'pipe'] });
    this.id = 0;
    this.pending = new Map();
    this.closed = false;
    this.onEvent = () => {};
    this.onRequest = () => { throw Error('Solicitação indisponível neste cliente.'); };
    this.onClose = () => {};
    this.child.stderr.resume();
    this.child.stdin.on('error', error => this.fail(error));
    this.child.on('error', error => this.fail(error));
    this.child.on('close', code => this.fail(Error('O executor encerrou a conexão' + (code == null ? '.' : ' (' + code + ').'))));
    createInterface({ input: this.child.stdout }).on('line', line => this.accept(line));
  }

  send(message) {
    if (this.closed) throw Error('A conexão com o executor está encerrada.');
    this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
  }

  call(method, params = {}, timeout = 25000) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(Error('O executor demorou para responder a ' + method + '.'));
      }, timeout);
      this.pending.set(id, { resolve, reject, timer });
      try { this.send({ id, method, params }); }
      catch (error) { this.pending.delete(id); clearTimeout(timer); reject(error); }
    });
  }

  accept(line) {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    if (message.method) {
      if (message.id === undefined) {
        Promise.resolve().then(() => this.onEvent(message.method, message.params || {})).catch(() => {});
      } else {
        Promise.resolve().then(() => this.onRequest(message.method, message.params || {}))
          .then(result => { if (!this.closed) this.send({ id: message.id, result }); },
                error => { if (!this.closed) this.send({ id: message.id, error: { code: -32603, message: error.message } }); });
      }
      return;
    }
    const entry = this.pending.get(message.id);
    if (!entry) return;
    this.pending.delete(message.id);
    clearTimeout(entry.timer);
    if (message.error) entry.reject(Object.assign(Error(message.error.message), { remote: message.error }));
    else entry.resolve(message.result);
  }

  fail(error) {
    if (this.closed) return;
    this.closed = true;
    if (!this.closing && this.child.pid) error.executorDisconnected = true;
    for (const entry of this.pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(error);
    }
    this.pending.clear();
    this.onClose(error);
  }

  close() {
    this.closing = true;
    if (!this.closed) this.child.kill();
  }
}

module.exports = { execute, available, JsonRpc, spawnTracked, shutdownProcesses, desktopDockerHost, prepareWindowsPython };
