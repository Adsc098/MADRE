@echo off
title Configurar Laptop como Servidor Continuo (Sin Reposo)
color 0A
cd /d "%~dp0"

echo ================================================================
echo       CONFIGURACION DE ENERGIA - SERVIDOR CONTINUO SICEP
echo ================================================================
echo.
echo Aplicando ajustes de energia en Windows...
echo.

:: 1. Desactivar suspension/reposo mientras este conectada al cargador
powercfg -change -standby-timeout-ac 0

:: 2. Desactivar hibernacion
powercfg -change -hibernate-timeout-ac 0

:: 3. Apagar pantalla a los 10 minutos (ahorra luz y cuida la pantalla sin dormir la compu)
powercfg -change -monitor-timeout-ac 10

:: 4. Al cerrar la tapa de la laptop, NO suspender (seguir funcionando como servidor)
powercfg -setacvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 0
powercfg -SetActive SCHEME_CURRENT

echo.
echo ================================================================
echo   [OK] CONFIGURACION APLICADA CORRECTAMENTE!
echo ================================================================
echo   1. La laptop NUNCA se pondra en reposo mientras tenga su cargador.
echo   2. La pantalla se apagara a los 10 minutos para ahorrar luz,
echo      pero el servidor y el internet seguiran activos al 100%%.
echo   3. Puedes cerrar la tapa de la laptop y seguira funcionando.
echo ================================================================
echo.
pause
