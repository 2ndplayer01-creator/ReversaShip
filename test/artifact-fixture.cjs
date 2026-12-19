'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

module.exports = async function fixture(t) {
  const parent = await fs.realpath(os.tmpdir());
  const base = await fs.mkdtemp(path.join(parent, 'rs-p1-'));
  const root = path.join(base, 'managed');
  const output = path.join(base, 'release');
  await fs.mkdir(output);
  t.after(async () => {
    if (path.dirname(base) !== parent || await fs.realpath(base) !== base) throw Error('Fixture redirecionada');
    await fs.rm(base, { recursive:true });
  });
  return { base, root, output };
};
