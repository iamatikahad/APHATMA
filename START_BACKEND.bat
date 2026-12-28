@echo off
title A Pharma ERP - Start Backend
cd /d "%~dp0backend"

echo.
echo  ============================================
echo   A PHARMA ERP - STARTING BACKEND
echo   API: http://localhost:3000
echo  ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo  ERROR: Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist .env (
    echo  ERROR: backend\.env not found.
    echo  Copy .env.example to .env and fill in your Oracle credentials.
    pause
    exit /b 1
)

echo  Checking Oracle connectivity (localhost:1521)...
node -e "const oracledb=require('oracledb');require('dotenv').config();oracledb.getConnection({user:process.env.DB_USER,password:process.env.DB_PASSWORD,connectString:process.env.DB_CONNECT_STRING}).then(c=>{console.log('  Oracle OK - connected as '+process.env.DB_USER);return c.close()}).catch(e=>{console.log('  ORACLE ERROR: '+e.message);process.exit(1)})"
if errorlevel 1 (
    echo.
    echo  ERROR: Cannot connect to Oracle. Is the database running?
    echo  Check Oracle listener:  net start OracleServiceORCL
    pause
    exit /b 1
)

echo.
echo  Starting API server on port 3000 ...
echo  Keep this window open. Press Ctrl+C to stop.
echo.
node src\server.js
pause
