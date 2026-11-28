@echo off
title Student Mark Management System
echo ========================================================
echo   Launching Student Mark Management System
echo   HTML5 + Bootstrap 5 + Vanilla JavaScript + Spring Boot
echo ========================================================
echo.

cd /d "%~dp0student-mark-management\backend"

echo Starting Spring Boot Backend and Web Server (port 8080)...
start "SpringBoot-Server" /min "C:\Program Files\Java\jdk-27.0.1.0.3\bin\java.exe" -jar target\studentmarks-1.0.0.jar

echo.
echo Waiting for server to initialize...
timeout /t 5 /nobreak >nul

echo Opening Student Mark Management System in browser...
start http://localhost:8080

echo.
echo ========================================================
echo   Application is running live!
echo   Website:  http://localhost:8080/
echo ========================================================
