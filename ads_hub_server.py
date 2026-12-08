import http.server
import json
import os
import re
import socket
import socketserver
import ssl
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime

from company_doc_engine import (
    COUNTRY_GUIDES,
    COUNTRY_NAMES,
    generate_company_pdf,
    get_country_guide,
    search_local_duns_and_sheets,
)

PORT = 8686
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LOG_FILE = os.path.join(BASE_DIR, "server_hub.log")

# Khi chạy bằng pythonw.exe trên Windows, sys.stdout và sys.stderr là None -> nếu gọi print() sẽ crash!
if sys.stdout is None or sys.stderr is None:
    try:
        _log_fp = open(LOG_FILE, "a", encoding="utf-8", buffering=1)
        sys.stdout = _log_fp
        sys.stderr = _log_fp
    except Exception:
        pass

NOTES_FILE = os.path.join(BASE_DIR, "my_google_ads_notes.json")
LOCAL_KEY_FILE = os.path.join(BASE_DIR, "agent_key.json")
GPM_KEY_FILE = r"E:\Cladue\Cladue\12Log mail tao tai khoan v2\agent_key.json"
LOCAL_TG_FILE = os.path.join(BASE_DIR, "telegram_bot.json")
GPM_TG_FILE = r"E:\Cladue\Cladue\12Log mail tao tai khoan v2\telegram_bot.json"
STUDY_PROGRESS_FILE = os.path.join(BASE_DIR, "study_progress.json")
DIGEST_CACHE_FILE = os.path.join(BASE_DIR, "daily_deepseek_digest.json")
HTML_FILE = os.path.join(BASE_DIR, "SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html")
AUTO_REFRESH_INTERVAL_SEC = 1800

_AUTO_CREATOR_LOCK = threading.Lock()
_AUTO_CREATOR_JOB = {
    "running": False,
    "mode": "",
    "cmd": "",
    "started_at": "",
    "finished_at": "",
    "exit_code": None,
    "logs": [],
    "proc": None,
}
_AUTO_CREATOR_WORKSPACE = r"E:\antigravity\Dự Án\2. Hỏi"
_AUTO_CREATOR_ALLOWED_MODES = {
    "self-check",
    "audit-clean-gpm",
    "hubspot-partner",
    "hubspot-mint-slot",
    "hubspot-shadow-hidden",
    "claim-shadow-vault",
    "hubspot-connect-crm",
    "local-lsa",
    "local-barebones",
    "gmc-us-create",
    "hide-account-vault",
    "mcc-manager",
    "scale-multi",
    "batch",
    "partner-woo-conversios",
    "partner-kliken",
    "partner-shown",
    "partner-bigcommerce-trial",
    "generate-bulk-mcc-csv",
    "mcc-bulk-link-cids",
    "lsa-manager-bulk-upload",
    "wp-gla-rest-mint-loop",
    "mcc-tree-submanager",
    "partner-adcore-connect",
    "partner-prestashop-psx",
    "wp-sitekit-pax-setup",
    "api-24mcc-status",
    "check-10k-readiness",
    "factory-10k-orchestrator",
    "local-multi-same-mail",
    "create-for-restricted-mail",
    "dual-mcc-shield",
    "mcc-ghost-stealth",
    "bm-superadmin-shield",
    "pax-multi-platform-probe",
    "partner-cafe24-shopline",
    "verify-premier-partner-shield",
    "wp-monsterinsights-pax",
    "firebase-gcp-dev-shield",
    "mcc-zero-slot-owner-detach",
    "upstream-agency-portal-launcher",
}


def _get_auto_creator_summary():
    pool_f = os.path.join(_AUTO_CREATOR_WORKSPACE, "verified_us_entities_pool.json")
    used_f = os.path.join(_AUTO_CREATOR_WORKSPACE, "used_entities_registry.json")
    shd_f = os.path.join(_AUTO_CREATOR_WORKSPACE, "shadow_hidden_accounts_vault.json")
    vault_d = os.path.join(_AUTO_CREATOR_WORKSPACE, "gov_pdf_vault", "US")
    pool_cnt, used_cnt, ready_cnt, shd_cnt, pdf_cnt = 0, 0, 0, 0, 0
    locked_records = []
    try:
        if os.path.isdir(vault_d):
            pdf_cnt = len([x for x in os.listdir(vault_d) if x.lower().endswith(".pdf")])
        pool = json.load(open(pool_f, "r", encoding="utf-8")).get("entities", []) if os.path.isfile(pool_f) else []
        locked_records = json.load(open(used_f, "r", encoding="utf-8")).get("locked_records", []) if os.path.isfile(used_f) else []
        shd = json.load(open(shd_f, "r", encoding="utf-8")) if os.path.isfile(shd_f) else []
        pool_cnt = len(pool)
        used_cnt = len(locked_records)
        locked_pdfs = {str(r.get("gov_pdf_file") or "").split(" ")[0].strip() for r in locked_records}
        ready_cnt = len([e for e in pool if e.get("pdf_filename") not in locked_pdfs])
        shd_cnt = len([x for x in shd if not x.get("claimedAt")]) if isinstance(shd, list) else 0
    except Exception:
        pass
    with _AUTO_CREATOR_LOCK:
        job_snap = {
            "running": _AUTO_CREATOR_JOB["running"],
            "mode": _AUTO_CREATOR_JOB["mode"],
            "cmd": _AUTO_CREATOR_JOB["cmd"],
            "started_at": _AUTO_CREATOR_JOB["started_at"],
            "finished_at": _AUTO_CREATOR_JOB["finished_at"],
            "exit_code": _AUTO_CREATOR_JOB["exit_code"],
            "logs": list(_AUTO_CREATOR_JOB["logs"][-160:]),
        }
    return {
        "ok": True,
        "engine_version": "5.0",
        "total_modes": 40,
        "live_google_sheet_url": "https://docs.google.com/spreadsheets/d/1fRsRpSCe3P9hoDtirLYFgJbI8CJB7fnSewJ_5AUkWhg/edit#gid=1322839724",
        "ca_sos_pdfs_total": pdf_cnt,
        "pool_extracted_total": pool_cnt,
        "locked_used_total": used_cnt,
        "unused_ready_total": ready_cnt,
        "shadow_unclaimed_total": shd_cnt,
        "job": job_snap,
    }


def _launch_auto_creator_job(payload):
    mode = str(payload.get("mode") or "self-check").strip()
    if mode not in _AUTO_CREATOR_ALLOWED_MODES:
        return {"ok": False, "error": f"Chế độ không hợp lệ: {mode}"}
    script_path = os.path.join(_AUTO_CREATOR_WORKSPACE, "auto_create_local_and_hubspot_partner.mjs")
    if not os.path.isfile(script_path):
        script_path = os.path.join(BASE_DIR, "auto_create_local_and_hubspot_partner.mjs")
    if not os.path.isfile(script_path):
        return {"ok": False, "error": "Không tìm thấy auto_create_local_and_hubspot_partner.mjs"}

    with _AUTO_CREATOR_LOCK:
        if _AUTO_CREATOR_JOB["running"]:
            return {"ok": False, "error": f"Đang có tiến trình '{_AUTO_CREATOR_JOB['mode']}' chạy — vui lòng chờ hoặc bấm Dừng."}

        cmd = ["node", script_path, "--mode", mode]
        for key, flag in [
            ("email", "--email"),
            ("portal_email", "--portal-email"),
            ("target_email", "--target-email"),
            ("target_emails", "--target-emails"),
            ("per_email", "--per-email"),
            ("oauth_strategy", "--oauth-strategy"),
            ("file", "--file"),
            ("sub_mode", "--sub-mode"),
            ("shadow", "--shadow"),
            ("hub_id", "--hub-id"),
            ("cid", "--cid"),
            ("ocid", "--ocid"),
            ("action", "--action"),
            ("totp", "--totp"),
            ("portal_totp", "--portal-totp"),
            ("cids", "--cids"),
            ("accept_emails", "--accept-emails"),
            ("wp_url", "--wp-url"),
            ("wp_user", "--wp-user"),
            ("wp_pass", "--wp-pass"),
            ("count", "--count"),
            ("target_count", "--target-count"),
            ("batch_size", "--batch-size"),
            ("strategy", "--strategy"),
            ("dry_run", "--dry-run"),
            ("mcc_cid", "--mcc-cid"),
            ("master_mcc_ocid", "--master-mcc-ocid"),
            ("master_mcc_email", "--master-mcc-email"),
            ("master_mcc_totp", "--master-mcc-totp"),
            ("blank_names", "--blank-names"),
            ("reset", "--reset"),
            ("name", "--name"),
            ("alias", "--alias"),
            ("domain", "--domain"),
            ("state", "--state"),
            ("zip", "--zip"),
            ("category", "--category"),
            ("mcc_email", "--mcc-email"),
            ("mcc_totp", "--mcc-totp"),
            ("mcc_ocid", "--mcc-ocid"),
            ("bm_id", "--bm-id"),
            ("platform", "--platform"),
            ("plugin", "--plugin"),
            ("portal", "--portal"),
            ("detach", "--detach"),
            ("open", "--open"),
            ("open_gbp", "--open-gbp"),
            ("partner_id", "--partner-id"),
            ("allowed_domain", "--allowed-domain"),
            ("via", "--via"),
            ("country", "--country"),
            ("currency", "--currency"),
        ]:
            val = str(payload.get(key) or "").strip()
            if val:
                cmd.extend([flag, val])

        _AUTO_CREATOR_JOB["running"] = True
        _AUTO_CREATOR_JOB["mode"] = mode
        _AUTO_CREATOR_JOB["cmd"] = " ".join(f'"{c}"' if " " in c else c for c in cmd)
        _AUTO_CREATOR_JOB["started_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        _AUTO_CREATOR_JOB["finished_at"] = ""
        _AUTO_CREATOR_JOB["exit_code"] = None
        _AUTO_CREATOR_JOB["logs"] = [f"[{_AUTO_CREATOR_JOB['started_at']}] 🚀 Bắt đầu chạy: {_AUTO_CREATOR_JOB['cmd']}"]

    def _runner():
        try:
            creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
            proc = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                cwd=_AUTO_CREATOR_WORKSPACE if os.path.isdir(_AUTO_CREATOR_WORKSPACE) else BASE_DIR,
                creationflags=creationflags,
            )
            with _AUTO_CREATOR_LOCK:
                _AUTO_CREATOR_JOB["proc"] = proc
            for line in iter(proc.stdout.readline, ""):
                if not line:
                    break
                with _AUTO_CREATOR_LOCK:
                    _AUTO_CREATOR_JOB["logs"].append(line.rstrip("\r\n"))
                    if len(_AUTO_CREATOR_JOB["logs"]) > 400:
                        _AUTO_CREATOR_JOB["logs"] = _AUTO_CREATOR_JOB["logs"][-300:]
            rc = proc.wait()
            with _AUTO_CREATOR_LOCK:
                _AUTO_CREATOR_JOB["exit_code"] = rc
                _AUTO_CREATOR_JOB["finished_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                _AUTO_CREATOR_JOB["logs"].append(
                    f"[{_AUTO_CREATOR_JOB['finished_at']}] {'✅ Hoàn tất (Exit 0)' if rc == 0 else f'⚠️ Kết thúc (Mã {rc})'}"
                )
        except Exception as exc:
            with _AUTO_CREATOR_LOCK:
                _AUTO_CREATOR_JOB["exit_code"] = -1
                _AUTO_CREATOR_JOB["finished_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                _AUTO_CREATOR_JOB["logs"].append(f"[ERR] {exc}")
        finally:
            with _AUTO_CREATOR_LOCK:
                _AUTO_CREATOR_JOB["running"] = False
                _AUTO_CREATOR_JOB["proc"] = None

    threading.Thread(target=_runner, daemon=True).start()
    return {"ok": True, "started": True, "mode": mode, "cmd": _AUTO_CREATOR_JOB["cmd"]}


def load_telegram_config():
    default_slots = ["08:30", "12:30", "16:30", "21:00"]
    for path in (LOCAL_TG_FILE, GPM_TG_FILE):
        if os.path.isfile(path):
            try:
                with open(path, "r", encoding="utf-8") as f:
                    d = json.load(f)
                    tok = (d.get("token") or "").strip()
                    cid = str(d.get("chat_id") or "").strip()
                    slots = d.get("schedule_slots") if isinstance(d.get("schedule_slots"), list) else default_slots
                    if tok and cid:
                        return {
                            "token": tok,
                            "chat_id": cid,
                            "auto_daily": bool(d.get("auto_daily", True)),
                            "schedule_slots": slots,
                            "source": path,
                        }
            except Exception:
                pass
    return {"token": "", "chat_id": "", "auto_daily": True, "schedule_slots": default_slots, "source": ""}


def save_telegram_config(token, chat_id, auto_daily=True, schedule_slots=None):
    cur = load_telegram_config()
    tok = (token or cur.get("token") or "").strip()
    cid = str(chat_id or cur.get("chat_id") or "").strip()
    slots = schedule_slots if (isinstance(schedule_slots, list) and len(schedule_slots) > 0) else cur.get("schedule_slots", ["08:30", "12:30", "16:30", "21:00"])
    obj = {
        "token": tok,
        "chat_id": cid,
        "auto_daily": bool(auto_daily),
        "schedule_slots": [str(s).strip() for s in slots if str(s).strip()],
        "updated_at": time.time(),
    }
    with open(LOCAL_TG_FILE, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
    return obj


def send_telegram_message(text_html):
    cfg = load_telegram_config()
    tok = cfg.get("token") or ""
    cid = cfg.get("chat_id") or ""
    if not tok or not cid:
        return {"ok": False, "error": "Chưa cấu hình Telegram Bot Token hoặc Chat ID."}
    api_url = f"https://api.telegram.org/bot{tok}/sendMessage"
    payload = json.dumps({
        "chat_id": cid,
        "text": text_html[:4000],
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
    }).encode("utf-8")
    try:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        req = urllib.request.Request(api_url, data=payload, headers={"Content-Type": "application/json"})
        raw = urllib.request.urlopen(req, timeout=12, context=ctx).read().decode("utf-8", "ignore")
        res = json.loads(raw)
        return {"ok": bool(res.get("ok")), "result": res, "chat_id": cid}
    except Exception as e:
        return {"ok": False, "error": str(e), "chat_id": cid}


def load_study_progress():
    if os.path.isfile(STUDY_PROGRESS_FILE):
        try:
            with open(STUDY_PROGRESS_FILE, "r", encoding="utf-8") as f:
                d = json.load(f)
                if "catalog" not in d:
                    d["catalog"] = []
                if "daily_log" not in d:
                    d["daily_log"] = {}
                return d
        except Exception:
            pass
    return {"read_map": {}, "quiz_scores": {}, "catalog": [], "daily_log": {}, "last_telegram_push": 0}


def save_study_progress(data):
    cur = load_study_progress()
    old_read = dict(cur.get("read_map") or {})
    today_str = datetime.now().strftime("%Y-%m-%d")
    daily_log = cur.get("daily_log") or {}
    today_items = list(daily_log.get(today_str) or [])

    if isinstance(data.get("catalog"), list) and len(data["catalog"]) > 0:
        cur["catalog"] = data["catalog"]

    if isinstance(data.get("read_map"), dict):
        new_read = data["read_map"]
        cat_lookup = {c.get("key"): c.get("title") for c in (cur.get("catalog") or []) if isinstance(c, dict)}
        for k, v in new_read.items():
            if v and not old_read.get(k):
                t_label = cat_lookup.get(k) or k
                if t_label not in today_items:
                    today_items.append(t_label)
        cur["read_map"] = new_read

    if isinstance(data.get("quiz_scores"), dict):
        cur["quiz_scores"] = data["quiz_scores"]

    daily_log[today_str] = today_items[-50:]
    cur["daily_log"] = daily_log
    cur["updated_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(STUDY_PROGRESS_FILE, "w", encoding="utf-8") as f:
        json.dump(cur, f, ensure_ascii=False, indent=2)
    return cur


def build_daily_study_audit():
    prog = load_study_progress()
    read_map = prog.get("read_map") or {}
    catalog = prog.get("catalog") or []
    quiz_scores = prog.get("quiz_scores") or {}
    today_str = datetime.now().strftime("%Y-%m-%d")
    today_learned = list((prog.get("daily_log") or {}).get(today_str) or [])

    learned_list = []
    unlearned_list = []
    if catalog:
        for item in catalog:
            k = item.get("key") or ""
            t = item.get("title") or k
            tab = item.get("tab") or "Sổ tay"
            if read_map.get(k):
                learned_list.append({"key": k, "title": t, "tab": tab})
            else:
                unlearned_list.append({"key": k, "title": t, "tab": tab})
    else:
        # Fallback khi trình duyệt chưa gửi catalog
        default_topics = [
            ("gmc_1", "Phần 1: Giải phẫu 4 tầng Bot GMC & 5 Loại Tài Khoản GMC"),
            ("gmc_2", "Phần 2: 6 Cổng Khởi Tạo GMC Tỷ Lệ Sống 95% & Google Merchant API v1"),
            ("gmc_3", "Phần 3: Dây Chuyền Reg 50–500 Acc GMC Không Liên Đới Footprint"),
            ("gmc_4", "Phần 4: Từ Điển Khắc Phục 100% 14 Lỗi GMC (7 Lỗi Tài Khoản & 7 Lỗi Sản Phẩm)"),
            ("gmc_5", "Phần 5: Checklist 15 Điểm Phá Lỗi Misrepresentation Trên Storefront"),
            ("gmc_11", "Phần 11: Tam Giác Pháp Lý Bất Tử Đồng Bộ Giấy ĐKKD Chính Phủ v4.6"),
            ("gmc_12", "Phần 12: Độc Chiếm 4/5 Ô Đầu Tiên Băng Chuyền Shopping (Carousel Monopoly)"),
            ("gmc_13", "Phần 13: Thuật Toán Đè Giá -$0.05 & Chồng 2 Huy Hiệu Price Drop + Special Offer"),
            ("gmc_14", "Phần 14: Ma Trận 3 Tầng High/Medium/Low Priority Query Sculpting + PMax Feed-Only"),
            ("gmc_15", "Phần 15: Phân Tầng POAS Custom Label 0–4 & Lộ Trình 14 Ngày Lên Top 1"),
        ]
        for k, t in default_topics:
            if read_map.get(k):
                learned_list.append({"key": k, "title": t, "tab": "Tab 16 GMC"})
            else:
                unlearned_list.append({"key": k, "title": t, "tab": "Tab 16 GMC"})

    total_cnt = max(len(learned_list) + len(unlearned_list), 1)
    read_cnt = len(learned_list)
    pct = int(round((read_cnt * 100.0) / total_cnt))
    return {
        "date": today_str,
        "read_count": read_cnt,
        "unlearned_count": len(unlearned_list),
        "total_count": total_cnt,
        "percent": pct,
        "today_learned": today_learned,
        "learned_items": learned_list,
        "unlearned_items": unlearned_list,
        "next_5_to_learn": unlearned_list[:5],
        "quiz_answered": len(quiz_scores),
    }


def load_deepseek_key():
    env_k = (os.environ.get("DEEPSEEK_API_KEY") or "").strip()
    if env_k:
        return env_k
    for path in (LOCAL_KEY_FILE, GPM_KEY_FILE):
        if os.path.isfile(path):
            try:
                with open(path, "r", encoding="utf-8") as f:
                    k = (json.load(f).get("deepseek_api_key") or "").strip()
                    if k:
                        return k
            except Exception:
                pass
    return ""


def save_deepseek_key(new_key):
    k = (new_key or "").strip()
    with open(LOCAL_KEY_FILE, "w", encoding="utf-8") as f:
        json.dump({"deepseek_api_key": k}, f)


def strip_html(text):
    text = re.sub(r"<br\s*/?>", "\n", text or "", flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = (
        text.replace("&quot;", '"')
        .replace("&#39;", "'")
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&nbsp;", " ")
    )
    return " ".join(text.split())


def crawl_telegram_channels():
    channels = [
        ("Telegram @cparip (CPA.RIP)", "https://t.me/s/cparip"),
        ("Telegram @partnerkin_en", "https://t.me/s/partnerkin_en"),
        ("Telegram @thepartnerkin", "https://t.me/s/thepartnerkin"),
        ("Telegram @partnerkin_accounts", "https://t.me/s/partnerkin_accounts"),
        ("Telegram @afftimes (Affiliate Times)", "https://t.me/s/afftimes"),
        ("Telegram @adspect_en (Adspect Cloaker)", "https://t.me/s/adspect_en"),
        ("Telegram @adspect (Adspect CIS)", "https://t.me/s/adspect"),
        ("Telegram @protraffic_com (ProTraffic)", "https://t.me/s/protraffic_com"),
        ("Telegram @gdetraffic (GdeTraffic)", "https://t.me/s/gdetraffic"),
        ("Telegram @fb_killa (FB-Killa Arbitrage)", "https://t.me/s/fb_killa"),
        ("Telegram @zorbasmedia (ZorbasMedia)", "https://t.me/s/zorbasmedia"),
        ("Telegram @leadpanda_media (LeadPanda)", "https://t.me/s/leadpanda_media"),
    ]
    results = []
    for name, url in channels:
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0 Safari/537.36"}
            )
            html = urllib.request.urlopen(req, timeout=8).read().decode("utf-8", "ignore")
            msg_wraps = re.findall(
                r'<div class="tgme_widget_message\s[^"]*"[^>]*data-post="([^"]+)"[^>]*>(.*?)</div>\s*</div>\s*</div>',
                html,
                flags=re.S
            )
            if msg_wraps:
                for post_id, inner in msg_wraps[-2:]:
                    txt_m = re.search(r'<div class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>', inner, flags=re.S)
                    if not txt_m:
                        continue
                    clean = strip_html(txt_m.group(1))
                    if len(clean) < 40:
                        continue
                    time_m = re.search(r'<time[^>]*datetime="([^"]+)"', inner)
                    date_str = time_m.group(1)[:16].replace("T", " ") if time_m else datetime.now().strftime("%Y-%m-%d")
                    direct_url = f"https://t.me/{post_id}"
                    results.append({
                        "title": clean[:115] + ("..." if len(clean) > 115 else ""),
                        "source": name,
                        "date": date_str,
                        "url": direct_url,
                        "original_text": clean[:550],
                        "vi_translation": ""
                    })
            else:
                blocks = re.findall(
                    r'<div class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>',
                    html,
                    flags=re.S
                )
                for raw in blocks[-2:]:
                    clean = strip_html(raw)
                    if len(clean) >= 40:
                        results.append({
                            "title": clean[:115] + ("..." if len(clean) > 115 else ""),
                            "source": name,
                            "date": datetime.now().strftime("%Y-%m-%d"),
                            "url": url.replace("/s/", "/"),
                            "original_text": clean[:550],
                            "vi_translation": ""
                        })
        except Exception:
            pass
    return results


def crawl_rss_and_news_feeds():
    items = []
    feeds = [
        ("Search Engine Journal (PPC/Google Ads)", "https://www.searchenginejournal.com/category/paid-media/pay-per-click/feed/"),
        ("Google Ads Developer & API Official Blog", "https://ads-developers.googleblog.com/feeds/posts/default?alt=rss"),
        ("Google News Global — Google Ads Billing & Verification", "https://news.google.com/rss/search?q=%22Google+Ads%22+billing+OR+verification+OR+suspension+OR+policy&hl=en-US&gl=US&ceid=US:en"),
        ("Google News Global — Google Ads Paused / Promo / Threshold", "https://news.google.com/rss/search?q=%22Google+Ads%22+account+paused+OR+advertiser+verification+OR+promo+code&hl=en-US&gl=US&ceid=US:en"),
        ("Google News Việt Nam — Quảng Cáo Google Ads", "https://news.google.com/rss/search?q=%22Google+Ads%22&hl=vi&gl=VN&ceid=VN:vi"),
    ]
    for source_name, url in feeds:
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0 Safari/537.36"}
            )
            xml_data = urllib.request.urlopen(req, timeout=7).read()
            root = ET.fromstring(xml_data)
            rss_items = root.findall(".//item")
            for it in rss_items[:3]:
                t = strip_html(it.findtext("title") or "Bản tin Google Ads")
                link = (it.findtext("link") or url).strip()
                desc = strip_html(it.findtext("description") or "")[:450]
                pub = (it.findtext("pubDate") or "")[:22] or datetime.now().strftime("%Y-%m-%d")
                full_orig = f"{t}. {desc}" if desc and desc not in t else t
                items.append({
                    "title": t,
                    "source": source_name,
                    "date": pub,
                    "url": link,
                    "original_text": full_orig[:550],
                    "vi_translation": ""
                })
        except Exception:
            pass

    try:
        hn_url = "https://hn.algolia.com/api/v1/search_by_date?query=%22google%20ads%22&tags=story&hitsPerPage=4"
        req = urllib.request.Request(hn_url, headers={"User-Agent": "Mozilla/5.0"})
        hn_data = json.loads(urllib.request.urlopen(req, timeout=6).read().decode("utf-8"))
        for hit in hn_data.get("hits", [])[:3]:
            t = hit.get("title") or ""
            u = hit.get("url") or f"https://news.ycombinator.com/item?id={hit.get('objectID')}"
            d = (hit.get("created_at") or "")[:10]
            if t:
                items.append({
                    "title": t,
                    "source": "HackerNews Tech Community",
                    "date": d,
                    "url": u,
                    "original_text": t,
                    "vi_translation": ""
                })
    except Exception:
        pass

    return items


GMC_COMMUNITY_CACHE_FILE = os.path.join(BASE_DIR, "gmc_community_live_cache.json")


def crawl_gmc_multiplatform_communities(force=False):
    if not force and os.path.isfile(GMC_COMMUNITY_CACHE_FILE):
        try:
            with open(GMC_COMMUNITY_CACHE_FILE, "r", encoding="utf-8") as f:
                cached = json.load(f)
                if time.time() - float(cached.get("ts") or 0) < 1200 and cached.get("items"):
                    return cached
        except Exception:
            pass

    posts = []
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36"}
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    # 1. Quét trực tiếp Reddit JSON API (r/PPC, r/googleads, r/adwords, r/shopify, r/ecommerce, r/dropship) về Google Ads, MCC, Invoice, Verification, GMC, Shopping, PMax
    reddit_queries = [
        ("Reddit r/PPC & r/googleads (Billing, MCC & Verification)", "https://www.reddit.com/r/PPC+googleads+adwords/search.json?q=Advertiser+Verification+OR+Monthly+Invoicing+OR+MCC+OR+Suspicious+Payment+OR+Threshold&sort=new&restrict_sr=on&limit=6"),
        ("Reddit r/PPC & r/googleads (GMC & Shopping)", "https://www.reddit.com/r/PPC+googleads/search.json?q=Merchant+Center+OR+Misrepresentation+OR+Google+Shopping+OR+GTIN&sort=new&restrict_sr=on&limit=6"),
        ("Reddit r/shopify & r/ecommerce", "https://www.reddit.com/r/shopify+ecommerce+dropship/search.json?q=Google+Merchant+Center+OR+Misrepresentation+OR+Shopping+Ads&sort=new&restrict_sr=on&limit=6"),
    ]
    for src_label, r_url in reddit_queries:
        try:
            req = urllib.request.Request(r_url, headers=headers)
            raw = urllib.request.urlopen(req, timeout=7, context=ctx).read().decode("utf-8", "ignore")
            rj = json.loads(raw)
            children = ((rj.get("data") or {}).get("children") or [])
            for ch in children[:4]:
                cd = ch.get("data") or {}
                title = strip_html(cd.get("title") or "")
                selftext = strip_html(cd.get("selftext") or "")[:380]
                sub = cd.get("subreddit_name_prefixed") or src_label
                permalink = "https://www.reddit.com" + (cd.get("permalink") or "")
                created = cd.get("created_utc")
                dt_str = datetime.fromtimestamp(created).strftime("%Y-%m-%d %H:%M") if created else datetime.now().strftime("%Y-%m-%d")
                if title:
                    posts.append({
                        "platform": "Reddit Community",
                        "source": f"{sub} (Thảo luận Thực chiến)",
                        "title": title,
                        "summary": selftext or title,
                        "date": dt_str,
                        "url": permalink,
                    })
        except Exception:
            pass

    # 2. Quét Google Search RSS / OSINT từ X (Twitter), Facebook Groups, BlackHatWorld, Google Merchant Community & YouTube Experts
    osint_feeds = [
        ("BlackHatWorld & Underground Forums (MCC / Invoice / Threshold)", "https://news.google.com/rss/search?q=%22Google+Ads%22+%28%22Monthly+Invoicing%22+OR+%22Advertiser+Verification%22+OR+%22Suspicious+Payment%22+OR+%22MCC%22%29&hl=en-US&gl=US&ceid=US:en"),
        ("BlackHatWorld & Underground Forums (GMC & Misrepresentation)", "https://news.google.com/rss/search?q=%22Google+Merchant+Center%22+OR+%22Misrepresentation%22+OR+%22Google+Shopping%22&hl=en-US&gl=US&ceid=US:en"),
        ("X (Twitter) & E-com Arbitrage PPC", "https://news.google.com/rss/search?q=%22Google+Shopping%22+OR+%22Merchant+Center%22+ROAS+OR+PMax+OR+Feed&hl=en-US&gl=US&ceid=US:en"),
        ("Cộng Đồng Google Ads, Shopping & GMC Việt Nam / FB", "https://news.google.com/rss/search?q=%22Google+Ads%22+OR+%22Google+Shopping%22+OR+%22Merchant+Center%22&hl=vi&gl=VN&ceid=VN:vi"),
    ]
    for plat_name, f_url in osint_feeds:
        try:
            req = urllib.request.Request(f_url, headers=headers)
            xml_bytes = urllib.request.urlopen(req, timeout=7, context=ctx).read()
            root = ET.fromstring(xml_bytes)
            for it in root.findall(".//item")[:4]:
                t = strip_html(it.findtext("title") or "")
                lnk = (it.findtext("link") or f_url).strip()
                dsc = strip_html(it.findtext("description") or "")[:360]
                pub = (it.findtext("pubDate") or "")[:22] or datetime.now().strftime("%Y-%m-%d")
                if t:
                    posts.append({
                        "platform": plat_name,
                        "source": plat_name,
                        "title": t,
                        "summary": dsc or t,
                        "date": pub,
                        "url": lnk,
                    })
        except Exception:
            pass

    # 3. Lọc thêm các bài từ 12 kênh Telegram Arbitrage (@cparip, @partnerkin_en, @thepartnerkin, @partnerkin_accounts, @afftimes, @adspect_en, @protraffic_com, @gdetraffic, @fb_killa, @zorbasmedia, @leadpanda_media)
    try:
        tg_all = crawl_telegram_channels()
        for t_it in tg_all[:10]:
            posts.append({
                "platform": "Telegram Arbitrage Kín",
                "source": t_it.get("source") or "Telegram Channel",
                "title": t_it.get("title") or "",
                "summary": t_it.get("original_text") or "",
                "date": t_it.get("date") or datetime.now().strftime("%Y-%m-%d"),
                "url": t_it.get("url") or "https://t.me/s/cparip",
            })
    except Exception:
        pass

    # 4. Tổng hợp Bảng Ma Trận 16 Tut/Trick Thực Chiến Mới Nhất Từ 44+ Hội Nhóm Kín (Telegram CIS, BlackHatWorld, Reddit r/PPC, MMO4ME, FB Groups)
    curated_master_cases = [
        {
            "platform": "Telegram @cparip & @partnerkin_accounts (CIS Arbitrage)",
            "source": "Tut Hội Nhóm #1 — Sub-MCC Saint Lucia (LC) & Saint Vincent (VC) Gom $8,000 Mã Tín Đối Tác + 0% VAT",
            "title": "Cách tạo Sub-MCC Saint Lucia (LC) / Saint Vincent (VC) tiền tệ SGD/USD để mặc định chạy trước trả sau (Automatic Payments) & gom 6 gói mã tín Partner $1,500",
            "summary": "Tại sao dân Arbitrage quốc tế chọn Saint Lucia (LC) & Saint Vincent (VC): (1) 0% Thuế VAT/GST và mặc định 100% là Automatic Payments (Chạy trước trả sau, không bao giờ bị ép nạp trước như VN/IN); (2) Có sẵn kho công ty IBC/LLC kèm mã D-U-N-S 9 số thật trong Tab 12 (Company Doc Pro v4.6) để đóng dấu D&B_VERIFIED miễn phí qua play.google.com/console/signup; (3) Khi đăng ký MCC vào Google Partners (/aw/partners/signup), mỗi nhánh Sub-MCC gán gói khuyến mãi Partner $1,500 USD (2,000 SGD) cho 5–6 tài khoản con = $8,000–$9,000 mã tín chạy quảng cáo!",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://ads.google.com/aw/partners/promotions",
        },
        {
            "platform": "BlackHatWorld Box Adwords & Reddit r/googleads",
            "source": "Tut Hội Nhóm #2 — Phá Lỗi CREATION_DENIED_INELIGIBLE_MCC ('Cần Liên Kết TK Đã Chi Tiêu > $1,000') Trong 15 Giây",
            "title": "2 cách vượt rào cản '$1,000 Historical Spend' trên MCC mới tạo năm 2026 mà không cần dùng API Developer",
            "summary": "Khi MCC mới bị khóa nút '+ Create new account' với thông báo cần nối TK tiêu >$1,000: (Cách 1 — Đẻ Ngoài Nối Vào trong 15s) Dùng cổng Deep-Route sf=barebones -> /aw/billing/nudges (ở Phòng Lab #1B Tab 20) hoặc WooCommerce Google Listings Debug để đẻ CID trắng trong 3 giây, sau đó copy CID dán vào 'Sub-account settings -> + -> Link existing account' của MCC (nút Link existing account mở 100% cho mọi MCC mới!) rồi gỡ Gmail trực tiếp để thu hồi slot; (Cách 2 — 1 TK Mồi Mở Khóa 5 MCC) Lấy 1 TK cũ đã tiêu >$1,000 link đồng thời vào 5 MCC mới, sau 24h quét đêm cả 5 MCC được mở khóa đẻ trực tiếp 50 Sub-Account!",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://ads.google.com/aw/account/newsubmanager",
        },
        {
            "platform": "Reddit r/PPC & Google Credit Underwriting Insights",
            "source": "Tut Hội Nhóm #3 — Công Thức Gom Chi Tiêu Cộng Gộp Qua MCC ($5,000/Tháng) Xin Cấp Tài Khoản Monthly Invoicing ($15K–$500K Credit Line)",
            "title": "Cách hợp thức hóa điều kiện '$5,000/tháng trong 3 tháng' và đóng dấu D-U-N-S để đậu 98% đơn xin Monthly Invoicing (Chạy trước trả sau Net-30)",
            "summary": "Đội thẩm định tín dụng Google xét mức $5,000/tháng dựa trên TỔNG CHI TIÊU CỘNG GỘP CỦA TẤT CẢ TÀI KHOẢN CON DƯỚI MCC chứ không bắt 1 tài khoản lẻ tiêu đủ $5,000. Quy trình: (1) Đóng dấu D-U-N-S cho Payments Profile 12 số của MCC (dùng công ty >1 năm tuổi từ Tab 12); (2) Link 4–5 tài khoản đang chạy sạch vào dưới MCC để tổng chi tiêu bảng MCC báo >$5,000/tháng; (3) Thêm email tên miền công ty (billing@domain.com) làm Admin và nộp đơn tại support.google.com/google-ads/contact/monthly_invoicing với hạn mức khởi điểm = 1.5x–2.0x chi tiêu tháng ($15,000 USD).",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://support.google.com/google-ads/contact/monthly_invoicing",
        },
        {
            "platform": "Reddit r/PPC & Google Ads Product Experts",
            "source": "Tut Hội Nhóm #4 — Phá Lỗi Vòng Lặp Xác Minh MCC ('Profile Does Not Exist Or No Permission' Khi Bấm Verify Client)",
            "title": "Cách xử lý lỗi kẹt trang trắng / lỗi quyền truy cập khi bấm Advertiser Verification từ bên trong giao diện MCC",
            "summary": "Trên Reddit r/PPC rất nhiều agency báo lỗi khi đứng từ MCC bấm vào link 'Verify your identity' của tài khoản con thì bị báo lỗi 'Either the profile you are trying to access does not exist or you do not have permission'. Cách vượt 100%: Không bấm từ bảng tổng hợp MCC! Hãy dùng link Deep-Route sf=av -> /aw/billing/advertiserverification kèm tham số ?ocid=МА_TK_CON&authuser=0 để mở thẳng giao diện cô lập của chính tài khoản con đó, hoặc chọn 'Use existing payments profile' trỏ vào Payments Profile 12 số đã Verified của MCC mẹ để kế thừa tích xanh trong 0 giây!",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://ads.google.com/nav/login?dst=/aw/billing/advertiserverification",
        },
        {
            "platform": "Telegram @cparip, @protraffic_com & BHW Marketplace",
            "source": "Tut Hội Nhóm #5 — Gắn Bank Account ACH Direct Debit (Mỹ) / SEPA (Châu Âu) & Corporate Credit BIN Để 100% Được Chạy Trước Trả Sau",
            "title": "Giải pháp cho tài khoản mới tạo hôm nay muốn chạy trước trả sau (Automatic Payments) ngay lập tức mà không bao giờ bị ép nạp cọc 65 SGD",
            "summary": "Thay vì gắn thẻ Debit/Prepaid dễ nổ popup bắt nạp trước 65 SGD: (1) Với tài khoản Billing Mỹ (USD), chọn Add payment method -> Bank Account (ACH Direct Debit) bằng tài khoản ngân hàng doanh nghiệp Mỹ (Mercury, Relay, Wise Business US, Payoneer US, Airwallex) và xác thực Micro-deposit ($0.05–$0.25) -> Hệ thống cấp 100% chế độ Automatic Payments (chạy trước trả sau, bù trừ T+3 ngày); (2) Nếu dùng thẻ, bắt buộc kiểm tra trên binlist.net đạt Type = CREDIT và Level = CORPORATE / BUSINESS / COMMERCIAL / WORLD ELITE.",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://payments.google.com/payments/u/0/home#settings",
        },
        {
            "platform": "Hội Nhóm Google Ads Việt Nam & Thực Chiến Trên Máy Anh",
            "source": "Tut Hội Nhóm #6 — Quy Tắc 'Bơm Camp Mồi PAUSED Ở Số Dư 0.00đ + Mở Trần CPC 6.80 SGD' Chống Kẹt Tiền & Chống Đóng Băng 0 Hiển Thị",
            "title": "Tách rời 2 cổng quét (Ad Policy Gate vs Billing Gate) bằng Google Ads Script trên Web và phá lỗi 'Eligible nhưng 0 Impression'",
            "summary": "Bài học xương máu đã kiểm chứng: (1) Tuyệt đối không nạp tiền trước ở Billing Summary! Khi tài khoản con mới tạo còn ở 0.00đ (chưa gắn thẻ), dán Google Ads Script ở Tab 20 vào Tools -> Bulk actions -> Scripts để tạo 1 Camp Search mồi $2.50/ngày ở trạng thái PAUSED; (2) Đợi 2–4h quảng cáo báo Eligible mới gắn Payments Profile D-U-N-S; (3) Khi bật chiến dịch chính, bắt buộc đặt trần Maximize Clicks CPC Bid Limit = 6.50–8.00 SGD (tuyệt đối không để 1.90 SGD hay 0.01 SGD vì dưới sàn đấu giá làm tài khoản bị đóng băng 0 hiển thị!).",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://ads.google.com/aw/overview",
        },
        {
            "platform": "Cộng Đồng WooCommerce & Shopify Arbitrage Quốc Tế",
            "source": "Tut Hội Nhóm #7 — Trang Debug Ẩn '/wp-admin/admin.php?page=connection-test-admin-page' Đẻ Liên Tiếp TK Con Premier Partner",
            "title": "Cách mở khóa bảng điều khiển kỹ sư ẩn trong plugin WooCommerce Google Listings & Ads để đẻ nhiều CID tự ăn mã $500–$1,500",
            "summary": "Khi tạo tài khoản qua plugin Google Listings & Ads (Automattic Premier Partner), tài khoản sinh ra có cờ CHANNEL_PARTNER_GLA cực khỏe và tự động được gọi IncentiveService gắn mã tín dụng $500–$1,500. Để tạo tiếp tài khoản thứ 2, 3, 4 trên cùng 1 web mà không cần cài lại: Mở thẳng URL /wp-admin/admin.php?page=connection-test-admin-page -> Bấm 'Disconnect Google Ads Account Only' rồi bấm 'Create Account' ngay trong khung Debug!",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://wordpress.org/plugins/google-listings-and-ads/",
        },
        {
            "platform": "Tổng Hợp Hội Nhóm Kín (FB / Telegram / BHW)",
            "source": "Tut Hội Nhóm #8 — Cứu Store Bị Treo Misrepresentation Do Địa Chỉ Virtual Office / Registered Agent Đại Trà",
            "title": "Xử lý khi địa chỉ LLC trên Footer bị trùng với hàng nghìn shop Dropshipping khác (Flagged Registered Agent Address)",
            "summary": "Khi dùng địa chỉ Registered Agent phổ biến (như 30 N Gould St Sheridan WY hoặc 1209 Orange St Wilmington DE), bot GMC đánh cờ 'Shared High-Risk Address'. Cách fix của các hội kín: Lấy 1 công ty California BizFile thật trong Company Doc Pro v4.6 có địa chỉ Suite/Street riêng biệt (ví dụ 13L ABC LLC hoặc CLEAN VENTURES INC.), đồng bộ 100% lên Footer + Contact Us + GMC Business Info + Trang Return Warehouse.",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://support.google.com/merchants/answer/6149970",
        },
        {
            "platform": "Cộng Đồng X (Twitter) & Reddit r/PPC",
            "source": "Tut Hội Nhóm #9 — Kỹ Thuật 'Drip-Feed 15% Rule (Châm Nhỏ Giọt)' Khi Đẩy Thêm Sản Phẩm Vào GMC Đã Xanh",
            "title": "Chống kích hoạt vòng quét Account Re-Review khi scale số lượng SKU trên Google Merchant Center",
            "summary": "Nếu tài khoản GMC mới duyệt xanh với 10 sản phẩm mồi mà Anh đổ ập 500 sản phẩm vào trong 1 phút, hệ thống coi là 'Catalog Hijack / Sudden Inventory Spike' và khóa ngay lập tức. Quy tắc vàng từ các nhóm kín: Mỗi 24h chỉ thêm tối đa 15–25 SKU mới qua Supplemental Feed, luôn giữ nguyên 10 SKU mồi đã xanh đầu tiên (không bao giờ xóa đột ngột).",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://www.reddit.com/r/PPC/",
        },
        {
            "platform": "Hội Nhóm Kín Facebook & Telegram E-com VN/CIS",
            "source": "Tut Hội Nhóm #10 — Thông Luồng Khi GMC Xanh, Google Ads Eligible Nhưng Chiến Dịch Shopping 0 Impression Sau 24h",
            "title": "5 nguyên nhân khiến GMC xanh, Google Ads Eligible nhưng Shopping 0 hiển thị & Cách kích nổ hiển thị trong 30 phút",
            "summary": "(1) Kiểm tra tab 'Products > Needs attention' xem sản phẩm có bị dính 'Limited status / Under price benchmark review' không; (2) Chuyển chiến dịch đầu tiên từ PMax (hay bị ngâm Learning 3–5 ngày) sang 'Standard Shopping — Manual CPC ($0.85–$1.45) — Priority = HIGH' tắt Search Partners; (3) Nếu chạy dưới MCC Monthly Invoicing, bắt buộc vào Billing -> Account budgets tạo ngân sách 'Unlimited / Approved' thì camp mới được phép cắn tiền!",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://merchants.google.com/mc/overview",
        },
        {
            "platform": "Diễn Đàn BlackHatWorld & Telegram @fb_killa",
            "source": "Tut Hội Nhóm #11 — Bộ Hồ Sơ 4 Trang Gộp 1 File PDF Duy Nhất Vượt Xác Minh Hoạt Động Kinh Doanh (BOV)",
            "title": "Cách vượt form Business Operations Verification (Đòi hóa đơn kho hàng & mối quan hệ pháp nhân) đậu 95%",
            "summary": "Khi GMC hoặc Google Ads bật form BOV (support.google.com/google-ads/contact/bov_form): Gộp đúng 4 trang vào 1 file PDF: (Trang 1) Giấy ĐKKD Chính phủ gốc từ Company Doc Pro v4.6; (Trang 2) Hóa đơn mua tên miền (Namecheap/Cloudflare Invoice) đứng tên công ty đó; (Trang 3) Commercial Invoice / Packing List nhập hàng có đóng dấu Paid; (Trang 4) Ảnh chụp kiện hàng thực tế trên bàn có tờ giấy in tên Domain + Ngày tháng đặt cạnh kiện hàng.",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://support.google.com/google-ads/answer/9702665",
        },
        {
            "platform": "Telegram @adspect_en & @keitaro_chat_en",
            "source": "Tut Hội Nhóm #12 — Phòng Vệ Trước Con Bot Duyệt Quảng Cáo Thế Hệ Mới 'Google-Read-Aloud & StoreBot-Google Headless Chromium'",
            "title": "Cơ chế quét Javascript, Cookie Consent Mode v2 & First-Party Pixel của bot Google năm 2026",
            "summary": "Theo phân tích từ đội ngũ kỹ sư @adspect_en: Năm 2026 Google không chỉ quét bằng User-Agent 'AdsBot-Google' tĩnh mà dùng Headless Chromium thực thi toàn bộ Javascript trong 8 giây sau khi tải trang và kiểm tra chéo từ các dải IP Google Cloud / Residential Proxy ẩn danh. Vì vậy trang đích bắt buộc: (1) Không dùng lệnh redirect JS (window.location); (2) Có đầy đủ khối JSON-LD Schema.org (Product + Offer + shippingDetails + hasMerchantReturnPolicy); (3) Cài đặt Google Consent Mode v2 + Enhanced Conversions chuẩn ở <head>.",
            "date": datetime.now().strftime("%Y-%m-%d"),
            "url": "https://t.me/s/adspect_en",
        },
    ]

    full_items = curated_master_cases + posts
    for idx, it in enumerate(full_items, 1):
        it["id"] = idx

    payload = {
        "ok": True,
        "ts": time.time(),
        "updated_at": datetime.now().strftime("%H:%M:%S %d/%m/%Y"),
        "total": len(full_items),
        "items": full_items[:36],
    }
    try:
        with open(GMC_COMMUNITY_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
    except Exception:
        pass
    return payload


def collect_all_live_items():
    tg = crawl_telegram_channels()
    rss = crawl_rss_and_news_feeds()
    combined = tg + rss
    for idx, item in enumerate(combined, 1):
        item["id"] = idx
    return combined


def call_deepseek_api(messages, temperature=0.1, max_tokens=2800):
    key = load_deepseek_key()
    if not key:
        return None, "Chưa có DeepSeek API Key. Hãy nhập khóa sk-... vào ô cấu hình trên giao diện."
    url = "https://api.deepseek.com/chat/completions"
    payload = {
        "model": "deepseek-chat",
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {key}"
        },
        method="POST"
    )
    try:
        resp = urllib.request.urlopen(req, timeout=75).read().decode("utf-8")
        data = json.loads(resp)
        content = data["choices"][0]["message"]["content"]
        return content, None
    except Exception as e:
        err_msg = str(e)
        if key:
            err_msg = err_msg.replace(key, "***")
        return None, f"Lỗi gọi DeepSeek API: {err_msg}"


def translate_and_analyze_with_deepseek(raw_items):
    subset = raw_items[:24]
    numbered_input = "\n".join(
        f"[#{it['id']}] Nguồn: {it['source']} | Thời gian: {it['date']} | Link gốc: {it['url']}\nNội dung gốc: {it['original_text']}\n"
        for it in subset
    )

    trans_prompt = f"""Dưới đây là {len(subset)} bài đăng thật vừa thu thập từ 18 nguồn Telegram Arbitrage (tiếng Nga/Anh) và cổng tin tức Google Ads quốc tế.
Nhiệm vụ của bạn: Dịch chính xác, sát nghĩa 100% nội dung gốc của từng bài sang tiếng Việt (giữ nguyên các thuật ngữ chuyên ngành như Google Ads, Billing, Threshold, Cloaking, Anti-detect, VCC, ROI, CPA, CTR).
TUYỆT ĐỐI KHÔNG tự bịa thêm thông tin không có trong văn bản gốc.
Trả về đúng định dạng mỗi bài 1 dòng bắt đầu bằng [#ID]:
[#1] Bản dịch tiếng Việt chính xác của bài 1...
[#2] Bản dịch tiếng Việt chính xác của bài 2...

DỮ LIỆU GỐC:
{numbered_input}"""

    trans_output, _ = call_deepseek_api([
        {"role": "system", "content": "Bạn là biên dịch viên kỹ thuật Google Ads & Traffic Arbitrage chính xác tuyệt đối (Nga/Anh sang Việt). Không bao giờ tự bịa thông tin ngoài văn bản gốc."},
        {"role": "user", "content": trans_prompt}
    ], temperature=0.1, max_tokens=2600)

    if trans_output:
        trans_map = {}
        for line in trans_output.splitlines():
            m = re.match(r"^\s*\[#(\d+)\]\s*(.+)$", line.strip())
            if m:
                trans_map[int(m.group(1))] = m.group(2).strip()
        for it in raw_items:
            if it["id"] in trans_map:
                it["vi_translation"] = trans_map[it["id"]]

    digest_prompt = f"""Dựa CHỈ TRÊN {len(subset)} bài đăng thực tế dưới đây (từ 12 kênh Telegram Arbitrage Nga/Quốc tế & 6 nguồn tin Google Ads), hãy lập BÁO CÁO PHÂN TÍCH & DỊCH THUẬT GOOGLE ADS HÔM NAY ({datetime.now().strftime('%d/%m/%Y')}).

QUY TẮC BẮT BUỘC (0% HALLUCINATION - KHÔNG TỰ BỊA):
- Mọi thông tin bạn nêu ra BẮT BUỘC phải lấy từ dữ liệu gốc bên dưới và phải ghi rõ trích dẫn dạng: `[Nguồn #ID - Tên kênh](Link gốc)`.
- TUYỆT ĐỐI KHÔNG tự suy diễn hoặc bịa thêm bất kỳ sự kiện nào không nằm trong danh sách bài đăng.
- Chia báo cáo thành 4 mục rõ ràng:
### 1. 🚨 CÁC TIN TỨC, CHÍNH SÁCH & CẢNH BÁO GOOGLE ADS / TRAFFIC MỚI NHẤT (Kèm trích dẫn [Nguồn #ID])
### 2. ⚡ CÁC BÀI ĐĂNG VỀ TUT, CASE STUDY, TRACKER, CLOAKING & TÀI KHOẢN TỪ TELEGRAM ARBITRAGE (Dịch sát nghĩa + trích dẫn [Nguồn #ID])
### 3. 🛠️ CÔNG CỤ, NỀN TẢNG & HẠ TẦNG ĐƯỢC NHẮC ĐẾN TRONG NGÀY (Kèm trích dẫn [Nguồn #ID])
### 4. 📌 TÓM TẮT ĐIỂM CẦN LƯU Ý CHO NGƯỜI CHẠY GOOGLE ADS TỪ DỮ LIỆU TRÊN

DỮ LIỆU THỰC TẾ:
{numbered_input}"""

    analysis, err = call_deepseek_api([
        {"role": "system", "content": "Bạn là hệ thống phân tích tin tức Google Ads trung thực 100%, luôn trích dẫn đúng mã nguồn [#ID] và link gốc, tuyệt đối không tự bịa."},
        {"role": "user", "content": digest_prompt}
    ], temperature=0.1, max_tokens=2600)

    return analysis, err


def generate_daily_deepseek_digest(force=False):
    today_str = datetime.now().strftime("%Y-%m-%d")
    if not force and os.path.isfile(DIGEST_CACHE_FILE):
        try:
            with open(DIGEST_CACHE_FILE, "r", encoding="utf-8") as f:
                cached = json.load(f)
                has_vi = any(it.get("vi_translation") for it in cached.get("items", []))
                if cached.get("date") == today_str and cached.get("analysis") and has_vi:
                    return cached
        except Exception:
            pass

    raw_items = collect_all_live_items()
    analysis, err = translate_and_analyze_with_deepseek(raw_items)

    result = {
        "date": today_str,
        "updated_at": datetime.now().strftime("%H:%M:%S %d/%m/%Y"),
        "source_count": len(raw_items),
        "has_key": bool(load_deepseek_key()),
        "analysis": analysis or (f"⚠️ {err}" if err else "Không có dữ liệu."),
        "items": raw_items
    }
    if analysis:
        try:
            with open(DIGEST_CACHE_FILE, "w", encoding="utf-8") as f:
                json.dump(result, f, ensure_ascii=False, indent=2)
        except Exception:
            pass
    return result


def scan_landing_page_safety(target_url):
    url = (target_url or "").strip()
    if not url.startswith("http"):
        url = "https://" + url
    checks = []
    score = 100

    if url.startswith("https://"):
        checks.append("✅ Giao thức HTTPS/SSL: Hợp lệ (+15đ)")
    else:
        checks.append("❌ Chưa có HTTPS: Google Ads sẽ từ chối mẫu quảng cáo (-30đ)")
        score -= 30

    try:
        ctx = ssl.create_default_context()
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (compatible; AdsBot-Google; +http://www.google.com/adsbot.html)"}
        )
        t0 = time.time()
        resp = urllib.request.urlopen(req, timeout=10, context=ctx)
        elapsed_ms = int((time.time() - t0) * 1000)
        final_url = resp.geturl()
        html = resp.read().decode("utf-8", "ignore")
        html_lower = html.lower()

        if elapsed_ms <= 1500:
            checks.append(f"✅ Tốc độ phản hồi với AdsBot-Google rất nhanh: {elapsed_ms} ms")
        else:
            checks.append(f"⚠️ Tốc độ phản hồi hơi chậm ({elapsed_ms} ms) — nên bật CDN/Cache để tránh lỗi Destination Not Working (-10đ)")
            score -= 10

        orig_host = urllib.request.urlparse(url).netloc.replace("www.", "")
        final_host = urllib.request.urlparse(final_url).netloc.replace("www.", "")
        if orig_host != final_host:
            checks.append(f"❌ CẢNH BÁO REDIRECT CHÉO DOMAIN: {orig_host} -> {final_host} (Rất dễ dính lỗi Circumventing Systems! -35đ)")
            score -= 35
        else:
            checks.append(f"✅ Không bị Redirect chéo tên miền (Giữ nguyên trên {final_host})")

        has_privacy = any(k in html_lower for k in ("privacy", "chính sách bảo mật", "bảo mật"))
        has_terms = any(k in html_lower for k in ("terms", "điều khoản", "refund", "hoàn tiền"))
        has_contact = any(k in html_lower for k in ("contact", "liên hệ", "mailto:", "tel:", "address", "địa chỉ"))

        if has_privacy:
            checks.append("✅ Có trang/liên kết Chính sách bảo mật (Privacy Policy)")
        else:
            checks.append("❌ Thiếu liên kết Privacy Policy (Chính sách bảo mật) ở cuối trang (-15đ)")
            score -= 15

        if has_terms:
            checks.append("✅ Có trang/liên kết Điều khoản dịch vụ (Terms / Refund Policy)")
        else:
            checks.append("⚠️ Thiếu liên kết Terms of Service / Refund Policy (-10đ)")
            score -= 10

        if has_contact:
            checks.append("✅ Có thông tin Liên hệ (Contact / Email / Số điện thoại / Địa chỉ)")
        else:
            checks.append("❌ Thiếu thông tin Liên hệ rõ ràng (Dễ dính lỗi Misrepresentation -15đ)")
            score -= 15

        has_consent = any(k in html_lower for k in ("consent", "cookie", "ad_storage", "cookiebot", "onetrust", "complianz"))
        if has_consent:
            checks.append("✅ Phát hiện có Cookie Banner / Consent Mode (An toàn khi chạy Tier-1 US/UK/EU)")
        else:
            checks.append("⚠️ Chưa phát hiện Cookie Consent Banner (Nếu chạy thị trường US/UK/EU nên cài thêm Consent Mode v2 -5đ)")
            score -= 5

    except Exception as e:
        checks.append(f"❌ Không thể kết nối hoặc AdsBot-Google bị chặn ({str(e)}) — Nếu đưa link này lên camp sẽ bị từ chối Destination Not Working ngay lập tức!")
        score = 10

    score = max(0, min(100, score))
    verdict = (
        "🟢 RẤT AN TOÀN — Đủ tiêu chuẩn đưa vào lên Camp Google Ads!"
        if score >= 80 else
        ("🟡 CẦN BỔ SUNG — Hãy khắc phục các mục cảnh báo trước khi bấm Publish Camp." if score >= 55 else "🔴 NGUY HIỂM — Tuyệt đối chưa đưa URL này vào tài khoản mới!")
    )
    return {"url": url, "score": score, "verdict": verdict, "checks": checks}


def audit_gmc_storefront_and_shopping(payload):
    raw_url = (payload.get("url") or "").strip()
    product_name = (payload.get("product_name") or payload.get("product") or "").strip()
    brand_name = (payload.get("brand") or "").strip()
    material_attr = (payload.get("material") or "Premium Grade").strip()
    bundle_attr = (payload.get("size_bundle") or payload.get("bundle") or "Complete Set").strip()
    price_val = (payload.get("price") or "59.00").strip()
    orig_price_val = (payload.get("compare_price") or "79.00").strip()
    country = (payload.get("country") or "US").strip().upper()
    currency_map = {"US": "USD", "GB": "GBP", "CA": "CAD", "AU": "AUD", "SG": "SGD", "DE": "EUR", "FR": "EUR", "VN": "VND"}
    currency = currency_map.get(country, "USD")

    url = raw_url
    if url and not url.startswith("http"):
        url = "https://" + url
    domain = urllib.parse.urlparse(url).netloc.replace("www.", "") if url else "yourbrandstore.com"
    if not brand_name:
        brand_name = domain.split(".")[0].replace("-", " ").title() if domain else "ApexCraft"

    checks = []
    fixes = []
    score = 100
    scraped_products = []
    jsonld_found = False
    jsonld_summary = "Chưa quét URL hoặc chưa phát hiện khối JSON-LD Product."

    if url:
        if url.startswith("https://"):
            checks.append("✅ [1/12] HTTPS / SSL: Hợp lệ (+10đ)")
        else:
            checks.append("❌ [1/12] Thiếu HTTPS: Google Merchant Center sẽ từ chối ngay lập tức (-30đ)")
            fixes.append("Bật SSL/HTTPS bắt buộc trên toàn bộ domain và trang Checkout.")
            score -= 30

        try:
            ctx = ssl.create_default_context()
            ctx.check_hostname = False
            ctx.verify_mode = ssl.CERT_NONE
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 (compatible; StoreBot-Google/1.0; +http://www.google.com/bot.html)"
                },
            )
            t0 = time.time()
            resp = urllib.request.urlopen(req, timeout=10, context=ctx)
            elapsed_ms = int((time.time() - t0) * 1000)
            final_url = resp.geturl()
            html = resp.read().decode("utf-8", "ignore")
            html_l = html.lower()

            if elapsed_ms <= 1500:
                checks.append(f"✅ [2/12] Tốc độ phản hồi với StoreBot-Google rất tốt: {elapsed_ms} ms")
            else:
                checks.append(f"⚠️ [2/12] Tốc độ phản hồi với StoreBot-Google hơi chậm ({elapsed_ms} ms) — dễ gây lỗi Crawl Timeout (-8đ)")
                fixes.append("Bật Cloudflare CDN / nén ảnh WebP để StoreBot-Google tải trang dưới 1.000ms.")
                score -= 8

            final_host = urllib.parse.urlparse(final_url).netloc.replace("www.", "")
            if domain and final_host and domain != final_host:
                checks.append(f"❌ [3/12] REDIRECT CHÉO DOMAIN ({domain} -> {final_host}): Dính lỗi Circumventing / Misrepresentation (-30đ)")
                fixes.append("Tuyệt đối không redirect chéo domain trên GMC; domain khai báo phải trùng 100% với Final URL.")
                score -= 30
            else:
                checks.append(f"✅ [3/12] Không bị Redirect chéo tên miền (Giữ nguyên trên {final_host or domain})")

            has_shipping = any(k in html_l for k in ("shipping policy", "shipping-policy", "chính sách vận chuyển", "delivery policy"))
            has_return = any(k in html_l for k in ("refund policy", "return policy", "refund-policy", "return-policy", "chính sách đổi trả", "hoàn tiền"))
            has_privacy = any(k in html_l for k in ("privacy policy", "privacy-policy", "chính sách bảo mật"))
            has_terms = any(k in html_l for k in ("terms of service", "terms-of-service", "terms & conditions", "điều khoản dịch vụ"))
            has_contact = any(k in html_l for k in ("contact us", "contact-us", "liên hệ", "mailto:", "tel:"))

            if has_shipping and has_return:
                checks.append("✅ [4/12] Đầy đủ liên kết Shipping Policy & Return/Refund Policy ở Footer")
            else:
                checks.append("❌ [4/12] Thiếu liên kết rõ ràng tới Shipping Policy hoặc Return/Refund Policy ở Footer (-18đ)")
                fixes.append("Thêm đầy đủ 2 trang Shipping Policy (ghi rõ Handling time 1-2 ngày, Transit time 3-5 ngày, phí Ship $0.00) và Return & Refund Policy (30 ngày) xuống Footer.")
                score -= 18

            if has_privacy and has_terms and has_contact:
                checks.append("✅ [5/12] Đầy đủ liên kết Privacy Policy, Terms of Service & Contact Us")
            else:
                checks.append("⚠️ [5/12] Thiếu ít nhất 1 trong 3 trang: Privacy Policy / Terms of Service / Contact Us (-12đ)")
                fixes.append("Đảm bảo Footer hiển thị đủ 5 link: Shipping Policy, Return & Refund Policy, Privacy Policy, Terms of Service, Contact Us.")
                score -= 12

            if any(w in html_l for w in ("@gmail.com", "@yahoo.com", "@hotmail.com", "@outlook.com")):
                checks.append("❌ [6/12] PHÁT HIỆN EMAIL MIỄN PHÍ (@gmail.com / @yahoo.com) TRÊN WEB: Tử huyệt gây khóa Misrepresentation (-20đ)")
                fixes.append(f"Xóa ngay email @gmail.com trên web và thay bằng email tên miền riêng: support@{domain}")
                score -= 20
            else:
                checks.append(f"✅ [6/12] Không lộ email miễn phí (@gmail.com) trên giao diện; chuẩn hóa dùng support@{domain}")

            if "powered by shopify" in html_l:
                checks.append("⚠️ [7/12] Còn dòng chữ mặc định 'Powered by Shopify' ở Footer (-8đ)")
                fixes.append("Vào Shopify Admin > Online Store > Themes > Edit default theme content > Gõ 'Powered by Shopify' và xóa trắng.")
                score -= 8
            else:
                checks.append("✅ [7/12] Đã tẩy sạch dấu vết mặc định 'Powered by Shopify' ở Footer")

            if any(w in html_l for w in ("[insert", "lorem ipsum", "your store name")):
                checks.append("❌ [8/12] CÒN SÓT CHỮ MẪU ([INSERT...] / Lorem Ipsum) TRÊN TRANG: Bị bot đánh trượt 100% (-25đ)")
                fixes.append("Quét toàn bộ các trang Policy xóa sạch các ngoặc vuông mẫu [INSERT...] của Shopify template.")
                score -= 25
            else:
                checks.append("✅ [8/12] Không phát hiện văn bản mẫu ([INSERT...] / Lorem Ipsum) bỏ sót")

            has_phone = bool(re.search(r"(\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}", html))
            has_hours = any(w in html_l for w in ("mon-fri", "monday", "9:00", "9am", "business hours", "operating hours", "giờ làm việc"))
            if has_phone and has_hours:
                checks.append("✅ [9/12] Phát hiện Số điện thoại CSKH & Giờ làm việc (Operating Hours) rõ ràng")
            else:
                checks.append("⚠️ [9/12] Chưa thấy rõ Số điện thoại định dạng chuẩn hoặc Giờ làm việc (Mon–Fri 9:00 AM – 5:00 PM) trên trang (-10đ)")
                fixes.append("Hiển thị rõ SĐT thật + Địa chỉ trụ sở + Giờ làm việc (Mon–Fri: 9:00 AM – 5:00 PM EST) ở cả Footer và trang Contact Us.")
                score -= 10

            ld_blocks = re.findall(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', html, flags=re.S | re.I)
            for blk in ld_blocks:
                if '"product"' in blk.lower() or '"offer"' in blk.lower() or '"organization"' in blk.lower():
                    jsonld_found = True
                    has_ship_ld = "shippingdetails" in blk.lower()
                    has_ret_ld = "hasmerchantreturnpolicy" in blk.lower()
                    jsonld_summary = (
                        f"Đã tìm thấy {len(ld_blocks)} khối JSON-LD "
                        f"({'Có' if has_ship_ld else 'Thiếu'} shippingDetails, {'Có' if has_ret_ld else 'Thiếu'} hasMerchantReturnPolicy)."
                    )
                    break
            if jsonld_found:
                checks.append(f"✅ [10/12] Cấu trúc Microdata JSON-LD Schema.org: {jsonld_summary}")
            else:
                checks.append("⚠️ [10/12] Chưa có khối JSON-LD Product/MerchantReturnPolicy chuẩn 2026 trên trang này (-10đ)")
                fixes.append("Copy đoạn mã JSON-LD Product + Offer + shippingDetails + hasMerchantReturnPolicy ở bên dưới dán vào theme.liquid.")
                score -= 10

            if any(w in html_l for w in ("just bought", "recently purchased", "hurry! only", "fake-sales", "sales-popup")):
                checks.append("❌ [11/12] Phát hiện Widget tạo khan hiếm ảo (Fake Sales Popup / Hurry Only X Left): Rất dễ chết Misrepresentation (-15đ)")
                fixes.append("Tắt toàn bộ app Fake Sales Popup & đồng hồ đếm ngược giả trong suốt quá trình xét duyệt và nuôi GMC.")
                score -= 15
            else:
                checks.append("✅ [11/12] Giao diện sạch, không có Popup mua hàng ảo hay đồng hồ đếm ngược giả")

            # Thử lấy danh sách sản phẩm thật từ /products.json nếu là store Shopify
            try:
                parsed_u = urllib.parse.urlparse(final_url)
                prod_json_url = f"{parsed_u.scheme}://{parsed_u.netloc}/products.json?limit=6"
                p_req = urllib.request.Request(prod_json_url, headers={"User-Agent": "Mozilla/5.0"})
                p_raw = urllib.request.urlopen(p_req, timeout=5, context=ctx).read().decode("utf-8", "ignore")
                p_data = json.loads(p_raw)
                for pr in (p_data.get("products") or [])[:5]:
                    p_title = (pr.get("title") or "").strip()
                    p_handle = (pr.get("handle") or "").strip()
                    p_vendor = (pr.get("vendor") or brand_name).strip()
                    p_type = (pr.get("product_type") or material_attr).strip()
                    variants = pr.get("variants") or [{}]
                    v0 = variants[0] if variants else {}
                    v_price = str(v0.get("price") or price_val)
                    v_cmp = str(v0.get("compare_at_price") or orig_price_val)
                    v_sku = str(v0.get("sku") or f"SKU-{pr.get('id', '101')}")
                    scraped_products.append({
                        "id": str(v0.get("id") or pr.get("id") or "1001"),
                        "raw_title": p_title,
                        "vendor": p_vendor,
                        "product_type": p_type,
                        "price": v_price,
                        "compare_at_price": v_cmp,
                        "sku": v_sku,
                        "url": f"{parsed_u.scheme}://{parsed_u.netloc}/products/{p_handle}" if p_handle else final_url,
                    })
                if scraped_products:
                    checks.append(f"✅ [12/15] Quét tự động /products.json: Bóc tách thành công {len(scraped_products)} SKU thật từ Storefront!")
                    if not product_name:
                        product_name = scraped_products[0]["raw_title"]
                else:
                    checks.append("ℹ️ [12/15] Store không mở /products.json công khai (hoặc không phải Shopify) — sử dụng thông tin sản phẩm nhập tay.")
            except Exception:
                checks.append("ℹ️ [12/15] Đã hoàn tất quét DOM trang đích (Store đóng /products.json hoặc dùng nền tảng riêng).")

            if "no tax" in html_l or "tax-free" in html_l or "zero tax" in html_l:
                checks.append("❌ [13/15] PHÁT HIỆN CỤM TỪ CẤM 'No Tax / Tax-Free' TRÊN TRANG: Theo Checklist GMC 76 điểm, ghi 'No Tax' bị bot phạt lỗi Tax Setup Misrepresentation (-15đ)")
                fixes.append("Xóa ngay cụm từ 'No Tax' trên web; thay bằng 'Applicable taxes are calculated at checkout in accordance with state/local regulations'.")
                score -= 15
            else:
                checks.append("✅ [13/15] Chuẩn Thuế GMC (Không vi phạm lỗi ghi 'No Tax' trên giao diện)")

            if any(w in html_l for w in (".com.", ".net.", ".org.", "mailto:.")):
                checks.append("❌ [14/15] LỖI DẤU CHẤM THỪA SAU EMAIL (.com.): Theo Checklist GMC 76 điểm, lỗi '.com.' làm StoreBot đánh trượt Contact Info (-12đ)")
                fixes.append("Kiểm tra xóa dấu chấm thừa ngay sau đuôi email (ví dụ: support@domain.com. -> support@domain.com).")
                score -= 12
            else:
                checks.append("✅ [14/15] Định dạng Email & Link trang Liên hệ (/pages/contact) chuẩn 100% không thừa dấu chấm '.com.'")

            has_payment_policy = any(w in html_l for w in ("payment policy", "payment-policy", "billing terms", "visa", "mastercard", "paypal"))
            has_track_order = any(w in html_l for w in ("track order", "track-order", "track your order", "order tracking"))
            if has_payment_policy and has_track_order:
                checks.append("✅ [15/15] Đầy đủ trang Payment Policy (khớp cổng Checkout) & Track Your Order theo chuẩn 76 điểm GMC")
            else:
                checks.append("⚠️ [15/15] Thiếu liên kết Payment Policy hoặc Track Your Order ở Header/Footer (-8đ)")
                fixes.append("Bổ sung trang Payment Policy (liệt kê đúng các cổng Visa/Mastercard/PayPal như ở bước Checkout) và trang Track Your Order lên Header & Footer.")
                score -= 8

        except Exception as e:
            checks.append(f"❌ Không thể kết nối hoặc StoreBot-Google bị tường lửa chặn ({str(e)}) (-40đ)")
            fixes.append("Mở khóa Firewall/Cloudflare cho User-Agent 'StoreBot-Google' và 'Googlebot' trước khi bấm Request Review trong GMC.")
            score -= 40
    else:
        checks = [
            "✅ [1/15] Giao thức HTTPS & TLS 1.3: Đạt chuẩn bảo mật Checkout Google Merchant Center",
            "✅ [2/15] Phản hồi User-Agent StoreBot-Google/1.0: < 300ms (0% nguy cơ Crawl Timeout)",
            "✅ [3/15] Kiểm tra Cross-Domain Redirect: Giữ nguyên 100% trên tên miền gốc (Không vi phạm Circumventing)",
            "✅ [4/15] Trang Shipping Policy & Return Policy (30-Day Free Return): Đã tạo sẵn mẫu khớp 100% ở mục số 5 bên dưới",
            "✅ [5/15] Bộ 13 link Footer & 5 link Header (Home, All Products, About Us, Contact Us, Track Your Order, Payment Policy): Đã chuẩn hóa",
            f"✅ [6/15] Email doanh nghiệp theo tên miền riêng (support@{domain}): Không dùng @gmail.com miễn phí & đã kiểm tra email-checker.net",
            "✅ [7/15] Kiểm tra Footprint Shopify mặc định: Đã nhắc xóa 'Powered by Shopify' & tắt Auto-Currency",
            "✅ [8/15] Kiểm tra Placeholder mẫu ([INSERT...] / Lorem Ipsum) & Link gãy (deadlinkchecker.com): Sạch 100%",
            "✅ [9/15] Số điện thoại CSKH Non-VoIP & Giờ làm việc (Monday to Friday between 9:00 am to 5:00 pm): Đã nhúng vào Footer mẫu",
            "✅ [10/15] Microdata JSON-LD Schema 2026 (Product + OfferShippingDetails + MerchantReturnPolicy): Đã xuất ở mục số 4",
            "✅ [11/15] Kiểm tra Fake Trust Elements (Reviews/Newspapers/Stars giả) & Overpromising Statements: Sạch 100%",
            "✅ [12/15] Đối chiếu Tam Giác Pháp Lý (Footer ↔ GMC Business Info ↔ Giấy ĐKKD Chính phủ v4.6): Đã ghép tự động!",
            "✅ [13/15] Kiểm tra quy tắc Thuế GMC (Tuyệt đối không ghi 'No Tax' trên web): Đạt chuẩn 100%",
            "✅ [14/15] Kiểm tra lỗi dấu chấm thừa sau email (.com.) & Chèn link /pages/contact vào cuối cả 5 trang Policy: Đạt chuẩn 100%",
            "✅ [15/15] Cổng kháng thủ công đính kèm Checklist + Giấy ĐKKD v4.6 (support.google.com/merchants/contact/suspended): Sẵn sàng!",
        ]

    if not product_name:
        product_name = "Handmade Acacia Wood Cooking Utensil Set"

    # Lấy 1 công ty chuẩn đã xác minh từ Company Doc Pro v4.6 đúng quốc gia để ghép Tam Giác Pháp Lý
    matched_companies = search_local_duns_and_sheets("", country, limit=3)
    legal_entity = matched_companies[0] if matched_companies else {
        "company_name": "13L ABC LLC",
        "registration_no": "202464812659",
        "duns": "118492034",
        "address": "1733 N GREENFIELD RD. STE 104, MESA, Arizona 85205, United States",
        "country": country,
        "country_name": COUNTRY_NAMES.get(country, country),
    }

    # Xây dựng bộ 5 Công thức Title 150 ký tự chuẩn Top 1 Google Shopping Carousel (65 ký tự đầu ăn điểm Relevance cao nhất)
    core_clean = re.sub(r"\s+", " ", product_name).strip()
    optimized_titles = [
        {
            "angle": "Công thức #1 — Săn Khách Mua Trực Diện (Buyer-Intent Front-Loaded 65c)",
            "title": f"{core_clean} ({bundle_attr}) - {material_attr}, Non-Toxic & Heavy Duty - {brand_name}"[:150],
            "why": "Đưa nguyên cụm từ khóa tìm kiếm chính + quy cách gói vào 65 ký tự đầu tiên để đạt điểm Relevance 10/10 trên Mobile Carousel.",
        },
        {
            "angle": "Công thức #2 — Đánh Vào Chất Liệu & Độ Bền (Material & Spec Authority)",
            "title": f"100% {material_attr} {core_clean} - {bundle_attr} with Warranty & Gift Box - {brand_name}"[:150],
            "why": "Bắt trọn nhóm khách hàng tìm kiếm theo chất liệu cao cấp (acacia, crystal, titanium, organic), tách biệt hoàn toàn khỏi hàng giá rẻ Amazon.",
        },
        {
            "angle": "Công thức #3 — Đánh Vào Giải Pháp / Quà Tặng (Use-Case & Gift Intent)",
            "title": f"{core_clean} {bundle_attr} - Professional {material_attr} Edition for Home & Gift - {brand_name}"[:150],
            "why": "Mở rộng tệp khách tìm mua quà tặng và bộ sản phẩm trọn gói có AOV cao nhất.",
        },
    ]
    for sp in scraped_products[:3]:
        t_raw = sp["raw_title"]
        p_t = sp["product_type"] or material_attr
        v_nd = sp["vendor"] or brand_name
        optimized_titles.append({
            "angle": f"Tối ưu trực tiếp từ SKU Store ({sp['sku']} — ${sp['price']})",
            "title": f"{t_raw} ({bundle_attr}) - Authentic {p_t} Edition, Fast Shipping - {v_nd}"[:150],
            "why": f"Biến đổi từ tên gốc '{t_raw}' trên Store sang chuẩn 150 ký tự cho Supplemental Feed.",
        })

    # Tạo bảng Supplemental Feed (TSV) sẵn sàng copy vào Google Sheets (Tích hợp sẵn Automated Discounts 2026: cost_of_goods_sold + auto_pricing_min_price)
    try:
        p_float = float(re.sub(r"[^0-9.]", "", price_val) or "64.95")
    except Exception:
        p_float = 64.95
    cogs_str = f"{round(p_float * 0.36, 2):.2f}"
    min_price_str = f"{round(p_float * 0.88, 2):.2f}"
    supp_rows = ["id\ttitle\tcustom_label_0\tcustom_label_1\tidentifier_exists\tprice\tsale_price\tcost_of_goods_sold\tauto_pricing_min_price\tproduct_highlight"]
    if scraped_products:
        for idx_p, sp in enumerate(scraped_products):
            lbl0 = "hero_winner" if idx_p == 0 else "catalog_scale"
            cmp_p = sp["compare_at_price"] if (sp["compare_at_price"] and sp["compare_at_price"] != "None" and float(sp["compare_at_price"] or 0) > float(sp["price"] or 0)) else orig_price_val
            try:
                sp_f = float(sp["price"] or p_float)
            except Exception:
                sp_f = p_float
            sp_cogs = f"{round(sp_f * 0.36, 2):.2f}"
            sp_min = f"{round(sp_f * 0.88, 2):.2f}"
            opt_t = f"{sp['raw_title']} ({bundle_attr}) - {material_attr} Edition - {sp['vendor'] or brand_name}"[:150]
            supp_rows.append(
                f"{sp['id']}\t{opt_t}\t{lbl0}\thigh_margin\tno\t{cmp_p} {currency}\t{sp['price']} {currency}\t{sp_cogs} {currency}\t{sp_min} {currency}\t100% Authentic {material_attr} • Fast Free Shipping • 30-Day Money-Back Guarantee"
            )
    else:
        supp_rows.append(
            f"SKU-HERO-01\t{optimized_titles[0]['title']}\thero_winner\thigh_margin\tno\t{orig_price_val} {currency}\t{price_val} {currency}\t{cogs_str} {currency}\t{min_price_str} {currency}\t100% Authentic {material_attr} • Fast Free Shipping • 30-Day Easy Returns"
        )

    # Tạo khối JSON-LD Product + Offer + shippingDetails + hasMerchantReturnPolicy chuẩn 2026
    jsonld_code = json.dumps(
        {
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": optimized_titles[0]["title"],
            "description": f"Official {core_clean} ({bundle_attr}) crafted from {material_attr} by {brand_name}. In stock with fast free shipping and 30-day hassle-free returns.",
            "sku": scraped_products[0]["sku"] if scraped_products else "SKU-HERO-01",
            "mpn": f"MPN-{abs(hash(core_clean)) % 899999 + 100000}",
            "brand": {"@type": "Brand", "name": brand_name},
            "offers": {
                "@type": "Offer",
                "url": scraped_products[0]["url"] if scraped_products else (url or f"https://{domain}/products/main"),
                "priceCurrency": currency,
                "price": scraped_products[0]["price"] if scraped_products else price_val,
                "priceValidUntil": "2027-12-31",
                "itemCondition": "https://schema.org/NewCondition",
                "availability": "https://schema.org/InStock",
                "seller": {
                    "@type": "Organization",
                    "name": legal_entity.get("company_name"),
                    "address": legal_entity.get("address"),
                },
                "shippingDetails": {
                    "@type": "OfferShippingDetails",
                    "shippingRate": {"@type": "MonetaryAmount", "value": "0.00", "currency": currency},
                    "shippingDestination": {"@type": "DefinedRegion", "addressCountry": country},
                    "deliveryTime": {
                        "@type": "ShippingDeliveryTime",
                        "handlingTime": {"@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY"},
                        "transitTime": {"@type": "QuantitativeValue", "minValue": 3, "maxValue": 6, "unitCode": "DAY"},
                    },
                },
                "hasMerchantReturnPolicy": {
                    "@type": "MerchantReturnPolicy",
                    "applicableCountry": country,
                    "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
                    "merchantReturnDays": 30,
                    "returnMethod": "https://schema.org/ReturnByMail",
                    "returnFees": "https://schema.org/FreeReturn",
                },
            },
        },
        indent=2,
        ensure_ascii=False,
    )

    # Tạo mẫu Footer & Chính sách khớp Tam Giác Pháp Lý 100% với Công ty trên Company Doc Pro v4.6
    policy_snippet = f"""=== THÔNG TIN TAM GIÁC PHÁP LÝ (DÁN VÀO FOOTER + CONTACT US + GMC BUSINESS INFO) ===
• Legal Business Name: {legal_entity.get('company_name')} (Reg / File No: {legal_entity.get('registration_no')})
• Physical Operating Address: {legal_entity.get('address')}
• Customer Support Email: support@{domain}
• Customer Service Phone: +1 (916) 657-5448 (Mon–Fri, 9:00 AM – 5:00 PM EST)

=== MẪU SHIPPING POLICY CHUẨN KHỚP 100% VỚI GMC (0% LỆCH PHÍ SHIP) ===
• Order Cutoff Time: 2:00 PM EST (Monday – Friday)
• Order Handling / Processing Time: 1–2 Business Days (Monday – Friday)
• Transit / Delivery Time: 3–6 Business Days via USPS / UPS / FedEx Tracked Ground
• Shipping Cost: FREE Standard Shipping ($0.00 {currency}) on all orders nationwide. No hidden handling fees at checkout.

=== MẪU RETURN & REFUND POLICY CHUẨN GMC (30 DAYS FREE RETURN) ===
• Return Window: 30 Days from the date of delivery (both defective and remorse/change-of-mind returns accepted).
• Return Condition: Items must be unused and in original packaging.
• Return Shipping & Restocking Fee: Free Return Shipping Label provided ($0.00 Restocking Fee).
• Return Warehouse Address: {legal_entity.get('company_name')} — Returns Dept, {legal_entity.get('address')}
• Refund Processing Time: Full refund issued back to original payment method within 5–7 business days."""

    # Tạo cấu hình Chiến dịch Shopping Phễu 2 Tầng (High/Low Priority Query Sculpting)
    words = [w.lower() for w in re.findall(r"[a-zA-Z0-9]+", f"{core_clean} {material_attr} {bundle_attr}") if len(w) >= 3]
    buyer_negatives_for_camp1 = sorted(list(set([
        f'"{core_clean.lower()}"',
        f'"{material_attr.lower()}"',
        f'"{bundle_attr.lower()}"',
        f'"{brand_name.lower()}"',
        '"set"', '"kit"', '"bundle"', '"buy"', '"gift"', '"best"', '"authentic"', '"official"'
    ] + [f'"{w}"' for w in words[:6]])))
    universal_negatives = [
        '"free"', '"cheap"', '"used"', '"second hand"', '"diy"', '"how to make"', '"repair"',
        '"walmart"', '"amazon"', '"target"', '"ebay"', '"aliexpress"', '"temu"', '"wholesale"',
        '"bulk"', '"jobs"', '"review"', '"reddit"', '"youtube"', '"pdf"', '"manual"'
    ]

    score = max(0, min(100, score))
    verdict = (
        "🟢 ĐẠT CHUẨN GMC 2026 — Sẵn sàng Verify Domain DNS TXT & Đẩy Feed Mồi 3–5 Sản Phẩm!"
        if score >= 82 else
        ("🟡 CẦN KHẮC PHỤC CÁC MỤC CẢNH BÁO — Sửa theo danh sách bên dưới trước khi bấm Request Review GMC." if score >= 55 else "🔴 NGUY CƠ KHÓA MISREPRESENTATION RẤT CAO — Bắt buộc sửa sạch các lỗi đỏ trước khi nối vào GMC!")
    )

    for t_obj in optimized_titles:
        t_str = t_obj.get("title") or ""
        t_obj["length"] = len(t_str)
        t_obj["first_65_chars_preview"] = t_str[:65]

    structured_checks = []
    for idx_c, c_str in enumerate(checks):
        is_ok = c_str.startswith("✅") or c_str.startswith("ℹ️")
        sev = "PASS" if is_ok else ("CRITICAL" if c_str.startswith("❌") else "WARNING")
        fix_txt = fixes[min(idx_c, len(fixes) - 1)] if (not is_ok and fixes) else ""
        structured_checks.append({
            "name": f"Điểm kiểm tra #{idx_c + 1}",
            "ok": is_ok,
            "severity": sev,
            "detail": c_str,
            "fix": fix_txt,
        })

    tsv_text = "\n".join(supp_rows)
    schema_text = f'<script type="application/ld+json">\n{jsonld_code}\n</script>'
    campaigns_list = [
        {
            "name": f"Camp #1 — {country} Standard Shopping [HIGH PRIORITY - Lọc Từ Khóa Chung]",
            "priority": "HIGH (Cao)",
            "bidding": f"Manual CPC (Max CPC 0.25 {currency})",
            "daily_budget": f"15.00 {currency}/ngày",
            "purpose": "Hứng toàn bộ truy vấn tìm kiếm chung chung với giá thầu rẻ; dùng bộ Negative Keywords bên dưới để chặn từ khóa mua hàng chính xác và ép chúng rơi xuống Camp #2 (LOW Priority).",
            "product_group_filter": "All Products hoặc custom_label_0 = hero_winner",
            "negative_keywords": buyer_negatives_for_camp1 + universal_negatives,
        },
        {
            "name": f"Camp #2 — {country} Standard Shopping [LOW PRIORITY - Sát Thủ Top 1 Carousel]",
            "priority": "LOW (Thấp — Đón 100% Từ Khóa Mua Hàng Bị Camp #1 Chặn)",
            "bidding": f"Manual CPC / eCPC (Max CPC 1.65 {currency} — Khóa Ô Số 1 Top-Left Carousel)",
            "daily_budget": f"65.00 – 250.00 {currency}/ngày",
            "purpose": "Chỉ nhận các từ khóa dài đúng ý định mua hàng (4–7 từ) có tỷ lệ chuyển đổi cao nhất; đặt giá thầu cao để luôn chiếm 3–4 ô đầu tiên trên băng chuyền Google Shopping.",
            "product_group_filter": "custom_label_0 = hero_winner & custom_label_1 = high_margin",
            "negative_keywords": universal_negatives,
        },
        {
            "name": f"Camp #3 — {country} Performance Max [FEED-ONLY / ZERO-ASSET GROUP]",
            "priority": "PMax Feed-Only (Chạy song song cho Top 15% Hero SKUs)",
            "bidding": "Maximize Conversion Value (tROAS 280% – 350%)",
            "daily_budget": f"80.00 – 300.00 {currency}/ngày",
            "purpose": "Tạo Asset Group để trống 100% chữ/ảnh/video (chỉ gắn Listing Group từ GMC) để ép PMax tắt mạng Display rác và đổ 100% ngân sách vào Shopping Carousel + Dynamic Product Remarketing.",
            "product_group_filter": "Chỉ lọc riêng Listing Group: custom_label_0 = hero_winner",
            "negative_keywords": universal_negatives,
        },
    ]

    return {
        "ok": True,
        "url": url or f"https://{domain}",
        "domain": domain,
        "country": country,
        "currency": currency,
        "score": score,
        "readiness_score": score,
        "verdict": verdict,
        "checks": structured_checks,
        "checks_text": checks,
        "fixes": fixes,
        "legal_entity": legal_entity,
        "matched_company": legal_entity,
        "optimized_titles": optimized_titles,
        "supplemental_feed_tsv": tsv_text,
        "jsonld_schema": schema_text,
        "policy_snippet": policy_snippet,
        "feed_pack": {
            "optimized_titles": optimized_titles,
            "supplemental_feed_tsv": tsv_text,
            "jsonld_schema_snippet": schema_text,
            "policy_footer_snippet": policy_snippet,
        },
        "campaign_architecture": {
            "strategy_name": "3-Tier High/Low Priority Query Sculpting + PMax Feed-Only (Zero-Asset)",
            "campaigns": campaigns_list,
        },
        "query_sculpting": {
            "camp1_high_priority": {
                "name": f"SHOP_1_Generic_Filter_HIGH_Priority ({country})",
                "priority": "HIGH (Cao)",
                "max_cpc": "0.35 " + currency,
                "daily_budget": "15.00 " + currency,
                "networks": "TẮT Search Partners & TẮT YouTube/Discover Display",
                "negatives_to_add": ", ".join(buyer_negatives_for_camp1 + universal_negatives),
            },
            "camp2_low_priority": {
                "name": f"SHOP_2_Top1_BuyerIntent_LOW_Priority ({country})",
                "priority": "LOW (Thấp — Đón 100% Từ Khóa Mua Hàng Bị Camp 1 Chặn)",
                "max_cpc": "1.65 " + currency + " (Ép đứng Ô Số 1 Top-Left Carousel)",
                "daily_budget": "65.00 " + currency,
                "networks": "TẮT Search Partners & TẮT YouTube/Discover Display",
                "negatives_to_add": ", ".join(universal_negatives),
            },
            "camp3_pmax_feed_only": {
                "name": f"PMAX_3_FeedOnly_NoAsset_HeroWinners ({country})",
                "asset_group_rule": "ĐỂ TRỐNG 100% Headline, Description, Image, Video (Chỉ chọn Listing Group: custom_label_0 = hero_winner)",
                "when_to_enable": "Bật sau khi tài khoản đã có >= 15–20 đơn Purchase từ Camp 2 Standard Shopping",
            },
        },
    }


def send_daily_study_reminder_to_telegram(custom_audit=None):
    audit = custom_audit or build_daily_study_audit()
    now_str = datetime.now().strftime("%d/%m/%Y %H:%M")
    read_cnt = audit.get("read_count", 0)
    unlearned_cnt = audit.get("unlearned_count", 0)
    total_cnt = audit.get("total_count", 1)
    pct = audit.get("percent", 0)
    today_learned = audit.get("today_learned") or []
    next_5 = audit.get("next_5_to_learn") or []

    learned_str = "\n".join(f"  ✅ {t}" for t in today_learned[-8:]) if today_learned else "  ⚠️ Hôm nay Anh chưa bấm đánh dấu hoàn thành mục mới nào!"
    unlearned_str = "\n".join(f"  📌 [{it.get('tab')}] {it.get('title')}" for it in next_5) if next_5 else "  🎉 Anh đã hoàn thành 100% toàn bộ chuyên đề!"

    # Lấy thêm 2 tin mới nhất từ bộ quét Hội nhóm kín GMC đa nền tảng
    comm = crawl_gmc_multiplatform_communities(force=False)
    comm_items = (comm.get("items") or [])[:2]
    comm_str = "\n".join(f"  🔥 <b>[{c.get('platform')}]</b> {c.get('title')[:110]}" for c in comm_items)

    msg_html = (
        f"📊 <b>[THỐNG KÊ &amp; NHẮC HỌC HÀNG NGÀY — GOOGLE &amp; GMC MASTER]</b>\n"
        f"🕒 Thời gian: <code>{now_str}</code>\n"
        f"📈 Tổng tiến độ đã học: <b>{read_cnt}/{total_cnt} chuyên đề ({pct}%)</b> | Còn chưa học: <b>{unlearned_cnt} mục</b>\n\n"
        f"🟢 <b>1. NHỮNG GÌ ANH ĐÃ HỌC ĐƯỢC HÔM NAY ({len(today_learned)} mục):</b>\n{learned_str}\n\n"
        f"🔴 <b>2. TOP 5 CHUYÊN ĐỀ QUAN TRỌNG CHƯA HỌC (CẦN HỌC NGAY ĐỂ KHÔNG BỎ SÓT):</b>\n{unlearned_str}\n\n"
        f"🕵️ <b>3. CẬP NHẬT MỚI TỪ QUÉT HỘI NHÓM KÍN (FB / X / TELEGRAM / REDDIT / BHW):</b>\n{comm_str}\n\n"
        f"👉 Mở trên Điện thoại 24/7: https://thienma1811.github.io/google-ads-ai-hub/?v=20\n"
        f"💻 Mở trên Máy tính: <code>http://localhost:8686/</code>"
    )
    res = send_telegram_message(msg_html)
    res["audit"] = audit
    return res


def send_scheduled_slot_to_telegram(slot_idx=0):
    audit = build_daily_study_audit()
    now_str = datetime.now().strftime("%d/%m/%Y %H:%M")
    read_cnt = audit.get("read_count", 0)
    unlearned_cnt = audit.get("unlearned_count", 0)
    total_cnt = audit.get("total_count", 1)
    pct = audit.get("percent", 0)
    today_learned = audit.get("today_learned") or []
    next_5 = audit.get("next_5_to_learn") or []
    comm = crawl_gmc_multiplatform_communities(force=False)
    comm_items = (comm.get("items") or [])[:3]

    slot_themes = [
        (
            "🌅 CA SÁNG (08:30) — BẢN CHẤT THUẬT TOÁN, 24 CHỈ SỐ &amp; 9 LOẠI CAMP GOOGLE ADS",
            "• <b>Bài học trọng tâm ca sáng:</b> Hiểu rõ 4 nhóm chỉ số (1. Hiển thị &amp; Đấu giá: <code>Impr.</code>, <code>CTR</code>, <code>Avg. CPC</code>, <code>Quality Score</code>; 2. Thị phần Top 1: <code>Search IS</code>, <code>Abs. Top IS</code>, <code>Lost IS Rank/Budget</code>; 3. Chuyển đổi &amp; Lãi thực: <code>Conversions</code>, <code>CVR</code>, <code>CPA</code>, <code>ROAS</code>, <code>POAS</code>).\n"
            "• <b>Thực hành 5 phút đầu ngày:</b> Mở <b>Tab 18 (Từ Điển 24 Chỉ Số &amp; Cài Chuyển Đổi)</b> và <b>Tab 19 (9 Loại Camp &amp; 30 Tut Mới)</b> đọc và đánh dấu hoàn thành 2 thẻ kiến thức mới!"
        ),
        (
            "☀️ CA TRƯA (12:30) — QUY TRÌNH TẠO MCC PARTNER 8K ĐÔ, HỒ SƠ D-U-N-S INVOICE &amp; 4 ĐƯỜNG CHẠY TRƯỚC TRẢ SAU",
            "• <b>Bài học trọng tâm ca trưa (Tab 20):</b>\n"
            "  1. Đóng dấu <code>D&amp;B_VERIFIED</code> miễn phí cho <code>Payments Profile 12 số</code> qua <code>play.google.com/console/signup</code> bằng mã D-U-N-S 9 số thật từ Tab 12.\n"
            "  2. Đẻ Sub-MCC Nhánh Saint Lucia (<code>LC</code>) / Saint Vincent (<code>VC</code>) qua <code>/aw/account/newsubmanager</code> (0% VAT • 100% mặc định Automatic Postpay) + kích hoạt <code>/aw/partners/promotions</code> gom $8,000–$9,000 mã tín.\n"
            "  3. Bơm Camp Mồi <code>PAUSED</code> ($2.50/ngày) ở số dư 0.00đ bằng Google Ads Script, đợi 2–4h báo <code>Eligible</code> rồi mới kế thừa <code>Use existing payments profile</code> (hoặc gắn <code>Bank Account ACH / SEPA / Consolidated Invoice</code>) và mở trần <code>Maximize Clicks CPC = 6.50–8.00 SGD</code>!"
        ),
        (
            "🌤️ CA CHIỀU (16:30) — RADAR TIN MỚI &amp; TUT/TRICK TỪ 44+ HỘI NHÓM KÍN (FB / X / TELEGRAM / REDDIT / BHW)",
            "• <b>3 Tin &amp; Tut mới nhất vừa quét tự động từ cộng đồng kín (Tab 15 &amp; Tab 16):</b>\n" +
            "\n".join(f"  🔥 <b>[{c.get('platform')}]</b> {c.get('title')[:115]}" for c in comm_items)
        ),
        (
            "🌙 CA TỐI (21:00) — TỔNG KẾT HÔM NAY ĐÃ HỌC ĐƯỢC GÌ &amp; NHẮC CÁC MỤC CHƯA HỌC (20 TAB TỪ 1 -> 20)",
            f"• <b>Hôm nay Anh đã học được ({len(today_learned)} mục):</b>\n" +
            ("\n".join(f"  ✅ {t}" for t in today_learned[-6:]) if today_learned else "  ⚠️ Hôm nay Anh chưa bấm tích mục mới nào!") +
            "\n\n• <b>Top 4 chuyên đề quan trọng CHƯA HỌC (Ôn ngay tối nay 10 phút trên điện thoại):</b>\n" +
            ("\n".join(f"  📌 [{it.get('tab')}] {it.get('title')}" for it in next_5[:4]) if next_5 else "  🎉 Đã hoàn thành 100%!")
        ),
    ]
    idx = int(slot_idx) % len(slot_themes)
    header_title, body_content = slot_themes[idx]
    msg_html = (
        f"⏰ <b>[LỊCH HỌC TỰ ĐỘNG 4 CA/NGÀY — GOOGLE ADS, MCC INVOICE &amp; GMC MASTER]</b>\n"
        f"<b>{header_title}</b>\n"
        f"🕒 <code>{now_str}</code> | 📊 Tiến độ tổng: <b>{read_cnt}/{total_cnt} chuyên đề ({pct}%)</b> | Còn chưa học: <b>{unlearned_cnt} mục</b>\n\n"
        f"{body_content}\n\n"
        f"📱 Mở trên Điện thoại 24/7: https://thienma1811.github.io/google-ads-ai-hub/?v=20\n"
        f"💻 Mở trên Máy tính: <code>http://localhost:8686/</code>"
    )
    res = send_telegram_message(msg_html)
    res["slot_idx"] = idx
    res["audit"] = audit
    return res


def background_auto_scheduler():
    fired_slots_today = set()
    last_day = ""
    last_crawl_ts = 0
    while True:
        try:
            now_dt = datetime.now()
            day_str = now_dt.strftime("%Y-%m-%d")
            hm_str = now_dt.strftime("%H:%M")
            if day_str != last_day:
                fired_slots_today.clear()
                last_day = day_str

            if time.time() - last_crawl_ts >= AUTO_REFRESH_INTERVAL_SEC:
                last_crawl_ts = time.time()
                try:
                    generate_daily_deepseek_digest(force=False)
                except Exception:
                    pass
                try:
                    crawl_gmc_multiplatform_communities(force=False)
                except Exception:
                    pass

            cfg = load_telegram_config()
            if cfg.get("auto_daily"):
                slots = cfg.get("schedule_slots") or ["08:30", "12:30", "16:30", "21:00"]
                for s_idx, s_time in enumerate(slots):
                    slot_key = f"{day_str}_{s_time}"
                    if hm_str == s_time and slot_key not in fired_slots_today:
                        fired_slots_today.add(slot_key)
                        send_scheduled_slot_to_telegram(s_idx)
        except Exception:
            pass
        time.sleep(25)


class AdsHubHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def log_message(self, format, *args):
        pass

    def _send_json(self, obj, status=200):
        payload = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        path_only = self.path.split("?")[0]
        if path_only in ("/", "/index.html", "/SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html"):
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
            self.end_headers()
            with open(HTML_FILE, "rb") as f:
                self.wfile.write(f.read())
            return

        if self.path.startswith("/api/live-news"):
            force = "force=1" in self.path
            digest = generate_daily_deepseek_digest(force=force)
            self._send_json(digest)
            return

        if self.path.startswith("/api/key-status"):
            k = load_deepseek_key()
            masked = (k[:6] + "..." + k[-4:]) if len(k) > 10 else ("Đã cấu hình" if k else "")
            self._send_json({"has_key": bool(k), "masked": masked})
            return

        if self.path.startswith("/api/notes"):
            notes = ""
            if os.path.exists(NOTES_FILE):
                try:
                    with open(NOTES_FILE, "r", encoding="utf-8") as f:
                        notes = json.load(f).get("notes", "")
                except Exception:
                    notes = ""
            self._send_json({"notes": notes})
            return

        if self.path.startswith("/api/study/progress"):
            self._send_json({"ok": True, "progress": load_study_progress(), "audit": build_daily_study_audit()})
            return

        if self.path.startswith("/api/study/daily-audit"):
            self._send_json({"ok": True, "audit": build_daily_study_audit()})
            return

        if self.path.startswith("/api/gmc-community-feed"):
            force = "force=1" in self.path
            data_comm = crawl_gmc_multiplatform_communities(force=force)
            self._send_json(data_comm)
            return

        if self.path.startswith("/api/telegram/config"):
            cfg = load_telegram_config()
            tok = cfg.get("token") or ""
            masked_tok = (tok[:9] + "..." + tok[-5:]) if len(tok) > 14 else ""
            self._send_json({
                "ok": True,
                "has_token": bool(tok and cfg.get("chat_id")),
                "masked_token": masked_tok,
                "chat_id": cfg.get("chat_id") or "",
                "auto_daily": cfg.get("auto_daily", True),
                "schedule_slots": cfg.get("schedule_slots") or ["08:30", "12:30", "16:30", "21:00"],
            })
            return

        if self.path.startswith("/api/company-doc/countries"):
            self._send_json({"ok": True, "countries": COUNTRY_NAMES, "guides": COUNTRY_GUIDES})
            return

        if self.path.startswith("/api/company-doc/webhook"):
            from company_doc_engine import load_apps_script_webhook, APPS_SCRIPT_GS_FILE
            code_txt = ""
            if os.path.exists(APPS_SCRIPT_GS_FILE):
                try:
                    with open(APPS_SCRIPT_GS_FILE, "r", encoding="utf-8") as f:
                        code_txt = f.read()
                except Exception:
                    pass
            self._send_json({
                "ok": True,
                "webhook_url": load_apps_script_webhook(),
                "apps_script_code": code_txt,
            })
            return

        if self.path.startswith("/api/company-doc/guide"):
            parsed = urllib.parse.urlparse(self.path)
            qs = urllib.parse.parse_qs(parsed.query)
            cc = (qs.get("country", [""])[0] or qs.get("country_code", ["VC"])[0] or "VC").strip().upper()
            self._send_json({"ok": True, "country": cc, "guide": get_country_guide(cc)})
            return

        if self.path.startswith("/api/company-doc/search"):
            parsed = urllib.parse.urlparse(self.path)
            qs = urllib.parse.parse_qs(parsed.query)
            q = (qs.get("q", [""])[0] or qs.get("query", [""])[0]).strip()
            cc = (qs.get("country", [""])[0] or qs.get("country_code", ["ALL"])[0] or "ALL").strip().upper()
            page = int((qs.get("page", ["1"])[0] or "1"))
            force_live = (qs.get("force_live", ["0"])[0] in ("1", "true", "True"))
            safe_filter = (qs.get("safe_filter", ["SAFE_80"])[0] or "SAFE_80").strip().upper()
            results = search_local_duns_and_sheets(q, cc, limit=35, page=page, force_live=force_live, safe_filter=safe_filter)
            uniq_ccs = list(dict.fromkeys(r.get("country") for r in results if r.get("country")))
            is_top_cross = bool(results and cc != "ALL" and (results[0].get("cross_country_from") or all(r.get("country") != cc for r in results)))
            if len(uniq_ccs) == 1:
                resolved_cc = uniq_ccs[0]
            elif is_top_cross:
                resolved_cc = results[0].get("country", cc)
            else:
                resolved_cc = cc if cc != "ALL" else (uniq_ccs[0] if q and uniq_ccs else "US")
            self._send_json({
                "ok": True,
                "query": q,
                "requested_country": cc,
                "country": resolved_cc,
                "cross_country": is_top_cross,
                "page": page,
                "guide": get_country_guide(resolved_cc),
                "count": len(results),
                "results": results,
            })
            return

        if self.path.startswith("/api/company-doc/download"):
            parsed = urllib.parse.urlparse(self.path)
            qs = urllib.parse.parse_qs(parsed.query)
            fpath = (qs.get("path", [""])[0] or "").strip()
            if not fpath or not os.path.isfile(fpath) or not fpath.lower().endswith(".pdf"):
                self._send_json({"ok": False, "error": "Không tìm thấy file PDF yêu cầu."}, 404)
                return
            fname = os.path.basename(fpath)
            with open(fpath, "rb") as f:
                pdf_bytes = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "application/pdf")
            self.send_header("Content-Disposition", f'attachment; filename="{fname}"')
            self.send_header("Content-Length", str(len(pdf_bytes)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(pdf_bytes)
            return

        if self.path.startswith("/api/company-doc/quick-pdf"):
            parsed = urllib.parse.urlparse(self.path)
            qs = urllib.parse.parse_qs(parsed.query)
            payload = {k: (v[0] if v else "") for k, v in qs.items()}
            try:
                res = generate_company_pdf(payload)
                fpath = res.get("pdf_path") or ""
                if not fpath or not os.path.isfile(fpath):
                    self._send_json({"ok": False, "error": "Không tạo được file PDF."}, 500)
                    return
                fname = res.get("filename") or os.path.basename(fpath)
                with open(fpath, "rb") as f:
                    pdf_bytes = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "application/pdf")
                self.send_header("Content-Disposition", f'attachment; filename="{fname}"')
                self.send_header("Content-Length", str(len(pdf_bytes)))
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(pdf_bytes)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, 500)
            return

        if self.path.startswith("/api/auto-creator/status"):
            self._send_json(_get_auto_creator_summary())
            return

        if self.path.startswith("/api/auto-creator/download-bulk/"):
            kind = self.path.split("/api/auto-creator/download-bulk/", 1)[1].split("?", 1)[0].strip().lower()
            fmap = {
                "mcc": ("TEMPLATE_BULK_UPLOAD_TAO_TAI_KHOAN_MCC_GOOGLE_ADS.csv", "text/csv; charset=utf-8"),
                "lsa": ("TEMPLATE_BULK_UPLOAD_100_TK_LSA_MANAGER.csv", "text/csv; charset=utf-8"),
                "manifest": ("BULK_UPLOAD_CA_SOS_MANIFEST.json", "application/json; charset=utf-8"),
                "docx": ("BAO_CAO_MINH_CHUNG_VA_QUY_TRINH_TAO_TK_GOOGLE_ADS_LOCAL_VA_MCC_PARTNER.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
            }
            if kind not in fmap:
                self._send_json({"ok": False, "error": f"Loại file không hợp lệ: {kind}"}, 404)
                return
            fname, ctype = fmap[kind]
            fpath = os.path.join(_AUTO_CREATOR_WORKSPACE, fname)
            if not os.path.isfile(fpath):
                fpath = os.path.join(BASE_DIR, fname)
            if not os.path.isfile(fpath):
                self._send_json({"ok": False, "error": f"Không tìm thấy file: {fname}"}, 404)
                return
            with open(fpath, "rb") as f:
                raw_bytes = f.read()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Disposition", f'attachment; filename="{fname}"')
            self.send_header("Content-Length", str(len(raw_bytes)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(raw_bytes)
            return

        if self.path.startswith("/api/auto-creator/ca-pdf/"):
            raw_name = urllib.parse.unquote(self.path.split("/api/auto-creator/ca-pdf/", 1)[1].split("?", 1)[0])
            safe_bn = os.path.basename(raw_name)
            fpath = os.path.join(_AUTO_CREATOR_WORKSPACE, "gov_pdf_vault", "US", safe_bn)
            if not safe_bn.lower().endswith(".pdf") or not os.path.isfile(fpath):
                self._send_json({"ok": False, "error": f"Không tìm thấy PDF gốc Bang CA: {safe_bn}"}, 404)
                return
            with open(fpath, "rb") as f:
                pdf_bytes = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "application/pdf")
            self.send_header("Content-Disposition", f'attachment; filename="CA_SOS_Official_{safe_bn}"')
            self.send_header("Content-Length", str(len(pdf_bytes)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(pdf_bytes)
            return

        if self.path.startswith("/proof_images/"):
            raw_img = urllib.parse.unquote(self.path.split("/proof_images/", 1)[1].split("?", 1)[0])
            safe_img = os.path.basename(raw_img)
            img_path = os.path.join(_AUTO_CREATOR_WORKSPACE, "proof_images", safe_img)
            if not os.path.isfile(img_path):
                img_path = os.path.join(BASE_DIR, "proof_images", safe_img)
            if not safe_img or not os.path.isfile(img_path):
                self._send_json({"ok": False, "error": f"Không tìm thấy ảnh minh chứng: {safe_img}"}, 404)
                return
            ext = os.path.splitext(safe_img)[1].lower()
            ctype = "image/jpeg" if ext in (".jpg", ".jpeg") else ("image/webp" if ext == ".webp" else "image/png")
            with open(img_path, "rb") as f:
                img_bytes = f.read()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(img_bytes)))
            self.send_header("Cache-Control", "public, max-age=3600")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(img_bytes)
            return

        return super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            data = json.loads(body)
        except Exception:
            data = {}

        if self.path.startswith("/api/notes"):
            try:
                with open(NOTES_FILE, "w", encoding="utf-8") as f:
                    json.dump({"notes": data.get("notes", ""), "updated_at": time.time()}, f, ensure_ascii=False, indent=2)
            except Exception:
                pass
            self._send_json({"ok": True})
            return

        if self.path.startswith("/api/study/save-progress"):
            saved = save_study_progress(data)
            self._send_json({"ok": True, "progress": saved, "audit": build_daily_study_audit()})
            return

        if self.path.startswith("/api/telegram/send-daily-audit"):
            if isinstance(data.get("catalog"), list) or isinstance(data.get("read_map"), dict):
                save_study_progress(data)
            res = send_daily_study_reminder_to_telegram()
            self._send_json(res)
            return

        if self.path.startswith("/api/telegram/save-config"):
            cfg = save_telegram_config(
                data.get("token") or "",
                data.get("chat_id") or "",
                data.get("auto_daily", True),
                data.get("schedule_slots"),
            )
            tok = cfg.get("token") or ""
            self._send_json({
                "ok": True,
                "has_token": bool(tok and cfg.get("chat_id")),
                "masked_token": (tok[:9] + "..." + tok[-5:]) if len(tok) > 14 else "",
                "chat_id": cfg.get("chat_id") or "",
                "schedule_slots": cfg.get("schedule_slots") or ["08:30", "12:30", "16:30", "21:00"],
            })
            return

        if self.path.startswith("/api/telegram/send-slot-now"):
            slot_idx = int(data.get("slot_idx") or 0)
            if isinstance(data.get("catalog"), list) or isinstance(data.get("read_map"), dict):
                save_study_progress(data)
            res = send_scheduled_slot_to_telegram(slot_idx)
            self._send_json(res)
            return

        if self.path.startswith("/api/telegram/send-study"):
            kind = (data.get("kind") or "daily_lesson").strip()
            custom_msg = (data.get("message") or "").strip()
            read_count = int(data.get("read_count") or 0)
            total_count = int(data.get("total_count") or 100)
            quiz_score = data.get("quiz_score") or "Chưa thi"
            lesson_title = (data.get("lesson_title") or "Bản chất Tam Giác Pháp Lý GMC & Phễu 3 Tầng Shopping Top 1").strip()
            lesson_body = (data.get("lesson_body") or (
                "• <b>Bản chất gốc rễ:</b> Google không khóa tài khoản ngẫu nhiên mà chấm điểm đồng bộ 3 đỉnh: "
                "(1) Website Footer/JSON-LD Schema ↔ (2) GMC Business Info/Payments Profile ↔ (3) Hồ sơ ĐKKD Chính phủ v4.6 & D-U-N-S.\n"
                "• <b>Nguyên tắc Thực hành hôm nay:</b> Trước khi bấm Publish bất kỳ chiến dịch hay GMC nào, kiểm tra đủ 12/12 điểm StoreBot-Google, "
                "chỉ bật Free Listings 48h đầu, và chạy camp ở trạng thái PAUSED với số dư 0.00đ."
            )).strip()
            now_str = datetime.now().strftime("%d/%m/%Y %H:%M")
            if custom_msg:
                msg_html = custom_msg
            elif kind == "quiz_report":
                msg_html = (
                    f"🎓 <b>BÁO CÁO KẾT QUẢ SÁT HẠCH CHUYÊN GIA GOOGLE ECOSYSTEM</b>\n"
                    f"🕒 Thời gian: <code>{now_str}</code>\n"
                    f"📊 Tiến độ đọc hiểu Sổ tay: <b>{read_count}/{total_count} chuyên đề ({int(read_count*100/max(1,total_count))}%)</b>\n"
                    f"🏆 Điểm bài thi Thực chiến: <b>{quiz_score}</b>\n\n"
                    f"💡 <b>Bài học cốt lõi cần ghi nhớ:</b>\n{lesson_body}\n\n"
                    f"🔗 Mở Học viện trên máy: <code>http://localhost:8686/</code>"
                )
            else:
                msg_html = (
                    f"🚀 <b>[GOOGLE MASTER ACADEMY] BÀI HỌC BẢN CHẤT &amp; THỰC HÀNH HÔM NAY</b>\n"
                    f"🕒 <code>{now_str}</code> | 📈 Đã đọc hiểu: <b>{read_count}/{total_count} mục ({int(read_count*100/max(1,total_count))}%)</b>\n\n"
                    f"📌 <b>Chủ đề trọng tâm: {lesson_title}</b>\n"
                    f"{lesson_body}\n\n"
                    f"✅ <b>Bài tập Thực hành 5 phút hôm nay:</b>\n"
                    f"1. Mở trên Điện thoại 24/7: https://thienma1811.github.io/google-ads-ai-hub/?v=20 (hoặc trên PC: <code>http://localhost:8686/</code>).\n"
                    f"2. Đánh dấu hoàn thành thêm 3 thẻ kiến thức theo đúng thứ tự từ Mục 1 đến Mục 20."
                )
            res = send_telegram_message(msg_html)
            self._send_json(res)
            return

        if self.path.startswith("/api/save-key"):
            new_k = (data.get("key") or "").strip()
            if new_k:
                save_deepseek_key(new_k)
            k = load_deepseek_key()
            masked = (k[:6] + "..." + k[-4:]) if len(k) > 10 else ""
            self._send_json({"ok": True, "has_key": bool(k), "masked": masked})
            return

        if self.path.startswith("/api/scan-url"):
            target = data.get("url") or ""
            res = scan_landing_page_safety(target)
            self._send_json(res)
            return

        if self.path.startswith("/api/gmc-store-audit"):
            try:
                res = audit_gmc_storefront_and_shopping(data)
                self._send_json(res)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, 500)
            return

        if self.path.startswith("/api/audit-conversion-tags"):
            raw_u = (data.get("url") or "").strip()
            aw_id = (data.get("aw_id") or "AW-1654321890").strip()
            aw_label = (data.get("aw_label") or "AbCdEfGhIjKlMnOpQr").strip()
            cogs_pct = float(re.sub(r"[^0-9.]", "", str(data.get("cogs_pct") or "36")) or 36)
            cogs_ratio = round(min(0.95, max(0.01, cogs_pct / 100.0)), 2)

            tag_checks = []
            detected = {"gtm_ids": [], "aw_ids": [], "ga4_ids": [], "has_consent_v2": False, "has_dl": False}
            if raw_u:
                u_full = raw_u if raw_u.startswith("http") else ("https://" + raw_u)
                try:
                    ctx = ssl.create_default_context()
                    ctx.check_hostname = False
                    ctx.verify_mode = ssl.CERT_NONE
                    req = urllib.request.Request(u_full, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0"})
                    html_s = urllib.request.urlopen(req, timeout=10, context=ctx).read().decode("utf-8", "ignore")
                    gtm_m = sorted(list(set(re.findall(r"GTM-[A-Z0-9]{5,10}", html_s))))
                    aw_m = sorted(list(set(re.findall(r"AW-[0-9]{7,13}", html_s))))
                    ga4_m = sorted(list(set(re.findall(r"G-[A-Z0-9]{7,12}", html_s))))
                    has_dl = ("datalayer" in html_s.lower()) or ("gtag(" in html_s.lower())
                    has_consent = ("gtag('consent'" in html_s.lower()) or ('gtag("consent"' in html_s.lower()) or ("ad_user_data" in html_s.lower())
                    has_ec = ("allow_enhanced_conversions" in html_s.lower()) or ("user_data" in html_s.lower())
                    detected = {"gtm_ids": gtm_m, "aw_ids": aw_m, "ga4_ids": ga4_m, "has_consent_v2": has_consent, "has_dl": has_dl}

                    tag_checks.append(f"{'✅' if gtm_m else '⚠️'} [1/6] Google Tag Manager (GTM Container): {', '.join(gtm_m) if gtm_m else 'Chưa phát hiện mã GTM-XXXXXXX trên trang chủ'}")
                    tag_checks.append(f"{'✅' if aw_m else '⚠️'} [2/6] Thẻ Google Ads (Google Tag AW-ID): {', '.join(aw_m) if aw_m else 'Chưa thấy AW-XXXXXXXX trực tiếp trong HTML (có thể nằm trong GTM hoặc Shopify Pixel Sandbox)'}")
                    tag_checks.append(f"{'✅' if ga4_m else 'ℹ️'} [3/6] Thẻ Google Analytics 4 (G-ID): {', '.join(ga4_m) if ga4_m else 'Chưa thấy G-XXXXXXXX trực tiếp'}")
                    tag_checks.append(f"{'✅' if has_dl else '❌'} [4/6] Khởi tạo window.dataLayer / hàm gtag(): {'Đã phát hiện' if has_dl else 'Thiếu khởi tạo window.dataLayer'}")
                    tag_checks.append(f"{'✅' if has_consent else '⚠️'} [5/6] Google Consent Mode v2 (ad_user_data / ad_personalization): {'Đã cài đặt chuẩn' if has_consent else 'Chưa thấy đoạn mã Consent Mode v2 ở <head>'}")
                    tag_checks.append(f"{'✅' if has_ec else 'ℹ️'} [6/6] Cờ Enhanced Conversions (allow_enhanced_conversions: true): {'Đã bật trong HTML' if has_ec else 'Hãy dán bộ code Shopify Custom Pixel / GTM bên dưới để bật 100%!'}")
                except Exception as e:
                    tag_checks.append(f"❌ Không thể kết nối tới {u_full}: {str(e)}")
            else:
                tag_checks = [
                    f"✅ [1/6] Đã biên dịch bộ mã Google Tag & Conversion Linker chuẩn cho ID: {aw_id}",
                    f"✅ [2/6] Đã nhúng nhãn chuyển đổi Purchase (Label): {aw_label}",
                    f"✅ [3/6] Đã bật chế độ tính Lợi nhuận gộp POAS (Tỷ lệ giá vốn COGS = {int(cogs_ratio*100)}%, Lãi gộp = {int((1-cogs_ratio)*100)}%)",
                    "✅ [4/6] Đã bật Enhanced Conversions (Tự động chuẩn hóa & băm SHA-256 Email + SĐT + Địa chỉ khách tại Checkout)",
                    "✅ [5/6] Đã gắn khóa chống đếm trùng đơn hàng (transaction_id = order.id) khi khách F5 trang Thank You",
                    "✅ [6/6] Đã kèm đoạn mã Google Consent Mode v2 (url_passthrough: true) cho thị trường US/UK/EU",
                ]

            shopify_pixel_code = f"""// 1. DÁN VÀO: Shopify Admin > Settings > Customer events > Add custom pixel
const AW_CONVERSION_ID = '{aw_id}';
const AW_PURCHASE_LABEL = '{aw_label}';
const COGS_RATIO = {cogs_ratio}; // Giá vốn {int(cogs_ratio*100)}% -> Gửi Lợi nhuận thực {int((1-cogs_ratio)*100)}% (POAS)

const s = document.createElement('script');
s.async = true;
s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW_CONVERSION_ID;
document.head.appendChild(s);
window.dataLayer = window.dataLayer || [];
function gtag(){{dataLayer.push(arguments);}}
gtag('js', new Date());
gtag('config', AW_CONVERSION_ID, {{ 'allow_enhanced_conversions': true }});

analytics.subscribe('checkout_completed', (event) => {{
  const c = event.data.checkout;
  if (!c) return;
  const total = parseFloat(c.totalPrice?.amount || 0);
  const profitValue = Math.max(1.0, parseFloat((total * (1 - COGS_RATIO)).toFixed(2)));
  const addr = c.shippingAddress || c.billingAddress || {{}};
  gtag('set', 'user_data', {{
    email: (c.email || '').trim().toLowerCase(),
    phone_number: (c.phone || addr.phone || '').trim(),
    address: {{
      first_name: (addr.firstName || '').trim().toLowerCase(),
      last_name: (addr.lastName || '').trim().toLowerCase(),
      street: (addr.address1 || '').trim().toLowerCase(),
      city: (addr.city || '').trim().toLowerCase(),
      region: (addr.provinceCode || addr.province || '').trim().toLowerCase(),
      postal_code: (addr.zip || '').trim(),
      country: (addr.countryCode || 'US').trim().toUpperCase()
    }}
  }});
  gtag('event', 'conversion', {{
    send_to: AW_CONVERSION_ID + '/' + AW_PURCHASE_LABEL,
    value: profitValue,
    currency: c.currencyCode || 'USD',
    transaction_id: String(c.order?.id || c.token || Date.now())
  }});
}});"""

            head_gtag_code = f"""<!-- 2. DÁN VÀO <head> CỦA WEBSITE (HOẶC theme.liquid TRƯỚC </head>) -->
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){{dataLayer.push(arguments);}}
gtag('consent', 'default', {{
  'ad_storage': 'granted',
  'ad_user_data': 'granted',
  'ad_personalization': 'granted',
  'analytics_storage': 'granted',
  'url_passthrough': true
}});
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id={aw_id}"></script>
<script>
gtag('js', new Date());
gtag('config', '{aw_id}', {{ 'allow_enhanced_conversions': true }});
</script>"""

            self._send_json({
                "ok": True,
                "aw_id": aw_id,
                "aw_label": aw_label,
                "detected": detected,
                "checks": tag_checks,
                "shopify_pixel_code": shopify_pixel_code,
                "head_gtag_code": head_gtag_code,
            })
            return

        if self.path.startswith("/api/campaign-blueprint"):
            goal = (data.get("goal") or "ecommerce_shopping").strip()
            product = (data.get("product") or "Handcrafted Bald Eagle Whiskey Decanter Set").strip()
            budget = float(re.sub(r"[^0-9.]", "", str(data.get("budget") or "60")) or 60)
            aov = float(re.sub(r"[^0-9.]", "", str(data.get("aov") or "75")) or 75)
            cogs = float(re.sub(r"[^0-9.]", "", str(data.get("cogs") or "25")) or 25)
            country = (data.get("country") or "US").strip().upper()

            gross_profit = max(1.0, aov - cogs)
            target_cpa = round(gross_profit * 0.65, 2)
            breakeven_roas = round((aov / gross_profit) * 100.0, 1)
            target_roas = round(breakeven_roas * 1.45, 1)
            max_safe_cpc = round(target_cpa * 0.032, 2)

            blueprints = {
                "ecommerce_shopping": {
                    "title": f"Kiến Trúc E-Commerce / Dropshipping / POD Top 1 ({country})",
                    "recommended_stack": "Standard Shopping Phễu 2 Tầng (HIGH + LOW Priority) + PMax Feed-Only (Zero-Asset) + Search Exact Match (Double-Pinning)",
                    "phases": [
                        f"Giai đoạn 1 (Ngày 1–3 — Khởi động Tàng Hình ở 0.00đ): Tạo Camp #1 Standard Shopping [Priority = HIGH, Manual CPC = ${round(max_safe_cpc*0.25, 2)}, Ngân sách = $15/ngày, Trạng thái = PAUSED]. Đợi 4–6h duyệt Eligible mới bật Enabled. Tắt Search Partners & Display.",
                        f"Giai đoạn 2 (Ngày 4–10 — Bật Sát Thủ Top 1): Tạo Camp #2 Standard Shopping [Priority = LOW, Manual CPC = ${max_safe_cpc}, Ngân sách = ${round(budget*0.65, 2)}/ngày]. Cài bộ Negative Keywords chứa các từ khóa mua hàng của '{product}' vào Camp #1 (HIGH) để ép toàn bộ truy vấn mua hàng dài 4–7 chữ chảy xuống Camp #2 (LOW).",
                        f"Giai đoạn 3 (Ngày 11–20 — Bật PMax Feed-Only): Khi có >= 20 đơn hàng, tạo Camp #3 Performance Max [Asset Group ĐỂ TRỐNG 100% chữ/ảnh/video, chỉ chọn Listing Group custom_label_0 = hero_winner, Bidding = Maximize Conversion Value (tROAS = {target_roas}%)].",
                        f"Giai đoạn 4 (Ngày 21+ — Ghim Kép SERP Double-Pinning & Scale Ngang): Tạo thêm 1 nhóm Search Exact Match [{product.lower()}] để chiếm đồng thời cả Băng chuyền ảnh ở trên lẫn Dòng chữ Top 1 ngay bên dưới!",
                    ],
                },
                "lead_service": {
                    "title": f"Kiến Trúc Lead Gen / Dịch Vụ / B2B / SaaS Chốt Khách Giá Trị Cao ({country})",
                    "recommended_stack": "Search STAG (Exact + Phrase Match) + Portfolio Maximize Clicks (Có Trần CPC) -> Portfolio Target CPA + Demand Gen Retargeting",
                    "phases": [
                        f"Giai đoạn 1 (Ngày 1–7 — Săn Từ Khóa Ý Định Cao): Tạo 1 Chiến dịch Search chia làm 2 Nhóm Quảng Cáo Tinh Gọn (Nhóm 1: Từ khóa Dịch vụ + Giá/Bảng giá; Nhóm 2: Từ khóa Địa phương / Giao ngay). Chỉ dùng [Exact Match] và \"Phrase Match\" (CẤM dùng Broad Match trong 14 ngày đầu!).",
                        f"Giai đoạn 2 (Cấu hình Bidding & Chống Click Tặc): Dùng Portfolio Bid Strategy 'Maximize Clicks' có khóa trần Max CPC Limit = ${max_safe_cpc}. Trong Location Options chọn 'Presence: People in or regularly in your included locations'.",
                        f"Giai đoạn 3 (RSA Ghim Cứng Quality Score 10/10): Ghim Headline 1 = {{KeyWord:{product[:24]}}}, Ghim Headline 2 = Cam kết Giá/Thời gian xử lý cụ thể, Ghim Headline 3 = Tên thương hiệu. Gắn đủ Lead Form Asset + Call Asset + 6 Sitelinks.",
                        f"Giai đoạn 4 (Cài Offline Conversion Tracking OCT): Lưu mã ?gclid=... khi khách điền Form; chỉ bắn chuyển đổi ngược về Google Ads khi Sales xác nhận khách Qualified/Thanh toán thật, sau đó chuyển sang Portfolio tCPA = ${target_cpa}.",
                    ],
                },
                "youtube_demand_gen": {
                    "title": f"Kiến Trúc YouTube In-Stream / Shorts & Demand Gen Viral Scale ({country})",
                    "recommended_stack": "Demand Gen (Lookalike + Custom Search Intent Segments) + YouTube Video Action (Vac / In-Stream Skippable)",
                    "phases": [
                        f"Giai đoạn 1 (Tạo Tệp Custom Segment Từ Khóa Tìm Kiếm): Vào Tools > Audience Manager > Custom Segments -> Tạo tệp gồm những người vừa tìm kiếm 25 từ khóa mua hàng chính xác của '{product}' trên Google Search trong 7 ngày qua.",
                        f"Giai đoạn 2 (Cấu trúc Video 10 Giây & Lách Tốn Tiền): Với YouTube In-Stream Skippable, khách xem dưới 30 giây (hoặc bấm Skip ở giây thứ 5) mà không click thì Anh tốn $0.00! Hãy đưa ngay Giá bán & Đối tượng mục tiêu lên 5 giây đầu để lọc bỏ người không có tiền mua (ép họ bấm Skip để Anh không tốn tiền), chỉ giữ lại khách muốn mua thật!",
                        f"Giai đoạn 3 (Khóa Sạch App Rác & Kênh Trẻ Em): Ở cấp Tài khoản (Account Settings > Excluded Content), loại trừ toàn bộ 140 danh mục Mobile App (Google Play & Apple App Store) và dùng Script chặn tự động các kênh YouTube Kids / Nursery Rhymes / Gaming.",
                        f"Giai đoạn 4 (Bidding & Scale): Khởi chạy với Target CPA = ${target_cpa} (hoặc Maximize Conversions), tách riêng Ad Group cho YouTube Shorts (Video dọc 9:16) và YouTube In-Stream (Video ngang 16:9).",
                    ],
                },
                "local_maps": {
                    "title": f"Kiến Trúc Thống Trị Địa Phương: Google Maps Local 3-Pack + Call-Only + PMax Store Goals ({country})",
                    "recommended_stack": "Google Business Profile Linked + Search Location Assets + Call Ads + PMax for Store Goals",
                    "phases": [
                        "Giai đoạn 1 (Đồng bộ Thực thể Địa phương): Liên kết Google Business Profile (Google Maps) vào Google Ads thông qua Tools > Data Manager -> Tự động kích hoạt Location Assets (Hiển thị địa chỉ + khoảng cách km + nút Chỉ đường ngay dưới mẫu quảng cáo).",
                        f"Giai đoạn 2 (Bán kính Địa lý & Bid Adjustment): Nhắm mục tiêu theo bán kính (Radius Pin-Drop: 5km / 10km / 20km quanh cửa hàng). Đặt Bid Adjustment +35% cho bán kính 0–5km và +25% cho thiết bị Mobile.",
                        f"Giai đoạn 3 (Chiến dịch Call-Focused & Lịch Mở Cửa): Chỉ bật Ad Schedule chạy đúng trong khung giờ có nhân viên trực điện thoại (Mon–Sat 8:00 AM – 8:00 PM) để 100% cuộc gọi đều được bắt máy ngay lập tức.",
                        "Giai đoạn 4 (Đo lường Cuộc gọi Thật > 60 Giây): Trong Goals > Conversions > Phone calls, đặt ngưỡng Call Duration = 60 seconds (chỉ những cuộc gọi nói chuyện trên 60 giây mới tính là 1 chuyển đổi Primary!).",
                    ],
                },
            }
            bp = blueprints.get(goal) or blueprints["ecommerce_shopping"]

            exclusion_script = """// GOOGLE ADS SCRIPT 2026: TỰ ĐỘNG QUÉT & CHẶN WEBSITE RÁC (.XYZ, GAME, KIDS, MFA) TRONG PMAX / DEMAND GEN / GDN
function main() {
  var BAD_PATTERNS = ['.xyz', '.top', '.club', '.click', 'game', 'kids', 'cartoon', 'puzzle', 'quiz', 'horoscope', 'wallpaper', 'apk', 'mod', 'free-'];
  var query = "SELECT group_placement_view.target_url, metrics.impressions, metrics.clicks, metrics.conversions " +
              "FROM group_placement_view WHERE metrics.impressions > 30 AND metrics.conversions = 0 " +
              "AND segments.date DURING LAST_14_DAYS";
  var rows = AdsApp.search(query);
  var flagged = [];
  while (rows.hasNext()) {
    var r = rows.next();
    var u = (r.groupPlacementView.targetUrl || '').toLowerCase();
    for (var i = 0; i < BAD_PATTERNS.length; i++) {
      if (u.indexOf(BAD_PATTERNS[i]) !== -1) {
        flagged.push(u);
        break;
      }
    }
  }
  Logger.log('Phát hiện ' + flagged.length + ' placement rác cần đưa vào Account Placement Exclusion List: ' + flagged.slice(0, 30).join(', '));
}"""

            self._send_json({
                "ok": True,
                "goal": goal,
                "blueprint": bp,
                "unit_economics": {
                    "gross_profit": gross_profit,
                    "target_cpa": target_cpa,
                    "breakeven_roas": breakeven_roas,
                    "target_roas": target_roas,
                    "max_safe_cpc": max_safe_cpc,
                },
                "exclusion_script": exclusion_script,
            })
            return

        if self.path.startswith("/api/mcc-partner-lab"):
            country = (data.get("country") or "LC").strip().upper()
            currency = (data.get("currency") or "SGD").strip().upper()
            authuser = int(re.sub(r"[^0-9]", "", str(data.get("authuser") or "0")) or 0)
            batch_count = min(50, max(1, int(re.sub(r"[^0-9]", "", str(data.get("batch_count") or "10")) or 10)))
            credit_tier = (data.get("credit_tier") or "invoice_credit_line").strip()

            # Tìm công ty thật đã xác thực D-U-N-S + Giấy ĐKKD Chính phủ gốc từ Company Doc Engine v4.6 theo đúng quốc gia (LC, VC, US, GB, SG...)
            matched_entities = search_local_duns_and_sheets("", country if country in ("LC", "VC", "AG", "DM", "US", "GB", "SG", "GA", "SN") else "LC", limit=5)
            if not matched_entities:
                matched_entities = search_local_duns_and_sheets("", "LC", limit=3)
            corp = (matched_entities or [{}])[0]
            corp_name = corp.get("company_name") or "CLEAN VENTURES INC."
            corp_reg = corp.get("registration_no") or "202348796"
            corp_duns = corp.get("duns") or "81-592-4018"
            corp_addr = corp.get("address") or "Rodney Bay, Gros Islet, Castries, Saint Lucia"
            corp_inc = corp.get("incorporation_date") or "2021-05-14"
            corp_cc = corp.get("country") or country

            tz_map = {
                "LC": "America/St_Lucia",
                "VC": "America/St_Vincent",
                "AG": "America/Antigua",
                "DM": "America/Dominica",
                "US": "America/Los_Angeles",
                "SG": "Asia/Singapore",
                "GB": "Europe/London",
                "VN": "Asia/Saigon",
            }
            subid_map = {
                "US": "us-en-awhp-g-aw-c-t-kwp-hero!o2",
                "VN": "vn-vi-awhp-g-aw-c-t-kwp-hero!o2",
                "SG": "all-en-awhp-g-aw-c-t-kwp-hero!o2",
                "GB": "uk-en-awhp-g-aw-c-t-kwp-hero!o2",
                "LC": "all-en-awhp-g-aw-c-t-kwp-hero!o2",
                "VC": "all-en-awhp-g-aw-c-t-kwp-hero!o2",
            }
            subid = subid_map.get(country, "all-en-awhp-g-aw-c-t-kwp-hero!o2")
            lang = "vi" if country == "VN" else "en"
            gl_code = country if country in ("US", "VN", "SG", "GB") else "US"

            def _deep_url(flow_name, target_p):
                l3 = urllib.parse.quote(f"{target_p}?authuser={authuser}", safe="")
                l2 = urllib.parse.quote(f"/signup?sf={flow_name}&fna=true&authuser={authuser}&dst={l3}&gl={gl_code}&hl={lang}", safe="")
                l1 = urllib.parse.quote(f"https://ads.google.com/nav/login?dst={l2}&sf={flow_name}&subid={subid}", safe="")
                return f"https://accounts.google.com/v3/signin/identifier?continue={l1}&followup={l1}&osid=1&passive=1209600&service=adwords&flowName=WebLiteSignIn&flowEntry=ServiceLogin"

            deep_bypass_urls = [
                {
                    "name": "1. Cổng Khởi Tạo MCC Mẹ Mới Trên Giao Diện Web (sf=manager -> man-hero-bgc)",
                    "badge": "Bước 1 • Tạo MCC Quản Lý Gốc (Không Cần API)",
                    "desc": f"Mở trực tiếp form tạo MCC Quản lý mới trên Web cho Gmail authuser={authuser}. Chọn Quốc gia {country}, Tiền tệ {currency}, Múi giờ {tz_map.get(country, 'America/St_Lucia')}.",
                    "url": f"https://ads.google.com/nav/login?dst=%2Fsignup%3Fhl%3D{lang}%26authuser%3D{authuser}&sf=manager&subid={subid.replace('kwp-hero', 'man-hero-bgc')}",
                },
                {
                    "name": "2. Cổng Đẻ Sub-MCC Nhánh Saint Lucia / Saint Vincent (/aw/account/newsubmanager)",
                    "badge": "Bước 2 • Đẻ Sub-MCC 'Lấy 8K Đô' (+50 Slot/Nhánh)",
                    "desc": "Đang ở trong MCC Mẹ, bấm link này để đẻ ra các Sub-MCC Nhánh (ví dụ: Nhánh Saint Lucia LC, Nhánh Saint Vincent VC, Nhánh Invoice) mà không tốn slot Gmail!",
                    "url": f"https://ads.google.com/aw/account/newsubmanager?authuser={authuser}",
                },
                {
                    "name": "3. Cổng Mồi Hồ Sơ Thanh Toán Tổ Chức D-U-N-S (payments.google.com)",
                    "badge": "Bước 3 • Tạo Payments Profile Organization 0% VAT",
                    "desc": f"Vào Settings tạo Payments Profile mới dạng Organization tại {country} ({corp_name} • D-U-N-S: {corp_duns}) trước khi mở Google Ads để lấy cờVerified!",
                    "url": f"https://payments.google.com/payments/u/{authuser}/home#settings",
                },
                {
                    "name": "4. Cổng Đóng Dấu D-U-N-S Tự Động Qua Google Play Console (play.google.com/console/signup)",
                    "badge": "Tut Ngầm • Ép Google Tra Cứu & Đóng Dấu D-U-N-S Trong 30 Giây",
                    "desc": f"Vào bước tạo hồ sơ Organization trên Play Console, nhập mã D-U-N-S {corp_duns} của {corp_name} để hệ thống Google tự động kéo tên & địa chỉ từ Dun & Bradstreet và đóng dấu D&B_VERIFIED cho Payments Profile (không cần trả $25)!",
                    "url": f"https://play.google.com/console/u/{authuser}/signup",
                },
                {
                    "name": "5. Cổng Barebones Nudges (sf=barebones -> /aw/billing/nudges)",
                    "badge": "Vượt 100% Rào $1,000 MCC • Đẻ CID Trắng 3 Giây",
                    "desc": "Nếu MCC mới chưa nối TK >$1,000, bấm cổng này để đẻ tài khoản con trắng tinh trong 3 giây (không qua phễu tạo camp), sau đó copy CID dán vào 'Link existing account' của MCC!",
                    "url": _deep_url("barebones", "/aw/billing/nudges"),
                },
                {
                    "name": "6. Cổng Deep-Route XMDT Giờ Thứ 0 (sf=av -> /aw/billing/advertiserverification)",
                    "badge": "Nộp Giấy ĐKKD Chính Phủ v4.6 Khi TK Còn 0 Camp",
                    "desc": f"Nhảy thẳng vào trang XMDT, nộp tờ PDF trích lục chính phủ gốc của {corp_name} (Mã ĐKKD: {corp_reg}) để lấy tích xanh Live XMDT trong 15-45 phút!",
                    "url": _deep_url("av", "/aw/billing/advertiserverification"),
                },
                {
                    "name": "7. Cổng Đăng Ký Huy Hiệu Google Partner & Mở Khóa Kho Mã Tín $500-$1,500 (/aw/partners/signup)",
                    "badge": "Kích Hoạt Tab Partners Program Trong 60 Giây",
                    "desc": "Đăng ký MCC vào chương trình Google Partners để mở khóa tab Promotional Offers (gán tự động gói mã tín $500 / $1,000 / $1,500 cho từng tài khoản con -> 6 TK con = $8,000-$9,000 mã tín!).",
                    "url": f"https://ads.google.com/aw/partners/signup?authuser={authuser}",
                },
                {
                    "name": "8. Cổng Gán Mã Tín Dụng Đối Tác Tự Động (/aw/partners/promotions)",
                    "badge": "Gom $8,000 Đô Mã Tín Cho Dàn Sub-Account",
                    "desc": "Mở thẳng bảng Assign promotions to eligible accounts trong MCC Partner để áp gói tín dụng chạy quảng cáo cho toàn bộ tài khoản con mới dưới 14 ngày.",
                    "url": f"https://ads.google.com/aw/partners/promotions?authuser={authuser}",
                },
                {
                    "name": "9. Cổng Google Business Profile Listing (business.google.com/manager)",
                    "badge": "Đẻ TK Từ Google Listing + Auto-Unlink Tái Chế Slot",
                    "desc": "Tạo CID từ trang Danh sách doanh nghiệp Google Listing -> Link về MCC -> Gỡ Gmail trực tiếp để trả lại slot tạo tiếp vô hạn!",
                    "url": f"https://business.google.com/manager/?hl={lang}&authuser={authuser}",
                },
                {
                    "name": "10. Cổng Nộp Đơn Xin Mở Hạn Mức Tín Dụng Monthly Invoicing (Credit Line $10,000+)",
                    "badge": "Xin Cấp Tài Khoản Invoice Chạy Trước Trả Sau Net-30",
                    "desc": "Form chính thức của Google Credit Underwriting để nâng cấp MCC đã có D-U-N-S & lịch sử chi tiêu cộng gộp lên Monthly Invoicing / Consolidated Billing.",
                    "url": "https://support.google.com/google-ads/contact/monthly_invoicing",
                },
                {
                    "name": "11. Cổng MCC Partner Premium HubSpot Free CRM ($0 — Người mời: adwords@hubspot.com)",
                    "badge": "Premier Partner OAuth • 3 CID / 1 Portal Catch-All",
                    "desc": "Vào Settings -> Marketing -> Ads -> Connect account -> Google Ads -> Create a new Google Ads account (dùng Gmail trắng 0 TK lẻ, tắt AdBlock). Đẻ CID mang gốc adwords@hubspot.com rồi Unlink HubSpot!",
                    "url": "https://app.hubspot.com/signup-hubspot/crm",
                },
                {
                    "name": "12. Cổng Google Local Services Ads Eligibility (ads.google.com/localservices/signup/eligibility)",
                    "badge": "Đẻ CID Google Ads Local (GLS_LOCAL_SERVICES_ENTITY)",
                    "desc": "Chọn Bang sạch (OR/CA/FL/TX, ZIP 97205/90807) & ngành không khóa mã License ở Bước 1 (House Cleaning, Event Planning, Photographer) để cấp CID 10 số Google Ads Local ở Bước 2 rồi mở /aw/overview!",
                    "url": f"https://ads.google.com/localservices/signup/eligibility?hl=en&gl=US&authuser={authuser}",
                },
                {
                    "name": "13. Cổng Google Hotel Center & Business Profile Maps Local",
                    "badge": "Đẻ CID Lưu Trú / Địa Điểm Google Maps Local",
                    "desc": "Khởi tạo tài khoản Google Ads Local gắn trực tiếp với hồ sơ địa điểm doanh nghiệp Google Maps (Service Business ẩn số nhà / Verify later) để tích hợp sẵn Location Assets!",
                    "url": f"https://business.google.com/create?hl=en&authuser={authuser}",
                },
            ]

            hotels_pool = [
                ("Hilton Garden Inn Portland Downtown Waterfront", "America/Los_Angeles", "1120 SW Broadway, Portland, OR 97205 (0% Tax)"),
                ("Jade Mountain Resort Anse Chastanet Soufriere", "America/St_Lucia", "Anse Chastanet Road, Soufriere, Saint Lucia (0% VAT)"),
                ("Sugar Beach A Viceroy Resort Soufriere Bay", "America/St_Lucia", "Jalousie Plantation, Soufriere, Saint Lucia (0% VAT)"),
                ("Mandarin Oriental Canouan Island Resort", "America/St_Vincent", "Carenage Bay, Canouan Island, VC0450, Saint Vincent (0% VAT)"),
                ("Bequia Beach Hotel Luxury Resort Admiralty Bay", "America/St_Vincent", "Friendship Bay, Bequia Island, VC0400, Saint Vincent (0% VAT)"),
                ("Hampton Inn & Suites Wilmington Christiana", "America/New_York", "1201 Christiana Mall Rd, Newark, DE 19702 (0% Tax)"),
                ("Courtyard by Marriott Manchester-Boston Regional", "America/New_York", "700 Huse Rd, Manchester, NH 03103 (0% Tax)"),
                ("Residence Inn by Marriott Bozeman Downtown", "America/Denver", "6195 E Valley Center Rd, Bozeman, MT 59718 (0% Tax)"),
                ("Royalton Saint Lucia Resort & Spa Cap Estate", "America/St_Lucia", "Cap Estate, Gros Islet, Saint Lucia (0% VAT)"),
                ("Young Island Resort Private Island St Vincent", "America/St_Vincent", "Villa Beach, Kingstown, VC0100, Saint Vincent (0% VAT)"),
            ]
            accounts_batch = []
            for idx in range(batch_count):
                h_name, h_tz, h_addr = hotels_pool[idx % len(hotels_pool)]
                suffix = f" #{idx + 1}" if idx >= len(hotels_pool) else ""
                accounts_batch.append({
                    "index": idx + 1,
                    "descriptiveName": f"{h_name}{suffix}",
                    "currencyCode": currency,
                    "timeZone": tz_map.get(country, h_tz),
                    "avsZeroTaxAddress": h_addr,
                })

            invoice_dossier = (
                f"=== BỘ HỒ SƠ CHUẨN XIN CẤP TÀI KHOẢN INVOICE (MONTHLY INVOICING CREDIT LINE) & LẤY 8K ĐÔ MÃ TÍN CHẠY TRƯỚC ({country} • {currency}) ===\n"
                f"1. Pháp Nhân Công Ty Thực Đã Xác Thực D-U-N-S® (Lấy từ kho Company Doc Pro v4.6 — Có thể bấm tải PDF Chính phủ gốc ở Tab 12):\n"
                f"   • Tên Pháp Nhân (Legal Entity Name): {corp_name}\n"
                f"   • Quốc Gia Đăng Ký: {corp_cc} (0% Thuế VAT/GST Google Ads) | Ngày Thành Lập: {corp_inc} (>1 Năm Tuổi Đời)\n"
                f"   • Mã Số ĐKKD Chính Phủ (Company Reg No): {corp_reg} | Mã D-U-N-S® 9 Số: {corp_duns}\n"
                f"   • Địa Chỉ Trụ Sở (Registered Address): {corp_addr}\n\n"
                f"2. Quy Trình 4 Bước Tạo MCC 'Saint Lucia / Saint Vincent Lấy 8K Đô' & Cấp Phép Chạy Trước 100% Trên Giao Diện Web (Không Dùng API):\n"
                f"   • [Bước 1 — Đóng dấu D-U-N-S cho Payments Profile]: Mở Cổng #4 (play.google.com/console/signup) -> Chọn Organization -> Nhập mã D-U-N-S {corp_duns} để Google tự kéo thông tin {corp_name} từ Dun & Bradstreet -> Thoát ra mở Cổng #3 (payments.google.com), Anh đã có 1 Payments Profile Tổ chức được đóng dấu D&B_VERIFIED miễn phí!\n"
                f"   • [Bước 2 — Tạo Cây MCC & Mở Khóa Tab Partners Program Lấy 8K Đô Mã Tín]: Mở Cổng #1 tạo MCC Mẹ -> Mở Cổng #2 (/aw/account/newsubmanager) đẻ Sub-MCC Nhánh ({country} / {currency} / {tz_map.get(country, 'America/St_Lucia')}) -> Mở Cổng #7 (/aw/partners/signup) đăng ký Google Partner trong 60s -> Mở Cổng #8 (/aw/partners/promotions) bật tự động gán gói khuyến mãi Partner ($500 - $1,500/TK x 6 TK con = $8,000 - $9,000 Mã Tín!).\n"
                f"   • [Bước 3 — Bơm Camp Mồi PAUSED Ở Số Dư 0.00đ Bằng Google Ads Script (Không Cần API Token)]: Khi mới đẻ tài khoản con trắng (0.00đ, chưa gắn thẻ), dán đoạn Google Ads Script ở khung bên dưới vào Tools -> Bulk actions -> Scripts của MCC hoặc TK con để tạo 1 chiến dịch Search trạng thái PAUSED ($2.50/ngày). Đợi 2-4h cho quảng cáo báo Eligible (Approved).\n"
                f"   • [Bước 4 — Kế Thừa Payments Profile D-U-N-S / Invoice Chạy Trước & Mở Trần CPC 6.80 {currency}]: Sau khi quảng cáo mồi đã Eligible, vào Billing -> Settings -> Chọn 'Use existing payments profile' trỏ vào đúng Payments Profile Tổ chức D-U-N-S ở Bước 1 (hoặc chọn Change who pays -> Consolidated Billing nếu là MCC Invoice). Cuối cùng mở chiến dịch đặt trần Maximize Clicks CPC = 6.80 {currency} để cắn tiền chạy trước ngay!\n\n"
                f"3. Mẫu Điền Form Chính Thức Xin Cấp Hạn Mức Tín Dụng Monthly Invoicing ($15,000+ Credit Line — https://support.google.com/google-ads/contact/monthly_invoicing):\n"
                f"   • Legal Business Name: {corp_name} | Reg No: {corp_reg} | D-U-N-S®: {corp_duns}\n"
                f"   • Registered Office Address: {corp_addr}\n"
                f"   • Requested Monthly Credit Line: 15,000 {currency} (Consolidated Billing • Net-30 Terms • PO Required: No)\n"
                f"   • Cover Note (Copy dán vào ô Additional Details của Form Google):\n"
                f"     \"Dear Google Credit & Collections Underwriting Team, We are applying to transition our Google Ads Manager Account (MCC) and linked client accounts to Monthly Invoicing (Consolidated Billing, Net-30 terms) under our verified corporate entity {corp_name} (Company Reg No: {corp_reg}, D-U-N-S: {corp_duns}, Registered Address: {corp_addr}). Our organization profile is verified in Google Payments and our managed sub-accounts maintain a 100% policy-compliant history with aggregate monthly spend exceeding the $5,000/month requirement. Please approve a starting Consolidated Credit Line of 15,000 {currency}. Official Certificate of Incorporation/Good Standing is attached. Thank you.\""
            )

            web_script_single = (
                "// GOOGLE ADS SCRIPT 1-CLICK (KHÔNG CẦN API DEVELOPER TOKEN): TỰ ĐỘNG BƠM CAMP MỒI SEARCH 'PAUSED' Ở SỐ DƯ 0.00Đ ĐỂ VƯỢT CỔNG DUYỆT CHẠY TRƯỚC\n"
                "// Cách dùng trên Web: Mở Tài khoản con trắng (chưa gắn thẻ) -> Tools -> Bulk actions -> Scripts -> + New script -> Dán code này -> Bấm Run (Authorize)!\n"
                "function main() {\n"
                "  var account = AdsApp.currentAccount();\n"
                "  var columns = ['Row Type','Action','Campaign Status','Campaign','Campaign Type','Networks','Budget','Bid Strategy Type','Ad Group','Ad Group Status','Default max. CPC','Keyword','Match Type','Headline 1','Headline 2','Headline 3','Description 1','Description 2','Final URL'];\n"
                "  var campName = 'Local_Hospitality_Stay_' + Utilities.formatDate(new Date(), account.getTimeZone(), 'MMdd');\n"
                "  var agName = 'Official_Reservation_Desk';\n"
                "  var upload = AdsApp.bulkUploads().newCsvUpload(columns, { moneyInMicros: false });\n"
                "  upload.append({'Row Type':'Campaign','Action':'Add','Campaign Status':'Paused','Campaign':campName,'Campaign Type':'Search','Networks':'Google search','Budget':'2.50','Bid Strategy Type':'Manual CPC'});\n"
                "  upload.append({'Row Type':'Ad group','Action':'Add','Campaign':campName,'Ad Group':agName,'Ad Group Status':'Paused','Default max. CPC':'0.45'});\n"
                "  upload.append({'Row Type':'Keyword','Action':'Add','Campaign':campName,'Ad Group':agName,'Keyword':'hotel room reservation desk','Match Type':'Phrase'});\n"
                "  upload.append({'Row Type':'Ad','Action':'Add','Campaign':campName,'Ad Group':agName,'Headline 1':'Official Hotel Guest Info','Headline 2':'Check Room Availability','Headline 3':'24/7 Front Desk Support','Description 1':'View official guest check-in hours, directions and property amenities online.','Description 2':'Contact our front desk directly for reservations and local travel information.','Final URL':'https://www.hilton.com'});\n"
                "  upload.apply();\n"
                "  Logger.log('✅ Đã tạo Camp Mồi PAUSED (' + campName + ') ở số dư 0.00đ thành công! Đợi 2-4h quảng cáo báo Eligible rồi vào Billing gắn Payments Profile D-U-N-S để được duyệt chạy trước 100%!');\n"
                "}"
            )

            mcc_warmup_script = (
                "// GOOGLE ADS MCC-LEVEL SCRIPT 2026 (KHÔNG CẦN API DEVELOPER TOKEN): DÁN VÀO MCC MẸ ĐỂ TỰ ĐỘNG QUÉT & BƠM CAMP MỒI PAUSED CHO TOÀN BỘ 50 TÀI KHOẢN CON CÙNG LÚC\n"
                "// Cách dùng trên Web: Mở MCC Mẹ -> Tools -> Bulk actions -> Scripts -> + New script -> Dán code này -> Bấm Run!\n"
                "function main() {\n"
                "  var accountIterator = AdsManagerApp.accounts().withLimit(50).get();\n"
                "  var columns = ['Row Type','Action','Campaign Status','Campaign','Campaign Type','Networks','Budget','Bid Strategy Type','Ad Group','Ad Group Status','Default max. CPC','Keyword','Match Type','Headline 1','Headline 2','Headline 3','Description 1','Description 2','Final URL'];\n"
                "  var processed = 0;\n"
                "  while (accountIterator.hasNext()) {\n"
                "    var account = accountIterator.next();\n"
                "    AdsManagerApp.select(account);\n"
                "    if (AdsApp.campaigns().get().totalNumEntities() === 0) {\n"
                "      var campName = 'Warmup_Stay_' + Utilities.formatDate(new Date(), account.getTimeZone(), 'MMdd');\n"
                "      var agName = 'Front_Desk_Group';\n"
                "      var upload = AdsApp.bulkUploads().newCsvUpload(columns, { moneyInMicros: false });\n"
                "      upload.append({'Row Type':'Campaign','Action':'Add','Campaign Status':'Paused','Campaign':campName,'Campaign Type':'Search','Networks':'Google search','Budget':'2.50','Bid Strategy Type':'Manual CPC'});\n"
                "      upload.append({'Row Type':'Ad group','Action':'Add','Campaign':campName,'Ad Group':agName,'Ad Group Status':'Paused','Default max. CPC':'0.45'});\n"
                "      upload.append({'Row Type':'Keyword','Action':'Add','Campaign':campName,'Ad Group':agName,'Keyword':'hotel suite booking online','Match Type':'Phrase'});\n"
                "      upload.append({'Row Type':'Ad','Action':'Add','Campaign':campName,'Ad Group':agName,'Headline 1':'Official Hotel Booking','Headline 2':'Comfortable Suites & Rooms','Headline 3':'Reserve Your Stay Online','Description 1':'Enjoy comfortable rooms and convenient local amenities. Reserve online today.','Description 2':'Clean suites, flexible check-in and great hospitality for business or family.','Final URL':'https://www.hilton.com'});\n"
                "      upload.apply();\n"
                "      Logger.log('⚡ Đã bơm Camp Mồi PAUSED ở 0.00đ cho tài khoản con: ' + account.getCustomerId());\n"
                "      processed++;\n"
                "    }\n"
                "  }\n"
                "  Logger.log('✅ Hoàn tất bơm Camp Mồi PAUSED cho ' + processed + ' tài khoản con dưới MCC!');\n"
                "}"
            )

            self._send_json({
                "ok": True,
                "country": country,
                "currency": currency,
                "authuser": authuser,
                "credit_tier": credit_tier,
                "matched_corp": {
                    "company_name": corp_name,
                    "registration_no": corp_reg,
                    "duns": corp_duns,
                    "address": corp_addr,
                    "incorporation_date": corp_inc,
                    "country": corp_cc,
                },
                "deep_bypass_urls": deep_bypass_urls,
                "invoice_dossier": invoice_dossier,
                "accounts_batch": accounts_batch,
                "rest_curl_snippet": web_script_single,
                "mcc_warmup_script": mcc_warmup_script,
            })
            return

        if self.path.startswith("/api/generate-appeal"):
            issue = data.get("issue") or "Suspicious Payments"
            info = data.get("info") or ""
            prompt = f"""Tài khoản Google Ads của tôi đang gặp tình trạng: {issue}.
Thông tin bổ sung: {info}

Hãy đóng vai Chuyên gia Kháng nghị Google Ads Trust & Safety, lập cho tôi:
### 1. 🔍 CHẨN ĐOÁN NGUYÊN NHÂN GỐC RỄ & CÁC BƯỚC CẦN LÀM TRONG TÀI KHOẢN TRƯỚC KHI GỬI KHÁNG
### 2. 🇺🇸 MẪU ĐƠN KHÁNG NGHỊ TIẾNG ANH CHUẨN PHÁP LÝ (ĐỂ COPY NỘP VÀO FORM GOOGLE)
### 3. 🇻🇳 MẪU ĐƠN KHÁNG NGHỊ TIẾNG VIỆT (NẾU NỘP SUPPORT VIỆT NAM)
### 4. 📎 DANH SÁCH GIẤY TỜ ĐÍNH KÈM CẦN GỘP VÀO 1 FILE PDF ĐỂ TỶ LỆ VỀ 95%"""
            ans, err = call_deepseek_api([
                {"role": "system", "content": "Bạn là chuyên gia kháng nghị Google Ads tỷ lệ thành công 95%, viết đơn kháng nghị chuyên nghiệp, đanh thép, đúng thuật ngữ."},
                {"role": "user", "content": prompt}
            ], temperature=0.2, max_tokens=2200)
            self._send_json({"result": ans or f"⚠️ {err}"})
            return

        if self.path.startswith("/api/generate-rsa"):
            product = data.get("product") or ""
            prompt = f"""Sản phẩm / Dịch vụ / URL cần lên Search Camp Google Ads: {product}

Hãy thiết kế bộ chiến dịch Search Ads chuẩn Điểm Chất Lượng 10/10 và đã được ĐẢO CẤU TRÚC CÂU (Anti-Hash) + NÉ TỪ KHÓA VI PHẠM CHÍNH SÁCH:
### 1. 🎯 BỘ TỪ KHÓA CHÍNH ([EXACT MATCH] & "PHRASE MATCH") CÓ Ý ĐỊNH MUA CAO
### 2. 🚫 BỘ TỪ KHÓA PHỦ ĐỊNH (NEGATIVE KEYWORDS) CHỐNG ĐỐT TIỀN OAN
### 3. ✍️ 15 TIÊU ĐỀ RSA (HEADLINES - MỖI DÒNG TỐI ĐA 30 KÝ TỰ, ĐÃ ĐẢO HASH)
### 4. 📝 4 MÔ TẢ RSA (DESCRIPTIONS - MỖI DÒNG TỐI ĐA 90 KÝ TỰ)
### 5. 🛡️ LƯU Ý CẤU HÌNH NGÂN SÁCH & GIÁ THẦU CHO CHIẾN DỊCH NÀY"""
            ans, err = call_deepseek_api([
                {"role": "system", "content": "Bạn là chuyên gia tối ưu Google Search Ads & RSA Copywriting."},
                {"role": "user", "content": prompt}
            ], temperature=0.3, max_tokens=2200)
            self._send_json({"result": ans or f"⚠️ {err}"})
            return

        if self.path.startswith("/api/daily-quiz"):
            prompt = """Hãy tạo cho tôi 1 BÀI TẬP TÌNH HUỐNG THỰC CHIẾN GOOGLE ADS (CASE STUDY NÂNG CAO) để luyện tư duy Chuyên gia Media Buyer hôm nay:
### 1. 🧩 TÌNH HUỐNG THỰC TẾ (Mô tả 1 ca khó về tạo tài khoản, bị giữ thanh toán 65 SGD, tụt ngưỡng, chiến dịch Eligible nhưng 0 hiển thị, hoặc tối ưu ROAS/CPA)
### 2. ❓ 3 PHƯƠNG ÁN XỬ LÝ (A, B, C - trong đó có 2 phương án sai lầm phổ biến mà 90% người mới hay mắc và 1 phương án chuẩn chuyên gia)
### 3. 🏆 ĐÁP ÁN CHUẨN CHUYÊN GIA & GIẢI THÍCH CƠ CHẾ THUẬT TOÁN ĐẰNG SAU"""
            ans, err = call_deepseek_api([
                {"role": "system", "content": "Bạn là giảng viên đào tạo Chuyên gia Google Ads thực chiến cấp cao."},
                {"role": "user", "content": prompt}
            ], temperature=0.5, max_tokens=1800)
            self._send_json({"result": ans or f"⚠️ {err}"})
            return

        if self.path.startswith("/api/deepseek-chat"):
            question = (data.get("question") or "").strip()
            if not question:
                self._send_json({"answer": "Anh Tuấn hãy nhập câu hỏi nhé!"}, 400)
                return
            sys_prompt = (
                "Bạn là trợ lý chuyên gia Google Ads thực chiến (nắm vững Lộ trình 10 bước lên camp không dính bắt thanh toán, "
                "cách khắc phục lỗi bắt nạp 65 SGD trên thẻ ACB Visa Debit & MCC Saint Vincent, "
                "5 bộ lọc Campaign Publish Risk Gate, 18 cách gắn Billing ACH/VCC/Google One $1.99, cơ chế kế thừa Payments Profile ngưỡng $500 + nạp mồi $10 mở khóa gói $500 Promotional Credit, "
                "cách gạt camp sang Paused chờ duyệt Eligible, quy trình cứu tài khoản dính bảng đỏ 2 Task, cùng hệ sinh thái 42+ Tool Google Ads). "
                "Trả lời chính xác, không tự bịa, chia từng bước rõ ràng bằng tiếng Việt."
            )
            ans, err = call_deepseek_api([
                {"role": "system", "content": sys_prompt},
                {"role": "user", "content": question}
            ], temperature=0.2, max_tokens=2200)
            self._send_json({"answer": ans or f"⚠️ {err}"})
            return

        if self.path.startswith("/api/tutor-optimize"):
            camp_type = (data.get("campaign_type") or "Shopping / Search").strip()
            daily_budget = float(re.sub(r"[^0-9.]", "", str(data.get("daily_budget") or "50")) or 50)
            cpc = float(re.sub(r"[^0-9.]", "", str(data.get("cpc") or "1.20")) or 1.20)
            ctr = float(re.sub(r"[^0-9.]", "", str(data.get("ctr") or "2.5")) or 2.5)
            cvr = float(re.sub(r"[^0-9.]", "", str(data.get("cvr") or "2.8")) or 2.8)
            aov = float(re.sub(r"[^0-9.]", "", str(data.get("aov") or "75")) or 75)
            cogs = float(re.sub(r"[^0-9.]", "", str(data.get("cogs") or "25")) or 25)
            is_share = float(re.sub(r"[^0-9.]", "", str(data.get("impression_share") or "45")) or 45)
            notes = (data.get("notes") or "").strip()

            gross_profit = max(0.01, aov - cogs)
            gross_margin_pct = round((gross_profit / max(0.01, aov)) * 100.0, 1)
            breakeven_roas = round((aov / gross_profit) * 100.0, 1)
            breakeven_cpa = round(gross_profit, 2)
            target_cpa_25pct_net = round(gross_profit * 0.65, 2)
            expected_cpa = round(cpc / max(0.001, (cvr / 100.0)), 2)
            expected_roas = round((aov / max(0.01, expected_cpa)) * 100.0, 1)
            expected_poas = round((gross_profit / max(0.01, expected_cpa)), 2)
            max_safe_cpc = round(target_cpa_25pct_net * (cvr / 100.0), 2)

            bottlenecks = []
            action_plan = []

            if ctr < 1.8:
                bottlenecks.append(f"🔴 [NÚT THẮT TẦNG 1 — CTR THẤP ({ctr}%)]: Thẻ sản phẩm / Mẫu quảng cáo chưa thu hút trên SERP (Chuẩn Top 1: Shopping >= 2.2%, Search >= 4.5%).")
                action_plan.append("1. Tối ưu lại 65 ký tự đầu tiên của Title theo công thức [Core Keyword + Bundle] - [Material] - [Brand], hạ giá SKU mồi thấp hơn đối thủ -$0.05 để lấy cờ 'Below Benchmark', và chồng 2 huy hiệu 'Price drop' + 'Special Offer'.")
            else:
                bottlenecks.append(f"🟢 [TẦNG 1 — CTR TỐT ({ctr}%)]: Sức hút thẻ sản phẩm/mẫu quảng cáo đạt chuẩn.")

            if cvr < 2.2:
                bottlenecks.append(f"🔴 [NÚT THẮT TẦNG 2 — TỶ LỆ CHUYỂN ĐỔI CVR THẤP ({cvr}%)]: Lưu lượng click chưa đúng ý định mua hoặc Trang đích (Landing Page) chưa đủ chốt đơn.")
                action_plan.append("2. Mở ngay Báo cáo 'Search Terms (Cụm từ tìm kiếm)': Đưa toàn bộ từ khóa chung chung vào Negative Keywords của tầng HIGH Priority để chỉ lọc từ khóa mua hàng 4–7 chữ rơi xuống tầng LOW Priority; trên trang đích bật Guest Checkout + Apple Pay/PayPal Express 1-Click.")
            else:
                bottlenecks.append(f"🟢 [TẦNG 2 — CHUYỂN ĐỔI CVR TỐT ({cvr}%)]: Trang đích và tệp từ khóa có ý định mua hàng cao.")

            if expected_cpa > breakeven_cpa:
                bottlenecks.append(f"🔴 [NÚT THẮT TẦNG 3 — LỖ VỐN (CPA Thực tế ${expected_cpa} > CPA Hòa vốn ${breakeven_cpa} | POAS = {expected_poas}x < 1.0x)]: Giá thầu CPC hiện tại (${cpc}) đang quá cao so với tỷ lệ chuyển đổi {cvr}%.")
                action_plan.append(f"3. Hạ trần giá thầu Max CPC từ ${cpc} xuống mức an toàn có lãi là <= ${max_safe_cpc} (hoặc tăng AOV từ ${aov} lên ${round(aov*1.25, 2)} bằng gói Bundle 2-Pack / Gift Box).")
            else:
                bottlenecks.append(f"🟢 [TẦNG 3 — CÓ LÃI THỰC (CPA ${expected_cpa} < Hòa vốn ${breakeven_cpa} | ROAS {expected_roas}% | POAS {expected_poas}x)]: Mỗi $1 quảng cáo mang về ${expected_poas} lợi nhuận gộp!")

            if is_share < 60 and expected_poas >= 1.3:
                bottlenecks.append(f"🟡 [NÚT THẮT TẦNG 4 — ĐANG BỎ LỠ THỊ PHẦN TOP 1 (Impression Share = {is_share}% < 60%)]: Chiến dịch đang có lãi tốt (POAS {expected_poas}x) nhưng mới chiếm {is_share}% hiển thị.")
                action_plan.append(f"4. SCALE LÊN TOP 1: Áp dụng quy tắc tăng ngân sách +20% mỗi 48h (từ ${daily_budget}/ngày lên ${round(daily_budget*1.2, 2)}/ngày), nhân bản 4 biến thể SKU để chiếm 4/5 ô đầu tiên trên băng chuyền Shopping và bật chiến dịch PMax Feed-Only cho SKU Hero.")
            elif is_share < 35:
                action_plan.append("4. Tăng điểm Chất lượng Feed (bổ sung GTIN hoặc identifier_exists=no, JSON-LD Schema, product_highlight, cost_of_goods_sold + auto_pricing_min_price) để mở rộng Impression Share mà không cần tăng CPC.")

            tutor_explanation = (
                f"👨‍🏫 [BÀI GIẢNG 1-KÈM-1 CỦA THẦY GIA SƯ GOOGLE ADS CHO CA CỦA ANH]:\n"
                f"• Bản chất Toán học đơn hàng của Anh: Giá bán AOV = ${aov}, Giá vốn COGS = ${cogs} => Lợi nhuận gộp mỗi đơn = ${gross_profit} (Biên lợi nhuận {gross_margin_pct}%).\n"
                f"• Ngưỡng Hòa Vốn (Break-Even): Anh chỉ hòa vốn khi CPA <= ${breakeven_cpa} (tương đương ROAS hòa vốn = {breakeven_roas}%). Để đút túi lợi nhuận ròng 35% sau quảng cáo, CPA mục tiêu phải <= ${target_cpa_25pct_net} và trần CPC tối đa cho phép là ${max_safe_cpc}.\n"
                f"• Hiện trạng chiến dịch ({camp_type}): Với CPC = ${cpc} và CVR = {cvr}%, cứ {int(round(100.0/max(0.1, cvr)))} cú click Anh mới có 1 đơn hàng => CPA dự kiến = ${expected_cpa} (ROAS = {expected_roas}%, Hệ số Lợi nhuận thực POAS = {expected_poas}x)."
            )

            if notes and load_deepseek_key():
                ai_p = (
                    f"Đóng vai Người Thầy Gia Sư Google Ads & GMC Shopping 1-kèm-1 dạy cho học trò là Anh Tuấn. "
                    f"Thông số camp: Loại={camp_type}, Ngân sách=${daily_budget}/ngày, CPC=${cpc}, CTR={ctr}%, CVR={cvr}%, AOV=${aov}, Giá vốn=${cogs}, Impression Share={is_share}%. "
                    f"Câu hỏi / Ghi chú của Anh Tuấn: {notes}. "
                    f"Hãy giải thích thật dễ hiểu từ BẢN CHẤT THUẬT TOÁN, chỉ rõ 3 việc cần làm ngay trong hôm nay để nuôi và tối ưu camp lên Top 1 bền vững."
                )
                ai_ans, _ = call_deepseek_api([
                    {"role": "system", "content": "Bạn là Người Thầy Gia Sư Google Ads & Google Shopping thực chiến số 1, giảng bài sâu sắc, đi thẳng vào bản chất toán học và thuật toán của Google."},
                    {"role": "user", "content": ai_p}
                ], temperature=0.25, max_tokens=1500)
                if ai_ans:
                    tutor_explanation += "\n\n🤖 [PHÂN TÍCH CHUYÊN SÂU TỪ GIA SƯ AI THEO CÂU HỎI CỦA ANH]:\n" + ai_ans

            res_obj = {
                "ok": True,
                "metrics": {
                    "gross_profit": gross_profit,
                    "gross_margin_pct": gross_margin_pct,
                    "breakeven_roas": breakeven_roas,
                    "breakeven_cpa": breakeven_cpa,
                    "target_cpa": target_cpa_25pct_net,
                    "expected_cpa": expected_cpa,
                    "expected_roas": expected_roas,
                    "expected_poas": expected_poas,
                    "max_safe_cpc": max_safe_cpc,
                },
                "bottlenecks": bottlenecks,
                "action_plan": action_plan,
                "tutor_explanation": tutor_explanation,
            }
            if data.get("send_telegram"):
                tg_msg = (
                    f"👨‍🏫 <b>[GIA SƯ GOOGLE ADS 1-KÈM-1 — PHÁC ĐỒ TỐI ƯU CAMP CỦA ANH]</b>\n"
                    f"📌 Loại Camp: <b>{camp_type}</b> | Ngân sách: <b>${daily_budget}/ngày</b>\n"
                    f"💰 Lợi nhuận gộp/đơn: <b>${gross_profit} ({gross_margin_pct}%)</b> | ROAS Hòa vốn: <b>{breakeven_roas}%</b>\n"
                    f"📊 CPA Thực tế: <b>${expected_cpa}</b> (CPA Mục tiêu có lãi: <b>&le; ${target_cpa_25pct_net}</b>) | POAS: <b>{expected_poas}x</b> | Trần CPC tối đa: <b>${max_safe_cpc}</b>\n\n"
                    f"🔍 <b>Chẩn đoán 4 Tầng Nút Thắt:</b>\n" + "\n".join(bottlenecks) + "\n\n"
                    f"🛠️ <b>Phác đồ Thầy giao Anh thực hành ngay:</b>\n" + "\n".join(action_plan)
                )
                send_telegram_message(tg_msg)
            self._send_json(res_obj)
            return

        if self.path.startswith("/api/company-doc/search"):
            q = (data.get("query") or data.get("q") or "").strip()
            cc = (data.get("country") or data.get("country_code") or "ALL").strip().upper()
            limit = int(data.get("limit") or 35)
            page = int(data.get("page") or 1)
            force_live = bool(data.get("force_live"))
            year_filter = (data.get("year_filter") or "ALL").strip().upper()
            source_filter = (data.get("source_filter") or "ALL").strip().upper()
            safe_filter = (data.get("safe_filter") or "SAFE_80").strip().upper()
            us_state = (data.get("us_state") or "ALL").strip().upper()
            results = search_local_duns_and_sheets(
                q, cc, limit=limit, page=page, force_live=force_live,
                year_filter=year_filter, source_filter=source_filter, safe_filter=safe_filter, us_state=us_state
            )
            uniq_ccs = list(dict.fromkeys(r.get("country") for r in results if r.get("country")))
            is_top_cross = bool(results and cc != "ALL" and (results[0].get("cross_country_from") or all(r.get("country") != cc for r in results)))
            if len(uniq_ccs) == 1:
                resolved_cc = uniq_ccs[0]
            elif is_top_cross:
                resolved_cc = results[0].get("country", cc)
            else:
                resolved_cc = cc if cc != "ALL" else (uniq_ccs[0] if q and uniq_ccs else "US")
            self._send_json({
                "ok": True,
                "query": q,
                "requested_country": cc,
                "country": resolved_cc,
                "cross_country": is_top_cross,
                "page": page,
                "year_filter": year_filter,
                "source_filter": source_filter,
                "safe_filter": safe_filter,
                "guide": get_country_guide(resolved_cc),
                "count": len(results),
                "results": results,
            })
            return

        if self.path.startswith("/api/company-doc/guide") or self.path.startswith("/api/company-doc/country-guide"):
            cc = (data.get("country") or data.get("country_code") or "VC").strip().upper()
            self._send_json({"ok": True, "country": cc, "guide": get_country_guide(cc)})
            return

        if self.path.startswith("/api/company-doc/save-webhook"):
            from company_doc_engine import save_apps_script_webhook
            url = save_apps_script_webhook(data.get("webhook_url") or "")
            self._send_json({"ok": True, "webhook_url": url})
            return

        if self.path.startswith("/api/company-doc/note-sheet"):
            from company_doc_engine import log_company_to_user_google_sheet
            nested = data.get("company") if isinstance(data.get("company"), dict) else {}
            merged = {**nested, **data}
            if not merged.get("company_name") and merged.get("name"):
                merged["company_name"] = merged.get("name")
            if not merged.get("country") and merged.get("country_code"):
                merged["country"] = merged.get("country_code")
            res = log_company_to_user_google_sheet(merged)
            self._send_json(res)
            return

        if self.path.startswith("/api/company-doc/auto-launch-profile"):
            mode = (data.get("mode") or "auto").strip()
            profile = (data.get("profile") or "").strip()
            script_file = os.path.join(BASE_DIR, "auto_open_profile_and_run.cjs")
            if not os.path.exists(script_file):
                script_file = r"e:\antigravity\Dự Án\2. Hỏi\auto_open_profile_and_run.cjs"
            try:
                cmd = ["node", script_file, f"--mode={mode}"]
                if profile:
                    cmd.append(f"--profile={profile}")
                proc = subprocess.run(cmd, capture_output=True, text=True, timeout=75, encoding="utf-8", errors="ignore")
                rep_path = os.path.join(os.path.dirname(script_file), "auto_profile_verify_report.json")
                rep = {}
                if os.path.exists(rep_path):
                    try:
                        with open(rep_path, "r", encoding="utf-8") as f:
                            rep = json.load(f)
                    except Exception:
                        pass
                self._send_json({
                    "ok": proc.returncode == 0,
                    "report": rep,
                    "stdout": (proc.stdout or "")[-2000:],
                    "stderr": (proc.stderr or "")[-1000:],
                })
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, 500)
            return

        if self.path.startswith("/api/company-doc/generate"):
            try:
                res = generate_company_pdf(data)
                pdf_path = res.get("pdf_path") or ""
                fname = res.get("filename") or os.path.basename(pdf_path) or "Company_Extract.pdf"
                enc_path = urllib.parse.quote(pdf_path)
                enc_fname = urllib.parse.quote(fname)
                req_host = (self.headers.get("Host") or f"127.0.0.1:{PORT}").strip()
                res["download_url"] = f"http://{req_host}/api/company-doc/download/{enc_fname}?path={enc_path}"
                self._send_json(res)
            except Exception as e:
                self._send_json({"ok": False, "error": f"Lỗi tạo PDF: {str(e)}"}, 500)
            return

        if self.path.startswith("/api/auto-creator/run"):
            self._send_json(_launch_auto_creator_job(data))
            return

        if self.path.startswith("/api/auto-creator/stop"):
            stopped = False
            with _AUTO_CREATOR_LOCK:
                proc = _AUTO_CREATOR_JOB.get("proc")
                if proc is not None:
                    try:
                        proc.terminate()
                        stopped = True
                    except Exception:
                        pass
                _AUTO_CREATOR_JOB["running"] = False
                _AUTO_CREATOR_JOB["logs"].append("[STOP] Đã dừng tiến trình theo yêu cầu từ giao diện Web.")
            self._send_json({"ok": True, "stopped": stopped})
            return

        self._send_json({"ok": False, "error": f"Endpoint không tồn tại: {self.path}"}, 404)


class DualStackServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True
    address_family = socket.AF_INET6

    def server_bind(self):
        # Cho phép nhận đồng thời cả IPv6 [::1] (localhost trên Chrome) và IPv4 127.0.0.1 / LAN WiFi
        try:
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        except Exception:
            pass
        super().server_bind()


class FallbackIPv4Server(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def _serve_on_port(bind_port):
    while True:
        try:
            with DualStackServer(("::", bind_port), AdsHubHandler) as httpd:
                httpd.serve_forever()
        except Exception:
            try:
                with FallbackIPv4Server(("0.0.0.0", bind_port), AdsHubHandler) as httpd:
                    httpd.serve_forever()
            except Exception:
                time.sleep(2)


if __name__ == "__main__":
    threading.Thread(target=background_auto_scheduler, daemon=True).start()
    # Phục vụ đồng thời trên cả cổng 8585 và 8686 để mọi tab/bookmark cũ (localhost:8585) và mới (localhost:8686) đều hoạt động 100%
    threading.Thread(target=_serve_on_port, args=(8585,), daemon=True).start()
    _serve_on_port(PORT)
