@echo off
title A Pharma ERP - starting services
cd /d "%~dp0"
echo Starting A Pharma ERP backend (port 3000)...
start "APHARMA Backend" cmd /k "cd /d %~dp0backend && npm run dev"
timeout /t 3 /nobreak >nul
echo Starting A Pharma ERP frontend (port 5173)...
start "APHARMA Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 5 /nobreak >nul
echo.
echo  Backend:  http://localhost:3000
echo  Frontend: http://localhost:5173
echo  Login:    admin / admin123
echo.
start "" http://localhost:5173
