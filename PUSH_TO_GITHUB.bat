@echo off
title A Pharma ERP - GitHub Push
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - GITHUB PUSH
echo   Project: APHATMA
echo  ============================================
echo.

REM --- 1. Check Git is installed ---
echo Checking Git...
where git >nul 2>nul
if errorlevel 1 (
    echo.
    echo  ERROR: Git is not installed or not in PATH.
    echo  Install Git for Windows from https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)
for /f "delims=" %%v in ('git --version') do echo   %%v

REM --- 2. Check we are inside the repo ---
git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 (
    echo.
    echo  ERROR: This folder is not a Git repository.
    echo  Run: git init -b main  ^&^& git remote add origin https://github.com/iamatikahad/APHATMA.git
    echo.
    pause
    exit /b 1
)

REM --- 3. Check GitHub remote ---
echo Checking GitHub connection...
git remote get-url origin >nul 2>nul
if errorlevel 1 (
    echo   No 'origin' remote found. Adding GitHub repository...
    git remote add origin https://github.com/iamatikahad/APHATMA.git
) else (
    for /f "delims=" %%u in ('git remote get-url origin') do echo   Remote: %%u
)

REM --- 4. Current branch ---
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD') do set BRANCH=%%b
echo   Branch: %BRANCH%

REM --- 5. Check for changes ---
echo Checking project changes...
git add -A >nul 2>nul
set CHANGES=0
for /f %%c in ('git diff --cached --name-only') do set /a CHANGES+=1

echo.
if "%CHANGES%"=="0" (
    echo  No new changes to push.
    echo.
    pause
    exit /b 0
)

echo  Changed files found: %CHANGES%
echo.
echo  --- Files to be committed ---
git diff --cached --name-status

REM --- 6. Confirm ---
echo.
set /p ANSWER="Do you want to commit and push these changes? [Y/N]: "
if /i not "%ANSWER%"=="Y" (
    echo.
    echo  Cancelled. Changes were staged but NOT committed.
    echo  Run 'git reset' to unstage if needed.
    echo.
    pause
    exit /b 0
)

REM --- 7. Commit with timestamp ---
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HH-mm"`) do set DT=%%i
if not defined DT set DT=%DATE:~0,4%%DATE:~5,2%%DATE:~8,2%
set MSG=A Pharma ERP update - %DT%

echo.
echo  Committing: %MSG%
git commit -m "%MSG%"
if errorlevel 1 (
    echo.
    echo  ERROR: Commit failed.
    echo.
    pause
    exit /b 1
)

REM --- 8. Push ---
echo.
echo  Pushing to GitHub...
git push origin %BRANCH%
if errorlevel 1 (
    echo.
    echo  ============================================
    echo   PUSH FAILED - see the Git error above.
    echo   Common fixes:
    echo    - Run GIT_PULL.bat first if remote has changes
    echo    - Check your GitHub login in Git Credential Manager
    echo  ============================================
    echo.
    pause
    exit /b 1
)

REM --- 9. Success ---
echo.
echo  ============================================
echo   SUCCESS!
echo.
echo   Your latest A Pharma ERP changes have been
echo   pushed to GitHub.
echo.
echo   Repository:
echo   https://github.com/iamatikahad/APHATMA
echo  ============================================
echo.
git log --oneline -3
pause
