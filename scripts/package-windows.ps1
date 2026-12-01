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
$installer = 'sketchloop-windows-x64.exe'
$compiler = Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'
if (!(Test-Path $compiler)) { throw 'Install Inno Setup 6 before packaging.' }
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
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
    node node_modules/electron/install.js
    if ($LASTEXITCODE -ne 0) { throw 'Could not install Electron.' }
    $electron = node -p 'require("electron")'
    if ($LASTEXITCODE -ne 0) { throw 'Could not locate Electron.' }
    $runtime = Join-Path $app 'desktop-runtime'
    Copy-Item (Split-Path $electron) $runtime -Recurse
    Rename-Item (Join-Path $runtime 'electron.exe') 'Sketchloop.exe'
    Copy-Item desktop (Join-Path $runtime 'resources/app') -Recurse
    Copy-Item .env.example $app
    & $compiler "/DAppSource=$app" "/DAppVersion=$version" "/O$dist" scripts/sketchloop.iss
    if ($LASTEXITCODE -ne 0) { throw "Installer compilation failed ($LASTEXITCODE)." }
    Copy-Item (Join-Path $dist $installer) $downloads -Force
} finally {
    if (Test-Path $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
}
