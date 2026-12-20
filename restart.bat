@echo off
cd /d "%~dp0"
echo === Rooted: chistyy zapusk ===
echo Ostanavlivayu staruyu kopiyu sayta na portu 3000...
for /f "tokens=5" %%p in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do taskkill /PID %%p /F
for /f "tokens=5" %%p in ('netstat -ano ^| findstr :3001 ^| findstr LISTENING') do taskkill /PID %%p /F
timeout /t 2 >nul
echo Udalyayu kesh .next...
if exist ".next" rmdir /s /q ".next"
echo.
echo Zhdite stroku "Ready", potom otkroyte http://localhost:3000
echo Pervaya zagruzka stranitsy mozhet zanyat 30 sekund.
echo Ne zakryvayte eto okno.
echo.
call npm run dev
pause
