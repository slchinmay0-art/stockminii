@echo off
echo ===================================================
echo   Stock Predict Ecosystem - Safe Mode
echo   (Skipping ML Service to avoid Python errors)
echo ===================================================
echo.

echo [1/2] Starting Backend (Port 5002)...
start "Stock Backend" cmd /k "cd backend && set PORT=5002 && set ML_URL=http://localhost:8001/predict && npm run dev"

echo [2/2] Starting Frontend (Port 4001)...
start "Stock Frontend" cmd /k "cd frontend && npm run dev -- --port 4001"

echo.
echo ===================================================
echo   Services started!
echo   Access the app at: http://localhost:4001
echo   Note: AI predictions will use internal fallback.
echo ===================================================
pause
