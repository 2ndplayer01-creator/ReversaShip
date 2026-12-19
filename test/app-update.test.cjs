'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {offer,prepare,registerAppUpdate,checksum,confirmLaunch}=require('../desktop/app-update.cjs');
const {replace}=require('../desktop/update-worker.cjs');
const {busy}=require('../desktop/storage.cjs');
const repo='2ndplayer01-creator/ReversaShip';
const base='https://github.com/'+repo+'/releases/';
const winName='ReversaShip.Setup.0.10.0.exe';
const linuxName='ReversaShip-0.10.0-linux-x64.AppImage';
const image=Buffer.from('7f454c4602010100414902000000000002003e00','hex');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');

function fixture() {
  const data={tag_name:'v0.10.0',draft:false,prerelease:false,assets:[]};
  const bodies=new Map(),calls=[];
  function asset(name,bytes) {
    const url=base+'download/v0.10.0/'+encodeURIComponent(name);
    data.assets.push({name,state:'uploaded',size:bytes.length,browser_download_url:url});
    bodies.set(name,bytes);
  }
  for (const [name,pkg] of [[winName,Buffer.from('MZ fictício')],[linuxName,image],['outro-arm64.AppImage',image]]) {
    asset(name,pkg);
    asset(name+'.sha256',Buffer.from(sha(pkg)+'\n'));
  }
  async function request(url) {
    calls.push(url);
    if (url==='https://api.github.com/repos/'+repo+'/releases/latest') return Response.json(data);
    const item=data.assets.find(a=>a.browser_download_url===url);
    assert.ok(item);
    return new Response(bodies.get(item.name));
  }
  return {data,bodies,calls,request};
}

test('somente estável posterior e pacote do sistema x64 na origem oficial',()=>{
  const {data}=fixture();
  for (const change of [{draft:true},{prerelease:true},{tag_name:'v0.11.0-beta'},{tag_name:'v0.9.0'},{tag_name:'v0.8.8'}])
    assert.equal(offer({...data,...change},'0.9.0','win32','x64'),undefined);
  assert.equal(offer(data,'0.9.0','linux','arm64'),undefined);
  assert.equal(offer(data,'0.9.0','darwin','x64'),undefined);
  assert.equal(offer(data,'0.9.0','win32','x64').pkg.name,winName);
  assert.equal(offer(data,'0.9.0','linux','x64').pkg.name,linuxName);
  data.assets[0].browser_download_url='https://example.invalid/'+winName;
  assert.match(offer(data,'0.9.0','win32','x64').error,/Pacote/);
  data.assets=data.assets.filter(a=>!a.name.endsWith('.sha256'));
  assert.match(offer(data,'0.9.0','linux','x64').error,/SHA-256/);
  const line=sha(image)+'  '+linuxName;
  assert.equal(checksum(line,'SHA256SUMS',linuxName),sha(image));
  assert.throws(()=>checksum(line,'SHA256SUMS',winName));
  assert.throws(()=>checksum(line+'\n'+line,'SHA256SUMS',linuxName));
});

async function sandbox(t,platform) {
  const root=await fs.mkdtemp(path.resolve(__dirname,'rs-update-test-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const folder=path.join(root,'ReversaShip'),profile=path.join(root,'perfil');
  await fs.mkdir(folder);
  await fs.mkdir(profile);
  const workspace=path.join(profile,'workspace.json');
  const saved=JSON.stringify({projects:['projeto'],accounts:['conta'],sessions:['sessão']});
  await fs.writeFile(workspace,saved);
  const win=platform==='win32';
  const target=path.join(folder,win?'ReversaShip.exe':'meu app.AppImage');
  const original=Buffer.concat([image,Buffer.from('anterior')]);
  await fs.writeFile(target,original,{mode:0o750});
  const stat=await fs.stat(target);
  const options={target,platform,profile,projects:()=>[],uid:stat.uid};
  const fixtureData=fixture();
  const release=offer(fixtureData.data,'0.9.0',platform,'x64');
  return {...fixtureData,options,folder,original,release,target,mode:stat.mode,
    intact:async()=>assert.equal(await fs.readFile(workspace,'utf8'),saved)};
}

for (const platform of ['win32','linux']) {
  test(platform+' recusa truncamento, hash errado e alteração após baixar',async t=>{
    const s=await sandbox(t,platform);
    const name=s.release.pkg.name, bytes=s.bodies.get(name);
    const stage=()=>prepare(s.options,s.release,s.request);
    s.bodies.set(name,bytes.subarray(1));
    await assert.rejects(stage(),/incompleto/);
    s.bodies.set(name,Buffer.alloc(bytes.length));
    await assert.rejects(stage(),/SHA-256/);
    s.bodies.set(name,bytes);
    // A matching manifest cannot override a contradictory digest from the release.
    s.release.pkg.digest='sha256:'+'0'.repeat(64);
    await assert.rejects(stage(),/SHA-256 divergente/);
    s.release.pkg.digest='sha256:'+sha(bytes);
    const plan=await stage();
    await fs.appendFile(plan.file,'mudou');
    const opened=[];
    assert.equal(await replace(plan,async (exe,args,env)=>opened.push([exe,env.REVERSASHIP_UPDATE_FAILED])),false);
    assert.deepEqual(opened,[[s.target,'hash']]);
    assert.deepEqual(await fs.readFile(s.target),s.original);
    await s.intact();
  });

  for (const fail of [false,true]) test(platform+(fail?' restaura e reabre após falha':' instala e reabre preservando perfil'),async t=>{
    const s=await sandbox(t,platform);
    const plan=await prepare(s.options,s.release,s.request);
    const started=[];
    const result=await replace(plan,async (file,args,env,installer)=>{
      started.push({file,args,failed:env.REVERSASHIP_UPDATE_FAILED});
      if (installer) {
        assert.equal(file,plan.file);
        assert.deepEqual(args,['/S','--updated']);
        await fs.writeFile(s.target,'nova');
        if (fail) throw Error('falha NSIS');
        const app=path.join(s.folder,'resources','app');
        await fs.mkdir(app,{recursive:true});
        await fs.writeFile(path.join(app,'package.json'),JSON.stringify({version:'0.10.0'}));
      } else if (fail && !env.REVERSASHIP_UPDATE_FAILED) throw Error('não abriu');
    });
    assert.equal(result,!fail);
    assert.equal(started.at(-1).file,s.target);
    assert.equal(started.at(-1).failed,fail?'install':undefined);
    assert.deepEqual(await fs.readFile(s.target),fail?s.original:plan.win?Buffer.from('nova'):image);
    assert.equal((await fs.stat(s.target)).mode,s.mode);
    await s.intact();
  });
}

async function renderer(overrides={}) {
  const f=fixture(),handlers={},events=new Set(),actions=[];
  const options={platform:'linux',arch:'x64',current:'0.9.0',target:'/fake.AppImage',request:f.request,
    busy:()=>false,notify:event=>events.forEach(fn=>fn(null,event)),open:url=>actions.push(url),
    stage:async()=>{actions.push('baixar');return {};},flush:async()=>{},
    launch:async()=>({start:()=>actions.push('instalar')}),quit:()=>actions.push('sair'),...overrides};
  registerAppUpdate((name,callback)=>{handlers['reversaship:'+name]=callback;},options);
  const window={},bar={hidden:true,children:[],append(item){this.children.push(item);}};
  const electron={contextBridge:{exposeInMainWorld:(key,value)=>{window[key]=value;}},
    ipcRenderer:{invoke:async (name,payload)=>({value:await handlers[name](payload)}),
      on:(_,fn)=>events.add(fn),removeListener:(_,fn)=>events.delete(fn)}};
  let capture;
  const document={createElement:()=>({}),getElementById:()=>bar,addEventListener:(_,fn)=>{capture=fn;}};
  vm.runInNewContext(await fs.readFile(require.resolve('../desktop/preload.cjs'),'utf8'),{require:()=>electron,document,setTimeout});
  await vm.runInNewContext(await fs.readFile(require.resolve('../app/app-update.js'),'utf8'),{window,document});
  const click=(name,isTrusted=true)=>{
    const target=bar.children.find(el=>el.textContent===name);
    capture({target,isTrusted});
    return target.onclick({isTrusted});
  };
  return {...f,bar,click,actions,api:window.reversaDesktop};
}

test('aviso e handlers de IPC em DOM e transporte simulados, novidades e Depois sem baixar',async()=>{
  const s=await renderer();
  assert.equal(s.bar.hidden,false);
  await s.click('Ver novidades');
  await s.click('Atualizar',false);
  await assert.rejects(s.api['app-update-install']({version:'0.10.0',confirmed:true}),/Atualizar/);
  await s.click('Depois');
  assert.equal(s.bar.hidden,true);
  assert.deepEqual(s.actions,[base+'tag/v0.10.0']);
  assert.equal(s.calls.length,1);
});

test('processo principal valida a origem IPC, espera a sessão e destrói a bandeja antes de sair',async()=>{
  const {request}=fixture(),handlers={},log=[],running=new Map([['ocupado',true]]);
  const main=await fs.readFile(require.resolve('../desktop/main.cjs'),'utf8');
  const sender={},event={sender,senderFrame:{url:'file:///app/index.html'}};
  const scope={
    ipcMain:{handle:(key,fn)=>{handlers[key]=fn;}},window:{webContents:sender},rendererUrl:event.senderFrame.url,
    process:{platform:'win32',arch:'x64'},appTarget:'fake.exe',pendingCommands:0,exiting:false,
    app:{isPackaged:true,getVersion:()=>'0.9.0',quit:()=>log.push('sair')},tray:{destroy:()=>log.push('bandeja')},
    store:{data:{sessions:{},projects:{}},writes:Promise.resolve()},sessions:{running},storage:{busy},
    notify:()=>{},registerAppUpdate:(handle,options)=>registerAppUpdate(handle,{...options,request,
      stage:async()=>{log.push('baixar');return {};},wait:async()=>{log.push('aguardar');running.clear();},
      launch:async()=>({start:()=>log.push('autorizar')})})
  };
  vm.runInNewContext(main.slice(main.indexOf('function handle('),main.indexOf('function projectAt('))+
    main.slice(main.indexOf('function registerDesktopUpdate('),main.indexOf('function registerHandlers('))+
    'registerDesktopUpdate()',scope);
  const check=handlers['reversaship:app-update-check'];
  await assert.rejects(check({...event,sender:{}}),/Origem/);
  const {value}=await check(event);
  const install=handlers['reversaship:app-update-install'];
  assert.match((await install(event,{version:'0.8.0',confirmed:true})).error,/Confira/);
  await install(event,{version:value.version,confirmed:true});
  assert.deepEqual(log,['aguardar','baixar','autorizar','bandeja','sair']);
  assert.equal(scope.exiting,true);
});

test('confirma a versão da janela somente na pasta temporária da instalação',async t=>{
  const s=await sandbox(t,process.platform);
  const plan=await prepare(s.options,s.release,s.request);
  const decoy=path.join(path.dirname(plan.dir),'outra-pasta');
  await fs.mkdir(decoy);
  await confirmLaunch(s.target,path.basename(decoy),'0.10.0');
  assert.deepEqual(await fs.readdir(decoy),[]);
  await confirmLaunch(s.target,'../perfil','0.10.0');
  await confirmLaunch(s.target,path.basename(plan.dir),'0.10.0');
  assert.equal(await fs.readFile(path.join(plan.dir,'pronto'),'utf8'),'0.10.0');
  await s.intact();
});

test('bloqueia instalação sobre projeto e arquivo Linux que não seja AppImage',async t=>{
  const win=await sandbox(t,'win32'),linux=await sandbox(t,'linux');
  win.options.projects=()=>[path.join(win.folder,'projeto')];
  await assert.rejects(prepare(win.options,win.release,win.request),/projetos/);
  await fs.writeFile(linux.target,'outro arquivo');
  await assert.rejects(prepare(linux.options,linux.release,linux.request),/AppImage/);
  assert.equal(win.calls.length+linux.calls.length,0);
});

test('aguarda tarefas no início, durante o download e até o último salvamento',async()=>{
  const job={running:true},data={sessions:{job},projects:{}};
  let waits=0,flushes=0,downloads=0;
  const s=await renderer({busy:()=>busy(data),
    wait:async()=>{
      assert.match(s.bar.children[0].textContent,/aguardar/);
      assert.deepEqual(s.actions,[]);
      waits++;
      job.running=false;
    },
    stage:async()=>{assert.equal(job.running,false);downloads++;job.running=true;return {};},
    flush:async()=>{if (++flushes===1) job.running=true;}
  });
  await Promise.all([s.click('Atualizar'),s.click('Atualizar')]);
  assert.equal(downloads,1);
  assert.equal(waits,3);
  assert.equal(flushes,2);
  assert.deepEqual(s.actions,['instalar','sair']);
});

for (const [code,reason] of [['ENOSPC',/Espaço/],['EACCES',/permissão/]]) {
  test('aviso mantém o app aberto em '+code,async()=>{
    const s=await renderer({stage:async()=>{throw Object.assign(Error(),{code});}});
    await s.click('Atualizar');
    assert.match(s.bar.children[0].textContent,reason);
    assert.deepEqual(s.actions,[]);
    await s.click('Depois');
    assert.equal(s.bar.hidden,true);
  });
}
