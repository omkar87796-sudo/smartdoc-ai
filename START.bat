@echo off
title SmartDoc AI
color 0A
echo.
echo  ==========================================
echo   SmartDoc AI - Starting Full Stack App
echo  ==========================================
echo.
python --version >nul 2>&1 || (echo ERROR: Install Python 3.13 from python.org & pause & exit)
node --version >nul 2>&1 || (echo ERROR: Install Node.js from nodejs.org & pause & exit)
echo  [1/2] Starting Backend on port 8000...
start "Backend" cmd /k "cd /d "%~dp0backend" && pip install -r requirements.txt && python -m uvicorn main:app --reload --port 8000"
timeout /t 8 /nobreak >nul
echo  [2/2] Starting Frontend on port 5173...
start "Frontend" cmd /k "cd /d "%~dp0frontend" && npm install && npm run dev"
timeout /t 8 /nobreak >nul
echo.
echo  Open: http://localhost:5173
start http://localhost:5173
pause
