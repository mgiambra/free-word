@echo off
setlocal enabledelayedexpansion

title Free Word Installer
echo ===================================================
echo             Installing Free Word
echo ===================================================
echo.

set "INSTALL_DIR=%LOCALAPPDATA%\Programs\Free Word"
set "SOURCE_DIR=%~dp0"

echo [1/4] Creating installation directory...
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

echo [2/4] Copying Free Word application files...
copy /Y "%SOURCE_DIR%FreeWord.exe" "%INSTALL_DIR%\FreeWord.exe" >nul
if exist "%SOURCE_DIR%app.ico" copy /Y "%SOURCE_DIR%app.ico" "%INSTALL_DIR%\app.ico" >nul
if exist "%SOURCE_DIR%Uninstall Free Word.bat" copy /Y "%SOURCE_DIR%Uninstall Free Word.bat" "%INSTALL_DIR%\Uninstall Free Word.bat" >nul

echo [3/4] Creating Desktop and Start Menu shortcuts...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$dt = [Environment]::GetFolderPath('Desktop'); " ^
  "$sc = $ws.CreateShortcut(\"$dt\Free Word.lnk\"); " ^
  "$sc.TargetPath = '%INSTALL_DIR%\FreeWord.exe'; " ^
  "$sc.WorkingDirectory = '%INSTALL_DIR%'; " ^
  "if (Test-Path '%INSTALL_DIR%\app.ico') { $sc.IconLocation = '%INSTALL_DIR%\app.ico'; } " ^
  "$sc.Save(); " ^
  "$sm = [Environment]::GetFolderPath('Programs'); " ^
  "$sc2 = $ws.CreateShortcut(\"$sm\Free Word.lnk\"); " ^
  "$sc2.TargetPath = '%INSTALL_DIR%\FreeWord.exe'; " ^
  "$sc2.WorkingDirectory = '%INSTALL_DIR%'; " ^
  "if (Test-Path '%INSTALL_DIR%\app.ico') { $sc2.IconLocation = '%INSTALL_DIR%\app.ico'; } " ^
  "$sc2.Save();"

echo [4/4] Registering 'Open with Free Word' context menu...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$exe = '%INSTALL_DIR%\FreeWord.exe'; " ^
  "$icon = '%INSTALL_DIR%\app.ico'; " ^
  "$exts = @('.pdf', '.docx', '.doc', '.md', '.txt', '.html', '.htm', '.png', '.jpg', '.jpeg', '.webp', '.bmp'); " ^
  "foreach ($ext in $exts) { " ^
  "  $key = \"HKCU:\Software\Classes\SystemFileAssociations\$ext\shell\FreeWord\"; " ^
  "  New-Item -Path $key -Force | Out-Null; " ^
  "  Set-ItemProperty -Path $key -Name '(default)' -Value 'Open with Free Word' -Force; " ^
  "  if (Test-Path $icon) { Set-ItemProperty -Path $key -Name 'Icon' -Value $icon -Force; } " ^
  "  $cmdKey = \"$key\command\"; " ^
  "  New-Item -Path $cmdKey -Force | Out-Null; " ^
  "  Set-ItemProperty -Path $cmdKey -Name '(default)' -Value \"`\"$exe`\" `\"%%1`\"\" -Force; " ^
  "}"

echo.
echo ===================================================
echo        Free Word was successfully installed!
echo ===================================================
echo.
echo You can now launch Free Word from:
echo  - Your Desktop shortcut
echo  - The Start Menu
echo  - Right-click any document or image > "Open with Free Word"
echo.
pause
