@echo off
echo ============================================
echo  POS Kasir - Quick Start Script
echo ============================================
echo.

echo [1/2] Menjalankan Backend...
start "POS Backend" cmd /k "cd /d "%~dp0backend" && npm install && npm run dev"

timeout /t 5 /nobreak > nul

echo [2/2] Menjalankan Frontend...
start "POS Frontend" cmd /k "cd /d "%~dp0frontend" && npm install && npm run dev"

echo.
echo ============================================
echo  Kedua server sedang berjalan!
echo  Backend  : http://localhost:5000
echo  Frontend : http://localhost:5173
echo ============================================
echo.
echo Tekan Enter untuk membuka browser...
pause > nul
start http://localhost:5173
