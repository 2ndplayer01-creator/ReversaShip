'use strict';
// Loaded before the parent exits, including when its AppImage mount disappears.
const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const { createHash } = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');
const path = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');

function run(file,args,env,installer=false,plan) {
  return new Promise((resolve,reject)=>{
    let timer, deadline;
    function finish(error) {
      clearInterval(timer);
      clearTimeout(deadline);
      if (error) reject(error);
      else resolve();
    }
    if (!installer) env={...env,REVERSASHIP_UPDATE_STAGE:path.basename(plan.dir)};
    const child = spawn(file,args,{env,detached:true,windowsHide:true,stdio:'ignore',cwd:path.dirname(file)});
    child.once('error',finish);
    child.once('exit',code=>finish(installer && code===0 ? null : Error('Falha ao executar o pacote.')));
    if (!installer) child.once('spawn',()=>{
      child.unref();
      const name=env.REVERSASHIP_UPDATE_FAILED?'restaurado':'pronto';
      timer=setInterval(async ()=>{
        const version=await fs.readFile(path.join(plan.dir,name),'utf8').catch(()=>null);
        if (version && (name==='restaurado' || version===plan.version)) finish();
      },250);
      // A slow but still live instance may have work in progress. Never replace it.
      deadline=setTimeout(()=>finish(Object.assign(Error('Reabertura sem confirmação.'),{live:true})),90000);
    });
  });
}

function environment() {
  const env={...process.env};
  for (const name of ['ELECTRON_RUN_AS_NODE','APPIMAGE','APPDIR','ARGV0','OWD','REVERSASHIP_UPDATE_FAILED'])
    delete env[name];
  if (process.env.APPDIR) {
    for (const key of ['PATH','LD_LIBRARY_PATH','XDG_DATA_DIRS']) {
      if (env[key]) env[key]=env[key].split(':').filter(p=>!p.startsWith(process.env.APPDIR+'/')).join(':');
    }
  }
  return env;
}

async function verify(plan) {
  const original = await fs.lstat(plan.target);
  if (!original.isFile() || original.ino!==plan.ino || original.dev!==plan.dev ||
      original.mode!==plan.mode || original.nlink!==1 || await fs.realpath(plan.target)!==plan.target)
    throw Error('O aplicativo mudou.');
  const pkg=await fs.lstat(plan.file);
  if (!pkg.isFile() || pkg.nlink!==1 || await fs.realpath(plan.file)!==plan.file ||
      !plan.win && ((pkg.mode & 0o7777)!==(original.mode & 0o7777) || pkg.uid!==original.uid))
    throw Error('O pacote ou suas permissões mudaram.');
  const hash=createHash('sha256');
  for await (const chunk of createReadStream(plan.file)) hash.update(chunk);
  if (hash.digest('hex')!==plan.hash) throw Error('O SHA-256 do pacote mudou.');
}

async function replace(plan,execute=run) {
  const {dir,file,target,win} = plan;
  const backup = path.join(dir,'anterior');
  const folder = path.dirname(target);
  const env = environment();
  let changed=false;
  try {
    if (win) {
      await fs.cp(folder,backup,{recursive:true,errorOnExist:true,force:false,filter:async source=>{
        const stat = await fs.lstat(source);
        if (!stat.isFile() && !stat.isDirectory()) throw Error('A instalação contém um atalho.');
        return true;
      }});
      await verify(plan);
      changed=true;
      // Silent NSIS does not launch the app without --force-run. We own the restart.
      await execute(file,['/S','--updated'],env,true);
      const info=JSON.parse(await fs.readFile(path.join(folder,'resources','app','package.json'),'utf8'));
      if (info.version!==plan.version) throw Error('Versão instalada incorreta.');
    } else {
      await verify(plan);
      try { await fs.link(target,backup); }
      catch (error) {
        if (!['EPERM','ENOTSUP','EOPNOTSUPP'].includes(error.code)) throw error;
        await fs.copyFile(target,backup,fs.constants.COPYFILE_EXCL);
        await fs.chmod(backup,plan.mode & 0o777);
      }
      await fs.rename(file,target);
      changed=true;
    }
    await execute(target,[],env,false,plan);
  } catch (error) {
    if (error.live) throw error;
    if (changed) {
      if (win) {
        try { await fs.rename(folder,path.join(dir,'incompleta')); }
        catch (move) { if (move.code!=='ENOENT') throw move; }
        await fs.rename(backup,folder);
      } else await fs.rename(backup,target);
    }
    await execute(target,[],{...env,REVERSASHIP_UPDATE_FAILED:
      error.code==='ENOSPC'?'space':error.message.includes('SHA-256')?'hash':'install'},false,plan);
    return false;
  }
  return true;
}

function report(plan) {
  const message='Não foi possível confirmar a atualização ou reabertura do ReversaShip. Confira os arquivos em '+plan.dir;
  if (plan.win) spawnSync(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),
    ['-NoProfile','-Command','Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show($env:RS_ERROR)'],
    {windowsHide:true,env:{...environment(),RS_ERROR:message}});
  else {
    const result=spawnSync('/usr/bin/zenity',['--error','--no-markup','--text',message],{env:environment()});
    if (result.status!==0 && spawnSync('/usr/bin/xmessage',[message],{env:environment()}).status!==0)
      spawnSync('/usr/bin/notify-send',['ReversaShip',message],{env:environment()});
  }
}

async function work(plan) {
  try {
    const parent=plan.win ? path.dirname(path.dirname(plan.target)) : path.dirname(plan.target);
    if (path.dirname(plan.dir)!==parent || !/^\.rs-update-[a-zA-Z0-9]{6}$/.test(path.basename(plan.dir)) ||
        await fs.realpath(plan.dir)!==plan.dir) throw Error('Pasta de atualização inválida.');
    for (;;) {
      try { process.kill(plan.parent,0); }
      catch (error) { if (error.code==='ESRCH') break; throw error; }
      await sleep(200);
    }
    await replace(plan);
    if (await fs.realpath(plan.dir)!==plan.dir) throw Error('Pasta de atualização alterada.');
    if (plan.win && process.platform==='win32') {
      // The helper itself is locked until exit. Only remove our generated staging directory.
      const ps=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
      const cleanup=spawn(ps,['-NoProfile','-Command',
        'Wait-Process -Id '+process.pid+' -ErrorAction SilentlyContinue; '+
        '$dir=Get-Item -Force -LiteralPath $env:RS_STAGE -ErrorAction Stop; '+
        'if (!$dir.LinkType -and $dir.FullName -eq $env:RS_STAGE) { Remove-Item -LiteralPath $dir.FullName -Recurse -Force }'],
        {cwd:path.dirname(plan.dir),detached:true,windowsHide:true,stdio:'ignore',env:{...environment(),RS_STAGE:plan.dir}});
      cleanup.on('error',()=>{});
      cleanup.unref();
    } else await fs.rm(plan.dir,{recursive:true,force:true});
  } catch { report(plan); }
}

if (require.main===module && process.send) {
  process.once('message',work);
  process.send('ready');
}
module.exports={replace};
