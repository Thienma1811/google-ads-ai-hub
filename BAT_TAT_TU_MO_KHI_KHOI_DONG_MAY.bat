@echo off
chcp 65001 >nul
set "STARTUP_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\GoogleAds_Daily_Hub.vbs"
set "SOURCE_VBS=e:\antigravity\Dự Án\2. Hỏi\KHOI_DONG_ADS_HUB.vbs"

if exist "%STARTUP_VBS%" (
    del /f /q "%STARTUP_VBS%"
    echo [DA TAT] Da go bo tu dong mo Google Ads Hub khi khoi dong Windows.
) else (
    copy /y "%SOURCE_VBS%" "%STARTUP_VBS%" >nul
    echo [DA BAT] Da cai dat tu dong mo http://localhost:8686 moi khi khoi dong Windows!
)
pause
