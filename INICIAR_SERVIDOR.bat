@echo off
title Servidor SICEP - Sistema Escolar MySQL
color 0A
cd /d "%~dp0"

echo ================================================================
echo           SISTEMA ESCOLAR SICEP - SERVIDOR MYSQL
echo ================================================================
echo.

:: Detectar ruta exacta de Python
set "PYCMD=python"
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    if exist "C:\Program Files\Python38\python.exe" (
        set "PYCMD=C:\Program Files\Python38\python.exe"
    ) else if exist "C:\Python38\python.exe" (
        set "PYCMD=C:\Python38\python.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Python\Python38\python.exe" (
        set "PYCMD=%LOCALAPPDATA%\Programs\Python\Python38\python.exe"
    ) else if exist "%USERPROFILE%\AppData\Local\Programs\Python\Python38\python.exe" (
        set "PYCMD=%USERPROFILE%\AppData\Local\Programs\Python\Python38\python.exe"
    )
)

:: Asegurar libreria pymysql si esta disponible en instaladores
"%PYCMD%" -m pip install --no-index --find-links=instaladores pymysql >nul 2>&1

:: Verificacion segura de la base de datos (NUNCA sobreescribe datos existentes)
"%PYCMD%" server\init_db.py >nul 2>&1

echo.
echo [1/2] Abriendo el sistema en tu navegador: http://localhost:3000
start http://localhost:3000

echo.
echo [2/2] Servidor activo. No cierres esta ventana mientras uses el sistema.
echo ================================================================
echo.

"%PYCMD%" server\server.py
pause
