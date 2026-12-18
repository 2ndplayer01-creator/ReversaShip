// A view over discovered and registered entries. Never writes to a project or changes a scan decision.
(function (root, build) {
  if (typeof module === 'object' && module.exports) module.exports = build();
  else root.reversaList = build();
})(globalThis, function () {
  'use strict';
  const keyOf = value => value.replaceAll('/', '\\').replace(/\\+$/, '').toLowerCase();
  const join = (base, relative) => base.replace(/\\+$/, '') + '\\' + relative;
  const inside = (base, path) => keyOf(path).startsWith(keyOf(base) + '\\');
  const external = (base, path) => keyOf(base) !== keyOf(path) && !inside(base, path);

  // A manual choice always addresses the selected directory. Reuse only its exact
  // registration, even when a scan treated this directory as a group or a part.
  function selection(base, path, projects, folders, grouping = '') {
    const outside = external(base, path);
    if (outside && grouping && !inside(grouping, path)) {
      throw Error('Escolha uma pasta que contenha o projeto ou deixe o agrupamento em branco.');
    }
    const existing = Object.keys(projects).find(id => projects[id].path && keyOf(projects[id].path) === keyOf(path));
    const found = !outside && folders.find(row => keyOf(join(base,row.path)) === keyOf(path));
    return {id: existing || newId(projects, path, found), groupBase: outside ? grouping : ''};
  }

  function newId(projects, path, found) {
    // A migrated local ID can still belong to a different folder.
    if (found && !projects['local/' + found.path]) return 'local/' + found.path;
    const candidate = 'pasta/' + keyOf(path);
    let id = candidate, suffix = 1;
    while (projects[id]) id = candidate + '|' + suffix++;
    return id;
  }

  function tree(base, folders, projects, current, scan) {
    const roots = new Map(), detached = [], groups = new Set(), discovered = new Set();
    function node(path, grouping) {
      const internal = inside(base, path);
      const anchor = internal ? base : grouping && inside(grouping, path) ? grouping : '';
      const parts = anchor ? path.slice(keyOf(anchor).length + 1).split(/[\\/]+/).filter(Boolean) : [];
      let parent = roots, prefix = anchor, item;
      // A loose project has no menu parents, even if another project is its disk parent.
      if (!parts.length) parts.push(path.split(/[\\/]/).filter(Boolean).at(-1));
      for (const name of parts) {
        prefix = anchor ? join(prefix, name) : path;
        const key = keyOf(prefix);
        if (!parent.has(key)) parent.set(key, {key,path:prefix,name,entries:[],children:new Map()});
        item = parent.get(key);
        parent = item.children;
      }
      return item;
    }
    for (const folder of folders) {
      const item = node(join(base,folder.path));
      discovered.add(keyOf(item.path));
      item.found = folder;
      item.scanKey = folder.path.toLowerCase();
    }
    for (const [id,p] of Object.entries(projects)) {
      const entry = {id,name:p.name,path:p.path};
      if (!p.path) { detached.push(entry); continue; }
      const explicit = p.openedManually || p.production || p.github || p.stage || p.taskLedger?.length ||
        p.engine?.history?.length || p.engine?.queue?.length || !id.startsWith('local/');
      if (!explicit && id !== current && !discovered.has(keyOf(p.path))) continue;
      const item = node(p.path,p.groupBase);
      item.entries.push(entry);
      if (explicit) item.own = true;
    }
    function flatten(item) {
      const children = [...item.children.values()].flatMap(flatten);
      const known = item.found;
      const dir = 'dir/' + item.scanKey;
      const independent = item.own || scan.decisions[dir] === 'project' || scan.known[dir]?.hasEntry;
      const group = known?.group || children.length > 0;
      const leaves = group && !independent ? [] : item.entries.slice();
      if (!leaves.length && known && !known.group && (!group || independent))
        leaves.push({id:newId(projects,item.path,known),name:known.name,path:item.path});
      if (!children.length) return leaves;
      groups.add(item.key);
      const key = inside(base,item.path) ? item.key.slice(keyOf(base).length+1) : item.key;
      return [...leaves,{name:item.name,key,path:item.path,children}];
    }
    return {rows:[...roots.values()].flatMap(flatten).concat(detached),groups};
  }

  function expandParents(rows, id, expanded) {
    for (const row of rows) {
      if (row.id === id) return true;
      if (row.children && expandParents(row.children,id,expanded)) {
        expanded[row.key] = true;
        return true;
      }
    }
    return false;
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
  return {tree,visible,roomFilter,selection,external,join,expandParents};
});
