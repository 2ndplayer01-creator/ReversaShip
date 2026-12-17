$ErrorActionPreference = 'Stop'
$version = '2.106.1'
$sha256 = '13A7FFB0AEE8D0A172A6749916DD6D7B6B5013D4C3B08EF0533C6BE769F61425'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$destination = Join-Path $root 'desktop\bin'
$tool = Join-Path $destination 'gh.exe'
$marker = Join-Path $destination 'github-cli-version.txt'
if ((Test-Path -LiteralPath $tool) -and (Test-Path -LiteralPath $marker) -and ((Get-Content -LiteralPath $marker -Raw).Trim() -eq $version)) {
    return
}
$temp = [System.IO.Path]::Combine([System.IO.Path]::GetTempPath(), 'reversaship-gh-' + [System.Guid]::NewGuid().ToString('N') + '.zip')
try {
    $url = "https://github.com/cli/cli/releases/download/v$version/gh_${version}_windows_amd64.zip"
    Invoke-WebRequest -Uri $url -UseBasicParsing -OutFile $temp
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $temp).Hash -ne $sha256) {
        throw 'O arquivo oficial do GitHub CLI diverge do SHA-256 esperado.'
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [System.IO.Compression.ZipFile]::OpenRead($temp)
    try {
        $entry = @($zip.Entries | Where-Object Name -eq 'gh.exe')
        if ($entry.Count -ne 1) { throw 'Executável do GitHub CLI ausente no pacote.' }
        [System.IO.Directory]::CreateDirectory($destination) | Out-Null
        [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry[0], $tool, $true)
        [System.IO.File]::WriteAllText($marker, $version)
    } finally {
        $zip.Dispose()
    }
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
}
