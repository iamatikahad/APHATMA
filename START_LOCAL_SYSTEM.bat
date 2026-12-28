@echo off
title A Pharma ERP - Start Local System
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - START LOCAL SYSTEM
echo   Vercel Frontend -^> Tailscale Funnel -^> Local API -^> Oracle
echo  ============================================
echo.

where node >nul 2>nul
if errorlevel 1 ( echo  ERROR: Node.js not found. & pause & exit /b 1 )
where tailscale >nul 2>nul
if errorlevel 1 ( echo  ERROR: Tailscale not found. Install ^& sign in first. & pause & exit /b 1 )

echo  [1/3] Checking Tailscale connection...
tailscale status | findstr /c:"100." >nul
if errorlevel 1 (
    echo  ERROR: Tailscale is offline. Run: tailscale up
    pause
    exit /b 1
)
for /f "tokens=1" %%i in ('tailscale ip -4') do echo       Tailscale IP: %%i

echo  [2/4] Checking Oracle database...
cd backend
node -e "const oracledb=require('oracledb');require('dotenv').config();oracledb.getConnection({user:process.env.DB_USER,password:process.env.DB_PASSWORD,connectString:process.env.DB_CONNECT_STRING}).then(c=>{console.log('       Oracle OK');return c.close()}).catch(e=>{console.log('       ORACLE ERROR: '+e.message);process.exit(1)})"
if errorlevel 1 (
    echo.
    echo  ERROR: Oracle is not reachable. Start OracleServiceORCL and retry.
    pause
    exit /b 1
)
cd ..

echo  [3/4] Starting backend API on port 3000...
start "A Pharma ERP - Backend API" cmd /k "cd /d %~dp0backend && node src\server.js"
timeout /t 4 /nobreak >nul
curl -s http://localhost:3000/api/health >nul 2>nul
if errorlevel 1 (
    echo  WARNING: Backend did not respond on :3000 - check the backend window.
) else (
    echo       Backend healthy.
)

echo  [4/4] Configuring Tailscale Funnel (public HTTPS :10000/apharma -^> :3000)...
tailscale funnel --bg --yes --https=10000 --set-path=/apharma http://localhost:3000 >nul 2>nul
if errorlevel 1 (
    echo  WARNING: Could not configure Tailscale Funnel - run START_TUNNEL.bat manually.
) else (
    echo       Funnel configured: https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma
)

echo.
echo  ============================================
echo   DONE.
echo   - Backend API : http://localhost:3000
echo   - Public API  : https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma
echo   - Frontend    : https://aparma.vercel.app/login
echo     (reachable from anywhere - backend enforces JWT auth)
echo   Verify everything with CHECK_CONNECTION.bat
echo  ============================================
echo.
pause
