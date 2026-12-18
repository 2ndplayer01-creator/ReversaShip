'use strict';

const { spawnSync } = require('node:child_process');
const { readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const suites = require('../test/medallion-suites.json');

const root = resolve(__dirname, '..');
const tiers = ['bronze', 'prata', 'ouro'];
const sorted = values => [...values].sort();
const equal = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const fail = message => {
  console.error(message);
  process.exit(2);
};

if (!equal(Object.keys(suites), tiers) || !tiers.every(tier =>
  Array.isArray(suites[tier]) && suites[tier].length > 0 &&
  suites[tier].every(name => typeof name === 'string' && /^[a-z0-9-]+\.test\.cjs$/.test(name))
)) fail('O mapa de testes deve ter, em cada camada, pelo menos uma suíte válida.');

const assigned = tiers.flatMap(tier => suites[tier]);
if (new Set(assigned).size !== assigned.length)
  fail('Uma suíte está em mais de uma camada do Medallion.');

const discovered = readdirSync(resolve(root, 'test'), { withFileTypes: true })
  .filter(file => file.isFile() && file.name.endsWith('.test.cjs'))
  .map(file => file.name);
if (!equal(assigned, discovered)) {
  const missing = sorted(discovered.filter(name => !assigned.includes(name)));
  const extra = sorted(assigned.filter(name => !discovered.includes(name)));
  fail('Mapa Medallion fora de sincronia.' +
    '\nSem camada: ' + (missing.join(', ') || '-') +
    '\nArquivo ausente: ' + (extra.join(', ') || '-'));
}

if (process.argv.length !== 2) fail('Use npm test no Windows para rodar a suíte completa.');
if (process.platform !== 'win32') fail('A suíte completa precisa do Windows para abrir o aplicativo desktop.');

const github = spawnSync('powershell.exe', ['-NoProfile', '-File', 'scripts/prepare-github.ps1'], {
  cwd: root, stdio: 'inherit', windowsHide: true,
});
if (github.error) fail(github.error.message);
if (github.status !== 0) fail('Não foi possível preparar o GitHub CLI oficial usado pelo teste isolado.');

const replay = spawnSync(require('electron'), ['scripts/test-tour-desktop.cjs'], {
  cwd: root, stdio: 'inherit', windowsHide: true,
});
if (replay.error) fail(replay.error.message);
const cases = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...assigned.map(name => 'test/' + name)], {
  cwd: root, stdio: 'inherit',
});
if (cases.error) fail(cases.error.message);
if (replay.status !== 0 || cases.status !== 0) process.exit(1);
