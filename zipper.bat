@echo off
echo Creating zip file for rust-token-grabber extension...

REM Remove existing zip if it exists
if exist "rust-token-grabber.zip" del "rust-token-grabber.zip"

REM Create zip file
powershell Compress-Archive -Path "rust-token-grabber\*" -DestinationPath "rust-token-grabber.zip" -Force

if exist "rust-token-grabber.zip" (
    echo Successfully created rust-token-grabber.zip
    echo File size: 
    dir "rust-token-grabber.zip" | findstr "rust-token-grabber.zip"
) else (
    echo Failed to create zip file
)

pause
