
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspectTree,assertPublishTree}=require('../desktop/git-hygiene.cjs');
const sha='a'.repeat(40), blob=(name,size=50)=>'100644 blob '+sha+' '+size+'\t'+name+'\0';

test('preserva fontes, testes, documentação do Reversa e receitas por projeto',()=>{
  assert.deepEqual(inspectTree(blob('src/main.js')+blob('_reversa_sdd/README.md')+
    blob('.reversaship/delivery.json')+blob('.env.example')+blob('test/fixtures/mini.sqlite')+
    blob('artwork/logo.png')+blob('src/releases/introduction.md')),{count:0,reasons:[]});
});

test('uma revisão com dependências, backups do Reversa, instaladores ou credenciais não é enviada',async()=>{
  const paths=['node_modules/p/lib.js','app/.reversa/backups/archive.zip','dist/V1 Setup 1.2.3.exe','app/.env.production'];
  await assert.rejects(assertPublishTree(async args=>{
    assert.deepEqual(args,['ls-tree','-r','-l','-z','--full-tree',sha]);
    return {stdout:paths.map(p=>blob(p)).join('')};
  },sha),/4 item.*pasta gerada.*instalador.*arquivo local/);
});

test('limite do Git não confunde arquivo grande com formato legítimo usado no projeto',()=>{
  assert.equal(inspectTree(blob('archive/assets.xyz',100*1024*1024)).count,0);
  assert.equal(inspectTree(blob('archive/assets.xyz',100*1024*1024+1)).count,1);
  assert.throws(()=>inspectTree('saída parcial'),/completo/);
});
