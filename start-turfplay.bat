@echo off
cd /d "%~dp0"
echo Starting TurfPlay Backend & Frontend...
start "" http://localhost:3000
npm run dev:all
pause
