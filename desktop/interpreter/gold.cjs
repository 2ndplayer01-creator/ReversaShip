// A malformed control must not prevent the person from reading or answering
// the original request. Validate the entire control, never prune its choices.
const text = value => typeof value === 'string' && !!value.trim();
const unique = list => Array.isArray(list) && list.length > 0 && list.every(id=>text(id) && id===id.trim()) && new Set(list).size === list.length;
const pairs = list => Array.isArray(list) && list.every(row => Array.isArray(row) && row.length === 2 && row.every(text)) &&
  unique(list.map(([key])=>key)) && unique(list.map(([,label])=>label.replace(/[*\x60]/g,'').trim()));

function choices({ groups, detail, requireContext }) {
  if (!Array.isArray(groups) || !groups.length || !groups.every(g=>typeof g?.label === 'string' && pairs(g.options))) return false;
  if (requireContext !== undefined && (!text(requireContext) || detail || groups.length!==1)) return false;
  for (const {options,followup,otherOptional} of groups) {
    if (otherOptional!==undefined && typeof otherOptional!=='boolean') return false;
    if (followup === undefined) continue;
    if (detail || requireContext || !text(followup?.label) || !options.some(([id])=>id===followup.value)) return false;
  }
  if (!detail) return true;
  const allowed = new Set(groups[0].options.map(([id])=>id));
  return groups.length === 1 && text(detail.label) && unique(detail.when) &&
    detail.when.every(id=>allowed.has(id)) && (!detail.options || pairs(detail.options));
}

function validControl(c) {
  if (!c || typeof c!=='object') return false;
  if (c.actions!==undefined && c.type!=='actions') return false;
  if (c.shortcut!==undefined && c.type!=='fields') return false;
  if (c.inferred && (c.detail || c.requireContext || c.optional || !['fields','choices'].includes(c.type))) return false;
  switch (c?.type) {
    case 'command': return text(c.command) && (c.argument===undefined ||
      (c.command==='CONTINUAR' && text(c.argument) && !c.inferred));
    case 'confirmation': return text(c.label) && text(c.value);
    case 'actions': return Array.isArray(c.actions) && unique(c.actions.map(a=>a?.label)) && unique(c.actions.map(a=>a.value));
    case 'fields': return pairs(c.fields) && (!c.numbered || c.fields.every(([id],i)=>
      /^[1-9]\d*$/.test(id) && Number(id)===Number(c.fields[0][0])+i)) &&
      (c.shortcut===undefined || (c.numbered===true && !c.inferred && text(c.shortcut) &&
        /^(?:aceito os padrões|segue com os padrões|pode seguir com os padrões|segue com o padrão)$/i.test(c.shortcut)));
    case 'choices': return choices(c);
    case 'findings': return unique(c.ids);
    case 'multiple': return !c.none && text(c.label) && pairs(c.options) &&
      (c.skip === undefined || text(c.skip) && !c.options.some(([key])=>key===c.skip));
    case 'queueDecision': return text(c.blocked) && text(c.deferred);
    case 'attachment': return ['image','json','n8n'].includes(c.kind) && text(c.label) && text(c.action);
    default: return false;
  }
}

function present(silver) {
  switch (silver.intent) {
    case 'notice': return { notice:silver.rule };
    case 'review': return { reviewFile:true };
    case 'open': return silver.input ? { ambiguous:silver.input } : silver.responseKind ? {responseKind:silver.responseKind} : {};
    case 'optional':
    case 'request': return validControl(silver.control) ? { interaction:silver.control } : {};
    default: return {};
  }
}

// The observer is only allowed to reformat a literal question or its alternatives.
function allowedSuggestion(c) {
  return c?.inferred === true && validControl(c) && (c.type==='fields' || !c.groups.some(g=>g.followup));
}

module.exports = { present, allowedSuggestion };
