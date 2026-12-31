<#
.SYNOPSIS
    RJ TechCare AI Video Studio - CLI Video Render Script
.DESCRIPTION
    Renders a project JSON file using Remotion + FFmpeg with CPU/RAM-safe concurrency.
.EXAMPLE
    .\scripts\render.ps1 -PropsFile .\data\samples\slow_pc_props.json -OutFile .\data\renders\slow_pc.mp4 -Preset reels
#>

param(
    [Parameter(Mandatory=$true)][string]$PropsFile,
    [Parameter(Mandatory=$true)][string]$OutFile,
    [ValidateSet("reels","landscape","square","portrait","preview")][string]$Preset = "reels",
    [int]$Fps = 30,
    [int]$Concurrency = 2,
    [ValidateSet("h264","webm","gif")][string]$Codec = "h264"
)

$ErrorActionPreference = "Stop"
$StudioRoot = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $StudioRoot "remotion"))) {
    $StudioRoot = $PSScriptRoot
}

$compMap = @{
    "reels"     = "StudioVideoReels"
    "landscape" = "StudioVideoLandscape"
    "square"    = "StudioVideoSquare"
    "portrait"  = "StudioVideoPortrait"
    "preview"   = "StudioVideoPreview"
}
$composition = $compMap[$Preset]
$resolvedProps = (Resolve-Path $PropsFile).Path
$outDir = Split-Path -Parent $OutFile
if ($outDir -and -not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }

Write-Host "[Render] Composition: $composition | Codec: $Codec | FPS: $Fps | Concurrency: $Concurrency" -ForegroundColor Cyan

Push-Location (Join-Path $StudioRoot "remotion")
try {
    if ($Codec -eq "gif") {
        npx remotion render src/index.ts $composition $OutFile --props="$resolvedProps" --codec=gif --concurrency=$Concurrency
    } elseif ($Codec -eq "webm") {
        npx remotion render src/index.ts $composition $OutFile --props="$resolvedProps" --codec=vp8 --concurrency=$Concurrency
    } else {
        npx remotion render src/index.ts $composition $OutFile --props="$resolvedProps" --codec=h264 --concurrency=$Concurrency --crf=20 --pixel-format=yuv420p
    }
    Write-Host "[OK] Rendered to $OutFile" -ForegroundColor Green
} finally {
    Pop-Location
}
