@echo off
setlocal
cd /d "%~dp0"
set "HOSTNAME=127.0.0.1"
if not defined PORT set "PORT=3131"
set "STATE=%LOCALAPPDATA%\Sketchloop"
if not exist "%STATE%" mkdir "%STATE%"
if not defined DB_PATH set "DB_PATH=%STATE%\lessons.sqlite"
echo Sketchloop: http://127.0.0.1:%PORT%/
"%~dp0node.exe" "--env-file-if-exists=%STATE%\.env" "%~dp0server.js"
if errorlevel 1 pause
