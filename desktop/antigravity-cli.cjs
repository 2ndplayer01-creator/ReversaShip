const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {available,execute,JsonRpc} = require('./process.cjs');

// Keep the persisted routing ID for existing projects. It never selects a Google profile.
const antigravity = Object.freeze({id:'antigravity-personal', provider:'google', type:'ai', name:'Conta gerida pelo Antigravity'});
const incompatible = 'Cliente incompatível. Confira se o Antigravity CLI oferece agy acp --sandbox.';

function environment(source) {
  const allowed = new Set(['PATH','SYSTEMROOT','WINDIR','TEMP','TMP','TMPDIR','HOME','USERPROFILE',
    'LOCALAPPDATA','APPDATA','HOMEDRIVE','HOMEPATH','USER','USERNAME','LANG','XDG_RUNTIME_DIR',
    'DBUS_SESSION_BUS_ADDRESS','COMSPEC','PATHEXT']);
  return Object.fromEntries(Object.keys(source).filter(k=>allowed.has(k.toUpperCase())).map(k=>[k,source[k]]));
}

async function checkPermissions(home) {
  let value;
  try {
    const file = path.join(home,'.gemini','antigravity-cli','settings.json');
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.size > 1024*1024) throw Error();
    value = JSON.parse((await fs.readFile(file,'utf8')).replace(/^\uFEFF/,''));
  } catch (error) {
    if (error.code==='ENOENT') return;
    throw Error('Não foi possível conferir as permissões locais do Antigravity CLI.');
  }
  if (!value || typeof value!=='object' || Array.isArray(value)) throw Error('Configuração de permissões do Antigravity inválida.');
  if (value.permissions?.allow?.length || value.allowNonWorkspaceAccess ||
      (value.toolPermission!==undefined && value.toolPermission!=='request-review') ||
      (value.agentMode && value.agentMode!=='default')) {
    throw Error('Use o modo padrão sem permissões automáticas no Antigravity CLI.');
  }
}

async function discover({home=os.homedir(),source=process.env,find=available,run=execute,Rpc=JsonRpc}={}) {
  let bin;
  try {
    bin = await find(process.platform==='win32'?'agy.exe':'agy',[
      path.join(home,'.local','bin',process.platform==='win32'?'agy.exe':'agy')
    ]);
    if (!path.isAbsolute(bin)) throw Error();
  } catch { throw Error('Antigravity CLI ausente. Disponibilize o cliente oficial agy no PATH.'); }
  const options = {cwd:home,env:environment(source)};
  const probe = async args=>{
    const result = await run(bin,args,{...options,timeout:10000,windowsHide:true,maxBuffer:256*1024});
    if (result.killed || result.signal || (result.code!==undefined && result.code!==0)) throw Error(incompatible);
    return result;
  };
  const flags = new Set();
  try {
    // execFile rejects unsuccessful probes. agy also writes successful help to stderr.
    const {stdout,stderr} = await probe(['acp','--help']);
    for (const stream of [stdout,stderr]) {
      for (const line of (stream || '').split(/\r?\n/)) {
        const declaration = line.trimStart().replace(/^-\w,\s+/,'');
        for (const word of declaration.split(/\s+/)) {
          const flag = word.match(/^--([\w-]+)(?:=|$)/);
          if (!flag) break;
          flags.add(flag[1]);
        }
      }
    }
  }
  catch { throw Error(incompatible); }
  if (!flags.has('sandbox')) throw Error(incompatible);
  const args = ['acp','--sandbox'];
  if (flags.has('disable-telemetry')) args.push('--disable-telemetry');
  const verify = ()=>checkPermissions(home);
  await verify();
  return {verify,home,open:()=>new Rpc(bin,args,options)};
}

module.exports = {discover,environment,antigravity,incompatible};
