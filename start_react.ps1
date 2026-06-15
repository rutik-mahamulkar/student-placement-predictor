$env:PATH = "C:\Program Files\nodejs\;" + $env:PATH
Set-Location "D:\Student Placement Prediction\frontend"
if (!(Test-Path "node_modules")) {
    Write-Host "Installing packages..." -ForegroundColor Cyan
    & "C:\Program Files\nodejs\npm.cmd" install
}
Write-Host "Starting React on http://localhost:3000 ..." -ForegroundColor Green
& "C:\Program Files\nodejs\npm.cmd" start
