@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

where node >nul 2>nul || (
  echo [RALAT] Node.js tidak dijumpai. Pasang dari https://nodejs.org
  echo.
  pause
  exit /b 1
)

where git >nul 2>nul || (
  echo [RALAT] Git tidak dijumpai. Pasang dari https://git-scm.com
  echo.
  pause
  exit /b 1
)

if not exist "tools\push.js" (
  echo [RALAT] Fail tools\push.js tidak dijumpai.
  echo.
  pause
  exit /b 1
)

node "%~dp0tools\push.js" %*
set "EXITCODE=%ERRORLEVEL%"
echo.
pause
exit /b %EXITCODE%
