@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul

echo ============================================
echo   无聊实验室 Website + Installer Build
echo   Boredom Lab - Build Script
echo ============================================
echo.

set "ROOT_DIR=%~dp0"
set "SITE_DIR=%ROOT_DIR%site"
set "APK_SRC=C:\Users\Administrator\Desktop\develop\无聊成果\无聊实验室-v1.0.apk"
set "ICON_SRC=C:\Users\Administrator\Desktop\develop\无聊项目\boredom-lab\assets"
set "GUIDE_SRC=C:\Users\Administrator\Desktop\develop\无聊成果\使用说明.md"
set "MAKENSIS=C:\Program Files (x86)\NSIS\makensis.exe"

echo [1/5] Copying APK to site directory...
if exist "%APK_SRC%" (
    copy /Y "%APK_SRC%" "%SITE_DIR%\" >nul 2>&1
    if !errorlevel! neq 0 (
        echo        ERROR: Failed to copy APK!
        exit /b 1
    )
    echo        Done.
) else (
    echo        WARNING: APK source not found, skipping.
)

echo [2/5] Copying assets from source project...
if exist "%ICON_SRC%\icon.png" (
    copy /Y "%ICON_SRC%\icon.png" "%SITE_DIR%\assets\" >nul 2>&1
    copy /Y "%ICON_SRC%\favicon.png" "%SITE_DIR%\assets\" >nul 2>&1
    echo        Done.
) else (
    echo        WARNING: Icon source not found, skipping.
)

echo [3/5] Copying usage guide...
if exist "%GUIDE_SRC%" (
    copy /Y "%GUIDE_SRC%" "%SITE_DIR%\使用说明-v1.0.md" >nul 2>&1
    echo        Done.
) else (
    echo        WARNING: Guide source not found, skipping.
)

echo [4/5] Validating website files...
set VALID=1
if not exist "%SITE_DIR%\index.html" (
    echo        ERROR: index.html missing!
    set VALID=0
)
if not exist "%SITE_DIR%\css\style.css" (
    echo        ERROR: style.css missing!
    set VALID=0
)
if not exist "%SITE_DIR%\js\data.js" (
    echo        ERROR: data.js missing!
    set VALID=0
)
if not exist "%SITE_DIR%\js\app.js" (
    echo        ERROR: app.js missing!
    set VALID=0
)
if !VALID! equ 0 (
    echo        Build aborted due to missing files.
    exit /b 1
)
echo        All required files present.

echo [5/5] Building NSIS installer...
if exist "%MAKENSIS%" (
    "%MAKENSIS%" "%ROOT_DIR%installer\setup.nsi"
    if !errorlevel! neq 0 (
        echo        ERROR: NSIS build failed!
        exit /b 1
    )
    echo        Done.
) else (
    echo        WARNING: NSIS not found at "%MAKENSIS%"
    echo        Skipping installer build. Website is ready at:
    echo        %SITE_DIR%\index.html
)

echo.
echo ============================================
echo   Build complete!
echo   Website:   %SITE_DIR%\index.html
if exist "%ROOT_DIR%无聊实验室-Setup-v1.0.exe" (
    echo   Installer: %ROOT_DIR%无聊实验室-Setup-v1.0.exe
)
echo ============================================

endlocal
