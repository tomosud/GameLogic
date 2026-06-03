@echo off
chcp 65001 >nul
REM ============================================================
REM  GameLogic Docs local preview
REM   1) Regenerate manifest.json by scanning markdown files.
REM   2) Start a local web server and open index.html.
REM  Press Ctrl+C to stop the server.
REM ============================================================
cd /d "%~dp0"

echo [1/3] Generating manifest.json...
python tools\gen_manifest.py
if errorlevel 1 (
  echo.
  echo Python was not found, or manifest generation failed.
  echo Install Python or check your PATH.
  pause
  exit /b 1
)

echo.
echo [2/3] Opening browser: http://localhost:8000/
start "" "http://localhost:8000/"

echo [3/3] Starting local server. Press Ctrl+C to stop.
python -m http.server 8000
