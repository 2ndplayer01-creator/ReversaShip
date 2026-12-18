const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {Store}=require('../desktop/store.cjs');
const {defaultProjectBase,projectBase}=require('../desktop/project-base.cjs');
const {discover}=require('../desktop/projects.cjs');

const standard='C:\\Projetos', alternative='D:\\Trabalhos';
const unexpected=()=>assert.fail('Não deveria solicitar escolha nem tocar no disco');
function profile(data={}){
  return {data:{accounts:{},projects:{},sessions:{},view:null,...data},saves:0,async save(){this.saves++}};
}
function filesystem({absent=false,denied=[],blocked=false}={}){
  const calls=[];
  const fail=code=>{throw Object.assign(Error(code),{code})};
  return {calls,
    async stat(p){calls.push(['stat',p]);if(absent)fail('ENOENT')},
    async mkdir(p){calls.push(['mkdir',p]);if(blocked)fail('EACCES')},
    async folderAt(p){calls.push(['folderAt',p]);return p},
    async access(p,flags){calls.push(['access',p,flags]);if(denied.includes(p))fail('EACCES')},
    async open(p,flags){
      calls.push(['open',p,flags]);
      if(denied.includes(p))fail('EACCES');
      return {async close(){calls.push(['close',p])}};
    },
    async readdir(p){calls.push(['readdir',p]);return []}
  };
}
const windowsBase=(store,choose,initial,io)=>projectBase(store,choose,initial,io,'win32');
test('primeira abertura usa C:\\Projetos existente sem criar arquivo ou solicitar escolha',async()=>{
  const store=profile(),io=filesystem();
  assert.equal(await windowsBase(store,unexpected,undefined,io),standard);
  assert.equal(store.saves,1);
  assert.deepEqual(io.calls.map(c=>c[0]),['stat','folderAt','open','readdir','close']);
  assert.equal(io.calls[2][2],'r+');
});
test('se faltar a base padrão, cria somente ela com a permissão do usuário',async()=>{
  const store=profile(),io=filesystem({absent:true});
  assert.equal(await windowsBase(store,unexpected,undefined,io),standard);
  assert.deepEqual(io.calls.filter(c=>c[0]==='mkdir'),[['mkdir',standard]]);
});
test('gravação recusada ou criação negada exigem escolha válida e persistem na reabertura',async()=>{
  for(const absent of [false,true]){
    const store=profile(),io=filesystem({absent,blocked:true,denied:[standard,'E:\\Restrito']});
    const rejected=[];
    const chosen=await windowsBase(store,p=>{
      rejected.push(p);return rejected.length===1?'E:\\Restrito':alternative;
    },undefined,io);
    assert.deepEqual(rejected,[standard,'E:\\Restrito']);
    assert.equal(chosen,alternative);
    assert.equal(store.saves,1);
    const restored=profile(structuredClone(store.data));
    assert.equal(await windowsBase(restored,unexpected,undefined,{}),alternative);
    assert.equal(restored.saves,0);
  }
});
test('cancelar ou falhar ao salvar não conclui a configuração',async()=>{
  const store=profile(),io=filesystem({denied:[standard]});
  assert.equal(await windowsBase(store,()=>null,undefined,io),null);
  assert.equal(store.saves,0);
  store.save=async()=>{throw Error('sem espaço')};
  await assert.rejects(windowsBase(store,()=>alternative,undefined,io),/sem espaço/);
  assert.equal(store.data.projectBase,undefined);
});
test('atualização preserva contas, sessões, cadastro, decisões e preferências',async()=>{
  for(const data of [{view:{hiddenProjects:['a'],folderScan:{decisions:{a:'part'}}}},{projects:{a:{folder:'D:\\App'}}},
    {accounts:{a:{}}},{sessions:{paused:{running:false}}}]){
    const store=profile(data),before=structuredClone(store.data);
    assert.equal(await windowsBase(store,unexpected,undefined,{}),standard);
    assert.deepEqual(store.data,{...before,projectBase:standard});
  }
});
test('Linux escolhe uma base no HOME e checa permissão sem abrir a pasta em r+',async()=>{
  const home='/home/eric', expected=home+'/Projetos';
  assert.equal(defaultProjectBase('linux', home),expected);
  assert.equal(defaultProjectBase('win32', home),standard);
  const store=profile(),io=filesystem({absent:true});
  assert.equal(await projectBase(store,unexpected,expected,io,'linux'),expected);
  assert.deepEqual(io.calls.map(c=>c[0]),['stat','mkdir','folderAt','access','readdir']);
  assert.equal(io.calls[3][2],7);
  assert.equal(await projectBase(store,unexpected,'/outra/pasta',{},'linux'),expected);
  const transferred=profile({projectBase:alternative});
  assert.equal(await projectBase(transferred,unexpected,expected,{},'linux'),alternative);
  assert.equal(transferred.saves,0);
});
test('Linux recusa caminho de Windows e permite uma base alternativa absoluta',async()=>{
  const store=profile(),io=filesystem({denied:['/home/eric/Projetos']}),rejected=[];
  assert.equal(await projectBase(store,p=>{
    rejected.push(p);
    return rejected.length===1?'/home/eric/Projetos':'/home/eric/Trabalhos';
  },standard,io,'linux'),'/home/eric/Trabalhos');
  assert.deepEqual(rejected,[standard,'/home/eric/Projetos']);
  assert.ok(io.calls.every(c=>c[1]!==standard));
  assert.equal(store.saves,1);
});
test('pasta nativa real, varredura de leitura e reabertura pelo Store',async t=>{
  const lab=await fs.mkdtemp(path.join(os.tmpdir(),'rs-base-'));
  const linux=process.platform==='linux';
  const base=path.join(lab,linux?'Projetos':'Pasta'),data=path.join(lab,'Perfil');
  t.after(async()=>{if(path.dirname(lab)===os.tmpdir()&&path.basename(lab).startsWith('rs-base-'))await fs.rm(lab,{recursive:true,force:true})});
  const first=await new Store(data).open();
  const home=process.env.HOME;
  try {
    if(linux) process.env.HOME=lab;
    assert.equal(await projectBase(first,unexpected,linux?undefined:base),base);
  } finally {
    if(linux && home===undefined) delete process.env.HOME;
    else if(linux) process.env.HOME=home;
  }
  await fs.mkdir(path.join(base,'Apps','Painel'),{recursive:true});
  const file=path.join(base,'Apps','Painel','package.json');
  await fs.writeFile(file,'{}');
  const before=await fs.stat(file);
  const listing=await discover(base);
  assert.equal(listing.children[0].children[0].entryFile,'package.json');
  assert.deepEqual(await fs.readdir(base),['Apps']);
  assert.equal((await fs.stat(file)).mtimeMs,before.mtimeMs);
  assert.equal(await fs.readFile(file,'utf8'),'{}');
  const reopened=await new Store(data).open();
  assert.equal(await projectBase(reopened,unexpected,alternative),base);
});
