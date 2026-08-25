@echo off
setlocal enabledelayedexpansion

title Free Word Uninstaller
echo ===================================================
echo             Uninstalling Free Word
echo ===================================================
echo.

set "INSTALL_DIR=%LOCALAPPDATA%\Programs\Free Word"

echo [1/3] Removing shortcuts...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$dt = [Environment]::GetFolderPath('Desktop'); " ^
  "Remove-Item -Path \"$dt\Free Word.lnk\" -Force -ErrorAction SilentlyContinue; " ^
  "$sm = [Environment]::GetFolderPath('Programs'); " ^
  "Remove-Item -Path \"$sm\Free Word.lnk\" -Force -ErrorAction SilentlyContinue;"

echo [2/3] Removing context menu registrations...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$exts = @('.pdf', '.docx', '.doc', '.md', '.txt', '.html', '.htm', '.png', '.jpg', '.jpeg', '.webp', '.bmp'); " ^
  "foreach ($ext in $exts) { " ^
  "  $key = \"HKCU:\Software\Classes\SystemFileAssociations\$ext\shell\FreeWord\"; " ^
  "  Remove-Item -Path $key -Recurse -Force -ErrorAction SilentlyContinue; " ^
  "}"

echo [3/3] Removing application files...
taskkill /F /IM FreeWord.exe >nul 2>&1
timeout /t 1 /nobreak >nul
if exist "%INSTALL_DIR%" rd /s /q "%INSTALL_DIR%"

echo.
echo ===================================================
echo       Free Word was successfully uninstalled.
echo ===================================================
echo.
pause
