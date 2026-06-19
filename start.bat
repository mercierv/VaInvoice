@echo off
echo.
echo Starting Invoice App...
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo ERROR: Node.js is not installed.
  echo Download it at https://nodejs.org
  pause
  exit /b 1
)

echo Installing dependencies...
call npm install
cd client && call npm install && cd ..

echo.
echo Starting app at http://localhost:3000
echo.
call npm run dev
