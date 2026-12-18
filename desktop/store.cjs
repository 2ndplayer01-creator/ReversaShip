const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');

// Windows can briefly deny replacement while another process reads the snapshot.
// Keep the last good file in place and retry the same rename inside the write queue.
async function replaceSnapshot(temporary, destination, beforeReplace) {
  for (let wait = 20; ; wait *= 2) {
    if (beforeReplace) await beforeReplace();
    try {
      return await fs.rename(temporary, destination);
    } catch (error) {
      if (wait > 320 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error;
      await delay(wait);
    }
  }
}

class Store {
  constructor(folder) {
    this.folder = folder;
    this.file = path.join(folder, 'workspace.json');
    this.data = { accounts: {}, projects: {}, sessions: {}, view: null };
    this.writes = Promise.resolve();
  }

  async open() {
    await fs.mkdir(this.folder, { recursive: true });
    try {
      const saved = JSON.parse(await fs.readFile(this.file, 'utf8'));
      this.data = { ...this.data, ...saved };
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    for (const project of Object.values(this.data.projects)) {
      if (!project.remote) continue;
      project.production = project.remote;
      project.folder = null;
      delete project.remote;
      for (const job of Object.values(this.data.sessions)) {
        if (job.project === project.key) job.legacyRemote = true;
      }
    }
    return this;
  }

  // Link mutators are synchronous and side-effect-free outside the supplied state.
  // Stage on a copy and expose the link only once disk has accepted it.
  save(linkChange) {
    const write = async () => {
      const snapshot = linkChange ? structuredClone(this.data) : this.data;
      if (linkChange) linkChange(snapshot);
      const body = JSON.stringify(snapshot);
      const temporary = path.join(this.folder, 'workspace-' + randomUUID() + '.tmp');
      try {
        await fs.writeFile(temporary, body, { flag: 'wx' });
        await replaceSnapshot(temporary, this.file);
        if (linkChange) linkChange(this.data);
      } finally {
        await fs.rm(temporary, { force: true }).catch(() => {});
      }
    };
    this.writes = this.writes.catch(() => {}).then(write);
    return this.writes;
  }
}

module.exports = { Store, replaceSnapshot };
