const path = require('node:path');
const fs = require('node:fs/promises');

const valid = id => typeof id === 'string' && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id);
const loginNeeded = 'Entre com o ChatGPT no perfil local desta conta. Em Contas conectadas, use Entrar com ChatGPT.';

function cleanEnvironment() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(OPENAI_API_KEY|CODEX_ACCESS_TOKEN|CODEX_API_KEY|CODEX_THREAD_ID|CODEX_SQLITE_HOME|CODEX_INTERNAL_ORIGINATOR_OVERRIDE)$/i.test(key)) delete env[key];
  }
  return env;
}

// Never reuse the Desktop home for execution, the model picker or an assistant.
async function profileEnvironment(workspace, account) {
  const id = account?.profileId;
  if (!valid(id) || !workspace || !path.isAbsolute(workspace)) throw Error(loginNeeded);
  const base = await fs.realpath(workspace);
  const home = path.join(base, 'codex', id);
  for (const dir of [path.dirname(home), home]) {
    await fs.mkdir(dir, { recursive:true });
    if ((await fs.lstat(dir)).isSymbolicLink() || path.relative(base, await fs.realpath(dir)) !== path.relative(base, dir)) {
      throw Error('O caminho do perfil do ReversaShip não pôde ser confirmado.');
    }
  }
  const env = cleanEnvironment();
  for (const key of Object.keys(env)) if (/^CODEX_HOME$/i.test(key)) delete env[key];
  return { ...env, CODEX_HOME:home };
}

module.exports = { profileEnvironment, cleanEnvironment, loginNeeded, valid };
