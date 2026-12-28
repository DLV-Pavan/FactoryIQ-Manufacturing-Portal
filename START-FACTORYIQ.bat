
@echo off
title FactoryIQ Manufacturing Portal

echo ======================================
echo       FactoryIQ Manufacturing Portal
echo ======================================

echo Starting Java Backend...
start "FactoryIQ Backend" cmd /k "cd /d %~dp0factoryiq-backend && if not exist out mkdir out && javac -cp lib\sqlite-jdbc-3.49.1.0.jar -d out src\FactoryIQServer.java && java -cp out;lib\sqlite-jdbc-3.49.1.0.jar FactoryIQServer"

timeout /t 3 /nobreak >nul

echo Starting React Frontend...
start "FactoryIQ Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 5 /nobreak >nul

start http://localhost:5173

echo FactoryIQ startup commands completed.
