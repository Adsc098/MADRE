@echo off
setlocal EnableDelayedExpansion
title Enlace Publico Mundial - SICEP
color 0E
cd /d "%~dp0"

:: Detectar ejecutable de Python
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
    pause
    exit /b 1
)

"!PYCMD!" server\tunnel_runner.py
pause
