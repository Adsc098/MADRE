@echo off
title Enlace Publico Mundial - SICEP
color 0E
cd /d "%~dp0"

echo ================================================================
echo       GENERADOR DE ENLACE PUBLICO MUNDIAL - SICEP
echo ================================================================
echo.
echo Iniciando conexion segura con Cloudflare...
echo En unos segundos aparecera un enlace que empieza con:
echo   https://...trycloudflare.com
echo.
echo ESE es el link que le puedes compartir por WhatsApp a cualquier
echo maestra para que entre desde su casa o celular en cualquier parte.
echo.
echo * NOTA IMPORTANTE: Esta computadora debe permanecer encendida
echo   para que las maestras puedan entrar desde sus casas.
echo ================================================================
echo.

if exist "instaladores\cloudflared.exe" (
    "instaladores\cloudflared.exe" tunnel --url http://localhost:3000
) else (
    echo [!] No se encontro instaladores\cloudflared.exe
)
pause
