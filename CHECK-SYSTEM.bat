@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22 or newer from https://nodejs.org/ and reopen terminal. & exit /b 1)
node -e "if (Number(process.versions.node.split('.')[0]) < 22) process.exit(1)" || (echo Node.js 22 or newer is required. & exit /b 1)
node -v
npm -v
