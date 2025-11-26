@echo off
echo ========================================
echo   Iniciando Arquitectura de Microservicios
echo ========================================
echo.

REM Colores para PowerShell
powershell -Command "Write-Host '🚀 Iniciando servicios...' -ForegroundColor Cyan"
echo.

REM Iniciar cada servicio en una nueva ventana de terminal
echo Iniciando Users Service (Puerto 3001)...
start "Users Service - 3001" cmd /k "node server-users.js"
timeout /t 2 /nobreak >nul

echo Iniciando Products Service (Puerto 3002)...
start "Products Service - 3002" cmd /k "node server-products.js"
timeout /t 2 /nobreak >nul

echo Iniciando Orders Service (Puerto 3003)...
start "Orders Service - 3003" cmd /k "node server-orders.js"
timeout /t 2 /nobreak >nul

echo Iniciando API Gateway (Puerto 4000)...
start "API Gateway - 4000" cmd /k "node gateway.js"
timeout /t 2 /nobreak >nul

echo.
powershell -Command "Write-Host '✅ Todos los servicios iniciados!' -ForegroundColor Green"
echo.
echo ========================================
echo   URLs de los servicios:
echo ========================================
echo   👥 Users Service:    http://localhost:3001
echo   📦 Products Service: http://localhost:3002
echo   🛒 Orders Service:   http://localhost:3003
echo   🚪 API Gateway:      http://localhost:4000
echo ========================================
echo.
echo Presiona cualquier tecla para cerrar...
pause >nul