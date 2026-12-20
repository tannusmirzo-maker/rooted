@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Rooted: zapusk sayta ===
node -v
if errorlevel 1 (
  echo Node.js ne nayden. Ustanovite Node.js s nodejs.org
  pause
  exit /b
)
call npm install
call npm run db:push
call npm run db:seed
echo.
echo Kogda poyavitsya "Ready" - otkroyte v brauzere: http://localhost:3000
echo Ne zakryvayte eto okno, inache sayt ostanovitsya.
echo.
start "" cmd /c "timeout /t 15 >nul & start http://localhost:3000"
call npm run dev
pause
