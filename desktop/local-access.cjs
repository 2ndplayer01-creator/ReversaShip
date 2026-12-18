'use strict';

// Only a trusted runtime integration can attest the public web endpoint.
// No provider is configured by default. Free text is never an address or command.
const {randomUUID}=require('node:crypto');
const {digest}=require('./update-profile.cjs');
const local=require('./local-production.cjs');
const refused='Não foi possível verificar o acesso à produção local. Nenhuma nova publicação autorizada.';
class LocalAccess {
  constructor(base,connector=null) {
    this.base=base;
    this.connector=connector;
    this.tickets=new WeakMap();
  }

  supports(choice) {
    return !!this.connector && typeof choice==='string' && (this.connector.matches?.(choice)??(this.connector.id===choice.trim()));
  }
  async check(project,choice) {
    this.tickets.delete(project);
    const adapter=this.connector;
    if (!this.supports(choice)) return {state:'unavailable'};
    const identity=digest([project.key,project.folder]);
    const web=await adapter.status(identity,project);
    if (!web || !['on','off'].includes(web.state)) throw Error(refused);
    // Allow revoking an existing binding even after the working copy changes.
    if(web.state==='on'){
      if(web.project!==identity) throw Error(refused);
      return web.healthy===false?{state:'unverified'}:{state:'on',origin:web.origin};
    }
    const {saved,commit,dev}=await local.inspect(this.base,project);
    if (!saved || !saved.host || web.project!==identity || web.commit!==commit ||
        web.service!=='public-web' || web.isolated!==true || web.healthy!==true ||
        web.endpoint!=='http://127.0.0.1:'+saved.port || dev.ports.includes(saved.port) ||
        web.origin!=='https://'+saved.host) throw Error(refused);
    const ticket=randomUUID();
    this.tickets.set(project,{ticket,fingerprint:digest(web),inputs:web.inputs,expires:Date.now()+120000});
    return {state:'off',ticket,origin:web.origin,endpoint:web.endpoint,commit,binding:web.binding};
  }

  async change(project,{choice,action,ticket,confirmed}) {
    const previous=this.tickets.get(project);
    this.tickets.delete(project);
    const adapter=this.connector;
    if (!this.supports(choice)) throw Error(refused);
    const identity=digest([project.key,project.folder]);
    if (action==='stop') {
      const canStop=adapter.canStop ? adapter.canStop(identity) : ['on','unverified'].includes((await this.check(project,choice)).state);
      if (!canStop) throw Error(refused);
      await adapter.stop(identity);
      const result=await adapter.status(identity);
      if (result?.state!=='off'||result.project!==identity)throw Error('Desligamento sem confirmação. Consulte o status.');
      return {state:'stopped'};
    }
    if (action!=='start'||confirmed!==true||!previous||ticket!==previous.ticket||previous.expires<=Date.now()) throw Error(refused);
    const review=await this.check(project,choice);
    const current=this.tickets.get(project);
    this.tickets.delete(project);
    if (!current||current.fingerprint!==previous.fingerprint||review.state!=='off') throw Error(refused);
    await adapter.start(identity,{commit:review.commit,origin:review.origin,endpoint:review.endpoint,binding:review.binding,inputs:current.inputs,service:'public-web'},project);
    const result=await adapter.status(identity,project);
    if (result?.state!=='on'||result.project!==identity||result.origin!==review.origin||
        result.endpoint!==review.endpoint||result.commit!==review.commit||result.service!=='public-web'||result.isolated!==true||result.healthy!==true)
      {await adapter.stop(identity);throw Error('Ativação sem confirmação. Consulte o status antes de repetir.');}
    return {state:'on',origin:review.origin};
  }
}
module.exports={LocalAccess};
