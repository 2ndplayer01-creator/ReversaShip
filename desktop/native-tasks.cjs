const { readRecords, queueRecord, jsonRecord, paths } = require('./work-records.cjs');

async function forwardProgress(project) {
  const batch = queueRecord(await jsonRecord(project, paths.queue));
  if (!batch?.items || batch.warning) return null;
  return { batch, total: batch.items.length, done: batch.items.filter(item => item.state === 'done' || item.state === 'skipped').length };
}

module.exports = { nativeTasks: readRecords, forwardProgress };
