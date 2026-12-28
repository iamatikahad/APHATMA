@echo off
title A Pharma ERP - Git Status
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - GIT STATUS
echo  ============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
    echo  ERROR: Git is not installed.
    pause
    exit /b 1
)

echo  --- Branch & remote ---
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD 2^>nul') do echo   Branch: %%b
git remote get-url origin 2>nul | findstr /r "." >nul
if not errorlevel 1 (
    for /f "delims=" %%u in ('git remote get-url origin') do echo   Remote: %%u
) else (
    echo   Remote: ^(none^)
)

echo.
echo  --- Working tree status ---
git status

echo.
echo  --- Last 5 commits ---
git log --oneline -5 2>nul
if errorlevel 1 echo   ^(no commits yet^)

echo.
pause
