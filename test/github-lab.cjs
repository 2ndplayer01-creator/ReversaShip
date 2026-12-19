'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execute } = require('../desktop/process.cjs');

const account = { type:'github', id:'lab', host:'github.com', login:'alice', name:'alice' };
const user = { login:'alice', id:11 };
const url = 'https://github.com/team/sample.git';
const own = 'https://github.com/alice/sample.git';
function gitEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^(GIT_|GITHUB_|GH_|SSH_)/i.test(k)));
  return {...env, GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null', GIT_CONFIG_NOSYSTEM:'1',
    GIT_ALLOW_PROTOCOL:'file', GIT_TERMINAL_PROMPT:'0'};
}
async function git(cwd, ...args) {
  return (await execute('git',args,{cwd,env:gitEnv(),windowsHide:true})).stdout.trim();
}

async function fixture(t) {
  const root = await fs.mkdtemp(path.resolve('.reversa','github-lab-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true,maxRetries:4}));
  const source=path.join(root,'source'), folder=path.join(root,'copy'), data=path.join(root,'data');
  await fs.mkdir(source);
  await fs.mkdir(data);
  await git(source,'init','--template=','-b','main');
  await fs.writeFile(path.join(source,'readme.txt'),'fixture\n');
  await fs.writeFile(path.join(source,'package.json'),'{"scripts":{"postinstall":"exit 1"}}');
  await git(source,'add','.');
  await git(source,'-c','user.name=Lab','-c','user.email=test@example.invalid','commit','-m','sample');
  return {root,source,folder,data,head:await git(source,'rev-parse','HEAD')};
}

// Intercept both transports in the test process only. Keep the actual Git clone,
// mapping the two expected URLs to the fixture, with every network protocol denied.
function simulate(github, repositories, source) {
  const repo = {id:21,owner:{id:12,login:'team'},name:'sample',full_name:'team/sample',
    private:false,visibility:'public',permissions:{pull:true,push:true}};
  const fork = {...repo,id:22,owner:user,full_name:'alice/sample',fork:true,parent:repo};
  const privateRepo = {...fork,private:true,visibility:'private',fork:false};
  const lab={repo,fork,posts:0,clones:0,head:'f'.repeat(40),calls:[]};
  github.api = async (actor, endpoint, fields) => {
    if(actor.id!=='lab')throw Error('Conta diferente');
    lab.calls.push(endpoint);
    if(endpoint==='/user')return lab.user || user;
    if(endpoint.startsWith('/user/repos?'))return [privateRepo,repo];
    if(endpoint==='/repos/team/sample/forks' && fields?.includes('POST')){
      lab.posts++;
      if(lab.lost)throw Error('Resposta perdida');
      lab.created=true;
      return fork;
    }
    if(endpoint==='/repos/alice/sample'){
      if(lab.existing)return lab.existing;
      if(lab.created && !(lab.delay-- > 0))return fork;
      throw Object.assign(Error('Ausente'),{status:404});
    }
    if(endpoint==='/repos/team/sample/branches/main')return {commit:{sha:lab.head}};
    if(endpoint==='/repos/alice/sample/branches?per_page=1')return lab.empty-- > 0 ? [] : [{name:'main'}];
    if(endpoint==='/repos/team/sample' && !lab.denied)return repo;
    throw Object.assign(Error('Sem acesso'),{status:403});
  };
  repositories.publicRepo=async name=>{
    if(name!=='team/sample')throw Error('Não encontrado');
    return repo;
  };
  repositories.cloneInto=async (actor,remote,cwd,signal)=>{
    if(![url,own].includes(remote))throw Error('Origem inválida');
    lab.clones++;
    if(lab.block)await new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('Cancelado')),{once:true}));
    const {cloneInto}=require('../desktop/github-clone.cjs');
    await cloneInto(null,null,remote,cwd,signal,async (binary,args,options)=>{
      if(args.includes('--recurse-submodules')||!args.includes('clone'))throw Error('Comando inesperado');
      return execute(binary,['-c','url.'+pathToFileURL(source).href+'.insteadOf='+remote,...args],
        {...options,env:{...options.env,GIT_ALLOW_PROTOCOL:'file'}});
    });
  };
  return lab;
}
module.exports={fixture,simulate,account,git,gitEnv,url,own};
