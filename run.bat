@echo off
rem Test bed localhost TILIK 27. Dwiklik fail ini, kemudian buka http://localhost:3030
cd /d "%~dp0"
start "" http://localhost:3030
where py >nul 2>nul && (py -m http.server 3030) || (npx --yes serve -l 3030 .)
