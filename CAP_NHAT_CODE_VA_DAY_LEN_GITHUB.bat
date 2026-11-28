@echo off
chcp 65001 >nul
title Cap Nhat Code Company Doc Pro v4.6 & Day Len GitHub
echo ============================================================================
echo   DONG BO CODE, DONG GOI 2 BAN ZIP (v4.5 & v4.6) VA DAY LEN GITHUB
echo ============================================================================
cd /d "%~dp0"
python sync_and_release.py %*
echo.
echo ============================================================================
echo   HOAN TAT! Anh bam Reload (bieu tuong xoay tron) trong chrome://extensions
echo ============================================================================
pause
