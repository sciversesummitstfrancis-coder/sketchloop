$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

if ((node -p "process.platform + ':' + process.arch") -ne 'win32:x64') {
    throw 'Build this package with x64 Node.js on Windows.'
}

npm run build
if ($LASTEXITCODE -ne 0) { throw "Build failed ($LASTEXITCODE)." }

$stage = Join-Path ([IO.Path]::GetTempPath()) ('sketchloop-' + [guid]::NewGuid())
$app = Join-Path $stage 'Sketchloop'
$dist = Join-Path (Get-Location) 'dist'
$downloads = Join-Path (Get-Location) 'public/downloads'
$archive = Join-Path $dist 'sketchloop-windows-x64.zip'
try {
    New-Item -ItemType Directory -Path $app, $dist, $downloads -Force | Out-Null
    # Allowlist runtime files; never copy standalone root environment files.
    Copy-Item .next/standalone/server.js, .next/standalone/package.json $app
    Copy-Item .next/standalone/node_modules, .next/standalone/.next $app -Recurse -Force
    Copy-Item .next/static (Join-Path $app '.next/static') -Recurse
    $public = Join-Path $app 'public'
    New-Item -ItemType Directory -Path $public | Out-Null
    Get-ChildItem public -Force | Where-Object Name -NE 'downloads' | Copy-Item -Destination $public -Recurse
    Copy-Item (Get-Command node).Source (Join-Path $app 'node.exe')
    Copy-Item scripts/start-windows.cmd (Join-Path $app 'Start-Sketchloop.cmd')
    Copy-Item .env.example $app
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (Test-Path $archive) { Remove-Item -LiteralPath $archive }
    [IO.Compression.ZipFile]::CreateFromDirectory($stage, $archive)
    Copy-Item $archive $downloads -Force
} finally {
    if (Test-Path $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
}
