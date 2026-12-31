@echo off
setlocal
title RJ TechCare AI Video Studio - Installer
echo =========================================================
echo   RJ TechCare AI Video Studio - Windows 11 Installer
echo   https://rjtechcare.tech
echo =========================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup.ps1" %*
echo.
pause
