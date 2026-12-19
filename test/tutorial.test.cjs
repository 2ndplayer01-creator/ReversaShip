'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '../app', file), 'utf8');
const script = read('tour.js');
const isolated = {};
vm.runInNewContext(read('tour-film.js'), {window: isolated});
const {tape, parts, chunks} = JSON.parse(JSON.stringify(isolated.reversaFilm));
const html = id => parts[id].map(i => chunks[i]).join('');

test('a reprodução tem alvos únicos e não contém superfícies externas ou comandos de negócio', () => {
  assert.doesNotMatch(script, /\b(?:fetch|require|import|reversaDesktop|XMLHttpRequest|WebSocket|localStorage|indexedDB|ipcRenderer|sessionStorage)\b|\.click\(|\.dispatchEvent\(/);
  for (const [id] of Object.entries(parts)) {
    const data = html(id);
    assert.doesNotMatch(data, /<(?:img|iframe|object|embed|link|style|script|form|audio|video|dialog)\b|\s(?:src|href|action|on\w+)\s*=|https?:|url\s*\(|C:\\Users\\|\b(?:\d+\.){3}\d+\b/i,id);
    assert.doesNotMatch(data, /@(?!(?:servidor-exemplo\.invalid))/i,id);
    assert.ok(tape.some(scene => scene.frame===id));
  }
  for (const {frame, at, label, text} of tape) {
    if(['machine','machineAnalysis','machineReview'].includes(frame)&&at===19){
      assert.equal(html(frame).split('data-film-machine').length,2,frame+' '+label);
      assert.match(script,/graph\.node\(count-1\)\.dataset\.film='19'/);
    }else assert.equal(html(frame).split('data-film="'+at+'"').length,2,frame+' '+label);
    assert.ok(text && label);
  }
});

test('o panorama agrupa todos os cartões principais e adicionais e abre Mais fluxos entre os dois', () => {
  const panorama=tape.filter(step=>step.group===2);
  assert.deepEqual(panorama.map(step=>step.panorama),['main','open','extra']);
  for(const [mode,expected] of [
    ['main',['Documentar projeto','Consertar algo','Criar uma função','Brainstorm','Otimizar','Migrar/reconstruir','Preparar deploy','Pedido personalizado']],
    ['extra',['Precificação','Definir princípios do projeto','Mapas e gráficos','Imagens e identidade visual','Entender os agentes']]
  ]){
    const step=panorama.find(s=>s.panorama===mode);
    assert.equal(new Set(step.together).size,expected.length);
    const buttons=Array.from(html(step.frame).matchAll(/<button[^>]*aria-label="([^"]+)" data-film="(\d+)"[^>]*>/g));
    assert.deepEqual(step.together.map(id=>buttons.find(b=>Number(b[2])===id)?.[1]),expected);
  }
  assert.match(html(panorama[1].frame),new RegExp('aria-label="Mais fluxos" data-film="'+panorama[1].at+'"'));
  assert.equal(panorama[1].together,undefined);
  assert.equal(tape[tape.indexOf(panorama.at(-1))+1].group,3);
});

test('conta, projeto, conexões, panorama, três exercícios e dois destinos de entrega', () => {
  assert.equal(tape[0].label,'Contas conectadas');
  let cursor=-1;
  for (const name of ['connected','project','setup','ssh-check','ssh-done','github-done','questions','questions-file',
    'more','extra','work','docs','waiting','machine','tracking','pending',
    'sum','request-bug','reference','request-feature','deploy-entry','deploy-new','deploy-existing','deploy-plan','deploy','review','send','sent','managed','managed-test','managed-confirm','managed-result']) {
    cursor=tape.findIndex((s,i)=>i>cursor && s.frame===name);
    assert.notEqual(cursor,-1,name);
  }
  assert.equal(tape.at(-1).frame,'managed-result');
  assert.deepEqual(tape.filter(s=>s.browser).map(s=>[s.frame,s.browser]),[['sum','bug'],['reference','local'],['percentual-resultado','percentage'],['managed-result','remote']]);
  assert.match(html('ssh-form'), /aluno@servidor-exemplo\.invalid/);
  assert.match(html('sent'), /A versão em uso não foi trocada pelo app/);
  for(const [frame] of Object.entries(parts).filter(([id])=>html(id).includes('film-calc')))assert.ok(tape.filter(s=>s.frame===frame).every(s=>s.browser),frame+' never renders fullscreen');
  assert.match(html('sum'), /value="6"/);
  assert.match(html('reference'), /value="5"/);
  assert.match(html('request-feature'), /200 × 10%/);
  assert.match(html('request-bug'), /2 \+ 3/);
});

test('envio simples termina sem ativação e o plano gerenciado distingue testar, autorizar e verificar', () => {
  const delivery = tape.slice(tape.findIndex(step=>step.frame==='deploy'));
  assert.deepEqual(delivery.map(step=>step.frame), [
    'deploy','review','send','sent','managed','managed-test','managed-test',
    'managed-confirm','managed-confirm','managed-result','managed-result'
  ]);
  for(const id of ['review','send','sent']) {
    assert.doesNotMatch(html(id), /Atualizar servidor|Confirmar atualização|Atualização verificada/);
  }
  assert.doesNotMatch(html('managed'), /Revisar envio|Revisão enviada/);
  assert.match(html('managed-test'), /Testar antes de atualizar/);
  assert.doesNotMatch(html('managed-test'), /Confirmar atualização|Atualização verificada/);
  const confirmed=html('managed-confirm');
  assert.match(confirmed,/✓ Backup.*✓ Ensaio de restauração isolado.*Agora · Enviar revisão por SSH.*Confirmar atualização/s);
  assert.doesNotMatch(confirmed,/✓ Ativar revisão|Atualização verificada/);
  const result=html('managed-result');
  assert.match(result,/Atualização verificada.*9f8e7d6c9f8e → a1b2c3d4a1b2.*✓ Enviar revisão por SSH.*✓ Ativar revisão.*✓ Verificar serviço/s);
  assert.doesNotMatch(result,/Confirmar atualização/);
});

test('preparação e revisão aparecem somente após o pedido de função, no capítulo final', () => {
  const labels=['Preparar deploy','Deploy local','Sua resposta','Me ajude a responder','Preparar do zero','Como atualizar','Salvar receita local','Revisar deploy','Conferir servidor por SSH'];
  const from=tape.findIndex(step=>step.group===6);
  assert(from>0);
  assert.equal(tape[from-1].frame,'percentual-resultado');
  assert.match(html('percentual-resultado'), /200 × 10% =/);
  assert.match(html('percentual-resultado'), /value="20"/);
  assert.match(html('pending'), /6 documentos disponíveis para consulta/);
  assert.match(html('pending'), /Preparar site da documentação/);
  assert.deepEqual(tape.slice(from,from+labels.length).map(step=>step.label),labels);
  assert.ok(tape.slice(from).every(step=>step.group===6));
  assert.ok(tape.slice(0,from).every(step=>!labels.filter(label=>!["Sua resposta","Me ajude a responder"].includes(label)).includes(step.label)&&
    !/Revisar envio|Enviar revisão por SSH|Atualizar servidor|Confirmar atualização|deploy/i.test(step.label+' '+step.text)));
  assert.match(html('deploy-entry'),/Migrar\/reconstruir.*Preparar deploy.*Pedido personalizado/s);
  assert.match(html('deploy-question'),/O que você deseja utilizar para o túnel de acesso externo\?/);
  assert.match(html('deploy-new'),/Preparar do zero/);
  assert.doesNotMatch(html('deploy-existing'),/Salvar receita local/);
  assert.match(html('deploy-plan'),/Conferir servidor por SSH/);
  assert.doesNotMatch(html('deploy-plan'),/Confirmar atualização/);
});
