@echo off
setlocal
title RJ TechCare AI Video Studio
echo Starting RJ TechCare AI Video Studio...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start.ps1" %*
