@echo off
setlocal EnableExtensions
cd /d "%~dp0"

if not exist "tools\server.ps1" (
  echo.
  echo [RALAT] Fail tools\server.ps1 tidak dijumpai.
  echo Salin semula folder projek dengan lengkap.
  echo.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\server.ps1" -Action start
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  pause
)
exit /b %RC%
