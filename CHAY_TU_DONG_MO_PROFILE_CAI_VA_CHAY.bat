@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================================================
echo   AUTO PROFILE LAUNCHER - COMPANY DOC DOWNLOADER PRO v4.5
echo   1. Tu dong cai Extension vao GPM-Login Global (1.061+ Profiles) va Chrome
echo   2. Tu dong mo Profile trinh duyet kem Extension da nap san
echo   3. Tu dong kiem tra va chay toan bo chuc nang (Tim D&B UPIK, Tai Giay Goc
echo      Cong Web, Tai Mau Hanh Chinh Quoc Gia & Anh Xa Google Sheet)
echo ============================================================================
node "auto_open_profile_and_run.cjs" %*
echo.
echo Da mo san Profile kem Extension tren man hinh cua anh Tuấn!
pause
