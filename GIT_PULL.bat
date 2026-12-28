@echo off
title A Pharma ERP - Git Pull
cd /d "%~dp0"

echo.
echo  ============================================
echo   A PHARMA ERP - GIT PULL
echo  ============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
    echo  ERROR: Git is not installed.
    pause
    exit /b 1
)

git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 (
    echo  ERROR: Not a Git repository.
    pause
    exit /b 1
)

REM --- Safety: refuse to pull over uncommitted local changes ---
echo  Checking for uncommitted local changes...
set DIRTY=0
for /f %%a in ('git status --porcelain') do set DIRTY=1

if not "%DIRTY%"=="0" (
    echo.
    echo  WARNING: You have uncommitted changes.
    echo  Pulling now could overwrite them.
    echo.
    echo  Options:
    echo    1. Run PUSH_TO_GITHUB.bat first to commit ^& push your work
    echo    2. Type STASH to temporarily shelve changes, pull, then restore
    echo    3. Type CANCEL to abort
    echo.
    set /p MODE="Choose [1/2/3]: "
    if /i "%MODE%"=="3" goto :cancel
    if /i "%MODE%"=="1" (
        echo  Please run PUSH_TO_GITHUB.bat, then run this again.
        pause
        exit /b 0
    )
    if /i "%MODE%"=="2" (
        echo  Stashing local changes...
        git stash push -u -m "auto-stash before pull %DATE% %TIME%"
        if errorlevel 1 (
            echo  ERROR: Stash failed. Aborting pull.
            pause
            exit /b 1
        )
        set STASHED=1
    ) else (
        echo  Unknown choice. Aborting.
        pause
        exit /b 1
    )
) else (
    echo   Working tree clean - safe to pull.
)

echo.
echo  Pulling latest changes from GitHub...
git pull --no-rebase origin main
if errorlevel 1 (
    echo.
    echo  ============================================
    echo   PULL FAILED - likely a merge conflict.
    echo.
    echo   Resolve it manually:
    echo     1. Open the conflicted files ^(marked with <<< === >>>^)
    echo     2. Edit them to keep the correct code
    echo     3. Run:  git add -A  ^&^&  git commit
    echo.
    if defined STASHED (
        echo   Your stashed changes can be restored after
        echo   the conflict is resolved:  git stash pop
    )
    echo  ============================================
    echo.
    pause
    exit /b 1
)

if defined STASHED (
    echo.
    echo  Restoring your stashed local changes...
    git stash pop
    if errorlevel 1 (
        echo.
        echo  NOTE: Stash restore had conflicts. Resolve them, then:
        echo        git add -A ^&^& git commit
    )
)

echo.
echo  ============================================
echo   PULL COMPLETE - your project is up to date.
echo  ============================================
echo.
git log --oneline -3
pause
exit /b 0

:cancel
echo.
echo  Pull cancelled. No changes were made.
pause
exit /b 0
