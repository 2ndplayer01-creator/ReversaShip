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

const mode = process.argv[2];
if (mode === '--list') {
  for (const tier of tiers) console.log(tier + ': ' + suites[tier].join(', '));
  process.exit(0);
}

if (![...tiers, 'rapido', 'todos'].includes(mode) || process.argv.length !== 3)
  fail('Uso: node scripts/test-medallion.cjs bronze|prata|ouro|rapido|todos|--list');

if (['ouro', 'todos'].includes(mode) && process.platform !== 'win32')
  fail('Rode a camada Ouro no Windows.');

const run = mode === 'todos' ? tiers : mode === 'rapido' ? ['bronze', 'prata'] : [mode];
for (const tier of run) {
  console.log('\nMedallion: ' + tier + ' (' + suites[tier].length + ' suítes)');
  if (tier === 'ouro') {
    const proof = spawnSync(require('electron'), ['scripts/test-tour-desktop.cjs'], {
      cwd: root, stdio: 'inherit', windowsHide: true,
    });
    if (proof.error) fail(proof.error.message);
    if (proof.status !== 0) process.exit(proof.status ?? 1);
  }
  const child = spawnSync(process.execPath, ['--test', ...suites[tier].map(name => 'test/' + name)], {
    cwd: root,
    stdio: 'inherit',
  });
  if (child.error) fail(child.error.message);
  if (child.status !== 0) process.exit(child.status ?? 1);
}
