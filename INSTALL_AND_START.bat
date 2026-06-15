@echo off
title PlaceAI - Install and Start
color 0A

echo ================================================
echo   PlaceAI - Full Setup and Start
echo ================================================
echo.

REM ── Check Node.js ────────────────────────────────
echo [1] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  Node.js NOT found.
    echo  Opening download page...
    start https://nodejs.org/en/download
    echo.
    echo  Please:
    echo   1. Download the Windows LTS installer
    echo   2. Install it (keep all defaults)
    echo   3. Close this window
    echo   4. Double-click this file again
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node --version') do set NODE_VER=%%v
echo  Node.js found: %NODE_VER%
echo.

REM ── Install frontend packages ─────────────────────
echo [2] Installing React packages (first time takes 2-3 mins)...
cd /d "d:\Student Placement Prediction\frontend"

if not exist "node_modules" (
    echo  Running npm install...
    npm install
    if %errorlevel% neq 0 (
        echo  npm install failed. Check your internet connection.
        pause
        exit /b 1
    )
) else (
    echo  node_modules already installed, skipping.
)
echo.

REM ── Start Backend ─────────────────────────────────
echo [3] Starting Flask Backend...
start "PlaceAI - Backend :5000" cmd /k "cd /d d:\Student Placement Prediction\backend && venv\Scripts\activate && python app.py"
echo  Backend starting at http://localhost:5000
echo.

REM ── Wait for backend ──────────────────────────────
echo  Waiting 4 seconds for backend to initialize...
timeout /t 4 /nobreak >nul

REM ── Start Frontend ────────────────────────────────
echo [4] Starting React Frontend...
start "PlaceAI - Frontend :3000" cmd /k "cd /d d:\Student Placement Prediction\frontend && npm start"
echo  Frontend starting at http://localhost:3000
echo.

REM ── Open browser ──────────────────────────────────
echo  Waiting 10 seconds then opening browser...
timeout /t 10 /nobreak >nul
start http://localhost:3000

echo.
echo ================================================
echo  PlaceAI is running!
echo.
echo  Frontend : http://localhost:3000
echo  Backend  : http://localhost:5000
echo.
echo  Admin    : admin@placement.com
echo  Password : Admin@1234
echo ================================================
pause
