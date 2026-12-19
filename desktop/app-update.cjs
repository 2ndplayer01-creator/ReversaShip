'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawn } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');
const repo = '2ndplayer01-creator/ReversaShip';
const releases = 'https://github.com/' + repo + '/releases/';
const latest = 'https://api.github.com/repos/' + repo + '/releases/latest';

function version(tag) {
  const match = /^v?(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/.exec(tag);
  return match && match.slice(1).map(Number);
}

function offer(data, current, platform, arch) {
  if (arch !== 'x64' || !['win32','linux'].includes(platform) ||
      data?.draft !== false || data.prerelease !== false) return;
  const next = version(data.tag_name), old = version(current);
  if (!next || !old || !(next.map((n,i)=>n-old[i]).find(Boolean)>0)) return;
  const number = next.join('.');
  const names = platform === 'win32' ? [' ','.','-'].map(s=>['ReversaShip','Setup',number+'.exe'].join(s))
    : ['ReversaShip-'+number+'-linux-x64.AppImage'];
  const result = { version:number, notes:releases+'tag/'+data.tag_name };
  const assets = Array.isArray(data.assets) ? data.assets : [];
  function asset(options) {
    const found = assets.filter(a=>options.includes(a?.name));
    if (found.length !== 1) return;
    const [a] = found;
    const url = releases+'download/'+data.tag_name+'/'+encodeURIComponent(a.name);
    if (a.state==='uploaded' && Number.isSafeInteger(a.size) && a.size>0 &&
        a.browser_download_url===url) return {name:a.name,size:a.size,url,digest:a.digest};
  }
  result.pkg = asset(names);
  if (!result.pkg) result.error = 'Pacote oficial x64 ausente ou inválido para este sistema.';
  else {
    result.manifest = asset([result.pkg.name+'.sha256']) || asset(['SHA256SUMS','SHA256SUMS.txt']);
    if (!result.manifest || result.manifest.size>65536) result.error = 'Manifesto SHA-256 ausente ou inválido.';
  }
  return result;
}

async function download(asset, request, file) {
  const response = await request(asset.url,{signal:AbortSignal.timeout(600000),redirect:'follow'});
  if (response.status!==200 || !response.body ||
      response.url && !['https://github.com','https://release-assets.githubusercontent.com',
        'https://objects.githubusercontent.com'].includes(new URL(response.url).origin))
    throw Error('O GitHub não entregou o arquivo oficial.');
  const hash = createHash('sha256'), chunks = [];
  let size = 0;
  const output = file && await fs.open(file,'wx',0o600);
  try {
    for await (const chunk of response.body) {
      size += chunk.length;
      if (size>asset.size) throw Error('Tamanho do download incorreto.');
      hash.update(chunk);
      if (output) await output.writeFile(chunk);
      else chunks.push(chunk);
    }
    if (output) await output.sync();
  } finally { await output?.close(); }
  if (size!==asset.size) throw Error('Download incompleto. Tente novamente.');
  const hex = hash.digest('hex');
  if (asset.digest && asset.digest!=='sha256:'+hex) throw Error('SHA-256 divergente do GitHub.');
  return file ? hex : Buffer.concat(chunks).toString('utf8');
}

function checksum(text, manifest, name) {
  const hashes = [];
  if (manifest===name+'.sha256' && /^[a-f0-9]{64}$/i.test(text.trim())) return text.trim().toLowerCase();
  for (const line of text.split(/\r?\n/)) {
    const m = /^([a-f0-9]{64})\s+\*?(.+)$/i.exec(line);
    if (m && m[2]===name) hashes.push(m[1].toLowerCase());
  }
  if (hashes.length!==1) throw Error('SHA-256 ausente ou ambíguo para o pacote.');
  return hashes[0];
}

async function space(folder, bytes) {
  const disk = await fs.statfs(folder);
  if (disk.bavail*disk.bsize<bytes+32*1024*1024) throw Error('Espaço insuficiente para atualizar com segurança.');
}

async function appImage(file) {
  const input=await fs.open(file,'r');
  const header=Buffer.alloc(20);
  try { await input.read(header,0,20,0); } finally { await input.close(); }
  if (header.subarray(0,5).toString('hex')!=='7f454c4602' ||
      header.subarray(8,11).toString('hex')!=='414902' || header.readUInt16LE(18)!==62)
    throw Error('O arquivo não é um AppImage x64 válido.');
}

function checkInstallFolder({target,profile,projects}) {
  const folder=path.dirname(target);
  if (path.basename(target)!=='ReversaShip.exe' || path.basename(folder).toLowerCase()!=='reversaship' ||
      [profile,...projects()].some(p=>p && (inside(folder,p) || inside(p,folder))))
    throw Error('A pasta do aplicativo precisa estar separada do perfil e dos projetos.');
}

async function prepare(options, release, request) {
  const {platform,target,uid=process.getuid?.()}=options;
  const win = platform==='win32';
  const folder = path.dirname(target);
  const stat = await fs.lstat(target);
  if (!path.isAbsolute(target) || !stat.isFile() || stat.nlink!==1 || await fs.realpath(target)!==target)
    throw Error('O aplicativo precisa estar em um arquivo local sem atalhos.');
  await fs.access(folder,fs.constants.W_OK);
  let runtime = process.execPath;
  if (win) {
    checkInstallFolder(options);
    await space(path.dirname(folder),release.pkg.size*6 + stat.size);
  } else {
    await appImage(target);
    await fs.access(target,fs.constants.W_OK | fs.constants.X_OK);
    if (stat.uid!==uid || (stat.mode & 0o7000) || !(stat.mode & 0o200))
      throw Error('Sem permissão para substituir este AppImage.');
    await space(folder,release.pkg.size+stat.size);
  }
  const dir = await fs.mkdtemp(path.join(win ? path.dirname(folder) : folder,'.rs-update-'));
  try {
    const file = path.join(dir,win?'setup.exe':'new.AppImage');
    const {pkg,manifest} = release;
    const hash = checksum(await download(manifest,request),manifest.name,pkg.name);
    if (await download(pkg,request,file)!==hash) throw Error('SHA-256 incorreto. Pacote descartado.');
    if (win) {
      // An independent runtime leaves the installed executable and DLLs unlocked for NSIS.
      runtime = path.join(dir,'assistente.exe');
      for (const item of await fs.readdir(folder,{withFileTypes:true})) {
        if (item.isFile() && /\.(dll|dat|bin|pak)$/i.test(item.name))
          await fs.copyFile(path.join(folder,item.name),path.join(dir,item.name));
      }
      await fs.copyFile(target,runtime);
    } else {
      await appImage(file);
      await fs.chmod(file,stat.mode & 0o777);
    }
    return {dir,file,hash,target,runtime,win,ino:stat.ino,dev:stat.dev,mode:stat.mode,version:release.version};
  } catch (error) { await cleanup(dir); throw error; }
}

function inside(parent, child) {
  const rel = path.relative(parent,child);
  return !path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep);
}
const cleanup = dir=>fs.rm(dir,{recursive:true,force:true}).catch(()=>{});

function assistant(plan) {
  return new Promise((resolve,reject)=>{
    const child = spawn(plan.runtime,[path.join(__dirname,'update-worker.cjs')],{
      env:{...process.env,ELECTRON_RUN_AS_NODE:'1'},cwd:plan.dir,windowsHide:true,
      detached:true,stdio:['ignore','ignore','ignore','ipc']
    });
    const timeout = setTimeout(()=>{child.kill();fail();},20000);
    function fail() {
      clearTimeout(timeout);
      reject(Error('Não foi possível abrir o assistente de atualização.'));
    }
    child.on('error',fail);
    child.once('exit',fail);
    child.once('message',()=>{
      clearTimeout(timeout);
      resolve({
        cancel:()=>{ if (child.connected) child.disconnect(); },
        start:()=>{
          if (!child.connected) throw Error('O assistente foi encerrado.');
          child.send({...plan,parent:process.pid});
          child.disconnect();
          child.unref();
        }
      });
    });
  });
}

function registerAppUpdate(handle, options) {
  const {platform,arch,current,target,busy,notify,quit,open,flush,
    request=fetch,stage=prepare,launch=assistant,wait=()=>sleep(1500)} = options;
  let check, release, installing=false, message='';
  handle('app-update-check',async ()=>{
    if (arch!=='x64' || !['linux','win32'].includes(platform)) return;
    check ??= request(latest,{redirect:'error',signal:AbortSignal.timeout(15000)}).then(async response=>{
      if (response.ok) release = offer(await response.json(),current,platform,arch);
    }).catch(()=>{check=null;});
    await check;
    if (release) return {version:release.version,error:release.error,installing,message};
  });
  handle('app-update-notes',()=>release && open(release.notes));
  handle('app-update-install',async input=>{
    if (!release || release.error || input?.version!==release.version || input.confirmed!==true || installing)
      throw Error('Confira a versão e escolha Atualizar.');
    if (!target) throw Error('Abra o AppImage em uma pasta gravável para atualizar.');
    installing=true;
    let plan, helper;
    function status(text) {
      message=text;
      notify({kind:'app-update',message});
    }
    async function idle() {
      if (busy()) status('A atualização vai aguardar a conclusão das tarefas.');
      while (busy()) await wait();
    }
    try {
      await idle();
      status('Baixando e conferindo o pacote…');
      plan=await stage(options,release,request);
      await idle();
      helper=await launch(plan);
      do { await idle(); await flush(); } while (busy());
      if (plan.win) checkInstallFolder(options);
      // No event-loop turn between the last activity check and shutdown.
      helper.start();
      quit();
    } catch (error) {
      helper?.cancel();
      if (plan) await cleanup(plan.dir);
      installing=false;
      message=error.code==='ENOSPC'?'Espaço insuficiente para atualizar.':
        ['EPERM','EROFS','EACCES'].includes(error.code)?'Sem permissão para atualizar nesta pasta.':
        error.code || error.name!=='Error'?'Falha ao preparar a atualização. Confira a conexão e a pasta.':error.message;
      notify({kind:'app-update',message,failed:true});
      throw Error(message);
    }
  });
}

async function confirmLaunch(target,stage,current,failed) {
  if (!target || !/^\.rs-update-[a-zA-Z0-9]{6}$/.test(stage)) return;
  const folder=path.dirname(target);
  const dir=path.join(process.platform==='win32'?path.dirname(folder):folder,stage);
  if (await fs.realpath(dir)!==dir) return;
  await fs.writeFile(path.join(dir,failed?'restaurado':'pronto'),current,{flag:'wx'});
}

module.exports={registerAppUpdate,offer,prepare,checksum,confirmLaunch};
