
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createRequire } = require('node:module');
const { bundledCodexParts } = require('../desktop/codex-runtime.cjs');

const root = path.resolve(process.argv[2] || '.');
const packageFile = path.join(root, 'package.json');
const resolve = relative => path.join(root, relative);
const read = file => JSON.parse(fs.readFileSync(resolve(file), 'utf8'));
const requireFromProduct = createRequire(packageFile);
const spec = JSON.parse(fs.readFileSync(packageFile, 'utf8'));
const platform = process.env.REVERSASHIP_RUNTIME_PLATFORM || process.platform;
const arch = process.env.REVERSASHIP_RUNTIME_ARCH || (platform === 'win32' ? 'x64' : process.arch);
const nativeCodex = bundledCodexParts(platform, arch);

for (const [name, expected] of Object.entries(spec.dependencies)) {
  const meta = read('node_modules/' + name + '/package.json');
  assert.equal(meta.version, expected, name);
}

assert.match(requireFromProduct('markdown-it')().render('**ReversaShip** https://example.invalid'), /<strong>ReversaShip<\/strong>/);
assert.equal(requireFromProduct('js-yaml').load('demo: true').demo, true);
assert.ok(fs.statSync(resolve('node_modules/lucide/dist/umd/lucide.js')).size > 0);

const reversa = read('node_modules/reversa/package.json');
const cli = typeof reversa.bin === 'string' ? reversa.bin : reversa.bin.reversa;
assert.ok(typeof cli === 'string' && fs.statSync(resolve('node_modules/reversa/' + cli)).isFile());
for (const name of ['inquirer', 'ora', 'semver']) {
  assert.doesNotThrow(() => createRequire(resolve('node_modules/reversa/package.json')).resolve(name), name);
}
const codex = read('node_modules/@openai/codex/package.json');
assert.ok(fs.statSync(resolve('node_modules/@openai/codex/' + codex.bin.codex)).isFile());
const codexPath = resolve(path.join('node_modules', nativeCodex.packageName, 'vendor', nativeCodex.target, 'bin', nativeCodex.executable));
assert.ok(fs.statSync(codexPath).size > 0);
if (platform === 'linux') fs.accessSync(codexPath, fs.constants.X_OK);

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(resolve(file))).digest('hex');
if (platform === 'win32') {
  assert.equal(sha256('desktop/bin/github-cli-LICENSE.txt'), '8999137010582da29456c10e0a628bf3fa7ead05ab3ae5f424ad25cd0dd94574');
  assert.equal(sha256('desktop/bin/gh.exe'), '2dba4233aa9e8ae3d4b779ea575d2fcc12641f6ef077fd4febe5e8fb1b895f62');
}
for (const file of ['CREDITOS.md','app/tour-calculator-LICENSE.txt','node_modules/mermaid/dist/mermaid.min.js','node_modules/mermaid/LICENSE','node_modules/mermaid/THIRD_PARTY_NOTICES']) {
  assert.ok(fs.statSync(resolve(file)).size > 0, file);
}
console.log('Runtime ReversaShip ' + spec.version + ' (' + platform + '/' + arch + '): dependências conferidas.');
