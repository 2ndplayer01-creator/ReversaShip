const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(require.resolve('../app/'+name),'utf8');
test('Casa de máquinas usa o circuito do aplicativo e reconstitui a atividade em ordem antes de Tarefas',()=>{
  const f={window:{}};
  vm.runInNewContext(read('tour-film.js'),f);
  const {tape,parts,chunks}=f.window.reversaFilm;
  const index=tape.findIndex(step=>step.frame==='machine');
  const frames=['machine','machineAnalysis','machineReview'];
  assert.deepEqual(Array.from(tape.slice(index,index+4),step=>step.frame),[...frames,'tracking']);
  for(const name of frames){
    const pane=Array.from(parts[name],i=>chunks[i]).join('');
    assert.match(pane,/<div data-film-machine><\/div>/);
    assert.doesNotMatch(pane,/film-agent-current|Atividade gravada|Nenhuma etapa em aberto|@/);
    assert.match(pane,/Conta fict.cia/);
    assert.equal(tape.find(step=>step.frame===name).at,19);
  }
  assert.match(read('workspace.js'),/reversaMachineCircuit\.create\(body,events,\{name:roomName,onAgent:showAgent\}\)/);
  assert.match(read('tour.js'),/reversaMachineCircuit\.create\(board,events,/);
  assert.match(tape[index+1].text,/passagens em ordem/);
});
