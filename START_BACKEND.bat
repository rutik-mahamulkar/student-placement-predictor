@echo off
title PlaceAI - Backend Server
color 0A
echo ============================================
echo   PlaceAI - Flask Backend Starting...
echo ============================================
echo.
cd /d "d:\Student Placement Prediction\backend"
echo [1/2] Activating virtual environment...
call venv\Scripts\activate.bat
echo [2/2] Starting Flask server on port 5000...
echo.
echo  Backend URL : http://localhost:5000
echo  Admin Login : admin@placement.com / Admin@1234
echo.
echo  Press CTRL+C to stop the server
echo ============================================
python app.py
pause
