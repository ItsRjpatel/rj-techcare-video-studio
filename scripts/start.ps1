<#
.SYNOPSIS
    RJ TechCare AI Video Studio - Start Script for Windows 11
.DESCRIPTION
    Starts the FastAPI local backend (port 8765) and Vite React frontend (port 5173)
    and opens the studio in the default browser.
#>

param(
    [int]$BackendPort = 8765,
    [int]$FrontendPort = 5173,
    [switch]$NoBrowser
)

$StudioRoot = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $StudioRoot "backend"))) {
    $StudioRoot = $PSScriptRoot
}

$pyExe = Join-Path $StudioRoot "backend\.venv\Scripts\python.exe"
if (-not (Test-Path $pyExe)) { $pyExe = "python" }

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "  Starting RJ TechCare AI Video Studio" -ForegroundColor Cyan
Write-Host "  Backend:  http://127.0.0.1:$BackendPort" -ForegroundColor Gray
Write-Host "  Frontend: http://127.0.0.1:$FrontendPort" -ForegroundColor Gray
Write-Host "=========================================================" -ForegroundColor Cyan

# Start Backend
$backendJob = Start-Process -FilePath $pyExe `
    -ArgumentList "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "$BackendPort", "--reload" `
    -WorkingDirectory (Join-Path $StudioRoot "backend") `
    -PassThru -WindowStyle Normal

Start-Sleep -Seconds 2

# Start Frontend
$frontendJob = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "npm run dev -- --host 127.0.0.1 --port $FrontendPort" `
    -WorkingDirectory (Join-Path $StudioRoot "frontend") `
    -PassThru -WindowStyle Normal

if (-not $NoBrowser) {
    Start-Sleep -Seconds 3
    Start-Process "http://127.0.0.1:$FrontendPort"
}

Write-Host "Press Ctrl+C to stop both servers..." -ForegroundColor Yellow
try {
    Wait-Process -Id $backendJob.Id, $frontendJob.Id
} finally {
    if (-not $backendJob.HasExited) { Stop-Process -Id $backendJob.Id -Force -ErrorAction SilentlyContinue }
    if (-not $frontendJob.HasExited) { Stop-Process -Id $frontendJob.Id -Force -ErrorAction SilentlyContinue }
}
