# Script de instalación para "Péndulo de Schopenhauer" en Windows
# Este script crea un acceso directo de escritorio y de menú inicio que ejecuta la aplicación local en Modo App (sin marcos de navegador).

$ErrorActionPreference = "Stop"

# 1. Rutas del Proyecto
$projectPath = $PSScriptRoot
if (-not $projectPath) {
    $projectPath = Get-Location
}

$pngPath = Join-Path $projectPath "icon-512.png"
$icoPath = Join-Path $projectPath "icon.ico"
$htmlPath = Join-Path $projectPath "index.html"

Write-Host "--------------------------------------------------------" -ForegroundColor Cyan
Write-Host " INICIANDO INSTALADOR: PENDULO DE SCHOPENHAUER " -ForegroundColor Cyan
Write-Host "--------------------------------------------------------" -ForegroundColor Cyan
Write-Host "Ruta del proyecto: $projectPath" -ForegroundColor White

# 2. Convertir PNG a ICO de forma nativa para compatibilidad con Windows LNK
if (-not (Test-Path $icoPath)) {
    if (Test-Path $pngPath) {
        Write-Host "Convirtiendo icono de PWA a formato de icono Windows (.ico)..." -ForegroundColor Yellow
        try {
            $pngBytes = [System.IO.File]::ReadAllBytes($pngPath)
            $pngSize = $pngBytes.Length

            # Cabecera ICO de 22 bytes para un único archivo PNG encapsulado
            $header = New-Object byte[] 22
            $header[0] = 0; $header[1] = 0     # Reservado
            $header[2] = 1; $header[3] = 0     # Tipo = 1 (Icono)
            $header[4] = 1; $header[5] = 0     # Cantidad de imágenes = 1

            $header[6] = 0                     # Ancho (0 representa 256px o más)
            $header[7] = 0                     # Alto (0 representa 256px o más)
            $header[8] = 0                     # Colores
            $header[9] = 0                     # Reservado
            $header[10] = 1; $header[11] = 0   # Planos = 1
            $header[12] = 32; $header[13] = 0  # BPP = 32

            # Tamaño del PNG (4 bytes, Little Endian)
            $sizeBytes = [System.BitConverter]::GetBytes($pngSize)
            $header[14] = $sizeBytes[0]
            $header[15] = $sizeBytes[1]
            $header[16] = $sizeBytes[2]
            $header[17] = $sizeBytes[3]

            # Offset de los datos del PNG = 22 (4 bytes, Little Endian)
            $header[18] = 22
            $header[19] = 0
            $header[20] = 0
            $header[21] = 0

            # Escribir archivo de icono compuesto
            $stream = New-Object System.IO.FileStream($icoPath, [System.IO.FileMode]::Create)
            $stream.Write($header, 0, $header.Length)
            $stream.Write($pngBytes, 0, $pngBytes.Length)
            $stream.Close()
            
            Write-Host "Icono Windows creado con éxito: icon.ico" -ForegroundColor Green
        } catch {
            Write-Warning "No se pudo crear el archivo .ico. Se usará el icono predeterminado del navegador. Detalle: $_"
        }
    } else {
        Write-Warning "No se encontró icon-512.png para la conversión. Se omitirá el icono personalizado."
    }
} else {
    Write-Host "El archivo de icono ya existe, omitiendo conversión." -ForegroundColor Gray
}

# 3. Detectar navegador web compatible con Modo Aplicación (--app)
# Se prefiere Google Chrome por mejor renderizado del Modo App standalone, si no, Microsoft Edge.
$browserPath = ""
$chromePaths = @(
    "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "${env:LocalAppData}\Google\Chrome\Application\chrome.exe"
)

foreach ($path in $chromePaths) {
    if (Test-Path $path) {
        $browserPath = $path
        Write-Host "Google Chrome detectado en: $browserPath" -ForegroundColor Green
        break
    }
}

if (-not $browserPath) {
    # Fallback a Microsoft Edge (instalado en todos los Windows 10/11)
    $edgePaths = @(
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe"
    )
    foreach ($path in $edgePaths) {
        if (Test-Path $path) {
            $browserPath = $path
            Write-Host "Microsoft Edge detectado en: $browserPath" -ForegroundColor Green
            break
        }
    }
}

if (-not $browserPath) {
    # Fallback definitivo al ejecutable del sistema en PATH
    $browserPath = "msedge.exe"
    Write-Host "Usando comando genérico 'msedge.exe' como fallback." -ForegroundColor Yellow
}

# 4. Crear accesos directos
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')
$StartMenuPath = [System.Environment]::GetFolderPath('Programs')

$WshShell = New-Object -ComObject WScript.Shell

function CrearShortcut($rutaDestino, $nombre) {
    $shortcutLocation = Join-Path $rutaDestino "$nombre.lnk"
    Write-Host "Creando acceso directo en: $shortcutLocation" -ForegroundColor Yellow
    
    try {
        $Shortcut = $WshShell.CreateShortcut($shortcutLocation)
        $Shortcut.TargetPath = $browserPath
        
        # El argumento --app hace que se abra como una ventana de aplicación nativa (sin barra de navegación)
        $Shortcut.Arguments = "--app=`"file:///$htmlPath`""
        
        if (Test-Path $icoPath) {
            $Shortcut.IconLocation = $icoPath
        }
        
        $Shortcut.WorkingDirectory = $projectPath
        $Shortcut.Save()
        Write-Host "Acceso directo '$nombre' creado con éxito." -ForegroundColor Green
    } catch {
        Write-Error "Fallo al crear el acceso directo '$nombre'. Detalle: $_"
    }
}

# Crear acceso directo en el Escritorio
CrearShortcut $DesktopPath "Péndulo de Schopenhauer"

# Crear acceso directo en el Menú Inicio
CrearShortcut $StartMenuPath "Péndulo de Schopenhauer"

Write-Host ''
Write-Host '========================================================' -ForegroundColor Green
Write-Host '          INSTALACION COMPLETADA CON EXITO              ' -ForegroundColor Green
Write-Host ' Ahora puedes abrir Péndulo de Schopenhauer desde       ' -ForegroundColor White
Write-Host ' tu Escritorio o buscarlo en tu Menú Inicio.           ' -ForegroundColor White
Write-Host '========================================================' -ForegroundColor Green
Write-Host ''
