@echo off
cd /d "%~dp0"
call CHECK-SYSTEM.bat || exit /b 1
call npm ci --offline || exit /b 1
call npm run build
pause
