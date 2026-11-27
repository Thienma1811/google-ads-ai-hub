import http.server
import json
import os
import re
import socket
import socketserver
import ssl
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
DIGEST_CACHE_FILE = os.path.join(BASE_DIR, "daily_deepseek_digest.json")
HTML_FILE = os.path.join(BASE_DIR, "SO_TAY_VA_SO_DO_TU_DUY_GOOGLE_ADS.html")
AUTO_REFRESH_INTERVAL_SEC = 1800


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


def background_auto_scheduler():
    while True:
        try:
            generate_daily_deepseek_digest(force=False)
        except Exception:
            pass
        time.sleep(AUTO_REFRESH_INTERVAL_SEC)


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
            results = search_local_duns_and_sheets(q, cc, limit=35, page=page, force_live=force_live)
            resolved_cc = results[0].get("country", cc) if len(results) == 1 else (cc if cc != "ALL" else "GA")
            self._send_json({
                "ok": True,
                "query": q,
                "country": resolved_cc,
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

        if self.path.startswith("/api/company-doc/search"):
            q = (data.get("query") or data.get("q") or "").strip()
            cc = (data.get("country") or data.get("country_code") or "ALL").strip().upper()
            limit = int(data.get("limit") or 35)
            page = int(data.get("page") or 1)
            force_live = bool(data.get("force_live"))
            year_filter = (data.get("year_filter") or "ALL").strip().upper()
            source_filter = (data.get("source_filter") or "ALL").strip().upper()
            results = search_local_duns_and_sheets(
                q, cc, limit=limit, page=page, force_live=force_live,
                year_filter=year_filter, source_filter=source_filter
            )
            resolved_cc = results[0].get("country", cc) if len(results) == 1 else (cc if cc != "ALL" else "GA")
            self._send_json({
                "ok": True,
                "query": q,
                "country": resolved_cc,
                "page": page,
                "year_filter": year_filter,
                "source_filter": source_filter,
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
                res["download_url"] = f"http://localhost:{PORT}/api/company-doc/download/{enc_fname}?path={enc_path}"
                self._send_json(res)
            except Exception as e:
                self._send_json({"ok": False, "error": f"Lỗi tạo PDF: {str(e)}"}, 500)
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


if __name__ == "__main__":
    threading.Thread(target=background_auto_scheduler, daemon=True).start()
    while True:
        try:
            with DualStackServer(("::", PORT), AdsHubHandler) as httpd:
                httpd.serve_forever()
        except Exception:
            try:
                with FallbackIPv4Server(("0.0.0.0", PORT), AdsHubHandler) as httpd:
                    httpd.serve_forever()
            except Exception:
                time.sleep(2)
