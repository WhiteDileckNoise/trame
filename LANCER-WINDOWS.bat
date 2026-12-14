@echo off
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est necessaire pour lancer l outil.
  echo Telechargement : https://nodejs.org/fr/download
  pause
  exit /b 1
)

start "" cmd /c "timeout /t 1 /nobreak >nul && start http://127.0.0.1:4173/index.html"
node server.js
pause

