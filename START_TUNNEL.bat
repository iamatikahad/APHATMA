@echo off
title A Pharma ERP - Start Tailscale Funnel
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - TAILSCALE FUNNEL (PUBLIC)
echo  ============================================
echo.

where tailscale >nul 2>nul
if errorlevel 1 (
    echo  ERROR: Tailscale is not installed.
    echo  Install from https://tailscale.com/download then sign in.
    pause
    exit /b 1
)

echo  Checking Tailscale status...
tailscale status | findstr /c:"100." >nul
if errorlevel 1 (
    echo  ERROR: Tailscale is not connected. Run: tailscale up
    pause
    exit /b 1
)
for /f "tokens=1" %%i in ('tailscale ip -4') do set TSIP=%%i
echo   Tailscale IP: %TSIP%

REM Check backend is up first
echo  Checking backend on port 3000...
curl -s -m 5 http://localhost:3000/api/health >nul 2>nul
if errorlevel 1 (
    echo  WARNING: Backend is not responding on :3000.
    echo  Start it first with START_BACKEND.bat - funnel will still start,
    echo  but API calls will fail until the backend is running.
)

echo.
echo  Configuring Tailscale Funnel -^> https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma
echo  ^(PUBLIC internet - path-mounted so existing funnel services are untouched^)
echo.
tailscale funnel --bg --yes --https=10000 --set-path=/apharma http://localhost:3000
if errorlevel 1 (
    echo.
    echo  ERROR: Could not configure Tailscale Funnel.
    pause
    exit /b 1
)

echo.
echo  --- Tailscale Funnel status ---
tailscale funnel status
echo.
echo  ============================================
echo   FUNNEL READY (public HTTPS)
echo.
echo   Public API base URL for Vercel VITE_API_URL:
echo   https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma
echo.
echo   Set it in Vercel -^> Settings -^> Environment Variables
echo   then REDEPLOY the frontend.
echo  ============================================
echo.
pause
