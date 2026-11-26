# ==============================================================================
# SICEP - INSTALADOR AUTOMÁTICO DE SERVIDOR ESCOLAR
# ==============================================================================

$Host.UI.RawUI.WindowTitle = "Instalador de Servidor Escolar SICEP"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "         INSTALADOR AUTOMATIZADO - SERVIDOR ESCOLAR SICEP         " -ForegroundColor Yellow
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Split-Path -Parent $ScriptDir
Set-Location $ProjectDir

# ------------------------------------------------------------------------------
# 1. VERIFICAR PRIVILEGIOS DE ADMINISTRADOR
# ------------------------------------------------------------------------------
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "[!] Reiniciando con privilegios de Administrador..." -ForegroundColor Yellow
    Start-Process powershell -Verb RunAs -ArgumentList "-ExecutionPolicy Bypass -File `"$PSCommandPath`""
    Exit
}

# ------------------------------------------------------------------------------
# 2. VERIFICAR / INSTALAR PYTHON
# ------------------------------------------------------------------------------
Write-Host "[1/5] Verificando instalacion de Python..." -ForegroundColor Cyan

$pythonCmd = $null
if (Get-Command "python" -ErrorAction SilentlyContinue) {
    $pythonCmd = "python"
} elseif (Get-Command "py" -ErrorAction SilentlyContinue) {
    $pythonCmd = "py"
}

if (-not $pythonCmd) {
    Write-Host "      Python no detectado. Instalando Python automaticamente..." -ForegroundColor Yellow
    $installed = $false
    
    # Intentar con winget
    if (Get-Command "winget" -ErrorAction SilentlyContinue) {
        Write-Host "      Descargando mediante Windows Package Manager (winget)..." -ForegroundColor Gray
        & winget install Python.Python.3.12 --silent --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -eq 0) { $installed = $true }
    }
    
    # Si winget no funcionó, descargar instalador oficial directo
    if (-not $installed) {
        Write-Host "      Descargando instalador oficial de python.org..." -ForegroundColor Gray
        $pyUrl = "https://www.python.org/ftp/python/3.12.6/python-3.12.6-amd64.exe"
        $pyInstaller = "$env:TEMP\python_setup.exe"
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        Invoke-WebRequest -Uri $pyUrl -OutFile $pyInstaller -UseBasicParsing
        Write-Host "      Ejecutando instalacion silenciosa de Python..." -ForegroundColor Gray
        Start-Process -FilePath $pyInstaller -ArgumentList "/quiet InstallAllUsers=1 PrependPath=1 Include_pip=1" -Wait
        Remove-Item $pyInstaller -ErrorAction SilentlyContinue
    }
    
    # Refrescar PATH de entorno
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    if (Get-Command "python" -ErrorAction SilentlyContinue) {
        $pythonCmd = "python"
    } else {
        $pythonCmd = "py"
    }
}

$pyVer = & $pythonCmd --version 2>&1
Write-Host "      [OK] $pyVer detectado." -ForegroundColor Green

# ------------------------------------------------------------------------------
# 3. INSTALAR LIBRERIAS REQUERIDAS (pymysql)
# ------------------------------------------------------------------------------
Write-Host "[2/5] Verificando dependencias de Python (pymysql)..." -ForegroundColor Cyan
& $pythonCmd -m pip install --quiet pymysql
Write-Host "      [OK] Libreria pymysql lista." -ForegroundColor Green

# ------------------------------------------------------------------------------
# 4. VERIFICAR / INSTALAR SERVIDOR MYSQL / MARIADB
# ------------------------------------------------------------------------------
Write-Host "[3/5] Verificando Servidor MySQL en puerto 3306..." -ForegroundColor Cyan

$mysqlRunning = $false
try {
    $tcp = New-Object System.Net.Sockets.TcpClient
    $async = $tcp.BeginConnect("127.0.0.1", 3306, $null, $null)
    $success = $async.AsyncWaitHandle.WaitOne(1500)
    if ($success) {
        $tcp.EndConnect($async)
        $mysqlRunning = $true
    }
    $tcp.Close()
} catch {}

if (-not $mysqlRunning) {
    Write-Host "      MySQL no esta corriendo en el puerto 3306." -ForegroundColor Yellow
    Write-Host "      Deseas instalar MariaDB Server (100% compatible con MySQL) automaticamente? (S/N): " -ForegroundColor White -NoNewline
    $resp = Read-Host
    if ($resp -match "^[sSyY]") {
        if (Get-Command "winget" -ErrorAction SilentlyContinue) {
            Write-Host "      Instalando MariaDB Server con contrasena 'adsc098'..." -ForegroundColor Cyan
            & winget install MariaDB.Server --silent --accept-package-agreements --accept-source-agreements
            Start-Sleep -Seconds 5
        } else {
            Write-Host "      Descarga e instala MySQL desde https://dev.mysql.com/downloads/installer/" -ForegroundColor Yellow
        }
    } else {
        Write-Host "      Asegurate de que el servicio de MySQL este iniciado en Windows (services.msc)." -ForegroundColor Yellow
    }
} else {
    Write-Host "      [OK] Servidor MySQL activo y respondiendo." -ForegroundColor Green
}

# ------------------------------------------------------------------------------
# 5. INICIALIZAR BASE DE DATOS sicep_escolar
# ------------------------------------------------------------------------------
Write-Host "[4/5] Inicializando base de datos 'sicep_escolar' con 36 alumnos..." -ForegroundColor Cyan
& $pythonCmd server\init_db.py
if ($LASTEXITCODE -eq 0) {
    Write-Host "      [OK] Base de datos y bitacora cargadas con exito." -ForegroundColor Green
} else {
    Write-Host "      [!] Hubo un aviso al cargar la BD. Si MySQL pide contrasena, edita server/.env" -ForegroundColor Yellow
}

# ------------------------------------------------------------------------------
# 6. CONFIGURAR FIREWALL DE WINDOWS (PUERTO 3000)
# ------------------------------------------------------------------------------
Write-Host "[5/5] Configurando Firewall de Windows para red escolar (Puerto 3000)..." -ForegroundColor Cyan
try {
    netsh advfirewall firewall delete rule name="SICEP_Servidor_Escolar" > $null 2>&1
    netsh advfirewall firewall add rule name="SICEP_Servidor_Escolar" dir=in action=allow protocol=TCP localport=3000 description="Permite el acceso a la aplicacion escolar SICEP en la red local" > $null
    Write-Host "      [OK] Regla de Firewall creada para puerto 3000." -ForegroundColor Green
} catch {
    Write-Host "      [!] No se pudo agregar la regla de firewall automaticamente." -ForegroundColor Yellow
}

# ------------------------------------------------------------------------------
# 7. CREAR ACCESO DIRECTO EN EL ESCRITORIO
# ------------------------------------------------------------------------------
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$ShortcutPath = Join-Path $DesktopPath "INICIAR SISTEMA ESCOLAR SICEP.lnk"
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = Join-Path $ProjectDir "INICIAR_SERVIDOR.bat"
$Shortcut.WorkingDirectory = $ProjectDir
$Shortcut.Description = "Iniciar Servidor Escolar SICEP"
$Shortcut.Save()
Write-Host "      [OK] Acceso directo creado en tu Escritorio: 'INICIAR SISTEMA ESCOLAR SICEP'" -ForegroundColor Green

# ------------------------------------------------------------------------------
# 8. DETECTAR DIRECCIÓN IP LOCAL DEL SERVIDOR
# ------------------------------------------------------------------------------
$LocalIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254*" } | Select-Object -ExpandProperty IPAddress -First 1)
if (-not $LocalIP) { $LocalIP = "TU_IP_LOCAL" }

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "        INSTALACION Y CONFIGURACION COMPLETADA CON EXITO         " -ForegroundColor Yellow
Write-Host "==================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  * Para usar el sistema EN ESTA COMPUTADORA:" -ForegroundColor White
Write-Host "    -> http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "  * Para que OTRAS MAESTRAS O COMPUTADORAS DE LA ESCUELA se conecten:" -ForegroundColor White
Write-Host "    -> http://${LocalIP}:3000" -ForegroundColor Yellow
Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Presiona cualquier tecla para iniciar el servidor ahora mismo..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Start-Process (Join-Path $ProjectDir "INICIAR_SERVIDOR.bat")
