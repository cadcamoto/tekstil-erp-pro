@echo off
chcp 65001 >nul
title TekstilERP Pro - Masaustu Baslatici
cd /d "%~dp0"

where python >nul 2>nul
if %errorlevel%==0 (
    echo TekstilERP Pro yerel veri sunucusu ile baslatiliyor...
    python desktop_server.py
    exit /b
)

where py >nul 2>nul
if %errorlevel%==0 (
    echo TekstilERP Pro yerel veri sunucusu ile baslatiliyor...
    py desktop_server.py
    exit /b
)

echo Python bulunamadi, Microsoft Edge Masaustu Uygulama Modunda aciliyor...
set "HTML_PATH=%~dp0renderer\index.html"
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="file:///%HTML_PATH:\=/%" --window-size=1400,900
    exit /b
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="file:///%HTML_PATH:\=/%" --window-size=1400,900
    exit /b
)
start "" "%HTML_PATH%"
