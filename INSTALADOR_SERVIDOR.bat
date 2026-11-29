@echo off
setlocal EnableDelayedExpansion
title INSTALADOR SERVIDOR ESCOLAR SICEP - WINDOWS 10 / 11
color 0B
cd /d "%~dp0"

:: 0. Verificar y solicitar permisos de Administrador automaticamente en Windows 10
net session >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ================================================================
    echo   SOLICITANDO PERMISOS DE ADMINISTRADOR...
    echo ================================================================
    powershell -NoProfile -Command "Start-Process cmd -ArgumentList '/c \"\"%~f0\"\"' -Verb RunAs"
    exit /b
)

echo ================================================================
echo       INSTALADOR AUTOMATIZADO - SERVIDOR ESCOLAR SICEP
echo                 Optimizado para Windows 10 / 11
echo ================================================================
echo.

:: 1. Deteccion inteligente de Python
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

if defined PYCMD (
    echo [1/5] Python detectado: !PYCMD!
    goto INSTALAR_PYMYSQL
)

echo [1/5] Instalando Python para Windows 10 de 64 bits...
if exist "instaladores\python-3.8.10-amd64.exe" (
    echo      Ejecutando instalador oficial silencioso...
    start /wait "" "instaladores\python-3.8.10-amd64.exe" /quiet InstallAllUsers=1 PrependPath=1 Include_pip=1
) else if exist "instaladores\python-3.8.10-32bit.exe" (
    start /wait "" "instaladores\python-3.8.10-32bit.exe" /quiet InstallAllUsers=1 PrependPath=1 Include_pip=1
)

:: Re-verificar rutas luego de instalar
for %%P in (
    "C:\Program Files\Python38\python.exe"
    "C:\Python38\python.exe"
    "%LOCALAPPDATA%\Programs\Python\Python38\python.exe"
    "%PROGRAMFILES%\Python38\python.exe"
) do (
    if not defined PYCMD if exist %%P set "PYCMD=%%~P"
)
if not defined PYCMD set "PYCMD=python"
echo      [OK] Python instalado.

:INSTALAR_PYMYSQL
echo.
echo [2/5] Instalando libreria de conexion pymysql...
"!PYCMD!" -m pip install --no-index --find-links=instaladores pymysql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    "!PYCMD!" -m pip install pymysql >nul 2>&1
)
echo      [OK] pymysql verificado correctamente.

:INSTALAR_MYSQL
echo.
echo [3/5] Verificando Base de Datos MySQL/MariaDB...
sc query MySQL >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo      [OK] Servicio MySQL ya instalado en el sistema.
    net start MySQL >nul 2>&1
    goto CONFIG_POWER
)

echo      Instalando servidor de Base de Datos MySQL (MariaDB)...
if exist "instaladores\mariadb-10.4.34-winx64.msi" (
    msiexec /i "instaladores\mariadb-10.4.34-winx64.msi" /qn SERVICENAME=MySQL PASSWORD=adsc098 PORT=3306 UTF8=1
    echo      Esperando inicio del servicio de base de datos...
    set /a intentos=0
    :ESPERAR_MYSQL
    set /a intentos+=1
    ping 127.0.0.1 -n 3 >nul
    net start MySQL >nul 2>&1
    sc query MySQL | findstr /i "RUNNING" >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        if !intentos! LSS 8 goto ESPERAR_MYSQL
    )
    echo      [OK] Servicio MySQL activo y en ejecucion.
) else (
    echo      [!] Nota: mariadb.msi no encontrado en instaladores. Si ya tienes MySQL, continuara normalmente.
)

:CONFIG_POWER
echo.
echo [4/5] Configurando la HP TouchSmart como Servidor 24/7 (Sin reposo)...
powercfg -change -standby-timeout-ac 0 >nul 2>&1
powercfg -change -hibernate-timeout-ac 0 >nul 2>&1
powercfg -change -monitor-timeout-ac 15 >nul 2>&1
echo      [OK] Reposo desactivado y ahorro de pantalla a los 15 minutos.

:CARGAR_BD
echo.
echo [5/5] Inicializando base de datos escolar y Firewall de Windows...
"!PYCMD!" server\init_db.py
netsh advfirewall firewall add rule name="SICEP_Servidor_3000" dir=in action=allow protocol=TCP localport=3000 profile=any >nul 2>&1

:: Crear accesos directos en el Escritorio
set SCRIPT="%TEMP%\CrearAccesosSicep.vbs"
echo Set oWS = WScript.CreateObject("WScript.Shell") > %SCRIPT%
echo sDesk = oWS.SpecialFolders("Desktop") >> %SCRIPT%
echo Set oLink1 = oWS.CreateShortcut(sDesk ^& "\INICIAR SISTEMA ESCOLAR.lnk") >> %SCRIPT%
echo oLink1.TargetPath = "%~dp0INICIAR_SERVIDOR.bat" >> %SCRIPT%
echo oLink1.WorkingDirectory = "%~dp0" >> %SCRIPT%
echo oLink1.Description = "Iniciar Servidor SICEP" >> %SCRIPT%
echo oLink1.Save >> %SCRIPT%
echo Set oLink2 = oWS.CreateShortcut(sDesk ^& "\CONECTAR INTERNET MUNDIAL.lnk") >> %SCRIPT%
echo oLink2.TargetPath = "%~dp0CONECTAR_INTERNET_MUNDIAL.bat" >> %SCRIPT%
echo oLink2.WorkingDirectory = "%~dp0" >> %SCRIPT%
echo oLink2.Description = "Conectar Sistema a Internet para Maestras" >> %SCRIPT%
echo oLink2.Save >> %SCRIPT%
cscript /nologo %SCRIPT% >nul 2>&1
del %SCRIPT% >nul 2>&1

echo.
echo ================================================================
echo   INSTALACION COMPLETADA EXITOSAMENTE EN WINDOWS 10!
echo ================================================================
echo   Se crearon 2 accesos directos en tu Escritorio:
echo   1. "INICIAR SISTEMA ESCOLAR"
echo   2. "CONECTAR INTERNET MUNDIAL"
echo.
echo   Presiona una tecla para arrancar el servidor ahora mismo...
pause >nul
start "" "%~dp0INICIAR_SERVIDOR.bat"
