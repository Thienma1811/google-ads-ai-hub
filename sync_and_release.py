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

ZIP_LATEST_NAME = "Company-Doc-Downloader-Pro-Latest.zip"
MAX_GITHUB_FILE_BYTES = 50 * 1024 * 1024  # 50 MB hard ceiling to prevent GitHub GH001 push rejection

RELEASE_GIT_PATHS = [
    ".gitignore",
    ".nojekyll",
    "company_doc_engine.py",
    "ads_hub_server.py",
    "build_global_duns_index.py",
    "build_cloud_duns_shards.py",
    "sync_and_release.py",
    "apps_script_company_doc_sheet.gs",
    "verified_us_entities_pool.json",
    "SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html",
    "DASHBOARD_COPY_1_CLICK.html",
    "index.html",
    "daily_deepseek_digest.json",
    "gmc_community_live_cache.json",
    "Company-Doc-Downloader-Pro-Latest.zip",
    "company-doc-downloader-ext",
    "Company-Doc-Downloader-Pro-Latest",
    "gov_pdf_vault/US",
    "cloud_duns_index",
]


def _scrub_portable_value(val, field_name=""):
    """Loại bỏ triệt để đường dẫn máy cục bộ (C:\\, E:\\, C:/Users/Tung, localhost:8686) để Extension chạy sạch 100% trên mọi máy."""
    if isinstance(val, str):
        s = val
        if "localhost:8686" in s or "127.0.0.1:8686" in s:
            s = re.sub(r"https?://(?:localhost|127\.0\.0\.1):8686[^\s\"']*", "", s).strip()
        if re.search(r"(?i)(?<![a-z])[ce]:\\+|c:/users/tung", s):
            if field_name == "pdf_file":
                s = os.path.basename(s.replace("\\", "/"))
            else:
                s = re.sub(r"(?i)(?<![a-z])[ce]:\\+[^\s\"']*", "", s)
                s = re.sub(r"(?i)c:/users/tung[^\s\"']*", "", s).strip()
        return s
    if isinstance(val, list):
        return [_scrub_portable_value(v, field_name) for v in val]
    if isinstance(val, dict):
        return {
            k: _scrub_portable_value(v, k)
            for k, v in val.items()
            if k not in ("local_pdf_path", "quick_pdf_url")
        }
    return val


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

    # 1. Nạp TOÀN BỘ 230 hồ sơ US California BizFile SẠCH (có Cloud PDF URL tải trên MỌI MÁY) + ~90 cty Mỹ có sẵn Mã D-U-N-S 9 số thật (CA, FL, CO, TX, NC, WA)
    us_catalog = eng.load_verified_bizfile_catalog()
    eng.enrich_records_with_sqlite_duns(us_catalog)
    us_combined = list(us_catalog)
    for st_code in ("CA_DUNS", "FL", "CO", "TX", "NC_GA_WA"):
        try:
            st_hits = eng.search_local_duns_and_sheets("", "US", limit=20 if st_code == "CA_DUNS" else 15, safe_filter="SAFE_80", us_state=st_code, source_filter="DUNS_ONLY")
            us_combined.extend(st_hits)
        except Exception as e:
            print(f"[!] Bỏ qua pre-cache US-{st_code}: {e}")
    if us_combined:
        db["data"]["US"] = us_combined

    # 2. Nạp sẵn dữ liệu sạch (ưu tiên 100% có Mã D-U-N-S 9 số thật + PDF Gốc Nhà Nước) cho 65+ Quốc gia chủ lực để chạy 0ms cả khi offline
    all_priority_pre_ccs = (
        # Nhóm 1 & Nhóm 3 (PDF Gốc + D-U-N-S)
        "FR", "CZ", "GB", "EE", "NZ", "PL", "AU",
        # Nhóm 2 (Đầy đủ 24 Quốc gia Postpay-Only 0 Cọc)
        "EC", "CA", "CL", "ZA", "IE", "CH", "DE", "CR", "UY", "GE", "JM",
        "DK", "BE", "FI", "AT", "NO", "MU", "RW", "BW", "TN", "NA", "AL", "GT", "PY",
        # Nhóm 4 Mở Rộng (Các quốc gia có kho D-U-N-S lớn phục vụ tra cứu xuyên quốc gia 0ms)
        "NL", "SE", "HU", "GR", "LT", "IS", "RO", "BG", "SK", "JP", "PE", "AR", "CO", "BR",
        "MA", "KE", "GH", "KR", "SG", "HK", "TH", "MY", "IN", "AE", "TR", "PA", "DO",
        "LU", "LV", "HR", "RS", "SI", "IL", "SA", "PK", "BD", "LK", "NP", "KZ"
    )
    for pre_cc in all_priority_pre_ccs:
        try:
            pre_hits = eng.search_local_duns_and_sheets("", pre_cc, limit=14, safe_filter="SAFE_80", source_filter="DUNS_ONLY")
            if pre_cc in ("FR", "NO") or len(pre_hits) < 6:
                extra_hits = eng.search_local_duns_and_sheets("", pre_cc, limit=12, safe_filter="SAFE_80")
                seen_n = {eng.norm_company_key(x.get("company_name", "")) for x in pre_hits}
                for eh in extra_hits:
                    nk = eng.norm_company_key(eh.get("company_name", ""))
                    if nk not in seen_n:
                        seen_n.add(nk)
                        pre_hits.append(eh)
            if pre_hits:
                db["data"][pre_cc] = pre_hits[:18]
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
                    val = re.sub(r"\s{2,}", " ", val).strip()
                    if field == "address":
                        val = eng.clean_address_str(val, cc)
                    rec[field] = val
            # Chặn gán nhầm PDF US California sang cty nước khác & bỏ sạch local_pdf_path + quick_pdf_url (0% localhost:8686 / C:\Users\Tung / E:\)
            lpath = str(rec.get("local_pdf_path") or "")
            if cc.upper() != "US" and ("XacMinh-Download" in lpath or "THANH_CONG" in lpath):
                rec["is_real_gov_pdf"] = False
            rec.pop("local_pdf_path", None)
            rec.pop("quick_pdf_url", None)
            eng.evaluate_ads_camp_safety(rec)
            rec.pop("local_pdf_path", None)
            rec.pop("quick_pdf_url", None)
            for r_key, r_val in list(rec.items()):
                rec[r_key] = _scrub_portable_value(r_val, r_key)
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

    db = _scrub_portable_value(db)
    serialized_db = json.dumps(db, ensure_ascii=False)
    if "localhost:8686" in serialized_db or re.search(r"(?i)[ce]:\\\\", serialized_db):
        raise RuntimeError("Portability guard tripped: verified_data.js still contains machine-local path or localhost:8686 URL!")

    with open(vdata_path, "w", encoding="utf-8") as f:
        f.write("window.VERIFIED_COMPANY_DB = " + serialized_db + ";\n")
    print(
        f"[1/6] Đã cập nhật verified_data.js: {len(us_catalog)} US BizFile chuẩn CA, "
        f"chấm điểm Ads-Safe ({total_clean} Sạch / {total_veto} VETO bị khóa tự động)"
    )


def ensure_two_distinct_zips():
    # Xóa sạch toàn bộ các file ZIP bản cũ để chỉ giữ ĐÚNG 1 FILE ZIP MỚI NHẤT duy nhất
    for folder in (REPO_DIR, DESKTOP_DIR):
        if not os.path.isdir(folder):
            continue
        for fn in os.listdir(folder):
            if fn.lower().endswith(".zip") and fn.startswith("Company-Doc-Downloader") and fn != ZIP_LATEST_NAME:
                try:
                    os.remove(os.path.join(folder, fn))
                except Exception:
                    pass

    zip_latest_repo = os.path.join(REPO_DIR, ZIP_LATEST_NAME)
    with zipfile.ZipFile(zip_latest_repo, "w", zipfile.ZIP_DEFLATED) as zf:
        for fn in sorted(os.listdir(EXT_SRC_DIR)):
            fp = os.path.join(EXT_SRC_DIR, fn)
            if os.path.isfile(fp):
                zf.write(fp, arcname=fn)
    latest_size = os.path.getsize(zip_latest_repo)
    print(f"[2/6] Đã đóng gói DUY NHẤT 1 file ZIP mới nhất: {ZIP_LATEST_NAME} ({latest_size:,} bytes)")

    if os.path.isdir(DESKTOP_DIR):
        shutil.copy2(zip_latest_repo, os.path.join(DESKTOP_DIR, ZIP_LATEST_NAME))
        print(f"[2/6] Đã cập nhật DUY NHẤT 1 file ZIP ra Desktop: {os.path.join(DESKTOP_DIR, ZIP_LATEST_NAME)}")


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
        "verified_us_entities_pool.json",
        "SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html",
        "DASHBOARD_COPY_1_CLICK.html",
        "GoogleAds_AlwaysOn_Watchdog.vbs",
    ):
        src = os.path.join(REPO_DIR, fn)
        if os.path.isfile(src):
            shutil.copy2(src, os.path.join(HUB_DIR, fn))

    # Đồng bộ kho SQLite 1.18M+ D-U-N-S sang .ads_hub nếu chưa có hoặc bản trong repo mới hơn
    repo_db = os.path.join(REPO_DIR, "global_duns_index.db")
    hub_db = os.path.join(HUB_DIR, "global_duns_index.db")
    if os.path.isfile(repo_db):
        if not os.path.isfile(hub_db) or os.path.getsize(repo_db) != os.path.getsize(hub_db) or os.path.getmtime(repo_db) > os.path.getmtime(hub_db) + 1:
            shutil.copy2(repo_db, hub_db)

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

    repo_latest_dir = os.path.join(REPO_DIR, "Company-Doc-Downloader-Pro-Latest")
    ext_targets = [HUB_EXT_DIR, DESKTOP_EXT_DIR, repo_latest_dir]
    if os.path.isdir(GPM_EXT_ROOT):
        ext_targets.append(GPM_EXT_DIR)

    for target_ext in ext_targets:
        os.makedirs(target_ext, exist_ok=True)
        for fn in os.listdir(EXT_SRC_DIR):
            sp = os.path.join(EXT_SRC_DIR, fn)
            if os.path.isfile(sp):
                shutil.copy2(sp, os.path.join(target_ext, fn))

    # Cập nhật metadata GPM-Login Global Extensions để toàn bộ 1.061+ Profile GPM nhận bản v4.9.0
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
                "name": "Company Doc Pro v4.9 Cloud — 245+ Quốc Gia, 1.18M D-U-N-S Mọi Máy & PDF Gốc",
                "version": "4.9.0",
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
    repo_db = os.path.join(REPO_DIR, "global_duns_index.db")
    hub_db = os.path.join(HUB_DIR, "global_duns_index.db")
    ps_stop = """
    Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.Name -match 'python|wscript|cscript' -and ($_.CommandLine -like '*ads_hub_server*' -or $_.CommandLine -like '*GoogleAds_AlwaysOn_Watchdog*' -or $_.CommandLine -like '*GoogleAds_Daily_Hub*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 700
    """
    subprocess.run(["powershell", "-NoProfile", "-Command", ps_stop], capture_output=True)
    if os.path.isfile(repo_db):
        try:
            shutil.copy2(repo_db, hub_db)
        except Exception as e:
            print(f"[!] Lưu ý đồng bộ global_duns_index.db sang HUB_DIR: {e}")

    ps_script = f"""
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
        commit_msg = (
            f"release(v4.9.0): universal cloud 1.18M DUNS shards, multi-machine standalone PDF "
            f"& cross-country engine ({datetime.now().strftime('%Y-%m-%d %H:%M')})"
        )

    existing_paths = [
        rel_p
        for rel_p in RELEASE_GIT_PATHS
        if os.path.exists(os.path.join(REPO_DIR, *rel_p.split("/")))
    ]
    if not existing_paths:
        print("[5/6] Không tìm thấy đường dẫn hợp lệ trong RELEASE_GIT_PATHS để stage.")
        return

    subprocess.run(["git", "add", "--", *existing_paths], cwd=REPO_DIR, check=True)

    # Kiểm tra an toàn kích thước mọi file đã stage (< 50 MB) trước khi commit để không bao giờ dính lỗi GH001 trên GitHub
    staged_raw = subprocess.run(
        ["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
        cwd=REPO_DIR,
        capture_output=True,
    ).stdout.decode("utf-8", errors="surrogateescape")
    staged_files = [p for p in staged_raw.split("\0") if p]

    oversized = []
    for rel_f in staged_files:
        abs_f = os.path.join(REPO_DIR, *rel_f.replace("\\", "/").split("/"))
        if os.path.isfile(abs_f):
            fsize = os.path.getsize(abs_f)
            if fsize > MAX_GITHUB_FILE_BYTES:
                oversized.append((rel_f, fsize))

    if oversized:
        for rel_f, _ in oversized:
            subprocess.run(["git", "reset", "HEAD", "--", rel_f], cwd=REPO_DIR, capture_output=True)
        details = ", ".join(f"{p} ({sz / (1024 * 1024):.2f} MB)" for p, sz in oversized)
        raise RuntimeError(
            f"GitHub 50MB safety guard triggered — staged file(s) exceed {MAX_GITHUB_FILE_BYTES:,} bytes: {details}"
        )

    staged_status = subprocess.run(
        ["git", "-c", "core.quotepath=false", "diff", "--cached", "--name-status"],
        cwd=REPO_DIR,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    ).stdout.strip()
    if not staged_status:
        print("[5/6] Không có thay đổi mới trong RELEASE_GIT_PATHS cần commit.")
        return

    print("[5/6] Các file cập nhật lên GitHub (Allowlist sạch < 50MB):\n" + staged_status)
    subprocess.run(["git", "commit", "-m", commit_msg], cwd=REPO_DIR, check=False)
    push_res = subprocess.run(["git", "push", "origin", "main"], cwd=REPO_DIR, capture_output=True, text=True)
    if push_res.returncode == 0:
        print("[6/6] Đã đẩy toàn bộ code, Cloud Shards & bản ZIP v4.9.0 lên GitHub #1 thành công: https://github.com/Thienma1811/taigiaymoiquocgia")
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
    raw_args = [a for a in sys.argv[1:] if a != "--no-git"]
    no_git = "--no-git" in sys.argv[1:]
    msg = " ".join(raw_args).strip()
    update_embedded_verified_data()
    ensure_two_distinct_zips()
    sync_runtime_directories()
    restart_and_verify_local_server()
    if not no_git:
        git_commit_and_push(msg)
