@echo off
echo ===================================================
echo   Stock Predict Ecosystem - Antigravity Setup
echo ===================================================
echo.

echo [1/4] Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo Failed to install backend dependencies.
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo [2/4] Installing Frontend Dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo Failed to install frontend dependencies.
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo [3/4] Installing ML Service Dependencies...
cd ml-service
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Failed to install ML service dependencies.
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo [4/4] Starting Services...

echo Starting Backend (Port 5001)...
start "Stock Backend" cmd /k "cd backend && set PORT=5001 && set ML_URL=http://localhost:8001/predict && npm run dev"

echo Starting ML Service (Port 8001)...
start "Stock ML Service" cmd /k "cd ml-service && uvicorn app:app --reload --host 0.0.0.0 --port 8001"

echo Starting Frontend (Port 4000)...
start "Stock Frontend" cmd /k "cd frontend && npm run dev -- --port 4000"

echo.
echo ===================================================
echo   All services started!
echo   Access the app at: http://localhost:4000
echo ===================================================
pause
