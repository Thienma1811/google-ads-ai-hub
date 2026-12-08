# -*- coding: utf-8 -*-
"""
Build deterministic static gzipped Cloud D-U-N-S Shards (`cloud_duns_index/`)
from `global_duns_index.db` (1,188,149 companies, 144 countries) for 100%
Zero-Python cross-machine lookup over GitHub CDN / GitHub Pages.

Outputs:
  - cloud_duns_index/duns_p2/00.tsv.gz .. 99.tsv.gz (100 shards by 2-digit D-U-N-S prefix)
  - cloud_duns_index/cc/<CC>.tsv.gz (144 country shards + 5 US clean-state sub-shards)
  - cloud_duns_index/name_p1/<key>.tsv.gz (37 shards: a..z, 0..9, _)
  - cloud_duns_index/manifest.json
"""

import gzip
import io
import json
import os
import re
import sqlite3
import sys
import time
import unicodedata

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(REPO_DIR, "global_duns_index.db")
OUT_DIR = os.path.join(REPO_DIR, "cloud_duns_index")
MAX_SHARD_BYTES_LIMIT = 5_000_000

SUFFIX_RE = re.compile(
    r"\b(ltd|limited|inc|incorporated|llc|sa|sarl|sas|sasu|srl|corp|corporation|co|company|"
    r"gmbh|ag|bv|nv|oy|ab|as|aps|sro|spol|kft|zrt|doo|shpk|ltda|spa|plc|pty|pte)\b"
)
NON_ALNUM_RE = re.compile(r"[^a-z0-9]+")
MULTI_SPACE_RE = re.compile(r"\s+")

# Postal state/ZIP at the end of US D&B addresses, e.g.:
#   "2355 Westwood Blvd #145, Los Angeles, CA 90064"
#   "2651 22ND St San Francisco, 94110 United States"
#   "Orlando, FL"
US_POSTAL_TAIL_RE = re.compile(
    r",\s*(?:([A-Z]{2})\s+)?(\d{5})(?:-\d{4})?(?:\s+United States|\s+USA|\s+US)?\s*$",
    re.IGNORECASE,
)
US_STATE_ONLY_TAIL_RE = re.compile(
    r",\s*([A-Z]{2})(?:\s+United States|\s+USA|\s+US)?\s*$"
)

VETO_OR_LIQUIDATION_RE = re.compile(
    r"\b(likvidac|liquidat|dissolv|bankrupt|insolven|inactive|struck\s+off|"
    r"bank|banque|banco|banking|fintech|forex|broker|brokerage|securities|"
    r"finance|financial|financiero|financiere|capital|invest|investment|investments|"
    r"fund|funds|asset|assets|wealth|credit|loan|loans|lending|mortgage|"
    r"insurance|assurance|seguros|trust|trustees|holding|holdings|crypto|bitcoin|"
    r"blockchain|payment|payments|hospital|clinic|medical|healthcare|pharma|pharmacy|"
    r"cannabis|cbd|vape|tobacco|liquor|casino|betting|gambling|lottery|government|"
    r"ministry|federal|municipal|embassy|consulate|military|telecom|petroleum)\b",
    re.IGNORECASE,
)
AGENT_OR_SHELL_ADDR_RE = re.compile(
    r"(30\s+n\.?\s+gould|sheridan,\s*wy|2108\s+n\s+st|1401\s+21st\s+st|"
    r"\bc\s*/\s*o\b|\bp\.?o\.?\s*box\b|\bpmb\s*\d|,\s*(?:WY|DE|NV|NM)\b|"
    r"\b(?:wyoming|delaware|nevada|new\s+mexico)\b)",
    re.IGNORECASE,
)


def clean_field(val: str) -> str:
    if not val:
        return ""
    return (
        str(val)
        .replace("\t", " ")
        .replace("\r", " ")
        .replace("\n", " ")
        .strip()
    )


def norm_company_key_bg(s: str) -> str:
    """Identical to `normCompanyKeyBg` in `company-doc-downloader-ext/background.js`."""
    if not s:
        return ""
    nfkd = unicodedata.normalize("NFKD", str(s))
    stripped = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    lowered = stripped.lower()
    alnum = NON_ALNUM_RE.sub(" ", lowered)
    no_suffix = SUFFIX_RE.sub(" ", alnum)
    return MULTI_SPACE_RE.sub(" ", no_suffix).strip()


def compress_deterministic_bytes(lines: list[str]) -> bytes:
    payload = ("\n".join(lines) + ("\n" if lines else "")).encode("utf-8")
    buf = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", fileobj=buf, compresslevel=9, mtime=0) as gz:
        gz.write(payload)
    return buf.getvalue()


def write_deterministic_gzip(path: str, lines: list[str]) -> int:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    gz_bytes = compress_deterministic_bytes(lines)
    with open(path, "wb") as f:
        f.write(gz_bytes)
    return len(gz_bytes)


def classify_us_states(address: str) -> list[str]:
    """
    Classify a US row into zero or more clean-state sub-shards:
      - US_CA: California (`, CA ` / tail CA / `California` without conflicting ZIP / ZIP 90000..96199)
      - US_FL: Florida (`, FL ` / tail FL / `Florida` without conflicting ZIP / ZIP 32000..34999)
      - US_CO: Colorado (`, CO ` / tail CO / `Colorado` without conflicting ZIP / ZIP 80000..81699)
      - US_TX: Texas (`, TX ` / tail TX / `Texas` without conflicting ZIP / ZIP 75000..79999)
      - US_NC_GA_WA: NC/GA/WA/IL/OH by state abbr or ZIP3 in 270..289, 300..319, 980..994, 600..629, 430..459
    """
    if not address:
        return []

    tags = []
    m_zip = US_POSTAL_TAIL_RE.search(address)
    postal_st = (m_zip.group(1) or "").upper() if m_zip else ""
    zip5 = int(m_zip.group(2)) if m_zip else None
    zip3 = (zip5 // 100) if zip5 is not None else None

    if not postal_st and zip5 is None:
        m_st = US_STATE_ONLY_TAIL_RE.search(address)
        if m_st:
            postal_st = m_st.group(1).upper()

    # California
    is_ca = False
    if postal_st == "CA" or (zip5 is not None and 90000 <= zip5 <= 96199):
        is_ca = True
    elif zip5 is None and not postal_st and (", CA " in address or "California" in address):
        is_ca = True
    if is_ca:
        tags.append("US_CA")

    # Florida
    is_fl = False
    if postal_st == "FL" or (zip5 is not None and 32000 <= zip5 <= 34999):
        is_fl = True
    elif zip5 is None and not postal_st and (", FL " in address or "Florida" in address):
        is_fl = True
    if is_fl:
        tags.append("US_FL")

    # Colorado
    is_co = False
    if postal_st == "CO" or (zip5 is not None and 80000 <= zip5 <= 81699):
        is_co = True
    elif zip5 is None and not postal_st and (", CO " in address or "Colorado" in address):
        is_co = True
    if is_co:
        tags.append("US_CO")

    # Texas
    is_tx = False
    if postal_st == "TX" or (zip5 is not None and 75000 <= zip5 <= 79999):
        is_tx = True
    elif zip5 is None and not postal_st and (", TX " in address or "Texas" in address):
        is_tx = True
    if is_tx:
        tags.append("US_TX")

    # NC / GA / WA / IL / OH
    is_multi = False
    if postal_st in ("NC", "GA", "WA", "IL", "OH"):
        is_multi = True
    elif zip3 is not None and (
        270 <= zip3 <= 289
        or 300 <= zip3 <= 319
        or 980 <= zip3 <= 994
        or 600 <= zip3 <= 629
        or 430 <= zip3 <= 459
    ):
        is_multi = True
    elif zip5 is None and not postal_st and any(
        tok in address
        for tok in (", NC ", ", GA ", ", WA ", ", IL ", ", OH ", "North Carolina", "Georgia", "Illinois", "Ohio")
    ):
        is_multi = True
    if is_multi:
        tags.append("US_NC_GA_WA")

    return tags


def cc_quality_sort_key(rec: tuple[str, str, str, str]) -> tuple[int, str, str]:
    """
    Put clean rows FIRST in `cc/*.tsv.gz`:
      - len(address) >= 20
      - len(company_name) <= 58
      - ' - ' not in company_name
      - not starting with non-letters (company_name[0].isalpha())
    Within clean rows, place Ads-Safe active legal entities (no liquidation/veto keywords,
    no registered-agent cluster / PO Box / US shell-state address, len >= 7, no '=' artifacts)
    at tier 0 so page 1/2/3 yields top-quality legal entities immediately.
    """
    duns, cname, addr, _ = rec
    is_clean = (
        len(addr) >= 20
        and 1 <= len(cname) <= 58
        and (" - " not in cname)
        and cname[0].isalpha()
    )
    if is_clean:
        is_prime = (
            len(cname) >= 7
            and cname[0].isascii()
            and ("=" not in cname)
            and ("\\" not in cname)
            and ("#ERROR!" not in cname.upper())
            and not VETO_OR_LIQUIDATION_RE.search(cname)
            and not AGENT_OR_SHELL_ADDR_RE.search(addr)
        )
        tier = 0 if is_prime else 1
    else:
        tier = 2
    return (tier, cname, duns)


def build_shards() -> dict:
    t0 = time.time()
    if not os.path.isfile(DB_PATH):
        raise FileNotFoundError(f"Database not found: {DB_PATH}")

    duns_p2_dir = os.path.join(OUT_DIR, "duns_p2")
    cc_dir = os.path.join(OUT_DIR, "cc")
    name_p1_dir = os.path.join(OUT_DIR, "name_p1")
    for sub in (duns_p2_dir, cc_dir, name_p1_dir):
        os.makedirs(sub, exist_ok=True)
        for old_fn in os.listdir(sub):
            if old_fn.endswith(".gz"):
                os.remove(os.path.join(sub, old_fn))

    duns_p2_buckets: dict[str, list[tuple[str, str, str, str]]] = {
        f"{i:02d}": [] for i in range(100)
    }
    cc_buckets: dict[str, list[tuple[str, str, str, str]]] = {}
    us_state_buckets: dict[str, list[tuple[str, str, str, str]]] = {
        "US_CA": [],
        "US_FL": [],
        "US_CO": [],
        "US_TX": [],
        "US_NC_GA_WA": [],
    }
    all_name_keys = [chr(c) for c in range(ord("a"), ord("z") + 1)] + [str(d) for d in range(10)] + ["_"]
    name_p1_buckets: dict[str, list[tuple[str, str, str, str, str]]] = {k: [] for k in all_name_keys}

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT duns, company_name, address, country FROM companies")

    total_companies = 0
    while True:
        batch = cur.fetchmany(50_000)
        if not batch:
            break
        for raw_duns, raw_name, raw_addr, raw_cc in batch:
            duns = clean_field(raw_duns)
            if not duns:
                continue
            if len(duns) < 9 and duns.isdigit():
                duns = duns.zfill(9)
            cname = clean_field(raw_name)
            addr = clean_field(raw_addr)
            cc = clean_field(raw_cc).upper()
            if not cc:
                continue

            total_companies += 1
            rec = (duns, cname, addr, cc)

            p2 = duns[:2] if (len(duns) >= 2 and duns[:2].isdigit()) else "00"
            duns_p2_buckets[p2].append(rec)

            cc_buckets.setdefault(cc, []).append(rec)
            if cc == "US":
                for st_tag in classify_us_states(addr):
                    us_state_buckets[st_tag].append(rec)

            nn = norm_company_key_bg(cname)
            first_ch = nn[0] if (nn and ("a" <= nn[0] <= "z" or "0" <= nn[0] <= "9")) else "_"
            name_p1_buckets[first_ch].append((nn, duns, cname, addr, cc))

    conn.close()

    max_shard_bytes = 0
    max_shard_rel = ""
    total_compressed_bytes = 0
    total_shard_files = 0

    # 1. Write Shard Set A: duns_p2/00.tsv.gz .. 99.tsv.gz
    for p2 in sorted(duns_p2_buckets.keys()):
        rows = sorted(duns_p2_buckets[p2], key=lambda r: r[0])
        lines = [f"{r[0]}\t{r[1]}\t{r[2]}\t{r[3]}" for r in rows]
        out_path = os.path.join(duns_p2_dir, f"{p2}.tsv.gz")
        sz = write_deterministic_gzip(out_path, lines)
        total_compressed_bytes += sz
        total_shard_files += 1
        if sz > max_shard_bytes:
            max_shard_bytes = sz
            max_shard_rel = f"duns_p2/{p2}.tsv.gz"

    # 2. Write Shard Set B: cc/<CC>.tsv.gz (144 countries) + 5 US state sub-shards
    country_counts: dict[str, int] = {}
    for cc in sorted(cc_buckets.keys()):
        rows = sorted(cc_buckets[cc], key=cc_quality_sort_key)
        country_counts[cc] = len(rows)
        lines = [f"{r[0]}\t{r[1]}\t{r[2]}\t{r[3]}" for r in rows]
        out_path = os.path.join(cc_dir, f"{cc}.tsv.gz")
        sz = write_deterministic_gzip(out_path, lines)
        total_compressed_bytes += sz
        total_shard_files += 1
        if sz > max_shard_bytes:
            max_shard_bytes = sz
            max_shard_rel = f"cc/{cc}.tsv.gz"

    us_state_counts: dict[str, int] = {}
    for st_tag in ("US_CA", "US_FL", "US_CO", "US_TX", "US_NC_GA_WA"):
        rows = sorted(us_state_buckets[st_tag], key=cc_quality_sort_key)
        us_state_counts[st_tag] = len(rows)
        lines = [f"{r[0]}\t{r[1]}\t{r[2]}\t{r[3]}" for r in rows]
        out_path = os.path.join(cc_dir, f"{st_tag}.tsv.gz")
        sz = write_deterministic_gzip(out_path, lines)
        total_compressed_bytes += sz
        total_shard_files += 1
        if sz > max_shard_bytes:
            max_shard_bytes = sz
            max_shard_rel = f"cc/{st_tag}.tsv.gz"

    # 3. Write Shard Set C: name_p1/<key>.tsv.gz (a..z, 0..9, _)
    name_p1_counts: dict[str, int] = {}
    for key in all_name_keys:
        bucket = name_p1_buckets[key]
        if not bucket:
            continue
        name_p1_counts[key] = len(bucket)
        rows_by_norm = sorted(bucket, key=lambda r: (r[0], r[1]))
        lines = [f"{r[1]}\t{r[2]}\t{r[3]}\t{r[4]}" for r in rows_by_norm]
        gz_bytes = compress_deterministic_bytes(lines)
        # If pure global norm_name order exceeds 5,000,000 bytes (e.g. 'a' with 184k rows across 144 countries),
        # group by (country, norm_name, duns) so every country block remains sorted by norm_name AND DEFLATE's
        # 32KB window keeps the shard strictly < 5,000,000 bytes.
        if len(gz_bytes) >= MAX_SHARD_BYTES_LIMIT:
            rows_grouped = sorted(bucket, key=lambda r: (r[4], r[3][-25:], r[0], r[1]))
            lines = [f"{r[1]}\t{r[2]}\t{r[3]}\t{r[4]}" for r in rows_grouped]
            gz_bytes = compress_deterministic_bytes(lines)

        out_path = os.path.join(name_p1_dir, f"{key}.tsv.gz")
        with open(out_path, "wb") as f:
            f.write(gz_bytes)
        sz = len(gz_bytes)
        total_compressed_bytes += sz
        total_shard_files += 1
        if sz > max_shard_bytes:
            max_shard_bytes = sz
            max_shard_rel = f"name_p1/{key}.tsv.gz"

    manifest = {
        "version": "4.9.0",
        "total_companies": total_companies,
        "total_countries": len(country_counts),
        "country_counts": country_counts,
        "us_state_counts": us_state_counts,
        "name_p1_counts": name_p1_counts,
        "total_shards": total_shard_files,
        "total_compressed_bytes": total_compressed_bytes,
        "max_shard_bytes": max_shard_bytes,
        "max_shard_path": max_shard_rel,
    }
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2, sort_keys=False)
        f.write("\n")

    elapsed = time.time() - t0
    print(
        f"[OK] Built {total_shard_files} deterministic .tsv.gz shards in {elapsed:.1f}s | "
        f"companies={total_companies:,} | countries={len(country_counts)} | "
        f"total_gz={total_compressed_bytes / (1024 * 1024):.2f} MiB | "
        f"max_shard={max_shard_rel} ({max_shard_bytes:,} bytes)"
    )
    return manifest


if __name__ == "__main__":
    m = build_shards()
    if m["max_shard_bytes"] >= MAX_SHARD_BYTES_LIMIT:
        print(
            f"[ERROR] max_shard_bytes={m['max_shard_bytes']:,} exceeds {MAX_SHARD_BYTES_LIMIT:,}!",
            file=sys.stderr,
        )
        sys.exit(1)
