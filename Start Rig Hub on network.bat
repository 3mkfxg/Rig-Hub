@echo off
title Rig Hub on network
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Rig Hub needs Node.js 20 or newer. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)
echo Starting Rig Hub. Keep this window open. Close it to stop the website.
start "" /b cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:4321"
set HOST=0.0.0.0
node --max-old-space-size=4096 server.mjs
pause
