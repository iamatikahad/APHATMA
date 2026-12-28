@echo off
title A Pharma ERP - Start Local System
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - START LOCAL SYSTEM
echo   Vercel Frontend -^> HTTPS Tunnel -^> Local API -^> Oracle
echo  ============================================
echo.

where node >nul 2>nul
if errorlevel 1 ( echo  ERROR: Node.js not found. & pause & exit /b 1 )
where cloudflared >nul 2>nul
if errorlevel 1 ( echo  ERROR: cloudflared not found. Install Cloudflare Tunnel. & pause & exit /b 1 )

echo  [1/3] Checking Oracle database...
cd backend
node -e "const oracledb=require('oracledb');require('dotenv').config();oracledb.getConnection({user:process.env.DB_USER,password:process.env.DB_PASSWORD,connectString:process.env.DB_CONNECT_STRING}).then(c=>{console.log('       Oracle OK');return c.close()}).catch(e=>{console.log('       ORACLE ERROR: '+e.message);process.exit(1)})"
if errorlevel 1 (
    echo.
    echo  ERROR: Oracle is not reachable. Start OracleServiceORCL and retry.
    pause
    exit /b 1
)
cd ..

echo  [2/3] Starting backend API on port 3000...
start "A Pharma ERP - Backend API" cmd /k "cd /d %~dp0backend && node src\server.js"
timeout /t 4 /nobreak >nul

echo  [3/3] Verifying backend health...
curl -s http://localhost:3000/api/health >nul 2>nul
if errorlevel 1 (
    echo  WARNING: Backend did not respond on :3000 - check the backend window.
) else (
    echo       Backend healthy.
)

echo.
echo  Starting HTTPS tunnel (separate window)...
echo  NOTE: The public tunnel URL is shown in the tunnel window.
echo        If it changed, update VITE_API_URL in Vercel env vars.
start "A Pharma ERP - HTTPS Tunnel" cmd /k "%~dp0START_TUNNEL.bat"

echo.
echo  ============================================
echo   DONE. Backend and tunnel are starting.
echo   Verify with CHECK_CONNECTION.bat
echo  ============================================
echo.
pause
