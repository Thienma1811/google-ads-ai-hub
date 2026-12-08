import glob
import json
import os
import re
import shutil
import sqlite3
import time
import unicodedata

DUNS_OUTPUT_DIR = r"E:\Cladue\Cladue\5.Lay ma duns\output"
PROJECT_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "global_duns_index.db")
HUB_DB_PATH = r"C:\Users\Tung\.ads_hub\global_duns_index.db"


def norm_company_key(s):
    s = unicodedata.normalize("NFKD", str(s or "")).encode("ascii", "ignore").decode("ascii").lower()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    for w in (
        "ltd", "limited", "inc", "incorporated", "llc", "sa", "sarl", "sas", "sasu", "srl",
        "corp", "corporation", "co", "company", "gmbh", "ag", "bv", "nv", "oy", "ab", "as",
        "aps", "sro", "spol", "kft", "zrt", "doo", "shpk", "ltda", "spa", "plc", "pty", "pte",
    ):
        s = re.sub(rf"\b{w}\b", "", s).strip()
    return " ".join(s.split())


def clean_duns(raw_duns):
    s = str(raw_duns or "").strip().strip('"').strip("'").strip()
    if len(s) == 9 and s.isdigit():
        return s
    digits = re.sub(r"\D", "", s)
    if len(digits) == 9:
        return digits
    return ""


def clean_address_build(addr):
    s = re.sub(r"=C\.?=?", "", str(addr or "")).strip().strip('"').strip()
    for old_suf, new_suf in (
        ("Czech Republic CzechRepublic", "Czech Republic"),
        ("Ivory Coast CotedIvoire", "Côte d'Ivoire"),
        ("Belize Belize", "Belize"),
        ("Hong Kong HongKong", "Hong Kong"),
        ("Singapore Singapore", "Singapore"),
        ("South Africa SouthAfrica", "South Africa"),
        ("Costa Rica CostaRica", "Costa Rica"),
        ("New Zealand NewZealand", "New Zealand"),
        ("United Kingdom UnitedKingdom", "United Kingdom"),
        ("United States UnitedStates", "United States"),
        ("Guatemala Guatemala", "Guatemala, Guatemala"),
        ("MONACO Monaco", "MONACO, Monaco"),
        ("Monaco Monaco", "Monaco, Monaco"),
        ("Panama Panama", "Panama, Panama"),
        ("Luxembourg Luxembourg", "Luxembourg, Luxembourg"),
    ):
        if s.endswith(old_suf):
            s = s[: -len(old_suf)] + new_suf
    return re.sub(r"\s{2,}", " ", s).strip()


def build_index():
    t0 = time.time()
    tmp_db_path = PROJECT_DB_PATH + ".building"
    if os.path.exists(tmp_db_path):
        os.remove(tmp_db_path)
    conn = sqlite3.connect(tmp_db_path)
    cur = conn.cursor()
    cur.execute("PRAGMA synchronous = OFF")
    cur.execute("PRAGMA journal_mode = MEMORY")
    cur.execute(
        "CREATE TABLE companies ("
        "duns TEXT PRIMARY KEY, "
        "company_name TEXT, "
        "address TEXT, "
        "country TEXT, "
        "norm_name TEXT)"
    )

    batch = []
    seen = set()

    def add_rec(duns, name, addr, cc):
        d9 = clean_duns(duns)
        cc_clean = str(cc or "").strip().upper()
        if not d9 or d9 in seen or len(cc_clean) != 2 or not cc_clean.isalpha():
            return
        name = re.sub(r"=C\.?=?", "", str(name or "")).strip().strip('"')
        addr = clean_address_build(addr)
        if not name or name.upper() == "#ERROR!" or "không dùng được" in name.lower() or "không dùng được" in addr.lower():
            return
        if name.lower() == "company_name" and d9 == "":
            return
        seen.add(d9)
        batch.append((d9, name, addr, cc_clean, norm_company_key(name)))

    if os.path.isdir(DUNS_OUTPUT_DIR):
        for fpath in sorted(glob.glob(os.path.join(DUNS_OUTPUT_DIR, "ready", "*.tsv"))):
            cc = os.path.basename(fpath)[:2].upper()
            with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                for i, line in enumerate(f):
                    if i == 0 and "company_name" in line.lower():
                        continue
                    parts = line.rstrip("\r\n").split("\t")
                    if len(parts) >= 3:
                        add_rec(parts[1], parts[0], parts[2], cc)

        for pat in ("usmv-enriched.tsv", "usmv-verified.tsv", "sheet_*.tsv", "newsheet_*.tsv", "*-verified.tsv", "*-duns.tsv", "new_*.tsv"):
            for fpath in sorted(glob.glob(os.path.join(DUNS_OUTPUT_DIR, pat))):
                fname = os.path.basename(fpath)
                if fname.startswith("usmv"):
                    cc = "US"
                else:
                    m = re.match(r"(?:new_|sheet_|newsheet_)([A-Za-z]{2})", fname)
                    cc = m.group(1).upper() if m else fname[:2].upper()
                with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                    for i, line in enumerate(f):
                        if i == 0 and "company_name" in line.lower():
                            continue
                        parts = line.rstrip("\r\n").split("\t")
                        if len(parts) >= 3:
                            add_rec(parts[1], parts[0], parts[2], cc)

        for fpath in sorted(glob.glob(os.path.join(DUNS_OUTPUT_DIR, "crawl-*-found.json"))):
            fname = os.path.basename(fpath)
            cc = fname[6:8].upper()
            try:
                with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                    arr = json.load(f)
                if isinstance(arr, list):
                    for it in arr:
                        if isinstance(it, dict):
                            add_rec(it.get("duns"), it.get("company_name"), it.get("address"), cc)
            except Exception:
                pass

        for fpath in sorted(glob.glob(os.path.join(DUNS_OUTPUT_DIR, "pushed-*.json"))):
            fname = os.path.basename(fpath)
            m = re.match(r"pushed-([a-z]{2})(?:-duns)?\.json$", fname)
            if not m:
                continue
            cc = m.group(1).upper()
            try:
                with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                    obj = json.load(f)
                if isinstance(obj, list):
                    for it in obj:
                        if isinstance(it, dict):
                            add_rec(it.get("duns"), it.get("company_name") or it.get("name"), it.get("address"), cc)
            except Exception:
                pass

    cur.executemany("INSERT OR IGNORE INTO companies VALUES (?,?,?,?,?)", batch)
    cur.execute("CREATE INDEX idx_cc ON companies(country)")
    cur.execute("CREATE INDEX idx_norm_name ON companies(norm_name)")
    cur.execute("CREATE INDEX idx_cc_norm ON companies(country, norm_name)")
    conn.commit()
    cur.execute("SELECT COUNT(*), COUNT(DISTINCT country) FROM companies")
    cnt, ccs = cur.fetchone()
    conn.close()

    if os.path.exists(PROJECT_DB_PATH):
        try:
            os.remove(PROJECT_DB_PATH)
        except PermissionError:
            pass
    shutil.move(tmp_db_path, PROJECT_DB_PATH)
    os.makedirs(os.path.dirname(HUB_DB_PATH), exist_ok=True)
    try:
        shutil.copyfile(PROJECT_DB_PATH, HUB_DB_PATH)
    except PermissionError:
        print("[!] HUB_DB_PATH đang mở bởi server, sẽ đồng bộ khi restart server.")
    print(f"Indexed {cnt:,} verified D-U-N-S companies across {ccs} countries in {time.time() - t0:.2f}s.")


if __name__ == "__main__":
    build_index()
