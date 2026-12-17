const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { profileEnvironment } = require('../codex-profile.cjs');
const { JsonRpc } = require('../process.cjs');
const { TurnMessages } = require('./turn-messages.cjs');
const { version } = require('../../package.json');

async function isolatedTurn({ workspace, binary, account, model, input, signal, instructions, schema, client, effort, serviceTier, timeout }) {
  if (!input || signal?.aborted) return null;
  const cwd = await fs.mkdtemp(path.join(os.tmpdir(), 'rs-interprete-'));
  let rpc, timer, cancel;
  try {
    const env = await profileEnvironment(workspace, account);
    for (const key of Object.keys(env)) {
      if (/^(?:OPENAI_API_KEY|CODEX_ACCESS_TOKEN|GH_|GITHUB_|SSH_|DOCKER_|DATABASE_URL)/i.test(key)) delete env[key];
    }
    const args = ['--disable', 'shell_tool', '--disable', 'apps', '--disable', 'plugins', '--disable', 'multi_agent',
      '-c', 'web_search="disabled"', '-c', 'mcp_servers={}', '-c', 'hooks={}',
      '-c', 'project_doc_max_bytes=0', 'app-server', '--listen', 'stdio://'];
    rpc = new JsonRpc(binary, args, { cwd, env });
    const stopped = new Promise(resolve => {
      cancel = () => { rpc.close(); resolve(null); };
      signal?.addEventListener('abort', cancel, { once: true });
      if (timeout) timer = setTimeout(cancel, timeout);
    });
    const run = async () => {
      if (signal?.aborted) return null;
      rpc.onRequest = () => { cancel(); throw Error('Esta consulta não usa ferramentas.'); };
      await rpc.call('initialize', { clientInfo: { name: client, version }, capabilities: { experimentalApi: true } });
      rpc.send({ method: 'initialized' });
      const identity = (await rpc.call('account/read', { refreshToken: false }))?.account;
      if (identity?.type !== 'chatgpt' || account?.identity && account.identity !== (identity.email || identity.name)) return null;
      const speed = serviceTier ? {serviceTier} : {};
      const { thread, serviceTier:actual } = await rpc.call('thread/start', {
        ...speed,
        cwd, model, ephemeral: true, environments: [], selectedCapabilityRoots: [], runtimeWorkspaceRoots: [],
        sandbox: 'read-only', approvalPolicy: 'never', dynamicTools: [], allowProviderModelFallback:false,
        baseInstructions: instructions,
        developerInstructions:'Use apenas os dados fornecidos na consulta atual. Não acrescente regras de outros projetos, preferências gerais ou exemplos de outros assuntos. Se o contexto não for suficiente, explicite a dúvida em vez de preencher a lacuna.'
      });
      if (serviceTier && actual !== undefined && (actual || 'default') !== serviceTier) return null;
      const messages=new TurnMessages();
      const final = new Promise(resolve => {
        rpc.onClose = () => resolve(null);
        rpc.onEvent = (method, event) => {
          if (event.threadId !== thread.id) return;
          if (method === 'item/started' && !['userMessage','agentMessage','reasoning'].includes(event.item?.type)) return cancel();
          if (method === 'item/completed') messages.add(event.item);
          if (method === 'turn/completed') resolve(event.turn?.status==='completed' ? messages.finish(event.turn).text : null);
        };
      });
      await rpc.call('turn/start', { threadId: thread.id, input: [{ type: 'text', text: JSON.stringify(input) }], outputSchema: schema, ...speed, ...(effort ? { effort } : {}) });
      const raw = await final;
      return raw ? JSON.parse(raw) : null;
    };
    return await Promise.race([run(), stopped]);
  } finally {
    clearTimeout(timer);
    if (cancel) signal?.removeEventListener('abort', cancel);
    if (rpc && !rpc.closed) {
      const closed = new Promise(resolve => rpc.child.once('close', resolve));
      rpc.close();
      await Promise.race([closed, new Promise(resolve => setTimeout(resolve, 1500).unref())]);
    }
    await fs.rmdir(cwd).catch(() => {});
  }
}

module.exports = { isolatedTurn };
