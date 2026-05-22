# GraphViz Installation Script for Windows
# This script helps install GraphViz on Windows systems

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  GraphViz Installation for Windows" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "⚠ Warning: Not running as Administrator" -ForegroundColor Yellow
    Write-Host "  Some installation methods may require administrator privileges" -ForegroundColor Yellow
    Write-Host ""
}

# Check if GraphViz is already installed
Write-Host "Checking for existing GraphViz installation..." -ForegroundColor Yellow

$graphvizPaths = @(
    "C:\Program Files\Graphviz\bin\dot.exe",
    "C:\Program Files (x86)\Graphviz\bin\dot.exe",
    "$env:ProgramFiles\Graphviz\bin\dot.exe",
    "${env:ProgramFiles(x86)}\Graphviz\bin\dot.exe"
)

$existingPath = $null
foreach ($path in $graphvizPaths) {
    if (Test-Path $path) {
        $existingPath = $path
        break
    }
}

if ($existingPath) {
    Write-Host "✓ GraphViz is already installed at: $existingPath" -ForegroundColor Green
    
    # Test GraphViz
    try {
        $version = & $existingPath -V 2>&1
        Write-Host "  Version: $version" -ForegroundColor Green
    } catch {
        Write-Host "  Warning: Could not verify GraphViz version" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "To use this installation with the application:" -ForegroundColor Cyan
    Write-Host "1. Create or edit the .env file in the project root" -ForegroundColor White
    Write-Host "2. Add this line:" -ForegroundColor White
    Write-Host "   GRAPHVIZ_DOT=$existingPath" -ForegroundColor Yellow
    Write-Host ""
    
    $continue = Read-Host "Do you want to reinstall GraphViz? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        Write-Host "Installation cancelled." -ForegroundColor Yellow
        exit 0
    }
}

Write-Host ""
Write-Host "Choose installation method:" -ForegroundColor Cyan
Write-Host "1. Install using Chocolatey (recommended)" -ForegroundColor White
Write-Host "2. Download installer manually" -ForegroundColor White
Write-Host "3. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-3)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "Installing GraphViz using Chocolatey..." -ForegroundColor Yellow
        
        # Check if Chocolatey is installed
        $chocoInstalled = Get-Command choco -ErrorAction SilentlyContinue
        
        if (-not $chocoInstalled) {
            Write-Host "Chocolatey is not installed." -ForegroundColor Red
            Write-Host ""
            Write-Host "Would you like to install Chocolatey first? (Y/n)" -ForegroundColor Yellow
            $installChoco = Read-Host
            
            if ($installChoco -ne "n" -and $installChoco -ne "N") {
                Write-Host "Installing Chocolatey..." -ForegroundColor Yellow
                Set-ExecutionPolicy Bypass -Scope Process -Force
                [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
                Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
                
                Write-Host "✓ Chocolatey installed successfully" -ForegroundColor Green
                Write-Host ""
            } else {
                Write-Host "Cannot proceed without Chocolatey. Please choose option 2 instead." -ForegroundColor Red
                exit 1
            }
        }
        
        Write-Host "Installing GraphViz via Chocolatey..." -ForegroundColor Yellow
        choco install graphviz -y
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ GraphViz installed successfully!" -ForegroundColor Green
            
            # Refresh environment variables
            $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
            
            Write-Host ""
            Write-Host "GraphViz has been installed to: C:\Program Files\Graphviz" -ForegroundColor Green
        } else {
            Write-Host "✗ Installation failed. Please try manual installation (option 2)" -ForegroundColor Red
            exit 1
        }
    }
    
    "2" {
        Write-Host ""
        Write-Host "Manual Installation Instructions:" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "1. Download GraphViz from: https://graphviz.org/download/" -ForegroundColor White
        Write-Host "2. Choose 'Windows' and download the latest stable release" -ForegroundColor White
        Write-Host "3. Run the installer and follow the installation wizard" -ForegroundColor White
        Write-Host "4. Make sure to check 'Add Graphviz to the system PATH' during installation" -ForegroundColor White
        Write-Host ""
        Write-Host "Opening download page in your browser..." -ForegroundColor Yellow
        Start-Process "https://graphviz.org/download/"
        
        Write-Host ""
        Write-Host "Press any key after installation is complete..." -ForegroundColor Yellow
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
    
    "3" {
        Write-Host "Installation cancelled." -ForegroundColor Yellow
        exit 0
    }
    
    default {
        Write-Host "Invalid choice. Exiting." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Verifying Installation" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Find GraphViz installation
$graphvizPath = $null
foreach ($path in $graphvizPaths) {
    if (Test-Path $path) {
        $graphvizPath = $path
        break
    }
}

if ($graphvizPath) {
    Write-Host "✓ GraphViz found at: $graphvizPath" -ForegroundColor Green
    
    try {
        $version = & $graphvizPath -V 2>&1
        Write-Host "✓ Version: $version" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Warning: Could not verify GraphViz version" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Configuration" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "To configure the application to use GraphViz:" -ForegroundColor White
    Write-Host ""
    Write-Host "1. Navigate to your project directory:" -ForegroundColor White
    Write-Host "   cd maquinillo" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "2. Create or edit the .env file" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Add this line to the .env file:" -ForegroundColor White
    Write-Host "   GRAPHVIZ_DOT=$graphvizPath" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "4. Restart your application" -ForegroundColor White
    Write-Host ""
    Write-Host "✓ Installation complete!" -ForegroundColor Green
    
} else {
    Write-Host "✗ GraphViz installation not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please ensure GraphViz is installed correctly and try again." -ForegroundColor Yellow
    Write-Host "You may need to restart your terminal or computer for PATH changes to take effect." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Made with Bob
