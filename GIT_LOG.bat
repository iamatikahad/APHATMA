@echo off
title A Pharma ERP - Git Log
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - RECENT COMMITS
echo  ============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
    echo  ERROR: Git is not installed.
    pause
    exit /b 1
)

git log --oneline --decorate -20
if errorlevel 1 (
    echo  No commits yet.
)

echo.
echo  --- Detailed view of latest commit ---
git show --stat HEAD 2>nul | more +0
pause
