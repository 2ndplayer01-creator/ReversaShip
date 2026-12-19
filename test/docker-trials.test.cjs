'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const vm = require('node:vm');
const fixture = require('./artifact-fixture.cjs');
const { createTrials } = require('../desktop/docker-trials.cjs');

const cid = 'a'.repeat(64);
const image = 'sha256:' + 'b'.repeat(64);
const socket = 'unix:///var/run/docker.sock';

async function lab(t,desktop=null) {
  const {base,output} = await fixture(t);
  const folder = path.join(base,'docker-trials');
  const calls = [], removed = [];
  const state = {context:desktop?'desktop-linux':'default', endpoint:desktop || socket, daemon:'local-engine-012345',
    recipe:{build:{context:output}}, dead:true};
  const reply = value => ({stdout:typeof value === 'string' ? value : JSON.stringify(value)});
  function exec(exe, argv) {
    if (exe === 'git') return Promise.resolve(reply(''));
    assert.equal(exe,'mock-docker');
    const args = Array.from(argv);
    const pinned = args[0] === '--host';
    if (pinned) assert.deepEqual(args.splice(0,2),['--host',desktop || socket]);
    const [type,verb,ref] = args;
    calls.push(args);
    if (type === 'context') return Promise.resolve(reply(verb === 'show' ? state.context : JSON.stringify(state.endpoint)));
    assert.ok(pinned);
    if (type === 'compose') {
      const job = (async()=>{
        if (args.includes('config')) return reply({services:{testes:state.recipe}});
        const id = args[args.indexOf('--label')+1].split('=')[1];
        const name = args[args.indexOf('--name')+1];
        state.id = id;
        const hasOverride = args.lastIndexOf('-f') !== args.indexOf('-f');
        if (hasOverride) {
          const override = JSON.parse(await fs.readFile(args[args.lastIndexOf('-f')+1],'utf8')).services.testes;
          state.img = {Id:image,Config:{Labels:override.build.labels},RepoTags:[override.image],RepoDigests:[]};
        }
        state.c = {Id:cid,Name:'/'+name,Image:image,Config:{Labels:{
          'br.reversaship.trial':id,'com.docker.compose.service':'testes','com.docker.compose.oneoff':'True'}},
          Mounts:[],HostConfig:{RestartPolicy:{Name:'no'}},
          State:{Status:'exited',Running:false,Paused:false,Restarting:false,Pid:0}};
        await state.onRun?.(state);
        if (state.fail) throw Error('falha do ensaio');
        return reply('teste ok');
      })();
      job.child = {pid:1234};
      return job;
    }
    return (async()=>{
      if (type === 'info') {
        if (state.off) throw Error('off');
        return reply(state.daemon);
      }
      if (verb === 'diff') {
        if (state.switchDuringInspect) state.context='outro';
        return reply(state.diff || '');
      }
      if (verb === 'inspect') {
        if (state.other?.Id === ref) return reply([state.other]);
        const item = type === 'container' ? state.c : state.img;
        if (!item || ![item.Id,item.Name?.slice(1),item.RepoTags?.[0]].includes(ref)) throw Error('missing');
        return reply([item]);
      }
      if (type === 'container' && verb === 'ls') {
        if (args.includes('--filter')) return reply(state.shared || state.c ? cid : '');
        return reply(state.other ? cid+'\n'+state.other.Id : cid);
      }
      if (verb === 'rm') {
        removed.push(args);
        if (type === 'container') state.c = null;
        else state.img = null;
        return reply('ok');
      }
      throw Error('comando inesperado');
    })();
  }
  const find = async key => key === 'git' ? key : 'mock-docker';
  const create = () => createTrials({exec,find,desktop,env:{},ended:pid=>state.dead && pid > 0 && pid!==state.live});
  const trials = create();
  await trials.open(base);
  const module = {exports:{}};
  const deps = {
    'node:fs/promises':fs,'node:crypto':require('node:crypto'),'node:path':path,
    './projects.cjs':{exists:async f=>f.endsWith('compose.yaml')},
    './process.cjs':{available:find,execute:exec},
    './build-space.cjs':{checkComposeSpace:async({docker,run})=>{
      await run(docker,['info','--format','{{json .DockerRootDir}}']);
    }},
    './docker-trials.cjs':{dockerTrials:trials}
  };
  vm.runInNewContext(await fs.readFile(require.resolve('../desktop/delivery.cjs'),'utf8'),
    {module,process:{env:{}},URL,require:key=>{assert.ok(deps[key]);return deps[key];}});
  const run = () => module.exports.testEnvironment({folder:output});
  const reopen = () => create().open(base);
  const receipt = () => path.join(folder,state.id + '.json');
  return {state,calls,removed,run,reopen,receipt,output,folder};
}

const dropContainer = ['container','rm',cid];
const dropImage = ['image','rm','--no-prune',image];
for (const fail of [false,true]) {
  test('testEnvironment limpa automaticamente em ' + (fail ? 'falha' : 'sucesso'),async t=>{
    const {state,run,removed,calls,folder} = await lab(t);
    state.fail = fail;
    if (fail) await assert.rejects(run(),/falha do ensaio/);
    else assert.equal((await run()).output,'teste ok');
    assert.deepEqual(removed,[dropContainer,dropImage]);
    assert.deepEqual(await fs.readdir(folder),[]);
    assert.ok(calls.some(a=>a.includes('run') && a.includes('--build') && a.at(-1)==='testes'));
    assert.ok(!calls.flat().some(a=>['--rm','--force','volume','prune','down','start'].includes(a)));
  });
}

test('reabertura exige fim da sessão e Docker local no mesmo contexto e daemon',async t=>{
  const {state,run,reopen,removed,receipt,calls} = await lab(t);
  state.dead = false;
  await run();
  const saved = JSON.parse(await fs.readFile(receipt(),'utf8'));
  assert.equal(saved.status,'running');
  assert.equal(saved.container,cid);
  assert.equal(saved.image,image);
  calls.length = 0;
  await reopen();
  assert.deepEqual(calls,[]);
  state.dead = true;
  state.off = true;
  await reopen();
  assert.ok(!calls.flat().includes('start'));
  state.off = false;
  state.endpoint = 'ssh://servidor';
  calls.length = 0;
  await reopen();
  assert.ok(calls.every(a=>a[0]==='context'));
  state.endpoint = socket;
  state.context = 'outro';
  await reopen();
  state.context = 'default';
  const original = state.daemon;
  state.daemon = 'outro-engine-012345';
  await reopen();
  assert.deepEqual(removed,[]);
  state.daemon = original;
  await reopen();
  await reopen();
  assert.deepEqual(removed,[dropContainer,dropImage]);
});

test('nenhum registro não autoriza nem consulta, mesmo com etiquetas',async t=>{
  const {state,run,reopen,removed,receipt,calls} = await lab(t);
  state.dead = false;
  await run();
  await fs.unlink(receipt());
  state.dead = true;
  calls.length = 0;
  await reopen();
  assert.deepEqual(calls,[]);
  assert.deepEqual(removed,[]);
});

for (const [reason,onRun] of Object.entries({
  'troca de contexto':s=>{s.context='outro';},
  'troca de contexto durante a inspeção':s=>{s.switchDuringInspect=true;},
  'daemon alterado':s=>{s.daemon='outro-engine-012345';},
  'contêiner ativo':s=>{s.c.State.Running=true;},
  'contêiner real parado':s=>{s.c.Config.Labels={};},
  'volume de banco':s=>{s.c.Mounts=[{Type:'volume',Name:'dados'}];},
  'banco na camada gravável':s=>{s.diff='A /var/lib/db';},
  'outra aplicação vinculada':s=>{s.other={Id:'c'.repeat(64),HostConfig:{
    NetworkMode:'container:'+cid,PidMode:'',IpcMode:'',VolumesFrom:null,Links:null}};},
  'ID diferente':s=>{s.c.Id='c'.repeat(64);}
})) test('preserva recursos em caso de ' + reason,async t=>{
  const {state,run,removed,output,reopen} = await lab(t);
  const sentinel = path.join(output,'banco.db');
  await fs.writeFile(sentinel,'dados');
  state.onRun = onRun;
  await run();
  await reopen();
  assert.deepEqual(removed,[]);
  assert.equal(await fs.readFile(sentinel,'utf8'),'dados');
});

for (const scenario of ['importada','outra tag','consumidor parado','sem etiqueta']) {
  test('preserva imagem com condição ' + scenario,async t=>{
    const {state,run,removed,reopen} = await lab(t);
    if (scenario==='importada') state.recipe={image:'empresa/testes'};
    state.onRun = s=>{
      if (scenario==='outra tag') s.img.RepoTags.push('outro:latest');
      if (scenario==='consumidor parado') s.shared=true;
      if (scenario==='sem etiqueta') s.img.Config.Labels={};
    };
    await run();
    await reopen();
    assert.deepEqual(removed,[dropContainer]);
  });
}

test('Docker desligado e contexto remoto impedem o ensaio sem partida automática',async t=>{
  const {state,run,calls} = await lab(t);
  state.off = true;
  await assert.rejects(run());
  state.off = false;
  state.endpoint = 'tcp://externo:2375';
  await assert.rejects(run());
  assert.ok(!calls.flat().some(a=>['start','run','compose','rm'].includes(a)));
});

test('grava IDs antes da interrupção e só recupera após saída do cliente Compose',async t=>{
  const {state,run,reopen,receipt,removed} = await lab(t,'npipe:////./pipe/dockerDesktopLinuxEngine');
  let sampled;
  state.onRun = async s=>{
    s.c.State = {Status:'running',Running:true,Paused:false,Restarting:false,Pid:43};
    for (let i=0;i<100;i++) {
      sampled = JSON.parse(await fs.readFile(receipt(),'utf8'));
      if (sampled.container && sampled.image) break;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    s.off = true;
    throw Error('interrupção');
  };
  await assert.rejects(run(),/interrupção/);
  assert.equal(sampled.container,cid);
  assert.equal(sampled.image,image);
  assert.equal(sampled.status,'running');
  state.off = false;
  state.live = 1234;
  state.c.State = {Status:'exited',Running:false,Paused:false,Restarting:false,Pid:0};
  await reopen();
  assert.deepEqual(removed,[]);
  state.live = null;
  await reopen();
  assert.deepEqual(removed,[dropContainer,dropImage]);
});
