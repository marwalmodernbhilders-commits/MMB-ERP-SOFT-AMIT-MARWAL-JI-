@echo off
cd /d "%~dp0"
call CHECK-SYSTEM.bat || exit /b 1
call npm run dev
pause
