@echo off
title Gyro Visualizer
color 0A

echo.
echo  ================================
echo   Gyro Visualizer - Starting...
echo  ================================
echo.

:: Start the Node server in a new window
start "Gyro Server" cmd /k "cd /d %~dp0 && node server.js"

:: Wait 2 seconds for server to boot
timeout /t 2 /nobreak > nul

:: Start ngrok in a new window
start "Ngrok Tunnel" cmd /k "ngrok http 3000"

:: Wait 3 seconds for ngrok to connect
timeout /t 3 /nobreak > nul

:: Open the visualizer in the default browser
start http://localhost:3000/visualizer.html

echo.
echo  ================================
echo   Done! Check the other windows:
echo.
echo   - "Gyro Server" = Node server
echo   - "Ngrok Tunnel" = get phone URL
echo.
echo   Open the ngrok URL on your phone
echo   ending in /phone.html
echo  ================================
echo.
pause