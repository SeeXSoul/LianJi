@echo off
cd /d "%~dp0"
title Lianji local server

where node >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8765/
  node scripts\serve.js
  goto end
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8765/
  python -m http.server 8765 --bind 127.0.0.1
  goto end
)

echo Node and Python not found. Opening the single-file build instead.
if exist "lianji.html" (start "" "lianji.html") else (start "" "index.html")

:end
