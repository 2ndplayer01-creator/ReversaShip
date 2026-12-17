const path = require('node:path');
const { available, execute } = require('./process.cjs');

// Use a newer official Windows installation for both the picker and execution.
// Never search the current project or run an arbitrary copy found on PATH.
async function desktopBinary() {
  const powershell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const script = "(Get-AppxPackage -Name OpenAI.Codex | Where-Object PackageFamilyName -eq 'OpenAI.Codex_2p2nqsd0c76g0' | Select-Object -First 1).InstallLocation";
  const { stdout } = await execute(powershell, ['-NoProfile', '-NonInteractive', '-Command', script],
    { cwd: process.env.SystemRoot, windowsHide:true, timeout:5000 });
  const folder = stdout.trim();
  if (!path.isAbsolute(folder)) return null;
  return path.join(folder, 'app', 'resources', 'codex.exe');
}

function newerVersion(info, bundled) {
  const match = /^codex-cli (\d+)\.(\d+)\.(\d+)$/.exec(info.trim());
  if (!match) return false;
  const current = bundled.split('.').map(Number);
  const delta = match.slice(1).map((n,i) => Number(n) - current[i]);
  return delta.find(n => n !== 0) > 0;
}

async function codexBinary() {
  const pack = path.dirname(require.resolve('@openai/codex-win32-' + process.arch + '/package.json'));
  const arch = process.arch === 'arm64' ? 'aarch64' : 'x86_64';
  const bundled = path.join(pack, 'vendor', arch + '-pc-windows-msvc', 'bin', 'codex.exe');
  if (process.platform === 'win32') {
    try {
      const binary = await desktopBinary();
      if (binary) {
        const { stdout } = await execute(binary, ['--version'], { cwd:path.dirname(binary), windowsHide:true, timeout:3500 });
        if (newerVersion(stdout, require('@openai/codex/package.json').version)) return binary;
      }
    } catch { /* Desktop is optional. The packaged executor is independent. */ }
  }
  return available(bundled);
}

module.exports = { codexBinary, newerVersion };
