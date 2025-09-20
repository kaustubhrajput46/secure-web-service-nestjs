@echo off
echo 🚀 Starting NestJS Security Demo Validation
echo ===========================================

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
)

echo 🔧 Starting server...
start /B npm start
timeout /t 8 /nobreak

echo 🧪 Running endpoint validation...
node validate-endpoints.js

echo 🛑 Stopping server...
taskkill /f /im node.exe

echo ✅ Validation complete!
pause
