// Usage: node scripts/replay-interpreter.cjs <laboratory> <report.json>
// No Codex connection. No transcript bodies or project files are copied into the report.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { captureTurn, resolveTurn, interpret } = require('../desktop/interpreter/index.cjs');
const manager = require('../app/work-manager.js');
const { chromium } = require('playwright-core');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));

function inspectCritical(checks, turnByName) {
  const expected = [
    ['APROVO O DIFF','CONTINUAR'], 'CONTINUAR', 'Aprovo o plano apresentado.',
    'Aprovo apenas o diff de testes apresentado.', 'Aprovo o diff apresentado.',
    'findings', 'findings', 'choices', 'choices', 'choices', 'Aprovo o diff apresentado.',
    'Confirmo o veredito spec-correta.', 'choices', 'CONTINUAR', 'choices',
    'APROVO O PLANO', 'APROVO OS TESTES', 'APROVO A CORREÇÃO', 'choices'
  ];
  assert.equal(checks.length, expected.length);
  return checks.map(({source,turn,raw}, index) => {
    const found = turnByName.get(source+':'+turn);
    assert.equal(found.text, raw);
    const x = found.projection.interaction;
    const values = x?.actions?.map(a => a.value);
    const observed = values?.length > 1 ? values : values?.[0] || x?.command || x?.type;
    assert.deepEqual(observed, expected[index], source+' #'+turn);
    if (x.type === 'findings') assert.deepEqual(x.ids,['F-SPEC-01','F-DADOS-01','F-BORDAS-01','F-TESTES-01']);
    if (x.type === 'choices') {
      const options = x.groups.map(group => group.options.map(pair => pair[0]));
      const target = { 7:[['1','0']], 8:[['1','2','3','4']], 9:[['1','2','3']],
        12:[['1','2','3','4'],['critical','high','medium','low'],['P0','P1','P2','P3']],14:[['1','2','3']],18:[['1','2','3']] };
      assert.deepEqual(options, target[index]);
    }
    return {source, turn, observed};
  });
}

async function checkRenderer(controls) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless:true });
  try {
    const page = await browser.newPage({ offline: true });
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    // Provide the same secure-context UUID API as the Electron window, fully offline.
    await page.route('https://replay.invalid/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
    await page.goto('https://replay.invalid/');
    await page.addScriptTag({ path: path.join(__dirname,'../app/answer-help.js') });
    await page.addScriptTag({ path: path.join(__dirname,'../app/interaction-controls.js') });
    const results = await page.evaluate(items => {
      function h(tag, text, cls) {
        const e = document.createElement(tag);
        if (text !== undefined) e.textContent = text;
        if (cls) e.className = cls;
        return e;
      }
      function btn(parent,label,fn,cls) {
        const b = h('button', label, cls);
        b.type = 'button'; b.onclick = fn; parent.append(b); return b;
      }
      return items.map(interaction => {
        const sent=[], host=document.body;
        host.replaceChildren();
        const rendered = window.renderReversaDecision({ interaction,host, draft:{}, ready:()=>true,
          answer:t=>sent.push(t), save:()=>{}, h,btn, attachments:panel=>{
            btn(panel,interaction.label,()=>{});
          } });
        if (!rendered || sent.length || host.querySelector('input:checked') ||
            Array.from(host.querySelectorAll('select')).some(e=>e.value)) return 'unexpected default';
        const form=host.querySelector('form');
        if (interaction.type==='attachment') {
          if(host.querySelector('.work-response > .work-decision button')?.textContent!==interaction.label)return 'missing picker';
        } else if (interaction.type==='actions'||interaction.type==='command') {
          form.querySelectorAll('button').forEach(b=>b.click());
          const expected=interaction.actions?.map(x=>x.value)||[interaction.command];
          if (JSON.stringify(sent)!==JSON.stringify(expected)) return 'wrong command';
        } else if (interaction.type==='confirmation') {
          form.querySelector('button').click();
          if (sent[0]!==interaction.value) return 'wrong confirmation';
        } else {
          const submit = form.querySelector('button[type=submit]');
          if(!submit.disabled) return 'empty form enabled';
          for(const e of form.querySelectorAll('select,textarea,input')) {
            if(e.tagName==='SELECT')e.selectedIndex=1;
            else if(e.type==='checkbox')e.checked=e===form.querySelector('input');
            else e.value='Exemplo de laboratório';
            e.dispatchEvent(new Event('input',{bubbles:true}));
            e.dispatchEvent(new Event('change',{bubbles:true}));
          }
          if(sent.length) return 'implicit reply';
          submit.click();
          if(sent.length!==1||!sent[0])return 'no reply';
          if(interaction.type==='choices') {
            const selects=Array.from(form.querySelectorAll('select')).slice(0,interaction.groups.length);
            const expected=interaction.groups.map(g=>g.options[0][0]);
            if(sent[0].split('\n')[0]!==expected.join(', '))return 'wrong selection';
            for(const [i,select] of selects.entries()) {
              for(const [value,name] of interaction.groups[i].options) {
                select.value=value;
                select.dispatchEvent(new Event('change',{bubbles:true}));
                expected[i]=value;
                const detail=interaction.detail;
                if(detail) {
                  const extra=Array.from(form.querySelectorAll('textarea,select')).filter(e=>!selects.includes(e)&&!e.parentElement.hidden);
                  if(!detail.when.includes(value)) {
                    if(extra.length)return 'hidden branch still active';
                    submit.click();
                    if(sent.at(-1)!==value)return 'sent hidden branch';
                    continue;
                  }
                  if(extra.length!==1||extra[0].disabled)return 'missing branch';
                  const input=extra[0];
                  input.value='';
                  input.dispatchEvent(new Event('input',{bubbles:true}));
                  if(!submit.disabled)return 'missing required detail';
                  for(const [id] of detail.options||[['Detalhe']]){
                    const count=sent.length;
                    input.value=id;
                    input.dispatchEvent(new Event('change',{bubbles:true}));
                    if(sent.length!==count)return 'implicit detail';
                    submit.click();
                    if(sent.length!==count+1||sent.at(-1)!==value+(detail.options?' ':'\n')+id)return 'incorrect branch';
                  }
                  continue;
                }
                const active=Array.from(form.querySelectorAll('textarea')).filter(e=>!e.parentElement.hidden);
                const required=interaction.requireContext?1:interaction.groups.filter((group,n)=>{
                  const label=group.options.find(([id])=>id===expected[n])[1].replace(/[*\x60]/g,'').trim();
                  return group.followup?.value===expected[n]||/^outr[oa]\b/i.test(label);
                }).length;
                if(active.length!==required)return 'wrong dependent fields '+name;
                for(const [index,field] of active.entries()){
                  field.value='';
                  field.dispatchEvent(new Event('input',{bubbles:true}));
                  if(!submit.disabled&&!interaction.groups.some(g=>g.otherOptional))return 'missing dependent answer';
                  if(interaction.groups[i].otherOptional&&submit.disabled)return 'unrequested detail is mandatory';
                  field.value='Resposta '+index+' '+value;
                  field.dispatchEvent(new Event('input',{bubbles:true}));
                }
                const count=sent.length;
                submit.click();
                if(sent.length!==count+1||sent.at(-1).split('\n')[0]!==expected.join(', '))return 'lost option '+name;
                if(sent.at(-1).split('\n').length!==1+required||active.some(e=>!sent.at(-1).includes(e.value)))return 'wrong dependent answers';
              }
              select.selectedIndex=1;
              select.dispatchEvent(new Event('change',{bubbles:true}));
              expected[i]=select.value;
            }
          }
          if(interaction.type==='multiple'){
            for(const e of form.querySelectorAll('input[type=checkbox]'))e.checked=true;
            submit.click();
            if(sent.at(-1)!==interaction.options.map(([id])=>id).join(', '))return 'wrong multiple selection';
            if(interaction.skip){
              Array.from(form.querySelectorAll('button')).find(b=>b.textContent==='Pular').click();
              if(sent.at(-1)!==interaction.skip)return 'skip included selected options';
            }
          }
          if(interaction.numbered && sent[0]!==interaction.fields.map(([id])=>id+'. Exemplo de laboratório').join('\n'))return 'lost numbering';
          if(interaction.shortcut){
            form.querySelector('button[type=button]').click();
            if(sent.at(-1)!==interaction.shortcut)return 'shortcut included other answers';
          }
          if(interaction.type==='findings'&&!sent[0].includes(interaction.ids[0]))return 'wrong finding';
        }
        const custom=host.querySelector('details textarea');
        custom.value='Resposta livre de teste';
        custom.dispatchEvent(new Event('input',{bubbles:true}));
        host.querySelector('details button').click();
        if(sent.at(-1)!==custom.value)return 'custom answer missing';
        return null;
      });
    },controls);
    assert.deepEqual(results.flatMap((e,i)=>e?[[i,e]]:[]),[]);
    // Exercise the real help component separately from the untouched form checks above.
    const checked=await page.evaluate(async items=>{
      const host=document.body;
      const h=(tag,text,cls)=>{
        const el=document.createElement(tag);
        if(text!==undefined) el.textContent=text;
        if(cls) el.className=cls;
        return el;
      };
      const btn=(parent,label,handler,cls)=>{
        const b=h('button',label,cls); b.type='button';b.onclick=handler;parent.append(b);return b;
      };
      let answered=0,panels=0,drafts=0;
      for(const interaction of items){
        host.replaceChildren();
        const run={token:'replay',current:{}};
        const assist=({field,caption,...ui})=>window.reversaAnswerHelp.mount({
          ...ui,h,btn,run,icon:()=>h('span'),request:{question:'test',field,caption},
          desktop:{'answer-help':async()=>({guidance:'Orientação de teste',suggestion:'Rascunho de teste'})}
        });
        window.renderReversaDecision({interaction,host,draft:{},ready:()=>true,answer:()=>answered++,
          save:()=>{},h,btn,attachments:panel=>btn(panel,interaction.label,()=>{}),assist});
        const available=[...host.querySelectorAll('.answer-help')].filter(el=>!el.closest('details')&&!el.previousElementSibling.hidden);
        const expected=interaction.type==='fields'?interaction.fields.length:interaction.type==='choices'?interaction.groups.length:1;
        if(available.length<expected)throw Error('Faltou ajuda em '+interaction.type);
        for(const panel of available){
          panel.querySelector('.help-ask').click();
          await Promise.resolve();
          if(panel.querySelector('.help-guidance')?.textContent!=='Orientação de teste')throw Error('Ajuda indisponível em '+interaction.type);
          panel.querySelector('.help-close').click();
          panels++;
        }
        if(answered||host.querySelector('input:checked')||[...host.querySelectorAll('select,textarea')].some(x=>x.value))throw Error('Ajuda mudou o formulário');
        // Accept each suggested text, including the alternative free-text response.
        // No session answer is permitted until the person submits the form.
        for(const panel of host.querySelectorAll('.answer-help')){
          const input=panel.previousElementSibling?.querySelector('textarea');
          if(!input||panel.previousElementSibling.hidden||panel.hasAttribute('data-explain'))continue;
          panel.querySelector('.help-ask').click();
          await Promise.resolve();
          const accept=panel.querySelector('.help-options .rr-primary');
          if(accept.hidden||accept.disabled)throw Error('Sugestão indisponível em '+interaction.type);
          accept.click();
          if(answered||input.value!=='Rascunho de teste')throw Error('Aceitar não preservou o rascunho em '+interaction.type);
          drafts++;
        }
      }
      return {panels,drafts};
    },controls);
    console.log('Painéis de ajuda testados:',checked.panels);
    console.log('Sugestões aceitas sem envio:',checked.drafts);
    assert.deepEqual(errors,[]);
    return results.length;
  } finally { await browser.close(); }
}

async function main() {
  const [root, output] = process.argv.slice(2);
  const directory=path.join(root,'evidencias');
  const catalog=read(path.join(root,'catalogo.json'));
  const checks=read(path.join(root,'revisao-independente','controles.json')).checks;
  const controls=[], receipts=[], turnByName=new Map(), totals={};
  const covered=new Set();
  let intermediate=0, empty=0, typed=0, safeguards=0;
  for(const file of fs.readdirSync(directory).filter(file=>file.endsWith('.json'))) {
    const r=read(path.join(directory,file));
    const source=path.basename(file,'.json');
    const signature=[r.flow,...r.args||[]].join(' ');
    covered.add(signature);
    let previous;
    const turns=[], job={ skill:r.flow };
    for(const [i,turn] of r.results.entries()) {
      const text=turn.messages?.findLast(m=>m.phase==='final_answer')?.text||turn.messages?.findLast(m=>!m.phase)?.text||turn.text||'';
      const ctx={skill:r.flow,previous,state:{answer_mode:r.mode}};
      if (turn.kind) typed++;
      const before=JSON.stringify(ctx);
      for(const m of [...turn.messages||[],...turn.events||[]]){
        if(m.phase!=='commentary'&&m.type!=='message')continue;
        assert.deepEqual(interpret({kind:'commentary',text:m.text},ctx),{});
        intermediate++;
      }
      // Native transcripts have no adapter classification. Exercise the question path
      // as an upper bound, without claiming these turns actually require a reply.
      const result={kind:turn.kind||'question',text,title:turn.title};
      // Synthetic variants are regression tests, never additional native turns.
      for (const variant of [{kind:'paused',text},{kind:'commentary',text},
          {kind:'question',text,fields:[{id:'native'}]},
          {kind:'question',text:'Exemplo de resposta:\n\n'+text},
          {kind:'question',text:'~~~~~~~~log\n'+text+'\n~~~~~~~~'}]) {
        const sample=captureTurn({skill:r.flow},variant);
        const response=resolveTurn(sample,ctx);
        assert(!response.interaction && !response.ambiguous && !response.responseKind && !response.reviewFile &&
          !response.delivery && sample.interpretation.rule!=='unrecognized',source+' #'+(i+1)+' '+variant.kind);
        safeguards++;
      }
      const projection=interpret(result,ctx);
      const receipt=captureTurn(job,result);
      const decision=resolveTurn(receipt,ctx);
      assert.equal(receipt.original.text,text);
      assert.equal(receipt.number,i+1);
      assert.equal(decision.reviewFile,projection.reviewFile);
      assert.deepEqual(decision.ambiguous,projection.ambiguous);
      assert(!['unrecognized','invalid-control'].includes(receipt.interpretation.rule),source+' #'+(i+1));
      assert.deepEqual(interpret(result,ctx),projection);
      assert.equal(JSON.stringify(ctx),before);
      assert.equal(result.text,text);
      if(!text)empty++;
      const action=manager.assess(result,projection).interaction;
      assert.deepEqual(decision.interaction,action);
      if (source==='integrado-reversa-autonomous-mesma-sessao' && i===1) {
        const questions=['Q-001','Q-002','Q-004'].map(title=>({title,status:'pending'}));
        const review=interpret(result,{...ctx,complete:true,questions});
        assert.equal(review.reviewFile,true);
        assert.equal(interpret(result,{...ctx,complete:true,questions:[]}).reviewFile,undefined);
      }
      const type=action?.type || projection.notice || (projection.ambiguous?'ambiguous':'original');
      totals[type]=(totals[type]||0)+1;
      if(action)controls.push(action);
      turnByName.set(source+':'+(i+1),{text,projection:{...projection,interaction:action}});
      assert.equal(decision.responseKind,projection.responseKind);
      assert.equal(decision.notice,projection.notice);
      if(decision.responseKind) assert(result.kind==='question' && !action && !decision.reviewFile && !decision.ambiguous);
      turns.push({number:i+1,type,sourceKind:turn.kind||null,rule:receipt.interpretation.rule,responseKind:decision.responseKind});
      previous={interaction:action};
    }
    receipts.push({source,signature,turns});
  }
  const missing=catalog.filter(x=>!covered.has([x.skill,...x.args].join(' ')));
  assert.deepEqual(missing,[]);
  const critical=inspectCritical(checks,turnByName);
  const rendered=await checkRenderer(controls);
  const summary={transcripts:receipts.length,turns:turnByName.size,typed,intermediate,empty,commands:catalog.length,
    rendered,critical:critical.length,safeguards,totals};
  console.log(summary);
  fs.writeFileSync(output,JSON.stringify({summary,critical,receipts},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
