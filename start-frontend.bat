@echo off
title MockMate Frontend (Vite)
cd /d "%~dp0client"
if not exist "node_modules" (
  echo [+] Installing frontend dependencies...
  call npm install
)
echo [+] Starting MockMate UI at http://localhost:5173 ...
call npm run dev
pause
