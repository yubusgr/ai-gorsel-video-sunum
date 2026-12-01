@echo off
REM Siteyi yerelde ac (internetsiz, onbelleksiz): http://localhost:8840
cd /d "%~dp0"
start "" http://localhost:8840/
python sunucu.py 8840
