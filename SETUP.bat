@echo off
cd /d "%~dp0"
call CHECK-SYSTEM.bat || exit /b 1
call npm ci || exit /b 1
echo Configure DATABASE_URL, BETTER_AUTH_SECRET, and ERP_ADMIN_EMAIL in your local environment file.
pause
