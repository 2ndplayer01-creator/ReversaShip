const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs/promises');
const {prepareWindowsPython} = require('../desktop/process.cjs');

test('o executor do Windows encontra o Python registrado sem trocar ambientes definidos pela pessoa', {
  skip: process.platform !== 'win32'
}, async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'rs-python-'));
  t.after(async () => {
    if (path.dirname(root) === os.tmpdir() && path.basename(root).startsWith('rs-python-')) {
      await fs.rm(root, { recursive:true, force:true });
    }
  });
  const alias = path.join(root, 'Microsoft', 'WindowsApps');
  const runtime = path.join(root, 'Python', 'pythoncore-3.14-64');
  const custom = path.join(root, 'custom');
  const python = dir => path.join(dir, 'python.exe');
  for (const dir of [alias,runtime,custom]) {
    await fs.mkdir(dir,{recursive:true});
    await fs.writeFile(python(dir),'');
  }
  const registered = async () => [python(runtime)];
  const base = { LOCALAPPDATA:root, Path:[root,alias,custom].join(';') };
  const chosen = {...base};
  await prepareWindowsPython(chosen,registered);
  assert.equal(chosen.Path, [root,runtime,alias,custom].join(';'));
  assert.equal(chosen.PYTHONUTF8,'1');
  const before = {...chosen};
  await prepareWindowsPython(chosen,registered);
  assert.deepEqual(chosen,before);
  const encoding = {...base, PYTHONUTF8:'0'};
  await prepareWindowsPython(encoding,registered);
  assert.equal(encoding.PYTHONUTF8,'0');
  for (const overrides of [{Path:[custom,alias].join(';')},{Path:custom},{VIRTUAL_ENV:custom},
      {CONDA_PREFIX:custom},{PYTHONHOME:custom}]) {
    const env = {...base,...overrides};
    await prepareWindowsPython(env,registered);
    assert.deepEqual(env,{...base,...overrides});
  }
  for (const lookup of [async()=>[],async()=>[python(custom)],async()=>[python(runtime),python(custom)],
      async()=>[python(path.join(root,'Python','pythoncore-3.12-64'))],async()=>{throw Error('sem registro')}]) {
    const env = {...base};
    await prepareWindowsPython(env,lookup);
    assert.deepEqual(env,base);
  }
});
