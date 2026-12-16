@echo off
title MockMate Backend (FastAPI)
cd /d "%~dp0server"
if not exist ".venv\Scripts\python.exe" (
  echo [+] Creating virtual environment...
  python -m venv .venv
  echo [+] Installing backend dependencies...
  ".venv\Scripts\python.exe" -m pip install --upgrade pip
  ".venv\Scripts\python.exe" -m pip install -r requirements.txt
)
if not exist ".env" (
  echo [!] server\.env not found - copying from .env.example. Add your GEMINI_API_KEY to server\.env!
  copy ".env.example" ".env" >nul
)
echo [+] Starting MockMate API at http://127.0.0.1:8000 ...
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload --port 8000
pause
