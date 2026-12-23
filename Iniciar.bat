@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js 18 ou superior para iniciar o sistema.
  pause
  exit /b 1
)
start "" http://127.0.0.1:3000
node server.js
pause
