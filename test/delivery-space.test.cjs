'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const vm = require('node:vm');
const fixture = require('./artifact-fixture.cjs');
const {checkComposeSpace} = require('../desktop/build-space.cjs');

test('a etapa local de um plano preserva o déficit e não repassa mensagens arbitrárias',async()=>{
  const { Updates } = require('../desktop/updates.cjs');
  const { BuildSpaceError } = require('../desktop/build-space.cjs');
  const plan = {id:'local',automatic:true,methods:{test:'compose'}};
  const project = {updateRuns:{local:{completed:{}}}};
  const option = {plan,next:'test',executor:require('../desktop/register-executor.cjs').binding(project.updateRuns.local)};
  let error = new BuildSpaceError('Espaço insuficiente — faltam 12 bytes');
  const updates = new Updates({}, {plans:async()=>[plan],testEnvironment:async()=>{throw error;}});
  const run = ()=>updates.single(project,{},option,{step:'test'});
  await assert.rejects(run(),/faltam 12 bytes/);
  error = Error('detalhe interno');
  await assert.rejects(run(),/Os testes locais falharam/);
  assert.deepEqual(project.updateRuns.local.completed,{});
});

test('consulta o destino virtual por leitura e recusa respostas inconclusivas',async()=>{
  let report = '/dev/sdb 5000000 4000000 1000000 80% /var/lib/docker';
  const options = {
    platform:'win32',docker:'docker-falso',host:['--host','npipe:teste'],env:{SystemRoot:'C:\\Windows'},
    run:async (exe,args) => {
      if (exe === 'docker-falso') return {stdout:'"/var/lib/docker"'};
      assert.deepEqual(args,['-d','docker-desktop','--exec','df','-Pk','/var/lib/docker']);
      return {stdout:report};
    }
  };
  await assert.rejects(checkComposeSpace(options),/2476000000 bytes/);
  report = '/dev/sdb 5000000 1000000 4000000 20% /var/lib/docker';
  await checkComposeSpace(options);
  report = '/dev/sda 5000000 1000000 4000000 20% /';
  await assert.rejects(checkComposeSpace(options),/verificar/);
  report = '';
  await assert.rejects(checkComposeSpace(options),/verificar/);
  await assert.rejects(checkComposeSpace({...options,env:{DOCKER_HOST:'remoto'}}),/verificar/);
});

test('preparar, up implícito, up --build e testes exigem medição própria antes da execução',async t=>{
  const {output:folder} = await fixture(t);
  const calls = [];
  let blocked = false, running = false;
  const module = {exports:{}};
  const fakeProcess = {
    available:async name=>name,
    execute:async (exe,argv)=>{
      if (exe === 'git') return {stdout:''};
      if (argv[0] === 'info') return {stdout:'local'};
      const verb = argv[3];
      calls.push(verb);
      if (verb === 'ps') return {stdout: running ? JSON.stringify({State:'running',Service:'app',
        Publishers:[{Protocol:'tcp',URL:'127.0.0.1',PublishedPort:9090}]}) : ''};
      if (verb === 'up') running = true;
      return {stdout:'ok'};
    }
  };
  const deps = {
    'node:fs/promises':fs,'node:crypto':require('node:crypto'),'node:path':path,
    './projects.cjs':{exists:async f=>f.endsWith('compose.yaml')},
    './process.cjs':fakeProcess,
    './docker-trials.cjs':{dockerTrials:{
      local:async()=>({host:[]}), run:async(_,run)=>run(['run','--build','testes'])
    }},
    './build-space.cjs':{checkComposeSpace:async()=>{
      calls.push('medir');
      if(blocked) throw Error('Espaço insuficiente');
    }}
  };
  vm.runInNewContext(await fs.readFile(require.resolve('../desktop/delivery.cjs'),'utf8'),
    {module,process:{env:{}},URL,require:key=>{assert.ok(deps[key]);return deps[key];}});
  const {startEnvironment,testEnvironment} = module.exports;
  await startEnvironment({folder});
  assert.deepEqual(calls.splice(0),['ps','medir','run','medir','up','ps']);
  await startEnvironment({folder});
  assert.deepEqual(calls.splice(0),['ps','medir','up','ps']);
  await testEnvironment({folder});
  assert.deepEqual(calls.splice(0),['medir','run']);
  blocked = true;
  await assert.rejects(testEnvironment({folder}),/Espaço insuficiente/);
  await assert.rejects(startEnvironment({folder}),/Espaço insuficiente/);
  assert.deepEqual(calls,['medir','ps','medir']);
  assert.deepEqual(await fs.readdir(folder),[]);
});
