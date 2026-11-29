@echo off
setlocal EnableDelayedExpansion
title Servidor SICEP - Sistema Escolar MySQL
color 0A
cd /d "%~dp0"

echo ================================================================
echo           SISTEMA ESCOLAR SICEP - SERVIDOR MYSQL
echo ================================================================
echo.

:: 1. Detectar ejecutable de Python
set "PYCMD="
for %%P in (
    "C:\Program Files\Python312\python.exe"
    "C:\Program Files\Python311\python.exe"
    "C:\Program Files\Python310\python.exe"
    "C:\Program Files\Python39\python.exe"
    "C:\Program Files\Python38\python.exe"
    "%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
    "%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
    "%LOCALAPPDATA%\Programs\Python\Python310\python.exe"
    "%LOCALAPPDATA%\Programs\Python\Python39\python.exe"
    "%LOCALAPPDATA%\Programs\Python\Python38\python.exe"
    "C:\Python38\python.exe"
) do (
    if not defined PYCMD if exist %%P set "PYCMD=%%~P"
)

if not defined PYCMD (
    python -c "import sys; print(sys.version)" >nul 2>&1
    if %ERRORLEVEL% EQU 0 set "PYCMD=python"
)

if not defined PYCMD (
    echo [ERROR] No se encontro Python instalado.
    echo Por favor ejecuta primero 'INSTALADOR_SERVIDOR.bat'
    pause
    exit /b 1
)

:: 2. Asegurar que el servicio de Base de Datos MySQL/MariaDB este encendido
sc query MySQL 2>nul | findstr /i "RUNNING" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [*] Encendiendo servicio de Base de Datos MySQL...
    net start MySQL >nul 2>&1
)

:: 3. Asegurar libreria pymysql
"!PYCMD!" -m pip install --no-index --find-links=instaladores pymysql >nul 2>&1

:: 4. Verificacion no destructiva de la Base de Datos (Mantiene intactos todos los datos guardados)
"!PYCMD!" server\init_db.py >nul 2>&1

:: 5. Detectar IP Local para conexion en red Wi-Fi / LAN
set "LOCAL_IP="
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    if not defined LOCAL_IP (
        set "TEMP_IP=%%a"
        set "LOCAL_IP=!TEMP_IP: =!"
    )
)

echo ================================================================
echo   [OK] SERVIDOR SICEP INICIADO Y ACTIVO
echo ================================================================
echo   * Para usar en esta maquina:
echo     http://localhost:3000
echo.
if defined LOCAL_IP (
echo   * Para computadoras y celulares en la misma red Wi-Fi:
echo     http://!LOCAL_IP!:3000
echo.
)
echo   * Para que las maestras se conecten desde sus casas:
echo     Abre el acceso "CONECTAR INTERNET MUNDIAL" en el Escritorio
echo ================================================================
echo.

:: 6. Abrir navegador automaticamente
start http://localhost:3000

:: 7. Arrancar el servidor web
"!PYCMD!" server\server.py
pause
