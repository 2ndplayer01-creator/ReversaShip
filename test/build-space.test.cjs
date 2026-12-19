'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const fixture = require('./artifact-fixture.cjs');
const { checkSpace, floor } = require('../desktop/build-space.cjs');

test('mede o destino existente mais próximo, sem criar pastas, e repete a consulta', async t => {
  const { output } = await fixture(t);
  const target = path.join(output, 'ausente', 'pacote');
  let bytes = floor - 1;
  const read = async folder => { assert.equal(folder, output); return bytes; };
  await assert.rejects(checkSpace([target],read), e => e.message.includes(target) && /1 byte\b/.test(e.message));
  for (bytes of [floor, floor+1]) await checkSpace([target],read);
  for (bytes of [NaN, Infinity, null, -1, 0.5]) await assert.rejects(checkSpace([target],read), /verificar/);
  await assert.rejects(checkSpace([target],async()=>{throw Error('EACCES');}), /verificar/);
  assert.deepEqual(await fs.readdir(output), []);
});

test('orçamento + margem, déficit no segundo destino, sem somar a margem duas vezes', async t => {
  const { base, output } = await fixture(t);
  const mib = 1024 ** 2;
  const read = async dest => (dest === base ? 5000 : 900) * mib;
  await assert.rejects(checkSpace([base,output],read,800*mib,200*mib), /104857600 bytes.*100 MiB/);
  await checkSpace([base,output],async()=>1000*mib,800*mib,200*mib);
});
