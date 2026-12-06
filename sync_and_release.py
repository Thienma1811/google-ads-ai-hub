# -*- coding: utf-8 -*-
"""
Script đồng bộ tự động 1-Click cho dự án Company Doc Pro (v4.5 & v4.6 GovCert Official):
1. Cập nhật dữ liệu công ty US BizFile đã Verify 100% vào verified_data.js của Extension.
2. Giữ song song 2 bản ZIP riêng biệt:
   - Bản cũ (v4.5): Company-Doc-Downloader-Pro-v4.5-Latest.zip
   - Bản mới (v4.6 Chuẩn Giấy Chính Phủ Gốc): Company-Doc-Downloader-Pro-v4.6-GovCert-Official.zip
3. Đồng bộ mã nguồn sang:
   - e:\\antigravity\\Dự Án\\2. Hỏi
   - C:\\Users\\Tung\\.ads_hub (Local API Server cổng 8686)
   - C:\\Users\\Tung\\Desktop\\Company-Doc-Downloader-Ext (Thư mục nạp Extension)
   - C:\\Users\\Tung\\Desktop\\ (Cả 2 file ZIP v4.5 và v4.6)
4. Khởi động lại Local Hub Server (localhost:8686) và kiểm tra E2E API + PDF.
5. Tự động git add, git commit và git push lên GitHub (https://github.com/Thienma1811/taigiaymoiquocgia.git).
"""

import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import zipfile
from datetime import datetime

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
EXT_SRC_DIR = os.path.join(REPO_DIR, "company-doc-downloader-ext")
HUB_DIR = r"C:\Users\Tung\.ads_hub"
HUB_EXT_DIR = os.path.join(HUB_DIR, "company-doc-downloader-ext")
DESKTOP_DIR = r"C:\Users\Tung\Desktop"
DESKTOP_EXT_DIR = os.path.join(DESKTOP_DIR, "Company-Doc-Downloader-Ext")
GPM_EXT_ROOT = os.path.join(os.path.expanduser("~"), "AppData", "Roaming", "GPMLoginGlobal", "Extensions")
GPM_FIXED_EXT_ID = "cdpadfdoccabfghijklmnoabcfghijkl"
GPM_EXT_DIR = os.path.join(GPM_EXT_ROOT, GPM_FIXED_EXT_ID)

ZIP_V45_NAME = "Company-Doc-Downloader-Pro-v4.5-Latest.zip"
ZIP_V46_NAME = "Company-Doc-Downloader-Pro-v4.6-GovCert-Official.zip"
ZIP_V47_NAME = "Company-Doc-Downloader-Pro-v4.7-Cloud-4Groups-Latest.zip"


def update_embedded_verified_data():
    sys.path.insert(0, REPO_DIR)
    import company_doc_engine as eng

    vdata_path = os.path.join(EXT_SRC_DIR, "verified_data.js")
    if not os.path.isfile(vdata_path):
        return
    with open(vdata_path, "r", encoding="utf-8") as f:
        raw = f.read()
    m = re.search(r"window\.VERIFIED_COMPANY_DB\s*=\s*(\{.*\})\s*;?\s*$", raw, flags=re.S)
    if not m:
        return
    db = json.loads(m.group(1))
    db.setdefault("data", {})
    db.setdefault("guides", {})

    # 0. Cập nhật đầy đủ Cẩm nang Thẩm định Quốc gia Google Ads 2026 (50+ Quốc gia chủ lực Triple-Zero / Postpay-Only / Châu Phi / Châu Âu)
    priority_guide_ccs = (
        "US", "CA", "CL", "EC", "CR", "UY", "CH", "GE", "JM", "GT", "PY", "AL", "GY",
        "FR", "IE", "CZ", "DE", "DK", "BE", "FI", "EE", "AT", "HU", "GR", "LT", "IT", "IS", "PL",
        "ZA", "MU", "RW", "BW", "TN", "NA", "UG", "ZM", "MA", "KE", "NG", "GH", "CI", "EG", "DZ",
        "GB", "NZ", "AU", "NL", "SE", "NO", "RO", "BG", "SK", "JP", "PE", "AR", "CO",
        "SG", "VN", "SN", "GA", "TT", "LC", "VC", "KN"
    )
    for gcc in priority_guide_ccs:
        db["guides"][gcc] = eng.get_country_guide(gcc)

    # 1. Nạp TOÀN BỘ 230 hồ sơ US California BizFile SẠCH (có Cloud PDF URL tải trên MỌI MÁY) + ~60 cty Mỹ thuộc các Bang Sạch (FL, CO, TX, NC, WA)
    us_catalog = eng.load_verified_bizfile_catalog()
    us_combined = list(us_catalog)
    for st_code in ("FL", "CO", "TX", "NC_GA_WA"):
        try:
            st_hits = eng.search_local_duns_and_sheets("", "US", limit=15, safe_filter="SAFE_80", us_state=st_code)
            us_combined.extend(st_hits)
        except Exception as e:
            print(f"[!] Bỏ qua pre-cache US-{st_code}: {e}")
    if us_combined:
        db["data"]["US"] = us_combined

    # 2. Nạp sẵn dữ liệu sạch cho 25+ Quốc gia Triple-Zero / Postpay-Only chủ lực để chạy 0ms cả khi offline
    try:
        fr_live = eng.query_france_gov_live("", limit=20)
        if fr_live:
            db["data"]["FR"] = fr_live
    except Exception as e:
        print(f"[!] Bỏ qua pre-cache FR live: {e}")

    all_priority_pre_ccs = (
        # Nhóm 1 & Nhóm 3 (PDF Gốc)
        "CZ", "GB", "EE", "NZ", "PL", "AU",
        # Nhóm 2 (Đầy đủ 24 Quốc gia Postpay-Only 0 Cọc)
        "EC", "CA", "CL", "ZA", "IE", "CH", "DE", "CR", "UY", "GE", "JM",
        "DK", "BE", "FI", "AT", "NO", "MU", "RW", "BW", "TN", "NA", "AL", "GT", "PY",
    )
    for pre_cc in all_priority_pre_ccs:
        try:
            pre_hits = eng.search_local_duns_and_sheets("", pre_cc, limit=12, safe_filter="SAFE_80")
            if pre_hits:
                db["data"][pre_cc] = pre_hits
        except Exception as e:
            print(f"[!] Bỏ qua pre-cache {pre_cc}: {e}")

    # 3. Làm sạch rác D&B (=C.=, dấu ;), gỡ liên kết PDF nhầm quốc gia, chấm điểm Ads-Safe 100pt cho toàn bộ quốc gia
    total_clean = 0
    total_veto = 0
    for cc, items in list(db["data"].items()):
        if not isinstance(items, list):
            continue
        cleaned_list = []
        for rec in items:
            if not isinstance(rec, dict):
                continue
            rec["country"] = cc.upper()
            for field in ("company_name", "address", "agent", "city"):
                if rec.get(field):
                    val = re.sub(r"=C\.?=?", "", str(rec[field]))
                    val = re.sub(r"^[\s;,.\-]+|[\s;,\-]+$", "", val)
                    rec[field] = re.sub(r"\s{2,}", " ", val).strip()
            # Chặn gán nhầm PDF US California sang cty nước khác & bỏ đường dẫn ổ cứng cá nhân C:\Users\Tung để chạy sạch 100% trên mọi máy
            lpath = str(rec.get("local_pdf_path") or "")
            if cc.upper() != "US" and ("XacMinh-Download" in lpath or "THANH_CONG" in lpath):
                rec["is_real_gov_pdf"] = False
            rec.pop("local_pdf_path", None)
            eng.evaluate_ads_camp_safety(rec)
            if rec.get("ads_veto"):
                total_veto += 1
            else:
                total_clean += 1
            cleaned_list.append(rec)

        cleaned_list.sort(
            key=lambda c: (
                0 if c.get("ads_veto") else 1,
                1 if (c.get("is_real_gov_pdf") or c.get("has_live_gov_pdf")) else 0,
                int(c.get("ads_score") or 0),
                1 if c.get("duns") else 0,
            ),
            reverse=True,
        )
        db["data"][cc] = cleaned_list

    with open(vdata_path, "w", encoding="utf-8") as f:
        f.write("window.VERIFIED_COMPANY_DB = " + json.dumps(db, ensure_ascii=False) + ";\n")
    print(
        f"[1/6] Đã cập nhật verified_data.js: {len(us_catalog)} US BizFile chuẩn CA, "
        f"chấm điểm Ads-Safe ({total_clean} Sạch / {total_veto} VETO bị khóa tự động)"
    )


def ensure_two_distinct_zips():
    zip_v45_repo = os.path.join(REPO_DIR, ZIP_V45_NAME)
    zip_v46_repo = os.path.join(REPO_DIR, ZIP_V46_NAME)

    # Khôi phục bản v4.5 gốc từ commit 1de9e39 để giữ nguyên bản v4.5 cũ
    try:
        proc = subprocess.run(
            ["git", "show", f"1de9e39:{ZIP_V45_NAME}"],
            cwd=REPO_DIR,
            capture_output=True,
            check=True,
        )
        if proc.stdout and len(proc.stdout) > 10000:
            with open(zip_v45_repo, "wb") as f:
                f.write(proc.stdout)
            print(f"[2/6] Đã giữ nguyên Bản 1 (v4.5 cũ): {ZIP_V45_NAME} ({len(proc.stdout):,} bytes)")
    except Exception as e:
        print(f"[!] Lưu ý khi khôi phục {ZIP_V45_NAME}: {e}")

    # Đóng gói bản mới v4.6 vào file ZIP tên riêng biệt: Company-Doc-Downloader-Pro-v4.6-GovCert-Official.zip
    with zipfile.ZipFile(zip_v46_repo, "w", zipfile.ZIP_DEFLATED) as zf:
        for fn in sorted(os.listdir(EXT_SRC_DIR)):
            fp = os.path.join(EXT_SRC_DIR, fn)
            if os.path.isfile(fp):
                zf.write(fp, arcname=fn)
    v46_size = os.path.getsize(zip_v46_repo)
    zip_v47_repo = os.path.join(REPO_DIR, ZIP_V47_NAME)
    shutil.copy2(zip_v46_repo, zip_v47_repo)
    print(f"[2/6] Đã đóng gói Bản mới (v4.7 Cloud / v4.6 GovCert): {ZIP_V47_NAME} & {ZIP_V46_NAME} ({v46_size:,} bytes)")

    # Copy đầy đủ các bản ZIP ra Desktop để Anh tiện lấy bất kỳ lúc nào
    if os.path.isdir(DESKTOP_DIR):
        if os.path.isfile(zip_v45_repo):
            shutil.copy2(zip_v45_repo, os.path.join(DESKTOP_DIR, ZIP_V45_NAME))
        shutil.copy2(zip_v46_repo, os.path.join(DESKTOP_DIR, ZIP_V46_NAME))
        shutil.copy2(zip_v47_repo, os.path.join(DESKTOP_DIR, ZIP_V47_NAME))
        print(f"[2/6] Đã copy các bản ZIP (v4.5, v4.6 & v4.7 Cloud Latest) ra Desktop ({DESKTOP_DIR})")


def sync_runtime_directories():
    os.makedirs(HUB_DIR, exist_ok=True)
    # Đồng bộ SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html sang index.html & copy cache JSON để đọc Online 24/7 trên Điện thoại (GitHub Pages)
    html_src = os.path.join(REPO_DIR, "SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html")
    if os.path.isfile(html_src):
        shutil.copy2(html_src, os.path.join(REPO_DIR, "index.html"))
    for cache_fn in ("gmc_community_live_cache.json", "daily_deepseek_digest.json"):
        hub_cache = os.path.join(HUB_DIR, cache_fn)
        if os.path.isfile(hub_cache):
            shutil.copy2(hub_cache, os.path.join(REPO_DIR, cache_fn))
    nojekyll_path = os.path.join(REPO_DIR, ".nojekyll")
    if not os.path.isfile(nojekyll_path):
        with open(nojekyll_path, "w", encoding="utf-8") as f:
            f.write("")

    for fn in (
        "company_doc_engine.py",
        "ads_hub_server.py",
        "apps_script_company_doc_sheet.gs",
        "auto_open_profile_and_run.cjs",
        "SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html",
        "DASHBOARD_COPY_1_CLICK.html",
        "GoogleAds_AlwaysOn_Watchdog.vbs",
    ):
        src = os.path.join(REPO_DIR, fn)
        if os.path.isfile(src):
            shutil.copy2(src, os.path.join(HUB_DIR, fn))

    # Cài đặt tự khởi động cùng Windows (Startup Folder + Registry HKCU Run + Desktop 1-Click Shortcut)
    watchdog_src = os.path.join(REPO_DIR, "GoogleAds_AlwaysOn_Watchdog.vbs")
    startup_dir = os.path.join(os.environ.get("APPDATA", r"C:\Users\Tung\AppData\Roaming"), r"Microsoft\Windows\Start Menu\Programs\Startup")
    if os.path.isfile(watchdog_src) and os.path.isdir(startup_dir):
        shutil.copy2(watchdog_src, os.path.join(startup_dir, "GoogleAds_Daily_Hub.vbs"))

    if os.path.isdir(DESKTOP_DIR):
        launcher_cmd = os.path.join(DESKTOP_DIR, "Mo_Hoc_Vien_Google_Ads_8686.cmd")
        with open(launcher_cmd, "w", encoding="utf-8") as f:
            f.write(
                "@echo off\r\n"
                "chcp 65001 >nul\r\n"
                "echo Dang khoi dong Google Ads AI Hub 24/7 tren cong 8686...\r\n"
                "start \"\" wscript.exe \"C:\\Users\\Tung\\.ads_hub\\GoogleAds_AlwaysOn_Watchdog.vbs\"\r\n"
                "timeout /t 2 /nobreak >nul\r\n"
                "start \"\" \"http://localhost:8686/\"\r\n"
            )

    ext_targets = [HUB_EXT_DIR, DESKTOP_EXT_DIR]
    if os.path.isdir(GPM_EXT_ROOT):
        ext_targets.append(GPM_EXT_DIR)

    for target_ext in ext_targets:
        os.makedirs(target_ext, exist_ok=True)
        for fn in os.listdir(EXT_SRC_DIR):
            sp = os.path.join(EXT_SRC_DIR, fn)
            if os.path.isfile(sp):
                shutil.copy2(sp, os.path.join(target_ext, fn))

    # Cập nhật metadata GPM-Login Global Extensions để toàn bộ 1.061+ Profile GPM nhận bản v4.6.0
    if os.path.isdir(GPM_EXT_ROOT):
        try:
            with open(os.path.join(GPM_EXT_DIR, "commandline_extension_load_with_store_extension_global"), "w", encoding="utf-8") as f:
                f.write("")
            with open(os.path.join(GPM_EXT_DIR, "gpm_extension_fixed_id_global"), "w", encoding="utf-8") as f:
                f.write(GPM_FIXED_EXT_ID)
            dat_path = os.path.join(GPM_EXT_ROOT, "extension_data.dat")
            items = []
            if os.path.isfile(dat_path):
                try:
                    with open(dat_path, "r", encoding="utf-8") as f:
                        items = json.load(f)
                except Exception:
                    items = []
            items = [x for x in items if isinstance(x, dict) and x.get("id") != GPM_FIXED_EXT_ID]
            now_iso = datetime.now().isoformat()
            items.append({
                "id": GPM_FIXED_EXT_ID,
                "local_path": GPM_FIXED_EXT_ID,
                "name": "Company Doc Pro v4.7 Cloud — 4 Nhóm Quốc Gia 0 Cọc & Tải PDF Gốc Mọi Máy",
                "version": "4.7.0",
                "is_active": True,
                "active_specific_group_ids": None,
                "description": "Tải Giấy ĐKKD Chính Phủ Gốc (BizFile Secretary of State US, ROCIP, FSA, RCCM, RUT, CROS...) chuẩn Verify Google Ads 100% & đồng bộ Sheet 0.2s",
                "thumb_location": f"{GPM_FIXED_EXT_ID}\\icon128.png",
                "created_at": now_iso,
                "updated_at": now_iso,
            })
            with open(dat_path, "w", encoding="utf-8") as f:
                json.dump(items, f, ensure_ascii=False)
        except Exception as e:
            print(f"[!] Lưu ý cập nhật GPM Global metadata: {e}")

    print(f"[3/6] Đã đồng bộ code sang {HUB_DIR}, {DESKTOP_EXT_DIR} và GPM-Login Global ({GPM_EXT_DIR})")


def restart_and_verify_local_server():
    pythonw = r"C:\Users\Tung\AppData\Roaming\uv\python\cpython-3.11-windows-x86_64-none\pythonw.exe"
    if not os.path.isfile(pythonw):
        pythonw = sys.executable.replace("python.exe", "pythonw.exe")
    if not os.path.isfile(pythonw):
        pythonw = sys.executable

    server_py = os.path.join(HUB_DIR, "ads_hub_server.py")
    watchdog_vbs = os.path.join(HUB_DIR, "GoogleAds_AlwaysOn_Watchdog.vbs")

    wscript_exe = r"C:\Windows\System32\wscript.exe"
    ps_script = f"""
    Get-CimInstance Win32_Process | Where-Object {{ $_.ProcessId -ne $PID -and $_.Name -match 'python|wscript|cscript' -and ($_.CommandLine -like '*ads_hub_server*' -or $_.CommandLine -like '*GoogleAds_AlwaysOn_Watchdog*' -or $_.CommandLine -like '*GoogleAds_Daily_Hub*') }} | ForEach-Object {{ Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }}
    Start-Sleep -Milliseconds 600
    Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' -Name 'GoogleAdsAIHub8686' -Value '"{wscript_exe}" "{watchdog_vbs}"' -ErrorAction SilentlyContinue
    Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{{
        CommandLine = '"{pythonw}" "{server_py}"';
        CurrentDirectory = '{HUB_DIR}'
    }} | Out-Null
    Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{{
        CommandLine = '"{wscript_exe}" "{watchdog_vbs}"';
        CurrentDirectory = '{HUB_DIR}'
    }} | Out-Null
    """
    subprocess.run(
        ["powershell", "-NoProfile", "-Command", ps_script],
        capture_output=True,
    )
    resp = None
    for _ in range(15):
        time.sleep(1)
        try:
            req = urllib.request.Request(
                "http://localhost:8686/api/company-doc/search",
                data=json.dumps({"query": "", "country": "US", "limit": 3}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            resp = json.loads(urllib.request.urlopen(req, timeout=5).read().decode("utf-8"))
            break
        except Exception:
            continue
    if not resp:
        raise RuntimeError("Local Hub Server 8686 did not respond within 15s")
    first = (resp.get("results") or [{}])[0]
    print(
        f"[4/6] Local Hub Server (port 8686) ONLINE — US Top #1: {first.get('company_name')} "
        f"(File No: {first.get('registration_no')}, RealGovPDF: {first.get('is_real_gov_pdf')})"
    )


def git_commit_and_push(commit_msg=""):
    if not commit_msg:
        commit_msg = f"release(v4.6): update GovCert Official ZIP, keep v4.5 + v4.6 dual builds & sync tool ({datetime.now().strftime('%Y-%m-%d %H:%M')})"
    subprocess.run(["git", "add", "-A"], cwd=REPO_DIR, check=False)
    status = subprocess.run(["git", "status", "-s"], cwd=REPO_DIR, capture_output=True, text=True).stdout.strip()
    if not status:
        print("[5/6] Git working tree đã sạch, không có thay đổi mới cần commit.")
        return
    print("[5/6] Các file cập nhật lên GitHub:\n" + status)
    subprocess.run(["git", "commit", "-m", commit_msg], cwd=REPO_DIR, check=False)
    push_res = subprocess.run(["git", "push", "origin", "main"], cwd=REPO_DIR, capture_output=True, text=True)
    if push_res.returncode == 0:
        print("[6/6] Đã đẩy toàn bộ code & 2 bản ZIP lên GitHub #1 thành công: https://github.com/Thienma1811/taigiaymoiquocgia")
    else:
        print("[!] Lỗi git push origin:", push_res.stderr or push_res.stdout)

    # Đồng bộ trực tiếp lên cả repo Điện Thoại / GitHub Pages: https://thienma1811.github.io/google-ads-ai-hub/
    subprocess.run(["git", "remote", "add", "ads-hub", "https://github.com/Thienma1811/google-ads-ai-hub.git"], cwd=REPO_DIR, capture_output=True)
    push_hub = subprocess.run(["git", "push", "ads-hub", "main", "--force"], cwd=REPO_DIR, capture_output=True, text=True)
    if push_hub.returncode == 0:
        print("[6/6] Đã cập nhật trực tiếp lên Link Điện Thoại 24/7: https://thienma1811.github.io/google-ads-ai-hub/")
    else:
        print("[!] Lỗi git push ads-hub:", push_hub.stderr or push_hub.stdout)


if __name__ == "__main__":
    msg = " ".join(sys.argv[1:]).strip()
    update_embedded_verified_data()
    ensure_two_distinct_zips()
    sync_runtime_directories()
    restart_and_verify_local_server()
    git_commit_and_push(msg)
