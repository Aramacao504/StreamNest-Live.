@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto missing
if not exist node_modules\ws goto deps
start "" "http://127.0.0.1:3210"
node src\main.ts
pause
exit /b
:missing
echo Instala Node.js 24 LTS desde https://nodejs.org/
pause
exit /b 1
:deps
echo Faltan dependencias. Ejecuta INSTALAR.cmd una vez con Internet.
pause
exit /b 1
