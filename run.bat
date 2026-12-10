@echo off
:: Zhao Wantong 24001010524 - start script
title Forbidden City Travel Website - port 524

cd /d "%~dp0backend"

if not exist "node_modules" (
    echo Installing backend dependencies...
    call cnpm i
    if errorlevel 1 (
        echo cnpm failed, trying npm ...
        call npm i
    )
)

echo Starting backend server on port 524 ...
start "zwt-backend" cmd /k node app.js

timeout /t 3 >nul
start "" http://localhost:524
