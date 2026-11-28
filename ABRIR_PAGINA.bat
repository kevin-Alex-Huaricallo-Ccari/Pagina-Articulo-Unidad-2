@echo off
setlocal
if not exist "%~dp0dist\index.html" (
  echo Extrae primero todo el ZIP a una carpeta.
  pause
  exit /b 1
)
start "" "%~dp0dist\index.html"
