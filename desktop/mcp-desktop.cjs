'use strict';

const { randomUUID } = require('node:crypto');

const isSession = value => typeof value === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value);

function createMcpDesktop({notify, confirm, eligible}) {
  let request = null;

  async function dispatch(project, route, signal, stillHolds) {
    if (signal.aborted) return {status:'canceled'};
    if (!eligible(project,route)) return {status:'unavailable'};
    if (!await confirm(project,signal,route)) return {status:signal.aborted ? 'canceled' : 'declined'};
    if (!await stillHolds()) return {status:'canceled'};
    if (request || !eligible(project,route)) return {status:'unavailable'};
    return new Promise(resolve => {
      const id = randomUUID();
      const done = result => {
        if (request?.id !== id) return;
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        request = null;
        resolve(result);
      };
      const abort = () => done({status:'canceled'});
      const timer = setTimeout(() => done({status:'unavailable'}), 4000);
      request = {id,key:project.key,draft:route?.action==='draft',done};
      signal.addEventListener('abort', abort, {once:true});
      notify({kind:'mcp-documentation',id,project:project.key,...(route ? {route} : {})});
    });
  }

  function receipt({id, project, session, claim, draft} = {}) {
    if (!request || request.id !== id || request.key !== project) return false;
    if (claim === true) {
      if (request.claimed) return false;
      request.claimed = true;
      return true;
    }
    const result=!request.claimed ? {status:'unavailable'} :
      request.draft ? {status:draft===true ? 'draft' : 'unavailable'} :
      isSession(session) ? {status:'started',session} : {status:'unavailable'};
    request.done(result);
    return true;
  }

  return {
    dispatch,
    requestDocumentation:(p, signal, stillHolds) => dispatch(p, undefined, signal, stillHolds),
    receipt
  };
}
module.exports = { createMcpDesktop };
