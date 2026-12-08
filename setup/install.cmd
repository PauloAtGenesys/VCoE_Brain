@echo off
rem Bootstrap for Windows: makes sure PowerShell 7 exists, then runs install.ps1 with the same arguments.
where pwsh >nul 2>nul
if errorlevel 1 (
  echo PowerShell 7 not found. Installing with winget...
  winget install --id Microsoft.PowerShell -e --scope user --accept-source-agreements --accept-package-agreements
  echo Open a NEW terminal and run this file again.
  exit /b 1
)
pwsh -NoProfile -File "%~dp0install.ps1" %*
