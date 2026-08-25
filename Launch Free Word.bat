@echo off
setlocal
cd /d "%~dp0"

if exist "desktop\bin\Release\net8.0-windows\FreeWord.exe" (
    start "" "desktop\bin\Release\net8.0-windows\FreeWord.exe"
    exit /b 0
)

if exist "FreeWord.exe" (
    start "" "FreeWord.exe"
    exit /b 0
)

start "" npx.cmd electron .
exit /b 0
