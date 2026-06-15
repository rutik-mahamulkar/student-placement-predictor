@echo off
title PlaceAI - Start All
color 0E
echo ============================================
echo   PlaceAI - Starting Full Application
echo ============================================
echo.
echo Starting Backend in a new window...
start "PlaceAI Backend" cmd /k "cd /d d:\Student Placement Prediction\backend && venv\Scripts\activate && python app.py"

echo Waiting 3 seconds for backend to initialize...
timeout /t 3 /nobreak >nul

echo Starting Frontend in a new window...
start "PlaceAI Frontend" cmd /k "cd /d d:\Student Placement Prediction\frontend && npm install && npm start"

echo.
echo ============================================
echo  Both servers are starting in new windows!
echo.
echo  Backend  : http://localhost:5000
echo  Frontend : http://localhost:3000
echo.
echo  Admin    : admin@placement.com / Admin@1234
echo ============================================
echo.
pause
