'use strict';

const depths = Object.freeze({essencial:'Essencial',completa:'Completa',detalhada:'Detalhada'});
const layouts = Object.freeze({
  sugestao:'Usar a sugestão do Scout',partes:'Parte do sistema',uso:'Uso no dia a dia',funcionalidades:'Funcionalidade'
});
const flows = Object.freeze({
  documentar:{nome:'Documentar projeto',kind:'docs',path:'standard',action:'start'},
  revisar_documentacao:{nome:'Revisar documentação',kind:'docs',path:'reviewer',action:'draft'},
  corrigir:{nome:'Consertar algo',kind:'bug',path:'standard',action:'draft'},
  criar_funcao:{nome:'Criar uma função',kind:'feature',path:'standard',action:'draft'}
});

function routeFor({fluxo,profundidade,organizacao,contexto}) {
  if (!Object.hasOwn(flows,fluxo)) return null;
  const choice = flows[fluxo];
  if (choice.action!=='start' && (profundidade!==undefined || organizacao!==undefined)) return null;
  if (profundidade!==undefined && !Object.hasOwn(depths,profundidade) ||
      organizacao!==undefined && !Object.hasOwn(layouts,organizacao)) return null;
  if (contexto!==undefined && (!['corrigir','criar_funcao'].includes(fluxo) || typeof contexto!=='string' ||
      !contexto.trim() || contexto.length>600 || /[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/.test(contexto))) return null;
  return {...choice,fluxo,...(contexto ? {contexto:contexto.trim()} : {}), options:{mode:'guided',...(profundidade ? {depth:depths[profundidade]} : {}),
    ...(organizacao ? {layout:layouts[organizacao]} : {})}};
}

function availableFlows() {
  return Object.entries(flows).map(([id,entry]) => ({
    fluxo:id,nome:entry.nome,operacao:entry.action==='start' ? 'iniciar_com_confirmacao_no_app' : 'abrir_rascunho_no_app',
    ...(entry.action==='start' ? {opcoes:{profundidade:Object.keys(depths),organizacao:Object.keys(layouts)}} :
      ['corrigir','criar_funcao'].includes(id) ? {opcoes:{contexto:'texto de até 600 caracteres para revisão local; só é enviado se o proprietário responder no app'}} : {})
  }));
}

module.exports = { routeFor, availableFlows, flowIds:Object.keys(flows), depthOptions:Object.keys(depths), layoutOptions:Object.keys(layouts) };
