@echo off
title Enlace Fijo Permanente - SICEP (Ngrok)
color 0B
cd /d "%~dp0"

echo ================================================================
echo       ENLACE FIJO PERMANENTE (NUNCA CAMBIA) - SICEP
echo ================================================================
echo.

set CONFIG_FILE="%~dp0server\ngrok_config.txt"
set NGROK_BIN="%~dp0instaladores\ngrok.exe"

if not exist %NGROK_BIN% (
    echo [!] Error: No se encontro instaladores\ngrok.exe
    pause
    exit /b 1
)

if not exist %CONFIG_FILE% (
    echo ================================================================
    echo   CONFIGURACION INICIAL DE TU DOMINIO FIJO GRATUITO
    echo ================================================================
    echo   Para tener un enlace que NUNCA cambie (100%% gratis):
    echo.
    echo   1. Entra en tu navegador a: https://dashboard.ngrok.com/signup
    echo      (Crea tu cuenta gratis con tu correo o con 1 clic en Google).
    echo   2. Ve a la seccion 'Domains' y dale a 'Claim static domain'.
    echo      Te dara un dominio gratis como: tu-escuela.ngrok-free.app
    echo   3. Ve a 'Your Authtoken' y copia tu token.
    echo ================================================================
    echo.
    set /p USER_TOKEN="Pega aqui tu Authtoken de Ngrok: "
    set /p USER_DOMAIN="Pega aqui tu Dominio Fijo (ejemplo: mi-escuela.ngrok-free.app): "
    
    echo TOKEN=!USER_TOKEN! > %CONFIG_FILE%
    echo DOMAIN=!USER_DOMAIN! >> %CONFIG_FILE%
    
    %NGROK_BIN% config add-authtoken !USER_TOKEN!
    echo.
    echo [✓] Configuracion guardada exitosamente!
    echo.
)

:: Leer configuracion guardada
for /f "tokens=1,2 delims==" %%a in (%CONFIG_FILE%) do (
    if "%%a"=="TOKEN" set SAVED_TOKEN=%%b
    if "%%a"=="DOMAIN" set SAVED_DOMAIN=%%b
)

echo Iniciando tunel permanente con dominio: https://%SAVED_DOMAIN%
echo.
echo ================================================================
echo   LINK PERMANENTE PARA LAS MAESTRAS (NUNCA CAMBIA):
echo   👉  https://%SAVED_DOMAIN%
echo ================================================================
echo   * NOTA: Deja esta ventana MINIMIZADA (con el boton guion -).
echo   * No la cierres para que el enlace siga funcionando.
echo ================================================================
echo.

%NGROK_BIN% http 3000 --domain=%SAVED_DOMAIN%
pause
