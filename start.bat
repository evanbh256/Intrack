@echo off
echo =========================================
echo         Starting InTrack...
echo =========================================

:: Check if Node.js is installed
node -v >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed! 
    echo Please download and install it from https://nodejs.org/
    pause
    exit /b
)

:: Install dependencies if node_modules doesn't exist
IF NOT EXIST "node_modules\" (
    echo [INFO] First time setup: Installing dependencies...
    echo This might take a few minutes.
    call npm install
)

:: Ensure Prisma Client is generated and DB is synced
echo [INFO] Setting up local database...
call npx prisma generate
call npx prisma db push --accept-data-loss

:: Open the browser and start the Next.js server
echo [INFO] Opening browser...
start http://localhost:3000

echo [INFO] Starting application server...
call npm run dev

pause
