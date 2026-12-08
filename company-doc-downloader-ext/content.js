(() => {
  if (window.__companyDocProInjected) return;
  window.__companyDocProInjected = true;

  const VETO_RE = /\b(bank|banque|banco|banking|fx|forex|broker|brokers|securities|finance|financial|financiero|capital|invest|investment|investments|fund|funds|credit|loan|lending|insurance|assurance|trust|crypto|bitcoin|blocker|aggregator|hospital|clinic|medical|healthcare|anesthesia|pharma|pharmacy|liquor|casino|betting|government|ministry|airport|military|navy|telecom)\b/i;

  function normCountryText(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toUpperCase()
      .replace(/[^A-Z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Bảng ánh xạ đầy đủ 240+ quốc gia (hỗ trợ cả giao diện Google Ads Tiếng Việt & Tiếng Anh)
  const COUNTRY_NORM_MAP = {
    "UNITED STATES": "US", "UNITED STATES OF AMERICA": "US", "USA": "US", "HOA KY": "US", "MY": "US",
    "CZECHIA": "CZ", "CZECH REPUBLIC": "CZ", "CONG HOA SEC": "CZ", "SEC": "CZ",
    "FRANCE": "FR", "PHAP": "FR",
    "UNITED KINGDOM": "GB", "GREAT BRITAIN": "GB", "UK": "GB", "VUONG QUOC ANH": "GB",
    "CANADA": "CA",
    "AUSTRALIA": "AU", "UC": "AU",
    "NEW ZEALAND": "NZ",
    "ECUADOR": "EC",
    "CHILE": "CL",
    "SOUTH AFRICA": "ZA", "NAM PHI": "ZA",
    "IRELAND": "IE", "AI LEN": "IE",
    "SWITZERLAND": "CH", "THUY SI": "CH", "THUY SY": "CH",
    "GERMANY": "DE", "DUC": "DE",
    "COSTA RICA": "CR",
    "URUGUAY": "UY",
    "GEORGIA": "GE", "GRUZIA": "GE",
    "JAMAICA": "JM",
    "DENMARK": "DK", "DAN MACH": "DK",
    "BELGIUM": "BE", "BI": "BE",
    "FINLAND": "FI", "PHAN LAN": "FI",
    "AUSTRIA": "AT", "AO": "AT",
    "NORWAY": "NO", "NA UY": "NO",
    "SWEDEN": "SE", "THUY DIEN": "SE",
    "NETHERLANDS": "NL", "THE NETHERLANDS": "NL", "HA LAN": "NL",
    "ESTONIA": "EE",
    "POLAND": "PL", "BA LAN": "PL",
    "MAURITIUS": "MU",
    "RWANDA": "RW",
    "BOTSWANA": "BW",
    "TUNISIA": "TN",
    "NAMIBIA": "NA",
    "ALBANIA": "AL",
    "GUATEMALA": "GT",
    "PARAGUAY": "PY",
    "PERU": "PE",
    "ARGENTINA": "AR",
    "COLOMBIA": "CO",
    "BRAZIL": "BR", "BRASIL": "BR",
    "MEXICO": "MX",
    "PANAMA": "PA",
    "DOMINICAN REPUBLIC": "DO", "CONG HOA DOMINICA": "DO",
    "BOLIVIA": "BO",
    "VENEZUELA": "VE",
    "HONDURAS": "HN",
    "NICARAGUA": "NI",
    "EL SALVADOR": "SV",
    "GUYANA": "GY",
    "SURINAME": "SR",
    "BELIZE": "BZ",
    "BAHAMAS": "BS",
    "BARBADOS": "BB",
    "TRINIDAD AND TOBAGO": "TT",
    "SAINT LUCIA": "LC", "ST LUCIA": "LC",
    "SAINT VINCENT": "VC", "ST VINCENT": "VC", "SAINT VINCENT AND THE GRENADINES": "VC",
    "SAINT KITTS AND NEVIS": "KN", "ST KITTS AND NEVIS": "KN", "SAINT KITTS": "KN",
    "ANTIGUA AND BARBUDA": "AG",
    "DOMINICA": "DM",
    "GRENADA": "GD",
    "HAITI": "HT",
    "SPAIN": "ES", "TAY BAN NHA": "ES",
    "PORTUGAL": "PT", "BO DAO NHA": "PT",
    "ITALY": "IT", "Y": "IT",
    "GREECE": "GR", "HY LAP": "GR",
    "HUNGARY": "HU",
    "ROMANIA": "RO", "RUMANI": "RO",
    "BULGARIA": "BG",
    "SLOVAKIA": "SK",
    "SLOVENIA": "SI",
    "CROATIA": "HR",
    "SERBIA": "RS",
    "LITHUANIA": "LT", "LITVA": "LT",
    "LATVIA": "LV",
    "LUXEMBOURG": "LU",
    "ICELAND": "IS",
    "MALTA": "MT",
    "CYPRUS": "CY", "DAO SIP": "CY",
    "MONACO": "MC",
    "LIECHTENSTEIN": "LI",
    "ANDORRA": "AD",
    "SAN MARINO": "SM",
    "BOSNIA AND HERZEGOVINA": "BA",
    "NORTH MACEDONIA": "MK", "MACEDONIA": "MK",
    "MONTENEGRO": "ME",
    "MOLDOVA": "MD",
    "UKRAINE": "UA", "UCRAINA": "UA",
    "TURKEY": "TR", "TURKIYE": "TR", "THO NHI KY": "TR",
    "ISRAEL": "IL",
    "UNITED ARAB EMIRATES": "AE", "UAE": "AE", "CAC TIEU VUONG QUOC A RAP THONG NHAT": "AE",
    "SAUDI ARABIA": "SA", "A RAP XE UT": "SA",
    "QATAR": "QA",
    "KUWAIT": "KW",
    "BAHRAIN": "BH",
    "OMAN": "OM",
    "JORDAN": "JO",
    "LEBANON": "LB", "LI BANG": "LB",
    "EGYPT": "EG", "AI CAP": "EG",
    "MOROCCO": "MA", "MA ROC": "MA",
    "ALGERIA": "DZ", "AN GIE RI": "DZ",
    "SENEGAL": "SN",
    "GABON": "GA",
    "GHANA": "GH",
    "KENYA": "KE",
    "NIGERIA": "NG",
    "UGANDA": "UG",
    "ZAMBIA": "ZM",
    "ZIMBABWE": "ZW",
    "TANZANIA": "TZ",
    "ETHIOPIA": "ET",
    "CAMEROON": "CM",
    "COTE D IVOIRE": "CI", "IVORY COAST": "CI", "BO BIEN NGA": "CI",
    "ANGOLA": "AO",
    "MOZAMBIQUE": "MZ",
    "MADAGASCAR": "MG",
    "JAPAN": "JP", "NHAT BAN": "JP", "NHAT": "JP",
    "SOUTH KOREA": "KR", "REPUBLIC OF KOREA": "KR", "KOREA": "KR", "HAN QUOC": "KR",
    "SINGAPORE": "SG",
    "VIETNAM": "VN", "VIET NAM": "VN",
    "THAILAND": "TH", "THAI LAN": "TH",
    "MALAYSIA": "MY",
    "INDONESIA": "ID",
    "PHILIPPINES": "PH",
    "HONG KONG": "HK", "HONG KONG SAR": "HK",
    "TAIWAN": "TW", "DAI LOAN": "TW",
    "CHINA": "CN", "TRUNG QUOC": "CN",
    "INDIA": "IN", "AN DO": "IN",
    "PAKISTAN": "PK",
    "BANGLADESH": "BD",
    "SRI LANKA": "LK",
    "NEPAL": "NP",
    "CAMBODIA": "KH", "CAMPUCHIA": "KH",
    "LAOS": "LA", "LAO": "LA",
    "MYANMAR": "MM",
    "MONGOLIA": "MN", "MONG CO": "MN",
    "KAZAKHSTAN": "KZ",
    "UZBEKISTAN": "UZ",
    "AZERBAIJAN": "AZ",
    "ARMENIA": "AM",
    "BRUNEI": "BN",
    "MACAO": "MO", "MACAU": "MO",
    "FIJI": "FJ",
    "PAPUA NEW GUINEA": "PG"
  };

  function resolveCountryCode(rawLoc) {
    const rawTrim = String(rawLoc || "").trim();
    if (!rawTrim) return "ALL";
    if (/^[A-Za-z]{2}$/.test(rawTrim)) return rawTrim.toUpperCase();
    const mParen = rawTrim.match(/\(([A-Z]{2})\)/);
    if (mParen) return mParen[1];
    const clean = normCountryText(rawTrim);
    if (!clean) return "ALL";
    if (COUNTRY_NORM_MAP[clean]) return COUNTRY_NORM_MAP[clean];
    const sortedEntries = Object.entries(COUNTRY_NORM_MAP).sort((a, b) => b[0].length - a[0].length);
    for (const [k, v] of sortedEntries) {
      if (k.length >= 4 && clean.includes(k)) return v;
    }
    return "ALL";
  }

  function detectAdvertiserOnPage() {
    const text = document.body ? document.body.innerText : "";
    if (!text) return null;
    const mAdv =
      text.match(/(?:ADVERTISER|NHÀ QUẢNG CÁO)\s*\n+\s*([^\n\r]+)/i) ||
      text.match(/(?:Advertiser name|Tên nhà quảng cáo)\s*[:\n]+\s*([^\n\r]+)/i) ||
      text.match(/(?:Organization name|Tên tổ chức)\s*[:\n]+\s*([^\n\r]+)/i) ||
      text.match(/(?:Legal name|Tên pháp lý)\s*[:\n]+\s*([^\n\r]+)/i);
    if (!mAdv) return null;
    const companyName = mAdv[1].trim();
    if (!companyName || companyName.length < 3 || companyName.length > 95) return null;
    const mLoc =
      text.match(/(?:LOCATION|VỊ TRÍ|QUỐC GIA)\s*\n+\s*([^\n\r]+)/i) ||
      text.match(/(?:Billing country|Quốc gia thanh toán|Quốc gia lập hóa đơn)\s*[:\n]+\s*([^\n\r]+)/i);
    const country = mLoc ? resolveCountryCode(mLoc[1]) : "ALL";
    const vetoMatch = companyName.match(VETO_RE);
    return { companyName, country, vetoWord: vetoMatch ? vetoMatch[1] : "" };
  }

  function ensureFloatingBar() {
    const info = detectAdvertiserOnPage();
    let bar = document.getElementById("cdp-floating-bar");
    if (!info) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "cdp-floating-bar";
      bar.style.cssText = [
        "position:fixed",
        "bottom:18px",
        "right:18px",
        "z-index:2147483647",
        "background:linear-gradient(135deg,#0f172a,#1e293b)",
        "color:#f8fafc",
        "border:2px solid #10b981",
        "border-radius:12px",
        "padding:10px 14px",
        "box-shadow:0 10px 28px rgba(0,0,0,0.45)",
        "font-family:'Segoe UI',Arial,sans-serif",
        "font-size:12.5px",
        "display:flex",
        "align-items:center",
        "gap:8px"
      ].join(";");
      document.body.appendChild(bar);
    }

    if (bar.dataset.company === info.companyName && bar.dataset.country === info.country) {
      return;
    }
    bar.dataset.company = info.companyName;
    bar.dataset.country = info.country;
    bar.style.borderColor = info.vetoWord ? "#ef4444" : "#10b981";
    const ccLabel = info.country === "ALL" ? "Tự nhận diện QG" : info.country;

    const warnLine = info.vetoWord
      ? `<div style="font-size:10.5px;color:#fca5a5;font-weight:800;">⚠️ CẢNH BÁO TỪ KHÓA NHẠY CẢM '${info.vetoWord.toUpperCase()}' (DỄ BỊ KHÓA G2RS / LIVE XMDT!)</div>`
      : `<div style="font-size:10.5px;color:#6ee7b7;font-weight:700;">🛡️ ĐÃ KIỂM TRA TÊN SẠCH (${ccLabel}) • COMPANY DOC PRO</div>`;

    bar.innerHTML = `
      <div>
        ${warnLine}
        <div style="font-size:13.5px;font-weight:800;color:#fde047;">${info.companyName}</div>
      </div>
      <button id="cdp-btn-template" style="cursor:pointer;background:#10b981;color:#042f2e;border:none;border-radius:8px;padding:8px 11px;font-weight:800;font-size:11.5px;">
        🏛️ Tải Giấy ĐKKD Gốc (${ccLabel}) + Ghi Sheet
      </button>
      <button id="cdp-btn-portal" style="cursor:pointer;background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:8px;padding:8px 10px;font-weight:700;font-size:11.5px;">
        🌐 Bản Cổng Web
      </button>
    `;

    const bindDownloadBtn = (btn, mode, defaultLabel, defaultBg) => {
      btn.addEventListener("click", () => {
        btn.disabled = true;
        btn.textContent = "⏳ Đang tải & ghi Sheet...";
        chrome.runtime.sendMessage(
          {
            action: "GENERATE_AND_DOWNLOAD_PDF",
            company: {
              company_name: info.companyName,
              country: info.country,
              mode
            }
          },
          resp => {
            btn.disabled = false;
            if (resp && resp.ok) {
              btn.textContent = `✅ Đã tải PDF (${resp.country || ccLabel}) & ghi Sheet!`;
              btn.style.background = "#38bdf8";
              btn.style.color = "#0f172a";
            } else {
              btn.textContent = "⚠️ Mở trang in dự phòng";
              btn.style.background = "#fbbf24";
            }
            setTimeout(() => {
              btn.textContent = defaultLabel;
              btn.style.background = defaultBg;
              btn.style.color = mode === "template" ? "#042f2e" : "#e2e8f0";
            }, 3000);
          }
        );
      });
    };

    bindDownloadBtn(bar.querySelector("#cdp-btn-template"), "template", `🏛️ Tải Giấy ĐKKD Gốc (${ccLabel}) + Ghi Sheet`, "#10b981");
    bindDownloadBtn(bar.querySelector("#cdp-btn-portal"), "portal", "🌐 Bản Cổng Web", "#1e293b");
  }

  setInterval(ensureFloatingBar, 2500);
})();
