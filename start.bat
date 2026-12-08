@echo off
cd /d "%~dp0"
title Lianji local server
set "PY="
where py >nul 2>nul && set "PY=py"
if not defined PY (where python >nul 2>nul && set "PY=python")
if not defined PY (if exist "C:\Users\30455\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe" set "PY=C:\Users\30455\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe")

if not defined PY goto direct
echo Serving http://127.0.0.1:8765/  (close this window to stop)
start "" http://127.0.0.1:8765/
"%PY%" -m http.server 8765 --bind 127.0.0.1
goto end

:direct
echo Python not found, opening the single-file version instead.
if exist "lianji.html" (start "" "lianji.html") else (start "" "index.html")

:end
timeout /t 3 >nul
