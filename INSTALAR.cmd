@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 goto missing
call npm ci --ignore-scripts --no-audit --no-fund
if errorlevel 1 goto failed
echo Listo. Abre INICIAR.cmd
pause
exit /b
:missing
echo Instala Node.js 24 LTS gratis desde https://nodejs.org/ y vuelve a abrir este archivo.
pause
exit /b 1
:failed
echo La descarga fallo. No necesitas pagar. Revisa tu conexion y vuelve a intentar.
pause
exit /b 1
