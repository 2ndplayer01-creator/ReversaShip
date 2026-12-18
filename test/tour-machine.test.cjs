const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('Casa de maquinas reconstitui a atividade na ordem da gravacao antes de Tarefas',()=>{
  const f={window:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../app/tour-film.js'),'utf8'),f);
  const {tape,parts,chunks}=f.window.reversaFilm;
  const names=['Scout','Arque\u00f3logo','Detetive','Arquiteto','Redator','Design System','Revisor'];
  const index=tape.findIndex(step=>step.frame==='machine');
  const frames=['machine','machineAnalysis','machineReview'];
  assert.deepEqual(Array.from(tape.slice(index,index+4),step=>step.frame),[...frames,'tracking']);
  frames.forEach((name,position)=>{
    const pane=Array.from(parts[name],i=>chunks[i]).join('');
    const evidence=pane.match(/<div class="film-doc-evidence">[\s\S]*?<\/div>/)[0];
    const rendered=Array.from(evidence.matchAll(/<li(?: class="film-agent-current")?><strong>([^<]+)<\/strong>/g),entry=>entry[1]);
    assert.deepEqual(rendered,names.slice(0,[2,4,7][position]));
    assert.equal((evidence.match(/Em ação na gravação/g)||[]).length,1);
    assert.equal(evidence.match(/class="film-agent-current"><strong>([^<]+)/)[1],names[[1,3,6][position]]);
    assert.match(pane,/Conta fict.cia/);
    assert.doesNotMatch(pane,/Nenhuma etapa em aberto|reversa-archaeologist|@/);
  });
  assert.match(tape[index+1].text,/ordem registrada/);
});
