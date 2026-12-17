// Persist the provider's final contract in its existing session, before any
// presentation or completion checks. Never copy credentials or tool payloads.
function freezeSnapshot(value) {
  if (!value || typeof value!=='object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const child of Object.values(value)) freezeSnapshot(child);
  return value;
}

function captureTurn(job, result) {
  const log = job.turnLog ??= [];
  const sequence = n => Number.isSafeInteger(n) && n>0 ? n : 0;
  const number = Math.max(sequence(job.turns),sequence(log.at(-1)?.number)) + 1;
  const original = { kind: result.kind, text: result.text };
  if (Object.hasOwn(result, 'title')) original.title = result.title;
  if (Array.isArray(result.fields)) original.fields = structuredClone(result.fields);
  freezeSnapshot(original);
  const receipt = { number, skill: job.skill, version: job.version, original };
  if (result.source && typeof result.source==='object') {
    const {format,phase,answers,turnId,itemId}=result.source;
    const source={};
    for (const [name,value] of Object.entries({format,phase,turnId,itemId})) {
      if (typeof value==='string' && value) source[name]=value;
    }
    if (Number.isSafeInteger(answers) && answers>=0) source.answers=answers;
    receipt.source=Object.freeze(source);
  }
  log.push(receipt);
  job.turns = number;
  return receipt;
}

module.exports = { captureTurn };
