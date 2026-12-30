@echo off
setlocal
cd /d "%~dp0"
set "STREAMNEST_RESTORE_NODE=%~dp0runtime\node.exe"
if exist "%STREAMNEST_RESTORE_NODE%" goto restore
set "STREAMNEST_RESTORE_NODE=node"
where node >nul 2>nul
if errorlevel 1 goto missing
:restore
if "%~1"=="" goto help
"%STREAMNEST_RESTORE_NODE%" src\restore-backup.ts "%~1"
set "STREAMNEST_RESTORE_STATUS=%ERRORLEVEL%"
pause
exit /b %STREAMNEST_RESTORE_STATUS%
:help
echo Cierra StreamNest y arrastra un respaldo .sqlite sobre este archivo.
echo La base anterior se conserva antes de instalar el respaldo.
pause
exit /b 1
:missing
echo Instala Node.js 24 LTS desde https://nodejs.org/
pause
exit /b 1
