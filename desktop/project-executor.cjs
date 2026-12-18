'use strict';
const {createHash}=require('node:crypto');
const {shellQuote}=require('./projects.cjs');
const valid=hash=>typeof hash==='string'&&/^[a-f0-9]{64}$/.test(hash);
const message='Confira o SHA-256 do executor da pasta em Preparar deploy → Revisar deploy.';

// A recipe can name a hash, but cannot supply the independent approval on this PC.
function binding(project,plan,server){
  if(!valid(plan.executorSha256)||!server)throw Error(message);
  return createHash('sha256').update(JSON.stringify([1,project.key,project.folder,project.production,
    server,plan.project,plan.environment,plan.adapter,plan.executorSha256])).digest('hex');
}

// The private directory is outside the working tree. Read the pinned regular file once.
// Neither the repository nor the remote PATH selects a program.
function command(folder,hash){
  if(!valid(hash)||typeof folder!=='string'||!/^\/[^/]/.test(folder)||
      folder.split('/').slice(1).some(v=>!v||v==='.'||v==='..'||/[\x00-\x1f\x7f]/.test(v)))throw Error(message);
  const loader=[
    'import os,stat,hashlib,sys,json',
    'from pathlib import Path',
    'def need(ok):',
    ' if not ok: raise SystemExit(78)',
    'root=Path(sys.argv[1]); pin=sys.argv[2]',
    'need(os.getuid()==os.geteuid()!=0 and root.resolve(strict=True)==root)',
    'private=root/".git"/"reversaship-ops"',
    'for path in (root,root/".git",private):',
    ' info=path.lstat()',
    ' need(stat.S_ISDIR(info.st_mode) and info.st_uid==os.getuid() and not info.st_mode & 0o022)',
    'os.chdir(private); need(Path.cwd()==private)',
    'entry="v1-"+pin+".py"',
    'with os.fdopen(os.open(entry,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK),"rb") as stream:',
    ' info=os.fstat(stream.fileno())',
    ' need(stat.S_ISREG(info.st_mode) and info.st_uid==os.getuid() and info.st_nlink==1 and not info.st_mode & 0o022)',
    ' code=stream.read(131073)',
    'need(len(code)<=131072 and hashlib.sha256(code).hexdigest()==pin)',
    'sys.argv=[entry,"v1"]',
    'exec(compile(code,entry,"exec"),{"__name__":"__main__","__file__":str(private/entry)})'
  ].join('\n');
  return '/usr/bin/python3 -IBS -c '+shellQuote(loader)+' '+shellQuote(folder)+' '+hash;
}
module.exports={binding,command,valid,message};
