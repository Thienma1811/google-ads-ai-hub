import glob
import json
import os
import re
import shutil
import sqlite3
import time

DUNS_OUTPUT_DIR = r"E:\Cladue\Cladue\5.Lay ma duns\output"
PROJECT_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "global_duns_index.db")
HUB_DB_PATH = r"C:\Users\Tung\.ads_hub\global_duns_index.db"


def build_index():
    t0 = time.time()
    if os.path.exists(PROJECT_DB_PATH):
        os.remove(PROJECT_DB_PATH)
    conn = sqlite3.connect(PROJECT_DB_PATH)
    cur = conn.cursor()
    cur.execute("CREATE TABLE companies (duns TEXT PRIMARY KEY, company_name TEXT, address TEXT, country TEXT)")
    cur.execute("CREATE INDEX idx_cc ON companies(country)")

    batch = []
    seen = set()

    def add_rec(duns, name, addr, cc):
        duns = str(duns or "").strip()
        if len(duns) != 9 or not duns.isdigit() or duns in seen:
            return
        name = str(name or "").strip()
        addr = str(addr or "").strip()
        if not name or "không dùng được" in name.lower() or "không dùng được" in addr.lower():
            return
        seen.add(duns)
        batch.append((duns, name, addr, cc.upper()))

    if os.path.isdir(DUNS_OUTPUT_DIR):
        for fpath in glob.glob(os.path.join(DUNS_OUTPUT_DIR, "ready", "*.tsv")):
            cc = os.path.basename(fpath)[:2].upper()
            with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                for i, line in enumerate(f):
                    if i == 0 and "company_name" in line.lower():
                        continue
                    parts = line.rstrip("\r\n").split("\t")
                    if len(parts) >= 3:
                        add_rec(parts[1], parts[0], parts[2], cc)

        for pat in ("sheet_*.tsv", "*-verified.tsv", "*-duns.tsv", "new_*.tsv"):
            for fpath in glob.glob(os.path.join(DUNS_OUTPUT_DIR, pat)):
                fname = os.path.basename(fpath)
                m = re.match(r"(?:new_|sheet_|newsheet_)([A-Za-z]{2})", fname)
                cc = m.group(1).upper() if m else fname[:2].upper()
                if fname.startswith("usmv"):
                    cc = "US"
                with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                    for line in f:
                        parts = line.rstrip("\r\n").split("\t")
                        if len(parts) >= 3:
                            add_rec(parts[1], parts[0], parts[2], cc)

        for fpath in glob.glob(os.path.join(DUNS_OUTPUT_DIR, "crawl-*-found.json")):
            fname = os.path.basename(fpath)
            cc = fname[6:8].upper()
            try:
                with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                    arr = json.load(f)
                for it in arr:
                    if isinstance(it, dict):
                        add_rec(it.get("duns"), it.get("company_name"), it.get("address"), cc)
            except Exception:
                pass

        for fpath in glob.glob(os.path.join(DUNS_OUTPUT_DIR, "pushed-*-duns.json")):
            fname = os.path.basename(fpath)
            m = re.match(r"pushed-([a-z]{2})-duns\.json", fname)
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

    cur.executemany("INSERT OR IGNORE INTO companies VALUES (?,?,?,?)", batch)
    conn.commit()
    cur.execute("SELECT COUNT(*), COUNT(DISTINCT country) FROM companies")
    cnt, ccs = cur.fetchone()
    conn.close()
    os.makedirs(os.path.dirname(HUB_DB_PATH), exist_ok=True)
    shutil.copyfile(PROJECT_DB_PATH, HUB_DB_PATH)
    print(f"Indexed {cnt:,} verified D-U-N-S companies across {ccs} countries in {time.time() - t0:.2f}s.")


if __name__ == "__main__":
    build_index()
