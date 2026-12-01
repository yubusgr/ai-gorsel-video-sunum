@echo off
REM Siteyi yerelde ac: http://localhost:8840
cd /d "%~dp0"
start "" http://localhost:8840/
python -m http.server 8840
