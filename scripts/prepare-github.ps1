$ErrorActionPreference = 'Stop'
$version = '2.106.1'
$sha256 = '13A7FFB0AEE8D0A172A6749916DD6D7B6B5013D4C3B08EF0533C6BE769F61425'
$binaryHash = '2DBA4233AA9E8AE3D4B779EA575D2FCC12641F6EF077FD4FEBE5E8FB1B895F62'
$licenseHash = '8999137010582DA29456C10E0A628BF3FA7EAD05AB3AE5F424AD25CD0DD94574'
$destination = Join-Path (Split-Path -Parent $PSScriptRoot) 'desktop/bin'
$tool = Join-Path $destination 'gh.exe'
$license = Join-Path $destination 'github-cli-LICENSE.txt'
$marker = Join-Path $destination 'github-cli-version.txt'
function Get-StreamHash($stream) {
    $algorithm = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($algorithm.ComputeHash($stream))).Replace('-', '') }
    finally { $algorithm.Dispose() }
}
function Test-Hash($path, $expected) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { return $false }
    $file = [IO.File]::OpenRead($path)
    try { return ((Get-StreamHash $file) -eq $expected) }
    finally { $file.Dispose() }
}
if ((Test-Hash $tool $binaryHash) -and (Test-Hash $license $licenseHash) -and
    (Test-Path -LiteralPath $marker -PathType Leaf) -and ((Get-Content -LiteralPath $marker -Raw).Trim() -eq $version)) {
    return
}
$temp = [IO.Path]::Combine([IO.Path]::GetTempPath(), 'reversaship-gh-' + [guid]::NewGuid().ToString('N') + '.zip')
try {
    $url = "https://github.com/cli/cli/releases/download/v$version/gh_${version}_windows_amd64.zip"
    Invoke-WebRequest -Uri $url -UseBasicParsing -OutFile $temp
    if (-not (Test-Hash $temp $sha256)) { throw 'Unexpected SHA-256 for the official GitHub CLI archive.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [IO.Compression.ZipFile]::OpenRead($temp)
    try {
        $entries = @{ 'bin/gh.exe' = @($tool, $binaryHash); 'LICENSE' = @($license, $licenseHash) }
        [IO.Directory]::CreateDirectory($destination) | Out-Null
        foreach ($entryName in $entries.Keys) {
            $entry = @($zip.Entries | Where-Object FullName -CEQ $entryName)
            if ($entry.Count -ne 1) { throw "Missing GitHub CLI archive entry: $entryName" }
            $target, $expected = $entries[$entryName]
            $stream = $entry[0].Open()
            try {
                if ((Get-StreamHash $stream) -ne $expected) {
                    throw "Unexpected checksum for GitHub CLI archive entry: $entryName"
                }
            } finally { $stream.Dispose() }
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry[0], $target, $true)
        }
        [IO.File]::WriteAllText($marker, $version)
    } finally { $zip.Dispose() }
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
}
