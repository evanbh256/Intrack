@echo off
echo =========================================
echo       Packaging InTrack for Sharing
echo =========================================
echo.
echo This will create a clean .zip file of the app that you can send to your friends.
echo It will exclude your personal database (dev.db) and large node_modules folders.
echo.

powershell -command "Compress-Archive -Path .\src, .\prisma, .\public, .\package.json, .\package-lock.json, .\next.config.ts, .\tsconfig.json, .\start.bat, .\start.sh, .\.env, .\AGENTS.md, .\eslint.config.mjs, .\next-env.d.ts, .\README.md -DestinationPath .\InTrack_Release.zip -Force"

echo.
echo [SUCCESS] InTrack_Release.zip has been created in your folder!
echo You can now send this file to your friends.
echo.
pause
