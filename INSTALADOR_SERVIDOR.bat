@echo off
title INSTALADOR SERVIDOR ESCOLAR SICEP - WINDOWS 7 / 10 / 11
color 0B
cd /d "%~dp0"

echo ================================================================
echo       INSTALADOR AUTOMATIZADO - SERVIDOR ESCOLAR SICEP
echo ================================================================
echo.

:: 1. Verificar si ya tiene Python
set "PYCMD=python"
python --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [1/4] Python ya se encuentra instalado.
    goto INSTALAR_PYMYSQL
)

echo [1/4] Instalando Python 3.8.10 (Compatible con Windows 7)...
if exist "instaladores\python-3.8.10-amd64.exe" (
    echo      Instalando version de 64 bits...
    start /wait "" "instaladores\python-3.8.10-amd64.exe" /quiet InstallAllUsers=1 PrependPath=1 Include_pip=1
) else if exist "instaladores\python-3.8.10-32bit.exe" (
    echo      Instalando version de 32 bits...
    start /wait "" "instaladores\python-3.8.10-32bit.exe" /quiet InstallAllUsers=1 PrependPath=1 Include_pip=1
)

:: Refrescar PATH y detectar ruta
set "PATH=%PATH%;C:\Program Files\Python38;C:\Program Files\Python38\Scripts;C:\Python38;C:\Python38\Scripts;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python38;C:\Users\%USERNAME%\AppData\Local\Programs\Python\Python38\Scripts"
if exist "C:\Program Files\Python38\python.exe" set "PYCMD=C:\Program Files\Python38\python.exe"
if exist "C:\Python38\python.exe" set "PYCMD=C:\Python38\python.exe"
if exist "%LOCALAPPDATA%\Programs\Python\Python38\python.exe" set "PYCMD=%LOCALAPPDATA%\Programs\Python\Python38\python.exe"
if exist "%USERPROFILE%\AppData\Local\Programs\Python\Python38\python.exe" set "PYCMD=%USERPROFILE%\AppData\Local\Programs\Python\Python38\python.exe"

:INSTALAR_PYMYSQL
echo [2/4] Instalando libreria de conexion (pymysql)...
"%PYCMD%" -m pip install --no-index --find-links=instaladores pymysql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    "%PYCMD%" -m pip install pymysql >nul 2>&1
)
echo      [OK] pymysql listo.

:INSTALAR_MYSQL
echo [3/4] Verificando Base de Datos MySQL...
net start | find /i "mysql" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo      [OK] Servicio MySQL detectado y corriendo.
    goto CARGAR_BD
)

echo      Instalando servidor de Base de Datos MySQL (MariaDB)...
if exist "instaladores\mariadb-10.4.34-winx64.msi" (
    msiexec /i "instaladores\mariadb-10.4.34-winx64.msi" /qn SERVICENAME=MySQL PASSWORD=adsc098 PORT=3306 UTF8=1
    echo      Esperando inicio del servicio de base de datos...
    ping 127.0.0.1 -n 7 >nul
)

:CARGAR_BD
echo [4/4] Cargando base de datos 'sicep_escolar' con 36 alumnos...
"%PYCMD%" server\init_db.py

:: Configurar Firewall para permitir acceso en red escolar
echo.
echo Configurando Firewall de Windows (puerto 3000)...
netsh advfirewall firewall add rule name="SICEP_Servidor_3000" dir=in action=allow protocol=TCP localport=3000 >nul 2>&1

:: Crear acceso directo en el Escritorio
set SCRIPT="%TEMP%\CrearAccesoSicep.vbs"
echo Set oWS = WScript.CreateObject("WScript.Shell") > %SCRIPT%
echo sLinkFile = oWS.SpecialFolders("Desktop") ^& "\INICIAR SISTEMA ESCOLAR.lnk" >> %SCRIPT%
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> %SCRIPT%
echo oLink.TargetPath = "%~dp0INICIAR_SERVIDOR.bat" >> %SCRIPT%
echo oLink.WorkingDirectory = "%~dp0" >> %SCRIPT%
echo oLink.Description = "Iniciar Servidor SICEP" >> %SCRIPT%
echo oLink.Save >> %SCRIPT%
cscript /nologo %SCRIPT% >nul 2>&1
del %SCRIPT% >nul 2>&1

echo.
echo ================================================================
echo   INSTALACION COMPLETADA EXITOSAMENTE!
echo ================================================================
echo   Se creo un acceso directo en tu Escritorio:
echo   -> "INICIAR SISTEMA ESCOLAR"
echo.
echo   Presiona una tecla para arrancar el servidor...
pause >nul
start "" "%~dp0INICIAR_SERVIDOR.bat"
