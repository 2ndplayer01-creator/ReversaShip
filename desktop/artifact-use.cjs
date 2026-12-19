'use strict';
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');

// Probe only. No paths are interpolated into the PowerShell program. Exclusive
// opens detect sharing violations even for processes outside our process tree.
const windowsProbe = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.Encoding]::UTF8
$request = [Console]::In.ReadToEnd() | ConvertFrom-Json
foreach ($p in Get-CimInstance Win32_Process) {
  if ($p.ProcessId -eq $PID) { continue }
  if ($request.children -contains $p.ParentProcessId) { exit 2 }
  if ($p.CommandLine -and $p.CommandLine.IndexOf($request.lab,[StringComparison]::OrdinalIgnoreCase) -ge 0) { exit 2 }
  if ($p.ExecutablePath -and $p.ExecutablePath.StartsWith($request.lab,[StringComparison]::OrdinalIgnoreCase)) { exit 2 }
}
foreach ($item in $request.entries) {
  $name = [IO.Path]::Combine($request.lab,$item.name)
  if ([IO.File]::GetAttributes($name) -band [IO.FileAttributes]::ReparsePoint) { exit 3 }
  if (!$item.dir) {
    $h = [IO.File]::Open($name,'Open','Read','None')
    $h.Dispose()
  }
}
[Console]::Write('idle')
`;

function windowsIdle(lab, entries, children) {
  return new Promise(resolve => {
    const exe = path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
    const child = execFile(exe, ['-NoProfile','-NonInteractive','-Command',windowsProbe],
      { windowsHide:true, timeout:30000 }, (error, stdout) => resolve(!error && stdout === 'idle'));
    child.stdin.on('error', () => resolve(false));
    child.stdin.end(JSON.stringify({ lab, entries, children }));
  });
}

async function linuxIdle(lab) {
  // Labs are private (0700). Inspect handles, working directories and mappings
  // of the user that owns the lab. Any inaccessible process vetoes cleanup.
  for (const name of await fs.readdir('/proc')) {
    if (!/^\d+$/.test(name)) continue;
    const base = '/proc/' + name;
    try {
      if ((await fs.stat(base)).uid !== process.getuid()) continue;
      const paths = ['cwd','exe',...(await fs.readdir(base + '/fd')).map(fd => 'fd/' + fd)];
      for (const entry of paths) {
        let target;
        try { target = await fs.readlink(base + '/' + entry); }
        catch (e) {
          if (entry.startsWith('fd/') && e.code === 'ENOENT') continue;
          throw e;
        }
        if (target === lab || target.startsWith(lab + '/')) return false;
      }
      if ((await fs.readFile(base + '/maps','utf8')).includes(lab + '/')) return false;
    } catch (error) {
      if (error.code !== 'ENOENT' || await fs.stat(base).catch(e => {
        if (e.code !== 'ENOENT') throw e;
      })) return false;
    }
  }
  return true;
}

module.exports = async function idle(lab, entries, children = []) {
  if (process.platform === 'win32') return windowsIdle(lab, entries, children);
  if (process.platform === 'linux') return linuxIdle(lab);
  return false;
};
