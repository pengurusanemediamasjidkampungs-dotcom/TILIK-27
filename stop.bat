@echo off
setlocal EnableExtensions
cd /d "%~dp0"

if not exist "tools\server.ps1" (
  echo.
  echo [RALAT] Fail tools\server.ps1 tidak dijumpai.
  echo.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\server.ps1" -Action stop
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" pause
ping -n 3 127.0.0.1 >nul
exit /b %RC%
