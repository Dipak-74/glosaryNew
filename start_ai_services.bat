@echo off
echo ==========================================
echo  AI Grocery Services Startup Script
echo ==========================================
echo.

REM Add Python and Scripts to PATH
set PATH=C:\Users\HP\AppData\Roaming\Python\Python313\Scripts;%PATH%

REM Get the project directory
set PROJECT_DIR=%~dp0
cd /d %PROJECT_DIR%

echo Starting AI services...
echo.

REM Start AI API Service (Port 8000)
echo [1/4] Starting AI API Service on port 8000...
start "AI API Service" cmd /k "cd /d %PROJECT_DIR%\ai_services && uvicorn api.main:app --reload --port 8000"

timeout /t 3 /nobreak > nul

REM Start CV Service (Port 8001)
echo [2/4] Starting CV Service on port 8001...
start "CV Service" cmd /k "cd /d %PROJECT_DIR%\ai_services && python -m uvicorn cv_service.main:app --reload --port 8001"

timeout /t 3 /nobreak > nul

REM Start Chatbot Service (Port 8002)
echo [3/4] Starting Chatbot Service on port 8002...
start "Chatbot Service" cmd /k "cd /d %PROJECT_DIR%\ai_services && python -m uvicorn chatbot.main:app --reload --port 8002"

timeout /t 3 /nobreak > nul

REM Start Node.js Backend (Port 5002)
echo [4/4] Starting Node.js Backend on port 5002...
start "Node.js Backend" cmd /k "cd /d %PROJECT_DIR%\backend && npm run dev"

echo.
echo ==========================================
echo  All services started!
echo ==========================================
echo.
echo Service URLs:
echo   - Main App:      http://localhost:5002
echo   - AI API Docs:   http://localhost:8000/docs
echo   - CV Service:    http://localhost:8001
echo   - Chatbot:       http://localhost:8002
echo.
echo Press any key to close this window...
pause > nul
