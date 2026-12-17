@echo off
chcp 65001 >nul
title TekstilERP Pro - Windows EXE Kurulum Olusturucu
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [HATA] Node.js kurulu degil!
    echo Lutfen https://nodejs.org adresinden LTS surumunu kurun ve bu dosyayi tekrar calistirin.
    pause
    exit /b 1
)

echo [1/2] Bagimliliklar (Electron ve electron-builder) indiriliyor...
call npm install
if %errorlevel% neq 0 (
    echo Kurulum sirasinda hata olustu.
    pause
    exit /b 1
)

echo [2/2] Windows EXE Kurulum Dosyasi ve Tasinabilir EXE olusturuluyor...
call npm run build:win
if %errorlevel% neq 0 (
    echo Derleme sirasinda hata olustu.
    pause
    exit /b 1
)

echo.
echo BASARILI! Kurulum dosyaniz "dist" klasorunde hazir.
start "" explorer "%~dp0dist"
pause
