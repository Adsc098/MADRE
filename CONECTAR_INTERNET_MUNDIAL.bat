@echo off
title Enlace Publico Mundial - SICEP
color 0E
cd /d "%~dp0"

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

"%PYCMD%" server\tunnel_runner.py
pause
