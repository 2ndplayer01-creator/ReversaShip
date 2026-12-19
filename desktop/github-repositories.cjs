'use strict';
const {randomUUID} = require('node:crypto');
const {setTimeout:wait} = require('node:timers/promises');
const {repositoryURL,inspectLocal,bindOrigin} = require('./github-local.cjs');
const {destination,cloneInto,cloneProject} = require('./github-clone.cjs');

const same = (a,b) => typeof a==='string' && typeof b==='string' && a.toLowerCase()===b.toLowerCase();
const validId = id => Number.isSafeInteger(id) && id>0;
const changed = 'A prévia expirou ou os dados mudaram. Verifique novamente.';
const uncertain = 'Criação do fork ainda não confirmada. Consulte o destino novamente. Nenhuma segunda criação será solicitada.';

function identity(repo,full) {
  const target=repositoryURL('https://github.com/'+full);
  if (!target || !same(target.full,full) || !same(repo?.full_name,full) ||
      !same(repo.owner?.login+'/'+repo.name,full) || !validId(repo.id) || !validId(repo.owner?.id) ||
      !['public','private'].includes(repo.visibility) || repo.private!==(repo.visibility==='private') ||
      repo.disabled || repo.permissions?.pull===false)
    throw Error('O GitHub não confirmou a identidade, a visibilidade ou o acesso ao repositório.');
  return target;
}

class Repositories {
  constructor(github) {
    this.github=github;
    this.tickets=new Map();
    this.running=new Map();
  }

  async login(id) {
    const account=this.github.accounts().find(a=>a.id===id && a.host==='github.com');
    if (!account) throw Error('Selecione uma conta de github.com em Conexões.');
    const user=await this.github.verifyLogin(account);
    if (!validId(user.id)) throw Error('O GitHub não confirmou a conta.');
    return {account,user};
  }

  async list(id,page=1) {
    const {account,user}=await this.login(id);
    if (!Number.isSafeInteger(page) || page<1) throw Error('Página inválida.');
    const results=await this.github.api(account,'/user/repos?affiliation=owner&visibility=all&per_page=100&page='+page);
    if (!Array.isArray(results)) throw Error('Não foi possível listar os repositórios.');
    const items=[];
    for (const repo of results) {
      if (repo?.owner?.id!==user.id || !same(repo.owner.login,user.login) || repo.disabled || repo.permissions?.pull===false) continue;
      const target=identity(repo,repo.full_name);
      items.push({...target,visibility:repo.visibility});
    }
    return {items,more:results.length===100};
  }

  async publicRepo(name) {
    try {
      const response=await fetch('https://api.github.com/repos/'+name,{
        headers:{'User-Agent':'ReversaShip','Accept':'application/vnd.github+json'},
        signal:AbortSignal.timeout(20000),redirect:'error'
      });
      if (response.ok) return await response.json();
    } catch {}
    throw Error('Não foi possível consultar o repositório público. Para privados, selecione uma conta com acesso.');
  }

  async linkDetails(project,account,repo,source) {
    const local=await inspectLocal(this.github,project,source.url);
    if (local.blocked) throw Error(local.blocked);
    if (local.origin && !same(local.origin,source.url)) throw Error('O origin atual é incompatível. Nenhum remoto será substituído.');
    if (repo.archived || repo.permissions?.push!==true) throw Error('Escolha uma conta com permissão de escrita no repositório ativo.');
    let history='Sem commit local para comparar.', tip=null;
    if (local.commit && local.branch==='HEAD destacado') history='HEAD destacado. Selecione uma branch para comparar.';
    else if (local.commit) {
      try {
        const branch=await this.github.api(account,'/repos/'+source.full+'/branches/'+encodeURIComponent(local.branch));
        tip=branch?.commit?.sha;
        if (!/^[a-f0-9]{40}$/.test(tip) || (branch.name && branch.name!==local.branch)) throw Error(changed);
        history=tip===local.commit?'Mesmo commit na branch local e remota.':
          'Commits diferentes na branch local e remota. Confira a divergência antes de enviar.';
      } catch (error) {
        if (error.status!==404) throw error;
        history='Branch local não encontrada no destino. Os históricos não foram comparados.';
      }
    }
    return {local,history,tip,selected:project.github || null};
  }

  async prepare(input,project) {
    const {account:id,mode}=input;
    const source=repositoryURL(input.url);
    if (!source) throw Error('Use uma URL de repositório de github.com sem credenciais, parâmetros ou caminhos extras.');
    if (!['link','fork','clone'].includes(mode) || (mode==='link')!==!!project) throw Error(changed);
    const dest=project ? null : await destination(input.folder);
    const {account,user}=(id || mode!=='clone') ? await this.login(id) : {};
    const repo=account ? await this.github.api(account,'/repos/'+source.full) : await this.publicRepo(source.full);
    identity(repo,source.full);
    if (repo.private && (!account || repo.permissions?.pull!==true)) throw Error('Selecione uma conta com acesso de leitura ao repositório privado.');
    const preview={action:mode,url:source.url,visibility:repo.visibility,login:user?.login,folder:dest?.folder};
    const state={repoId:repo.id,ownerId:repo.owner.id,userId:user?.id,dest,preview};
    if (project) {
      state.link=await this.linkDetails(project,account,repo,source);
      preview.history=state.link.history;
      preview.folder=state.link.local.root;
    }
    if (mode==='fork') await this.forkDetails(state,source,repo,account,user);
    return {state,account,source};
  }

  async preview(input,project) {
    const {state}=await this.prepare(input,project);
    const ticket=randomUUID(),now=Date.now();
    for (const [key,item] of this.tickets) if (item.expires<now) this.tickets.delete(key);
    if (this.tickets.size>=32) this.tickets.delete(this.tickets.keys().next().value);
    this.tickets.set(ticket,{input:{...input},state,project,expires:now+300000});
    return {...state.preview,ticket};
  }

  cloneInto(account,url,cwd,signal) {
    return cloneInto(this.github,account,url,cwd,signal);
  }

  cancel(ticket) {
    this.tickets.delete(ticket);
    this.running.get(ticket)?.abort();
  }

  async confirm(ticket,action,project) {
    const item=this.tickets.get(ticket);
    this.tickets.delete(ticket);
    if (!item || item.expires<Date.now() || item.project!==project || item.state.preview.action!==action) throw Error(changed);
    const controller=new AbortController(),{signal}=controller;
    this.running.set(ticket,controller);
    try {
      const {state,account,source}=await this.prepare(item.input,project);
      if (JSON.stringify(state)!==JSON.stringify(item.state)) throw Error(changed);
      signal.throwIfAborted();
      if (action==='link') {
        // The remote branch check can take seconds. Don't use an earlier
        // snapshot of the local checkout as authority for a write.
        const current=await inspectLocal(this.github,project,source.url);
        if (JSON.stringify(current)!==JSON.stringify(state.link.local) ||
            (project.github || null)!==state.link.selected ||
            !this.github.accounts().some(a=>a.id===account.id && a.login===account.login)) throw Error(changed);
        signal.throwIfAborted();
        await bindOrigin(this.github,project,current,source.url,account.id);
        return {account:account.id};
      }
      if (action==='create') await this.createFork(state,account,source,signal);
      if (state.forkId) await this.waitForFork(state,account,source,signal);
      const target=state.preview.destination;
      return await cloneProject(this,account,target || source.url,target ? source.url : null,state.dest,signal);
    } catch (error) {
      if (signal.aborted) throw Error('Operação cancelada. Confira a pasta antes de repetir.'+
        (action==='create'?' Se o fork já foi solicitado, consulte o destino.':''));
      throw error;
    } finally { this.running.delete(ticket); }
  }

  async lookup(account,full) {
    try { return await this.github.api(account,'/repos/'+full); }
    catch (error) {
      if (error.status!==404) throw error;
      return null;
    }
  }

  verifyFork(repo,state,source) {
    const target=identity(repo,state.full);
    if (repo.owner.id!==state.userId || repo.private || repo.fork!==true ||
        repo.parent?.id!==state.repoId || !same(repo.parent.full_name,source.full) ||
        repo.id===state.repoId || repo.permissions?.pull!==true)
      throw Error('Já existe um repositório com esse nome. O GitHub não confirmou um fork correspondente.');
    return target;
  }

  async forkDetails(state,source,repo,account,user) {
    if (repo.private || repo.owner.id===user.id || same(repo.owner.login,user.login) || repo.allow_forking===false)
      throw Error('Escolha um repositório público de terceiros que permita fork.');
    state.full=user.login+'/'+repo.name;
    const target=repositoryURL('https://github.com/'+state.full);
    if (!target || !same(target.full,state.full)) throw Error(changed);
    state.key=user.id+'/'+repo.name.toLowerCase();
    const existing=await this.lookup(account,state.full);
    if (existing) {
      this.verifyFork(existing,state,source);
      state.forkId=existing.id;
    } else if (this.github.store.data.githubForks?.[state.key]) throw Error(uncertain);
    state.preview.action=existing?'reuse':'create';
    state.preview.destination=target.url;
  }

  async createFork(state,account,source,signal) {
    // Store.save serializes reservations. A timeout or process restart must
    // leave us in read-only recovery, even if GitHub still returns 404.
    const {store}=this.github;
    const current=await destination(state.dest.folder);
    if (current.id!==state.dest.id || current.parentId!==state.dest.parentId) throw Error(changed);
    signal.throwIfAborted();
    const marker={source:state.repoId,request:randomUUID()};
    await store.save(data=>{
      data.githubForks??={};
      if (data.githubForks[state.key]) throw Error(uncertain);
      data.githubForks[state.key]=marker;
    });
    let created;
    try {
      signal.throwIfAborted();
      created=await this.github.api(account,'/repos/'+source.full+'/forks',
        ['--method','POST','-f','name='+source.full.split('/')[1]]);
    } catch (error) {
      if ([400,401,403,404,422,429].includes(error.status) || error.name==='AbortError') {
        await store.save(data=>{
          if (data.githubForks[state.key]?.request===marker.request) delete data.githubForks[state.key];
        });
        throw error;
      }
      throw Error(uncertain);
    }
    if (!validId(created?.id) || !same(created.full_name,state.full) || created.owner?.id!==state.userId) throw Error(uncertain);
    state.forkId=created.id;
  }

  async waitForFork(state,account,source,signal) {
    // GitHub can publish the repository resource before any Git objects.
    for (let i=0;i<7;i++) {
      signal.throwIfAborted();
      const repo=await this.lookup(account,state.full);
      if (repo) {
        if (repo.id!==state.forkId) throw Error(changed);
        if (repo.parent) {
          this.verifyFork(repo,state,source);
          const branches=await this.github.api(account,'/repos/'+state.full+'/branches?per_page=1')
            .catch(error=>{if (![404,409].includes(error.status)) throw error;});
          if (Array.isArray(branches) && branches.length) return;
        }
      }
      await wait(1000,undefined,{signal});
    }
    throw Error('O fork ainda não tem uma branch disponível. Verifique o destino novamente em instantes.');
  }
}
module.exports={Repositories};
