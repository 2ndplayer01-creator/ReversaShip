'use strict';

const { randomUUID } = require('node:crypto');

const isSession = value => typeof value === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value);

function createMcpDesktop({notify, confirm, eligible, sessionMatches}) {
  let request = null;
  const drafts = new Map();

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
      request = {id,key:project.key,route,done};
      signal.addEventListener('abort', abort, {once:true});
      notify({kind:'mcp-documentation',id,project:project.key,...(route ? {route} : {})});
    });
  }

  function receipt({id, project, session, claim, draft, draftState} = {}) {
    if (draftState) {
      const current = drafts.get(id);
      if (!current || current.key!==project || current.session || current.status==='cancelado_no_app') return false;
      if (draftState==='cancel') current.status='cancelado_no_app';
      else if (draftState==='starting' && current.status==='rascunho_aberto') current.status='aguarda_inicio_no_app';
      else if (draftState==='blocked' && current.status==='aguarda_inicio_no_app') current.status='bloqueado';
      else if (draftState==='bind' && current.status==='aguarda_inicio_no_app' &&
          isSession(session) && sessionMatches?.(project,current.fluxo,session)) current.session=session;
      else return false;
      return true;
    }
    if (!request || request.id !== id || request.key !== project) return false;
    if (claim === true) {
      if (request.claimed) return false;
      request.claimed = true;
      return true;
    }
    if (request.claimed && request.route?.action==='draft' && draft===true) {
      const track=['corrigir','criar_funcao'].includes(request.route.fluxo);
      if(track){
        drafts.set(id,{key:project,fluxo:request.route.fluxo,status:'rascunho_aberto'});
        if (drafts.size>64) drafts.delete(drafts.keys().next().value);
      }
      request.done({status:'draft',...(track?{id}:{})});
      return true;
    }
    const result=!request.claimed ? {status:'unavailable'} :
      request.route?.action==='draft' ? {status:'unavailable'} :
      isSession(session) ? {status:'started',session} : {status:'unavailable'};
    request.done(result);
    return true;
  }

  return {
    dispatch,
    requestDocumentation:(p, signal, stillHolds) => dispatch(p, undefined, signal, stillHolds),
    draftStatus:id=>drafts.get(id),
    receipt
  };
}
module.exports = { createMcpDesktop };
