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

rem Segarkan manifes saiz fail dan cap masa sebelum sistem dibuka.
if exist "tools\manifest.js" (
  where node >nul 2>nul
  if not errorlevel 1 node "tools\manifest.js" >nul 2>nul
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\server.ps1" -Action start
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
  echo.
  pause
)
exit /b %RC%
