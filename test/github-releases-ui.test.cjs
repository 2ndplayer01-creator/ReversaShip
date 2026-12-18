'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const source=readFileSync(require.resolve('../app/github.js'),'utf8');

class Element {
  constructor(tag, text='') {this.tag=tag;this.textContent=text;this.children=[];this.classList={add(){}};}
  append(...elements){this.children.push(...elements);}
  add(child){this.append(child);}
  replaceChildren(...elements){this.children=elements;}
  setAttribute(){}
  addEventListener(){}
  get all(){return [this,...this.children.flatMap(e=>e.all)];}
}
const repo={host:'github.com',owner:'example-owner',repository:'reversa-ship',url:'https://github.com/example-owner/reversa-ship.git'};
function show(target, repositoryVisibility) {
  const window={};
  runInNewContext(source,{window,Option:class extends Element{constructor(text){super('option',text);}}});
  const h=(tag,text)=>new Element(tag,text);
  const btn=(parent,text,onclick)=>{const el=h('button',text);el.onclick=onclick;parent.append(el);return el;};
  const dlg=h('dialog'),opened=[];
  const user={id:'one',login:'test-user',host:'github.com',push:false,repositoryVisibility};
  window.reversaGitHub({dlg,h,btn,project:{name:'Project',github:'one'},info:{target,accounts:[user]},desktop:{'open-source':async href=>opened.push(href)}});
  return {all:dlg.all,opened,action:dlg.all.find(el=>el.tag==='button'&&el.textContent==='Abrir GitHub Releases')};
}
test('existing private repository opens its Releases read-only, only after the action',async()=>{
  const {all,action,opened}=show(repo,'private');
  assert(all.some(el=>el.textContent.startsWith('Reposit\u00f3rio privado.')));
  assert.deepEqual(opened,[]);
  await action.onclick();
  assert.deepEqual(opened,['https://github.com/example-owner/reversa-ship/releases']);
});
test('no Releases action without a verified repository and supported destination',()=>{
  const missing=show(null,'private');
  assert.equal(missing.action,undefined);
  assert(missing.all.some(el=>el.textContent.startsWith('Sem destino GitHub')));
  assert.equal(show(repo,null).action,undefined);
  assert.equal(show({...repo,url:'https://another.test/example-owner/reversa-ship.git'},'private').action,undefined);
  assert(show(repo,'public').action);
});

test('desktop only marks visibility after the authenticated API verifies exact repo identity', async()=>{
  const {GitHub}=require('../desktop/github.cjs');
  const github=new GitHub();
  github.target=async()=>repo;
  github.revision=async()=>null;
  github.accounts=()=>[{id:'one',host:'github.com',login:'test-user'}];
  github.verifyLogin=async account=>assert.equal(account.id,'one');
  let reply={full_name:'example-owner/Reversa-Ship',private:true,permissions:{push:false}};
  github.api=async(account,endpoint)=>{
    assert.equal(endpoint,'/repos/example-owner/reversa-ship');
    return reply;
  };
  const current=()=>github.inspect({github:'one'}).then(result=>result.accounts[0]);
  assert.equal((await current()).repositoryVisibility,'private');
  assert.equal((await current()).push,false);
  reply={...reply,full_name:'example-owner/wrong'};
  assert.equal((await current()).repositoryVisibility,null);
  github.verifyLogin=async()=>{throw Error('login unavailable');};
  assert.equal((await current()).repositoryVisibility,undefined);
});
