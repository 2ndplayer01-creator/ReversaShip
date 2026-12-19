// Keep transport ordering separate from business decisions. Only the last final
// answer can own controls. Older messages are still useful to the reader.
const kinds = new Set(['question','message','completed','paused','github_push']);

function decode(text, validate) {
  const raw = typeof text==='string' ? text : '';
  const clean = raw.trim();
  const fence = clean.match(/^(\x60{3,}|~{3,})(?:json)?\s*(\{[\s\S]*\})\s*\1$/i);
  try {
    const result = JSON.parse(fence?.[2] || clean);
    if (kinds.has(result?.kind) && typeof result.text==='string' && result.text.trim() &&
        (!validate || validate(result))) {
      return { format:fence?'fenced':'json', result:{
        kind:result.kind, title:typeof result.title==='string'?result.title:'', text:result.text
      }};
    }
  } catch {}
  return { format:clean?'text':'empty', result:{kind:'message',title:'Mensagem do Reversa',text:raw} };
}

function outcome(text) {
  return decode(text).result;
}

class TurnMessages {
  constructor(report,validateFinal) {
    this.report=report;
    this.validateFinal=validateFinal;
    this.seen=new Set();
    this.answers=[];
  }

  add(item) {
    if (item?.type!=='agentMessage' || typeof item.text!=='string' || !item.text.trim()) return;
    const id=typeof item.id==='string' && item.id;
    const phase=item.phase ?? 'untagged';
    const key=id ? 'id:'+id : phase+'\n'+item.text;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    if (phase!=='final_answer' && phase!=='untagged') {
      this.report?.(item.text,phase==='commentary'?'commentary':'context');
      return;
    }
    this.answers.push({id,phase,text:item.text});
  }

  finish(turn, interrupted=false, startedId) {
    // Some transports repeat the entire turn, others only carry its last item.
    if (Array.isArray(turn?.items)) for (const item of turn.items) this.add(item);
    const final=this.answers.findLast(a=>a.phase==='final_answer') || this.answers.at(-1);
    for (const answer of this.answers) {
      if (answer!==final || interrupted) this.report?.(outcome(answer.text).text,'context');
    }
    const {result,format}=decode(final?.text,this.validateFinal);
    const source={format,phase:final?.phase||'missing',answers:this.answers.length};
    const id=turn?.id ?? startedId;
    if (typeof id==='string') source.turnId=id;
    if (final?.id) source.itemId=final.id;
    return {...result,source};
  }
}

module.exports={outcome,TurnMessages};
