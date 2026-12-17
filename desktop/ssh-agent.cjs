const fs = require('node:fs/promises');
const path = require('node:path');
const { execute } = require('./process.cjs');

// Only ssh-add sees the passphrase, in its own native console. No password in
// IPC, workspace.json, argv, logs or project files. Setup is explicitly opt-in.
const setup = [
  "$ErrorActionPreference='Stop'",
  "$service=Get-Service -Name ssh-agent",
  "if ($service.StartType -eq 'Disabled') {",
  "  $change='Set-Service -Name ssh-agent -StartupType Automatic -ErrorAction Stop; Start-Service -Name ssh-agent -ErrorAction Stop'",
  "  $p=Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') -Verb RunAs -WindowStyle Hidden -ArgumentList @('-NoProfile','-NonInteractive','-Command',$change) -Wait -PassThru",
  "  if ($p.ExitCode -ne 0) { exit 2 }",
  "} elseif ($service.Status -ne 'Running') { Start-Service -Name ssh-agent }",
  "$tool=Join-Path $env:SystemRoot 'System32\\OpenSSH\\ssh-add.exe'",
  "$quoted='\"'+$env:REVERSASHIP_IDENTITY+'\"'",
  "$p=Start-Process -FilePath $tool -ArgumentList $quoted -WindowStyle Normal -Wait -PassThru",
  "exit $p.ExitCode"
].join('\n');

let pending;
async function rememberKey(identity, run=execute) {
  if (process.platform!=='win32' || typeof identity!=='string' || !/^[a-z]:[\\/]/i.test(identity) ||
      /["\0\r\n]/.test(identity) || identity.toLowerCase().endsWith('.pub') ||
      !await fs.stat(identity).then(s=>s.isFile(),()=>false)) throw Error('Escolha o arquivo da chave privada neste PC.');
  if (pending) {
    if (pending.identity===identity) return pending.result;
    throw Error('Termine a autorização da outra chave no Windows.');
  }
  const powershell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const result=run(powershell,['-NoProfile','-NonInteractive','-Command',setup],{
    windowsHide:true,env:{...process.env,REVERSASHIP_IDENTITY:identity}
  }).then(()=>true,()=>{throw Error('O Windows não confirmou a chave. Confira a janela do OpenSSH, a senha da chave e o serviço ssh-agent.');});
  pending={identity,result};
  try { return await result; } finally { pending=null; }
}

module.exports={rememberKey};
