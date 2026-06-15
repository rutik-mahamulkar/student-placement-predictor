@echo off
title PlaceAI - React Frontend
color 0B
echo ============================================
echo   PlaceAI - React Frontend Starting...
echo ============================================
echo.
cd /d "d:\Student Placement Prediction\frontend"

echo Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  ERROR: Node.js not found!
    echo  Please download from: https://nodejs.org
    echo  Install LTS version, then run this file again.
    echo.
    pause
    exit /b 1
)

echo Node.js found!
echo.

if not exist "node_modules" (
    echo [1/2] Installing npm packages (first time only)...
    npm install
) else (
    echo [1/2] node_modules already exists, skipping install.
)

echo.
echo [2/2] Starting React app on port 3000...
echo.
echo  Frontend URL : http://localhost:3000
echo  Make sure backend is running on port 5000 first!
echo ============================================
npm start
pause
