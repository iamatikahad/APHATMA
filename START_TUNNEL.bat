@echo off
title A Pharma ERP - Start Tunnel
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - HTTPS TUNNEL
echo  ============================================
echo.

where cloudflared >nul 2>nul
if errorlevel 1 (
    echo  cloudflared not found in PATH.
    echo  Install it from https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
    echo  Typical location: C:\Program Files (x86)\cloudflared\cloudflared.exe
    pause
    exit /b 1
)

REM Check if a tunnel is already running
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>nul
echo  NOTE: This quick tunnel gives a temporary public URL.
echo        The URL is printed below and in tmp\cloudflared.log
echo        It changes every time the tunnel restarts.
echo.
echo  Starting tunnel to http://localhost:3000 ...
echo  (Leave this window open - closing it stops the tunnel)
echo.

cloudflared tunnel --url http://localhost:3000 --no-autoupdate
pause
