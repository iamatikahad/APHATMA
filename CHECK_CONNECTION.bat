@echo off
title A Pharma ERP - Connection Check
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - CONNECTION CHECK
echo  ============================================
echo.
set ALL_OK=1

REM --- 1. Backend local health ---
echo  [1] Local backend (http://localhost:3000)...
curl -s -m 5 http://localhost:3000/api/health >nul 2>nul
if errorlevel 1 (
    echo      FAIL - backend not responding. Run START_BACKEND.bat
    set ALL_OK=0
) else (
    for /f "delims=" %%h in ('curl -s -m 5 http://localhost:3000/api/health') do echo      OK  %%h
)

REM --- 2. Oracle database ---
echo  [2] Oracle database (localhost:1521/orcl)...
cd backend
node -e "const oracledb=require('oracledb');require('dotenv').config();oracledb.getConnection({user:process.env.DB_USER,password:process.env.DB_PASSWORD,connectString:process.env.DB_CONNECT_STRING}).then(async c=>{const r=await c.execute('select 1 x from dual');console.log('      OK  connected as '+process.env.DB_USER);await c.close()}).catch(e=>{console.log('      FAIL  '+e.message);process.exit(1)})" 2>nul
if errorlevel 1 (
    echo      FAIL - Oracle not reachable
    set ALL_OK=0
)
cd ..

REM --- 3. HTTPS tunnel ---
echo  [3] HTTPS tunnel...
set TUNNEL_URL=
for /f "tokens=2 delims==" %%u in ('findstr /c:"VITE_API_URL" frontend\.env.production 2^>nul') do set TUNNEL_URL=%%u
if not defined TUNNEL_URL set TUNNEL_URL=http://localhost:3000
for /f "tokens=*" %%u in ("%TUNNEL_URL%") do set TUNNEL_URL=%%u
set TUNNEL_URL=%TUNNEL_URL: =%
echo      Checking %TUNNEL_URL% ...
curl -s -m 10 "%TUNNEL_URL%/api/health" >nul 2>nul
if errorlevel 1 (
    echo      FAIL - tunnel not reachable. Run START_TUNNEL.bat
    set ALL_OK=0
) else (
    for /f "delims=" %%h in ('curl -s -m 10 "%TUNNEL_URL%/api/health"') do echo      OK  %%h
)

REM --- 4. Login through tunnel ---
echo  [4] Login test through tunnel...
curl -s -m 10 -X POST "%TUNNEL_URL%/api/auth/login" -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}" > "%TEMP%\aph_login.json" 2>nul
findstr /c:"\"token\"" "%TEMP%\aph_login.json" >nul 2>nul
if errorlevel 1 (
    echo      FAIL - login did not return a token
    set ALL_OK=0
) else (
    echo      OK  login returns JWT token
)
del "%TEMP%\aph_login.json" >nul 2>nul

echo.
if "%ALL_OK%"=="1" (
    echo  ============================================
    echo   ALL SYSTEMS OPERATIONAL
    echo   https://aparma.vercel.app/login should work
    echo  ============================================
) else (
    echo  ============================================
    echo   SOME CHECKS FAILED - see above
    echo  ============================================
)
echo.
pause
