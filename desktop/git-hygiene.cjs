
'use strict';

const LIMIT=100 * 1024 * 1024;
const forbiddenFolders=new Set([
  'node_modules','win-unpacked','.next','.pytest_cache','__pycache__','coverage','.nyc_output',
  '.reversaship-local','.reversaship-runtime','.codex','.claude','deletar',
]);
const forbiddenFiles=/^(?:workspace\.json|credentials\.json|hosts\.yml|id_(?:rsa|ed25519|ecdsa|dsa)|.+\.(?:pfx|p12|key|dmp))$/i;
const publicEnv=/^\.env\.(?:example|sample|template|dist)$/i;
const obviousJunk=(parts,file)=>{
  if(parts.some((part,i)=>part==='win-unpacked'||forbiddenFolders.has(part)||
      (i>0&&parts[i-1]==='.reversa'&&['backups','sessions','logs','tmp'].includes(part))))return 'pasta gerada ou privada';
  if((/^\.env(?:\.|$)/i.test(file)&&!publicEnv.test(file))||forbiddenFiles.test(file))return 'arquivo local ou credencial';
  if(/^(?:.+ Setup \d+\.\d+\.\d+\.exe|.+\.exe\.blockmap)$/i.test(file))return 'instalador: use GitHub Releases';
  return '';
};

function inspectTree(output) {
  if (typeof output!=='string' || !output || !output.endsWith('\0')) throw Error('O Git não devolveu um inventário completo da versão.');
  const reasons=new Set();
  let count=0;
  for(const row of output.slice(0,-1).split('\0')){
    const split=row.indexOf('\t');
    const attrs=row.slice(0,split).trim().split(/\s+/);
    const name=row.slice(split+1), parts=name.split('/').map(x=>x.toLowerCase()), file=parts.at(-1);
    if(split<0||attrs.length!==4||!file||!['blob','commit'].includes(attrs[1]))throw Error('O Git não devolveu um inventário válido.');
    const size=attrs[1]==='blob'?Number(attrs[3]):0;
    if(!Number.isSafeInteger(size)||size<0)throw Error('O Git não informou o tamanho de um arquivo.');
    const issue=obviousJunk(parts,file)||(size>LIMIT?'arquivo acima de 100 MiB no Git':'');
    if(issue){count++;reasons.add(issue);}
  }
  return {count,reasons:[...reasons]};
}

async function assertPublishTree(git,commit) {
  if(!/^[0-9a-f]{40}$/i.test(commit))throw Error('Confira o commit antes de enviar.');
  const result=inspectTree((await git(['ls-tree','-r','-l','-z','--full-tree',commit])).stdout);
  if(result.count)throw Error(
    'Envio bloqueado: a revisão tem '+result.count+' item(ns) fora do Git ('+result.reasons.join('; ')+'). '+
    'Revise o commit no projeto. Nada foi apagado ou enviado.');
}
module.exports={inspectTree,assertPublishTree};
