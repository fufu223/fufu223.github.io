param([switch]$Live)

$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
    if ($Live) { npm test -- --live } else { npm test }
    if ($LASTEXITCODE -ne 0) { throw 'Browser checks failed' }
} finally {
    Pop-Location
}
