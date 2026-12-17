// A view over discovered and registered entries. Never writes to a project or changes a scan decision.
(function (root, build) {
  if (typeof module === 'object' && module.exports) module.exports = build();
  else root.reversaList = build();
})(globalThis, function () {
  'use strict';
  const keyOf = value => value.replaceAll('/', '\\').replace(/\\+$/, '').toLowerCase();
  function tree(base, folders, projects, current, scan) {
    const nodes = new Map(), roots = [], detached = [];
    const baseKey = keyOf(base);
    function node(path) {
      const key = keyOf(path);
      if (!nodes.has(key)) nodes.set(key, {key, path, name:path.split(/[\\/]/).filter(Boolean).at(-1), entries:[], children:[]});
      return nodes.get(key);
    }
    for (const folder of folders) {
      const item = node(base + '\\' + folder.path);
      item.found = folder;
      item.scanKey = folder.path.toLowerCase();
    }
    for (const [id,p] of Object.entries(projects)) {
      const entry = {id,name:p.name,path:p.path};
      if (!p.path) { detached.push(entry); continue; }
      const key = keyOf(p.path);
      const registered = p.openedManually || p.production || p.github || p.stage || p.taskLedger?.length ||
        p.engine?.history?.length || p.engine?.queue?.length || !id.startsWith('local/');
      if (!nodes.has(key) && !registered && id !== current) continue;
      const group = node(p.path);
      group.entries.push(entry);
      if (p.production || p.github || p.stage || p.taskLedger?.length || p.engine?.history?.length ||
          p.engine?.queue?.length || id.startsWith('novo-')) group.own = true;
    }
    // Match complete path components, even for nested registrations outside the scan root.
    for (const item of nodes.values()) {
      let up = item.key;
      while (up.includes('\\')) {
        up = up.slice(0, up.lastIndexOf('\\'));
        if (nodes.has(up)) break;
      }
      const parent = up !== item.key && nodes.get(up);
      (parent ? parent.children : roots).push(item);
    }
    const groups = new Set();
    function flatten(item) {
      const children = item.children.flatMap(flatten);
      const known = item.found;
      const dir = 'dir/' + item.scanKey;
      const independent = item.own || scan.decisions[dir] === 'project' || scan.known[dir]?.hasEntry;
      const group = known?.group || children.length > 0;
      if (group) groups.add(item.key);
      const leaves = group && !independent ? [] : item.entries.slice();
      if (!leaves.length && known && !known.group && (!group || independent))
        leaves.push({id:'local/'+known.path,name:known.name,path:item.path});
      if (!group) return leaves;
      if (!children.length && !leaves.length) return [];
      const key = item.key.startsWith(baseKey+'\\') ? item.key.slice(baseKey.length+1) : item.key;
      return [{name:item.name,key,path:item.path,children:[...leaves,...children]}];
    }
    return {rows:[...roots.flatMap(flatten),...detached],groups};
  }

  function visible(rows, hidden) {
    return rows.flatMap(row => {
      if (!row.children) return hidden.has(row.id) ? [] : [row];
      const children = visible(row.children,hidden);
      return children.length ? [{...row,children}] : [];
    });
  }

  // Follow actual ledger links, never infer parentage or completion from free text or a name.
  function roomFilter(ledger = []) {
    const byId = new Map(ledger.map(row=>[row.id,row]));
    const closed = row => row?.archivedAt || ['Encerrada','Encerrado pela sessão'].includes(row?.status);
    function excluded(id) {
      const seen = new Set();
      while (id && byId.has(id) && !seen.has(id)) {
        const row = byId.get(id);
        if (closed(row)) return true;
        seen.add(id);
        id = row.heldWith || row.parent;
      }
      return false;
    }
    return {
      task: trace => !closed(trace) && !excluded(trace.runId || trace.taskId) &&
        (byId.has(trace.runId) || trace.outcome !== 'Encerrada' && trace.steps?.at(-1)?.[0] !== 'done'),
      step: event => event.state !== 'future' && event.state !== 'done' && !closed(event) &&
        !excluded(event.taskId || event.runId || event.parent) && !excluded(event.traceOwner) &&
        !excluded(event.traceOwner ? event.traceOwner+'/item/'+event.id : event.id)
    };
  }
  return {tree,visible,roomFilter};
});
