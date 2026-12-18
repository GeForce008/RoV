#!/bin/bash
# Baut Auralis-Launcher-Windows.zip (Electron/Chromium, kein WebView2)
set -e
cd "$(dirname "$0")"
VER=45.8.1
[ -f electron-win.zip ] || curl -sL -o electron-win.zip \
  https://github.com/electron/electron/releases/download/v$VER/electron-v$VER-win32-x64.zip
rm -rf dist && mkdir -p dist/Auralis-Launcher
unzip -q electron-win.zip -d dist/Auralis-Launcher
cd dist/Auralis-Launcher
mv electron.exe Auralis-Launcher.exe
rm -f resources/default_app.asar
mkdir -p resources/app
cp ../../app/main.js ../../app/lib.js ../../app/package.json ../../app/auralis.ico resources/app/
cp ../../ANLEITUNG.txt .
find locales -type f ! -name 'de.pak' ! -name 'en-US.pak' -delete
cd ..
zip -qr ~/workspace/your_files/Auralis-Launcher-Windows.zip Auralis-Launcher
ls -lh ~/workspace/your_files/Auralis-Launcher-Windows.zip
