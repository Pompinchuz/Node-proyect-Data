# ========================================
# Script PowerShell para Microservicios
# ========================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Iniciando Arquitectura de Microservicios" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Iniciar cada servicio en una nueva ventana de PowerShell
Write-Host "🚀 Iniciando servicios..." -ForegroundColor Yellow
Write-Host ""

Write-Host "👥 Iniciando Users Service (Puerto 3001)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "node server-users.js"
Start-Sleep -Seconds 2

Write-Host "📦 Iniciando Products Service (Puerto 3002)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "node server-products.js"
Start-Sleep -Seconds 2

Write-Host "🛒 Iniciando Orders Service (Puerto 3003)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "node server-orders.js"
Start-Sleep -Seconds 2

Write-Host "🚪 Iniciando API Gateway (Puerto 4000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "node gateway.js"
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "✅ Todos los servicios iniciados!" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  URLs de los servicios:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  👥 Users Service:    http://localhost:3001" -ForegroundColor White
Write-Host "  📦 Products Service: http://localhost:3002" -ForegroundColor White
Write-Host "  🛒 Orders Service:   http://localhost:3003" -ForegroundColor White
Write-Host "  🚪 API Gateway:      http://localhost:4000" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Tip: Usa el Gateway (puerto 4000) para acceder a todos los servicios" -ForegroundColor Yellow
Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")