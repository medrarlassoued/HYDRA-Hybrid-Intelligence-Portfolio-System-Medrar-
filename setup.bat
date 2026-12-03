@echo off
echo =======================================================
echo Hybrid Intelligence Portfolio System - Setup
echo =======================================================

echo 1. Checking if .env exists...
if not exist .env (
    echo .env file not found. Copying .env.example to .env
    copy .env.example .env
    echo Please fill in your API keys in the .env file!
) else (
    echo .env file found.
)

echo.
echo 2. Checking Docker Engine status...
docker info >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo =======================================================
    echo ERROR: Docker Engine is not running or not reachable!
    echo Please open Docker Desktop and wait for the engine to start.
    echo =======================================================
    pause
    exit /b 1
)

echo.
echo 3. Starting Docker containers...
docker-compose up --build -d

if %ERRORLEVEL% neq 0 (
    echo.
    echo =======================================================
    echo ERROR: Failed to start containers. See the error above.
    echo =======================================================
    pause
    exit /b 1
)

echo.
echo =======================================================
echo Environment Started Successfully!
echo [Backend API] http://localhost:8000/api/docs
echo [Webapp]      http://localhost:3000
echo.
echo To run the mobile app, open a new terminal and run:
echo cd mobile ^&^& npm install ^&^& npm start
echo =======================================================
pause
