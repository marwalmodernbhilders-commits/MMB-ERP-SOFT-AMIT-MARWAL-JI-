@echo off
cd /d "%~dp0"
call npm run typecheck && call npm test && call npm run build
pause
