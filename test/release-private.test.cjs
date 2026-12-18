
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {publishStable}=require('../scripts/release-private.cjs');
function fixture(){
 const slug='demo/ReversaShip',root='repos/'+slug,version='0.1.41',tag='v'+version,commit='1'.repeat(40);
 const files=[{name:'ReversaShip Setup 0.1.41.exe',bytes:300,sha:'a'.repeat(64)},{name:'ReversaShip Setup 0.1.41.exe.sha256',bytes:65,sha:'b'.repeat(64)}];
 const lab={private:true,head:commit,reference:null,release:null,writes:0,uploads:0};
 const api=async (name,body)=>{
  if(name===root)return {private:lab.private,owner:{login:'demo'},permissions:{push:true},full_name:slug,default_branch:'main'};
  if(name===root+'/branches/main')return {commit:{sha:lab.head}};
  if(name===root+'/git/refs'){
   lab.writes++;
   assert.deepEqual(body,{ref:'refs/tags/'+tag,sha:commit});
   lab.reference={ref:body.ref,object:{type:'commit',sha:body.sha}};return lab.reference;
  }
  const result=name===root+'/git/ref/tags/'+tag?lab.reference:name===root+'/releases/tags/'+tag?lab.release:null;
  if(!result)throw Object.assign(Error('ausente'),{status:404});return result;
 };
 const create=async()=>{
  lab.uploads++;
  lab.release={draft:false,prerelease:false,tag_name:tag,assets:files.map(f=>({name:f.name.replaceAll(' ','.'),state:'uploaded',size:f.bytes,digest:'sha256:'+f.sha}))};
  if(lab.lost)throw Error('resposta perdida');
 };
 return {slug,version,commit,files,login:'demo',api,create,lab};
}
test('prévia não grava e release estável exige rótulo exato e retorno pelo hash',async()=>{
 const q=fixture();assert.equal((await publishStable(q)).state,'prévia');
 assert.equal(q.lab.writes,0); assert.equal(q.lab.uploads,0);
 assert.equal((await publishStable({...q,approved:true})).state,'publicada');
 assert.equal(q.lab.writes,1); assert.equal(q.lab.uploads,1);
 assert.equal((await publishStable({...q,approved:true})).state,'existente');
 assert.equal(q.lab.uploads,1);
});
test('repo público, commit diferente e tag divergente bloqueiam antes do upload',async()=>{
 for(const change of [{private:false},{head:'2'.repeat(40)},{reference:{ref:'refs/tags/v0.1.41',object:{type:'commit',sha:'9'.repeat(40)}}}]){
  const q=fixture();Object.assign(q.lab,change);
  await assert.rejects(publishStable({...q,approved:true}));
  assert.deepEqual([q.lab.writes,q.lab.uploads],[0,0]);
 }
});
test('resposta perdida é conciliada por consulta e release com anexo divergente não é sobrescrita',async()=>{
 const q=fixture();q.lab.lost=true;
 assert.equal((await publishStable({...q,approved:true})).state,'publicada');
 q.lab.release.assets[0].digest='sha256:'+'c'.repeat(64);
 await assert.rejects(publishStable({...q,approved:true}),/antes de repetir/);
 assert.equal(q.lab.uploads,1);
});
