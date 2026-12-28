```bat
@echo off
setlocal
title FactoryIQ Manufacturing Portal
cd /d "%~dp0"

echo ==========================================
echo       FACTORYIQ MANUFACTURING PORTAL
echo ==========================================

echo Checking Java...
where java >nul 2>&1
if errorlevel 1 goto JAVA_ERROR

where javac >nul 2>&1
if errorlevel 1 goto JAVA_ERROR

echo Checking Node.js...
where node >nul 2>&1
if errorlevel 1 goto NODE_ERROR

where npm >nul 2>&1
if errorlevel 1 goto NODE_ERROR

echo Checking frontend dependencies...

if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    pushd frontend
    call npm install
    if errorlevel 1 goto INSTALL_ERROR
    popd
)

echo Compiling Java backend...

if not exist "factoryiq-backend\out" mkdir "factoryiq-backend\out"

pushd factoryiq-backend

javac -cp "lib\sqlite-jdbc-3.49.1.0.jar" -d out src\FactoryIQServer.java

if errorlevel 1 (
    popd
    goto COMPILE_ERROR
)

start "FactoryIQ Backend" cmd /k "cd /d ""%~dp0factoryiq-backend"" && java -cp ""out;lib\sqlite-jdbc-3.49.1.0.jar"" FactoryIQServer"

popd

timeout /t 5 /nobreak >nul

echo Starting React frontend...

start "FactoryIQ Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev -- --host 127.0.0.1"

timeout /t 8 /nobreak >nul

start "" "http://localhost:5173"

echo.
echo FactoryIQ started successfully.
echo Keep both terminal windows open.
exit /b 0

:JAVA_ERROR
echo ERROR: Java JDK is missing.
pause
exit /b 1

:NODE_ERROR
echo ERROR: Node.js or npm is missing.
pause
exit /b 1

:INSTALL_ERROR
popd
echo ERROR: npm install failed.
pause
exit /b 1

:COMPILE_ERROR
echo ERROR: Java compilation failed.
pause
exit /b 1
```