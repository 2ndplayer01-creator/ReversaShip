'use strict';

// Offline sensitivity checks. Never load a modified module in the source checkout.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const desktop = process.argv.includes('--electron');

// Suite, unique test prefix, source file, exact fragment and its replacement.
// A stale fragment, skip, timeout or load failure is NOT a detected regression.
const checks = [
  ['executor', 'Codex pede modelo', 'desktop/providers.cjs',
    'config?.model ? {model:config.model,allowProviderModelFallback:false}',
    'config?.model ? {model:config.model,allowProviderModelFallback:true}'],
  ['antigravity', 'resposta vazia', 'desktop/antigravity.cjs',
    'model.currentValue!==id || ', ''],
  ['anthropic', 'Claude trata chave', 'desktop/anthropic.cjs',
    'if(data.model!==settings.model)throw missing();', ''],
  ['ollama', 'resultado auxiliar exige', 'desktop/ollama.cjs',
    'reply.model!==model || ', ''],
  ['openrouter', 'tarefa OpenRouter', 'desktop/openrouter.cjs',
    'if(response.model!==model)throw missing();', ''],
  ['openrouter', 'duas funções concorrentes', 'desktop/openrouter.cjs',
    'allow_fallbacks:false,require_parameters:true},\n      messages:[{role:\'system\',content:instructions}',
    'allow_fallbacks:true,require_parameters:true},\n      messages:[{role:\'system\',content:instructions}'],
  ['openrouter', 'cofre nativo obrigatório', 'desktop/openrouter.cjs',
    "'kwallet6']", "'kwallet6','basic_text']"],
  ['edit-policy', 'Git limpo continua', 'desktop/edit-policy.cjs',
    'return withPolicyExclusion(folder, publish);', 'return publish();'],
  ['edit-policy', 'Git limpo continua', 'desktop/edit-policy-git.cjs',
    "'/.reversa/reversa-config.json'", "'/.reversa/'"],
  ['updates', 'sem aprovação, com outra', 'desktop/updates.cjs',
    'input.confirmed!==true ||', ''],
  ['updates', 'o plano vem da receita', 'desktop/delivery.cjs',
    '--untracked-files=normal', '--untracked-files=no'],
  ['session-recovery', 'turno em andamento', 'desktop/session-recovery.cjs',
    "path.relative(project.folder,thread.cwd)!=='' || ", ''],
  ['storage', 'perfil divergente', 'desktop/storage.cjs',
    'await check(cache);', ''],
  ['storage', 'inventário mede', 'desktop/storage.cjs',
    'item.at<newest.at', 'item.at<=newest.at'],
  ['app-update', 'win32 recusa truncamento', 'desktop/app-update.cjs',
    'await download(pkg,request,file)!==hash', '!(await download(pkg,request,file))'],
  ['app-update', 'win32 recusa truncamento', 'desktop/app-update.cjs',
    'asset.digest && asset.digest!==', 'false && asset.digest!=='],
  ['app-update', 'linux recusa truncamento', 'desktop/update-worker.cjs',
    "hash.digest('hex')!==plan.hash", 'false'],
  ['antigravity', 'seletor Google', 'app/workspace.js',
    'modelField.disabled=!models.length;', 'modelField.disabled=!models.length; modelField.value=models[0].id;'],
  ['medallion', 'Ouro rejeita controles', 'desktop/interpreter/gold.cjs',
    'unique(list.map(([key])=>key)) && ', '']
];
if (desktop) checks.push(['desktop', 'modelo do projeto sem cadastro', 'app/workspace.js',
  'commit.disabled=!!account||!current;', 'commit.disabled=false;']);

function run(cwd, suite, prefix, broken) {
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap',
    '--test-name-pattern=^'+prefix, 'test/'+suite+'.test.cjs'], {
    cwd, encoding:'utf8', windowsHide:true, timeout:30000,
    env:{...process.env, RS_OLLAMA_SMOKE:'',
      REVERSASHIP_TEST_INSTALLED_EXE:'', GIT_ALLOW_PROTOCOL:'file', GIT_TERMINAL_PROMPT:'0'}
  });
  if (result.error) throw result.error;
  const log = result.stdout + result.stderr;
  assert.equal(result.status, broken ? 1 : 0, log);
  assert.match(log, /^# tests 1\r?$/m, log);
  assert.ok(log.includes((broken ? 'not ok' : 'ok')+' 1 - '+prefix), log);
  assert.match(log, /^# skipped 0\r?$/m, log);
  assert.match(log, /^# cancelled 0\r?$/m, log);
  if (broken) assert.match(log, /code: 'ERR_ASSERTION'/, log);
}

// Electron ignores NODE_PATH. Use a disposable tree alongside the tests so
// both processes resolve the installed packages without a writable junction.
const dir = fs.mkdtempSync(path.join(__dirname,'rs-controls-'));
try {
  for (const folder of ['desktop','desktop/interpreter','app','test']) {
    fs.mkdirSync(path.join(dir,folder));
  }
  const files = new Set(['package.json','app/workspace.js','app/work-manager.js','desktop/reversa-guide.json']);
  if (desktop) {
    for (const name of fs.readdirSync(path.join(root,'app'),{withFileTypes:true})) {
      if (name.isFile()) files.add('app/'+name.name);
    }
    for (const resource of ['lucide/dist/umd/lucide.js','markdown-it/dist/browser/markdown-it.umd.min.js']) {
      const file = 'node_modules/'+resource;
      fs.mkdirSync(path.dirname(path.join(dir,file)),{recursive:true});
      files.add(file);
    }
  }
  for (const folder of ['desktop','desktop/interpreter']) {
    for (const name of fs.readdirSync(path.join(root,folder))) {
      if (name.endsWith('.cjs')) files.add(folder+'/'+name);
    }
  }
  for (const [suite] of checks) files.add('test/'+suite+'.test.cjs');
  for (const file of files) fs.copyFileSync(path.join(root,file),path.join(dir,file));

  for (const [suite,prefix,source,from,to] of checks) {
    const file = path.join(dir,source);
    const original = fs.readFileSync(file,'utf8');
    const normalized = original.replaceAll('\r\n','\n');
    assert.equal(normalized.split(from).length,2,source+' · '+from);
    run(dir,suite,prefix,false);
    fs.writeFileSync(file,normalized.replace(from,to));
    run(dir,suite,prefix,true);
    fs.writeFileSync(file,original);
    console.log('OK → ERR_ASSERTION | '+source+' | '+prefix+' | '+from.split('\n')[0]);
  }
} finally {
  fs.rmSync(dir,{recursive:true,force:true});
}
