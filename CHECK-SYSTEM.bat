@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22 LTS from https://nodejs.org/ and reopen terminal. & exit /b 1)
node -e "require('node:sqlite')" || exit /b 1
node -v
npm -v
