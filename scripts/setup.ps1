<#
.SYNOPSIS
    RJ TechCare AI Video Studio - Automated Environment Setup for Windows 11
.DESCRIPTION
    Detects and configures Node.js LTS, Python 3.10+, FFmpeg, Remotion, GSAP, Three.js,
    Faster-Whisper (optional CPU int8), Piper TTS (optional), and all npm/pip packages.
    Optimized for AMD Ryzen 5 5625U, 16 GB RAM, integrated AMD graphics, 512 GB SSD.
#>

param(
    [switch]$SkipWhisper,
    [switch]$SkipPiper,
    [switch]$CheckOnly
)

$ErrorActionPreference = "Stop"
$StudioRoot = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $StudioRoot "backend"))) {
    $StudioRoot = $PSScriptRoot
}

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "  RJ TechCare AI Video Studio - Setup (Windows 11)" -ForegroundColor Cyan
Write-Host "  https://rjtechcare.tech" -ForegroundColor DarkCyan
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host ""

function Test-Cmd($cmd) {
    return $null -ne (Get-Command $cmd -ErrorAction SilentlyContinue)
}

function Refresh-Path {
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
}

# Hardware detection
$cpu = (Get-CimInstance Win32_Processor | Select-Object -First 1)
$ramGB = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
$freeDiskGB = [math]::Round((Get-PSDrive -Name ($StudioRoot.Substring(0,1))).Free / 1GB, 1)
Write-Host "[Hardware] CPU: $($cpu.Name) ($($cpu.NumberOfLogicalProcessors) threads)" -ForegroundColor Gray
Write-Host "[Hardware] RAM: $ramGB GB | Free SSD: $freeDiskGB GB" -ForegroundColor Gray
$recommendedConcurrency = if ($ramGB -lt 10) { 1 } elseif ($ramGB -lt 18) { 2 } else { 3 }
Write-Host "[Tuning]   Recommended Remotion concurrency: $recommendedConcurrency (no dedicated GPU required)" -ForegroundColor Green
Write-Host ""

# 1. Node.js LTS
if (Test-Cmd "node") {
    $nodeVer = node -v
    Write-Host "[OK] Node.js found: $nodeVer" -ForegroundColor Green
} else {
    Write-Host "[MISSING] Node.js LTS not found." -ForegroundColor Yellow
    if (-not $CheckOnly -and (Test-Cmd "winget")) {
        Write-Host "Installing Node.js LTS via winget..." -ForegroundColor Cyan
        winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
        Refresh-Path
    } else {
        Write-Host "Please install Node.js LTS from https://nodejs.org/" -ForegroundColor Red
    }
}

# 2. Python
if (Test-Cmd "python") {
    $pyVer = python --version
    Write-Host "[OK] Python found: $pyVer" -ForegroundColor Green
} else {
    Write-Host "[MISSING] Python 3.11+ not found." -ForegroundColor Yellow
    if (-not $CheckOnly -and (Test-Cmd "winget")) {
        Write-Host "Installing Python 3.12 via winget..." -ForegroundColor Cyan
        winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements
        Refresh-Path
    } else {
        Write-Host "Please install Python 3.12 from https://python.org/" -ForegroundColor Red
    }
}

# 3. FFmpeg / FFprobe
if ((Test-Cmd "ffmpeg") -and (Test-Cmd "ffprobe")) {
    $ffVer = (ffmpeg -version | Select-Object -First 1)
    Write-Host "[OK] FFmpeg found: $ffVer" -ForegroundColor Green
} else {
    Write-Host "[MISSING] FFmpeg/FFprobe not found." -ForegroundColor Yellow
    if (-not $CheckOnly -and (Test-Cmd "winget")) {
        Write-Host "Installing FFmpeg via winget..." -ForegroundColor Cyan
        winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
        Refresh-Path
    } else {
        Write-Host "Please install FFmpeg from https://ffmpeg.org/download.html" -ForegroundColor Red
    }
}

if ($CheckOnly) {
    Write-Host "`nCheckOnly complete." -ForegroundColor Cyan
    exit 0
}

# 4. Data directories
$dirs = @("projects", "media", "audio", "renders", "exports", "avatars", "broll", "temp", "samples", "piper_models")
foreach ($d in $dirs) {
    $p = Join-Path $StudioRoot "data\$d"
    if (-not (Test-Path $p)) { New-Item -ItemType Directory -Path $p -Force | Out-Null }
}
Write-Host "[OK] Local data directories ready." -ForegroundColor Green

# 5. Python virtual environment + dependencies
$venvPath = Join-Path $StudioRoot "backend\.venv"
$pyExe = Join-Path $venvPath "Scripts\python.exe"
if (-not (Test-Path $pyExe)) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Cyan
    python -m venv $venvPath
}
Write-Host "Installing Python backend packages..." -ForegroundColor Cyan
& $pyExe -m pip install --upgrade pip -q
& $pyExe -m pip install -r (Join-Path $StudioRoot "backend\requirements.txt")

if (-not $SkipWhisper) {
    Write-Host "Installing Faster-Whisper (CPU int8 optimized)..." -ForegroundColor Cyan
    try {
        & $pyExe -m pip install "faster-whisper>=1.0.3"
        Write-Host "[OK] Faster-Whisper installed." -ForegroundColor Green
    } catch {
        Write-Host "[WARN] Faster-Whisper install skipped/failed. Fallback acoustic aligner remains active." -ForegroundColor Yellow
    }
}

if (-not $SkipPiper) {
    Write-Host "Installing Piper TTS (optional local offline neural TTS)..." -ForegroundColor Cyan
    try {
        & $pyExe -m pip install "piper-tts"
        Write-Host "[OK] Piper TTS installed." -ForegroundColor Green
    } catch {
        Write-Host "[WARN] Piper TTS install skipped/failed. Windows SAPI/offline TTS fallback remains active." -ForegroundColor Yellow
    }
}

# 6. Remotion & npm packages
Write-Host "Installing Remotion packages (remotion/)..." -ForegroundColor Cyan
Push-Location (Join-Path $StudioRoot "remotion")
npm install
Pop-Location

Write-Host "Installing Frontend packages (frontend/)..." -ForegroundColor Cyan
Push-Location (Join-Path $StudioRoot "frontend")
npm install
Pop-Location

# 7. Write hardware config hint
$hwConfig = @{
    ram_gb = $ramGB
    cpu_threads = $cpu.NumberOfLogicalProcessors
    recommended_concurrency = $recommendedConcurrency
    whisper_model = "small"
    whisper_compute_type = "int8"
    gpu_mode = "cpu-only"
    setup_completed = (Get-Date -Format "o")
} | ConvertTo-Json
Set-Content -Path (Join-Path $StudioRoot "data\hardware_profile.json") -Value $hwConfig -Encoding UTF8

# 8. Optional Ollama check
if (Test-Cmd "ollama") {
    Write-Host "[OK] Ollama detected (optional local AI script generation ready)." -ForegroundColor Green
} else {
    Write-Host "[INFO] Ollama not installed. Built-in offline script engine works without it. Optional: https://ollama.com" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Setup complete! Run .\scripts\start.ps1 or double-click start.bat to launch RJ TechCare AI Video Studio." -ForegroundColor Green
