@echo off
cd /d %~dp0
start "" Auralis-Rust.exe
timeout /t 3 >nul
if exist auralis-rust.log start "" notepad auralis-rust.log
