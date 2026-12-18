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

function bundledCodexParts(platform = process.platform, arch = process.arch) {
  if (!['win32', 'linux'].includes(platform) || !['x64', 'arm64'].includes(arch)) {
    throw Error('Codex empacotado indisponível nesta plataforma: ' + platform + ' (' + arch + ').');
  }
  const windows = platform === 'win32';
  const cpu = arch === 'arm64' ? 'aarch64' : 'x86_64';
  return {
    packageName: '@openai/codex-' + platform + '-' + arch,
    target: cpu + (windows ? '-pc-windows-msvc' : '-unknown-linux-musl'),
    executable: windows ? 'codex.exe' : 'codex',
  };
}

async function codexBinary() {
  const { packageName, target, executable } = bundledCodexParts();
  const pack = path.dirname(require.resolve(packageName + '/package.json'));
  const bundled = path.join(pack, 'vendor', target, 'bin', executable);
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

module.exports = { codexBinary, newerVersion, bundledCodexParts };
