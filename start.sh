#!/bin/bash
echo "========================================="
echo "        Starting InTrack..."
echo "========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "[ERROR] Node.js is not installed!"
    echo "Please download and install it from https://nodejs.org/"
    exit
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "[INFO] First time setup: Installing dependencies..."
    echo "This might take a few minutes."
    npm install
fi

# Ensure database is set up
echo "[INFO] Setting up local database..."
npx prisma generate
npx prisma db push --accept-data-loss

# Open browser (Mac or Linux)
echo "[INFO] Opening browser..."
if which xdg-open > /dev/null
then
  xdg-open http://localhost:3000 &
elif which open > /dev/null
then
  open http://localhost:3000 &
fi

# Start server
echo "[INFO] Starting application server..."
npm run dev
