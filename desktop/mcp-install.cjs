'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {randomBytes} = require('node:crypto');

const FILENAME = 'mcp-local.json';
const PORT = 38760;
const MAX_PROFILE = 32 * 1024 * 1024;
const key = p => process.platform==='win32' ? p.toLowerCase() : p;
const validPath = v => typeof v==='string' && path.isAbsolute(v) && !/[\r\n\0]/.test(v);
const samePath = (a,b) => validPath(a) && validPath(b) && key(path.normalize(a))===key(path.normalize(b));

function defaultProfile(env=process.env) {
  if (validPath(env.REVERSASHIP_DATA_FOLDER)) return env.REVERSASHIP_DATA_FOLDER;
  const root = process.platform==='win32' ? env.APPDATA :
    validPath(env.XDG_CONFIG_HOME) ? env.XDG_CONFIG_HOME : path.join(os.homedir(),'.config');
  if (!validPath(root)) throw Error('Indique a pasta de dados do ReversaShip com --profile.');
  return path.join(root,'ReversaShip');
}

async function readInstalledMcp(profile) {
  const file = path.join(profile,FILENAME);
  const stat = await fs.lstat(file).catch(e=>{ if(e.code==='ENOENT')return null;throw e; });
  if (!stat) return null;
  if (!stat.isFile() || stat.nlink!==1 || stat.size>4096 ||
      process.platform!=='win32' && ((stat.mode&0o077)!==0 || stat.uid!==process.getuid())) {
    throw Error('A configuração MCP não é um arquivo privado comum deste usuário.');
  }
  let value;
  try { value=JSON.parse(await fs.readFile(file,'utf8')); }
  catch { throw Error('A configuração local do MCP está inválida.'); }
  if (value?.schema!==1 || !validPath(value.project) || typeof value.token!=='string' ||
      !/^[A-Za-z0-9_-]{43}$/.test(value.token) || !Number.isInteger(value.port) || value.port<1024 || value.port>65535) {
    throw Error('A configuração local do MCP está inválida.');
  }
  return value;
}

async function registeredProject(profile, folder) {
  if (!validPath(folder)) throw Error('Informe o caminho absoluto de um único projeto.');
  const selected = await fs.realpath(folder).catch(()=>null);
  if (!selected || !(await fs.stat(selected)).isDirectory()) throw Error('A pasta do projeto não existe neste computador.');
  const file = path.join(profile,'workspace.json');
  const stat = await fs.lstat(file).catch(()=>null);
  if (!stat?.isFile() || stat.size>MAX_PROFILE) throw Error('Abra e cadastre o projeto no ReversaShip antes da instalação.');
  let view;
  try { view=JSON.parse(await fs.readFile(file,'utf8')); }
  catch { throw Error('O cadastro local do ReversaShip não pôde ser lido.'); }
  const matches = Object.values(view.projects||{}).filter(p=>samePath(p?.folder,selected));
  if (matches.length!==1) throw Error('Escolha uma pasta única já cadastrada neste perfil do ReversaShip.');
  return selected;
}

function descriptor(profile) {
  return {name:'reversaship',transport:'stdio',command:process.execPath,args:[__filename,'connect','--profile',profile]};
}

async function installMcp({profile,project,confirmed,port=PORT}) {
  if (!validPath(profile)) throw Error('Informe a pasta de dados por caminho absoluto.');
  if (!Number.isInteger(port) || port<1024 || port>65535) throw Error('A porta deve estar entre 1024 e 65535.');
  if (!samePath(project,confirmed)) throw Error('Confirme com o proprietário o mesmo caminho passado em --project e --confirm-project.');
  const target=await registeredProject(profile,project);
  const prior=await readInstalledMcp(profile);
  if (prior) {
    if(!samePath(prior.project,target) || prior.port!==port) {
      throw Error('Já existe uma conexão para outra configuração. Não foi substituída.');
    }
    return {status:'ja_instalado',project:target,client:descriptor(profile)};
  }
  const file=path.join(profile,FILENAME);
  const config={schema:1,project:target,port,token:randomBytes(32).toString('base64url')};
  const encoded=JSON.stringify(config)+'\n';
  if (Buffer.byteLength(encoded)>4096) throw Error('O caminho do projeto é longo demais para a configuração MCP.');
  await fs.writeFile(file,encoded,{flag:'wx',mode:0o600});
  return {status:'instalado',project:target,client:descriptor(profile)};
}

async function disableMcp({profile,confirmed}) {
  if (!validPath(profile)) throw Error('Informe a pasta de dados por caminho absoluto.');
  const config=await readInstalledMcp(profile);
  if (!config) return {status:'ja_desligado'};
  if (!samePath(config.project,confirmed)) throw Error('Confirme o caminho exato do projeto conectado antes de desativar.');
  await fs.unlink(path.join(profile,FILENAME));
  return {status:'desligado_no_proximo_inicio',project:config.project};
}

async function bridge(profile) {
  if (!validPath(profile)) throw Error('Informe a pasta de dados por caminho absoluto.');
  const config=await readInstalledMcp(profile);
  if (!config) throw Error('O MCP não foi habilitado neste perfil do ReversaShip.');
  const {Client}=require('@modelcontextprotocol/sdk/client/index.js');
  const {StreamableHTTPClientTransport}=require('@modelcontextprotocol/sdk/client/streamableHttp.js');
  const {Server}=require('@modelcontextprotocol/sdk/server/index.js');
  const {StdioServerTransport}=require('@modelcontextprotocol/sdk/server/stdio.js');
  const {ListToolsRequestSchema,CallToolRequestSchema}=require('@modelcontextprotocol/sdk/types.js');
  const vp=require('../package.json').version;
  const client=new Client({name:'reversaship-local-link',version:vp});
  const opened=Promise.withResolvers();
  let transport;
  try {
    const url=new URL('http://127.0.0.1:'+config.port+'/mcp');
    transport=new StreamableHTTPClientTransport(url,{
      requestInit:{headers:{Authorization:'Bearer '+config.token}},
      fetch:async(endpoint,init)=>{
        const response=await fetch(endpoint,init);
        if(init.method==='GET')opened.resolve(response.ok &&
          response.headers.get('content-type')?.startsWith('text/event-stream'));
        return response;
      }
    });
    await client.connect(transport,{timeout:6000});
  } catch {
    await client.close().catch(()=>{});
    throw Error('Não encontrei o MCP local. Abra ou reinicie o ReversaShip normalmente e recarregue a conexão no cliente.');
  }
  const server=new Server({name:'reversaship',version:vp},{capabilities:{tools:{}}});
  server.setRequestHandler(ListToolsRequestSchema,req=>client.listTools(req.params));
  server.setRequestHandler(CallToolRequestSchema,(req,extra)=>client.callTool(req.params,undefined,{timeout:150000,signal:extra.signal}));
  if(client.getServerCapabilities()?.resources?.subscribe){
    let timeout;
    const ready=await Promise.race([opened.promise,new Promise(resolve=>{
      timeout=setTimeout(()=>resolve(false),6000);
    })]);
    clearTimeout(timeout);
    if(ready)bridgeResources(server,client);
  }
  // StdioServerTransport listens to data and error, not EOF. An open GET
  // otherwise keeps the bridge alive when the observing client goes away.
  const end=()=>{void server.close().catch(()=>{});};
  server.onclose=()=>{
    process.stdin.off('end',end);
    void transport.terminateSession().catch(()=>{}).finally(()=>client.close().catch(()=>{}));
  };
  process.stdin.once('end',end);
  await server.connect(new StdioServerTransport());
}

function bridgeResources(server,client) {
  const {ListResourcesRequestSchema,ReadResourceRequestSchema,SubscribeRequestSchema,
    UnsubscribeRequestSchema,ResourceUpdatedNotificationSchema,McpError}=require('@modelcontextprotocol/sdk/types.js');
  const subscriptions=new Map();
  server.registerCapabilities({resources:{subscribe:true}});
  function forward(schema,perform) {
    server.setRequestHandler(schema,async({params},{signal})=>{
      try { return await perform(params,{timeout:6000,signal}); }
      catch { throw new McpError(-32002,'Recurso indisponível.'); }
    });
  }
  forward(ListResourcesRequestSchema,(params,opts)=>client.listResources(params,opts));
  forward(ReadResourceRequestSchema,({uri},opts)=>client.readResource({uri},opts));
  forward(UnsubscribeRequestSchema,({uri},opts)=>{
    subscriptions.delete(uri);
    return client.unsubscribeResource({uri},opts);
  });
  forward(SubscribeRequestSchema,async({uri},opts)=>{
    const sub=subscriptions.get(uri)??{pending:[],seen:new Set()};
    subscriptions.set(uri,sub);
    try {
      await client.subscribeResource({uri},opts);
      if(subscriptions.get(uri)!==sub||opts.signal.aborted)throw Error();
      sub.ready=true;
      for(const event of sub.pending.splice(0))deliver(event);
      return {};
    } catch(error) {
      if(subscriptions.get(uri)===sub)subscriptions.delete(uri);
      throw error;
    }
  });
  function deliver({uri,_meta}) {
    const sub=subscriptions.get(uri);
    const version=_meta?.['reversaship/versao'],kind=_meta?.['reversaship/evento'];
    if(!sub || !['pergunta','concluida','falhou','interrompida'].includes(kind) ||
        typeof version!=='string'||!/^[0-9a-f]{64}$/.test(version)||sub.seen.has(version))return;
    const event={uri,_meta:{'reversaship/evento':kind,'reversaship/versao':version}};
    if(!sub.ready){
      if(sub.pending.length>=64)sub.pending.shift();
      sub.pending.push(event);
      return;
    }
    sub.seen.add(version);
    if(sub.seen.size>64)sub.seen.delete(sub.seen.values().next().value);
    void server.sendResourceUpdated(event).catch(()=>{});
  }
  client.setNotificationHandler(ResourceUpdatedNotificationSchema,({params})=>deliver(params));
}

function parse(args) {
  const [command,...rest]=args;
  if (!['install','disable','connect'].includes(command) || rest.length%2) throw Error('Use install, disable ou connect.');
  const allowed = ({install:['--profile','--project','--confirm-project','--port'],
    disable:['--profile','--confirm-project'],connect:['--profile']})[command];
  const entries=new Map();
  for(let i=0;i<rest.length;i+=2){
    if(!allowed.includes(rest[i])||entries.has(rest[i])||!rest[i+1]) throw Error('Opção ausente ou não reconhecida.');
    entries.set(rest[i],rest[i+1]);
  }
  const where=entries.get('--profile')??defaultProfile();
  const base={profile:where,project:entries.get('--project'),confirmed:entries.get('--confirm-project')};
  if(entries.has('--port')) base.port=Number(entries.get('--port'));
  return {command,base};
}

async function cli() {
  const {command,base}=parse(process.argv.slice(2));
  if(command==='connect') return bridge(base.profile);
  const result=await (command==='install'?installMcp(base):disableMcp(base));
  console.log(JSON.stringify(result));
}

if(require.main===module) cli().catch(error=>{console.error(error?.code
  ? 'Não foi possível ler ou alterar a configuração local do MCP ('+error.code+').' : error.message);process.exitCode=1;});
module.exports={installMcp,disableMcp,readInstalledMcp,defaultProfile};
