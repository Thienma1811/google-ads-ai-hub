(() => {
  if (window.__companyDocProInjected) return;
  window.__companyDocProInjected = true;

  const VETO_RE = /\b(bank|banque|banco|banking|fx|forex|broker|brokers|securities|finance|financial|financiero|capital|invest|investment|investments|fund|funds|credit|loan|lending|insurance|assurance|trust|crypto|bitcoin|hospital|clinic|medical|healthcare|anesthesia|pharma|pharmacy|liquor|casino|betting|government|ministry|airport|military|navy|telecom)\b/i;

  const COUNTRY_NAME_MAP = {
    "UNITED STATES": "US", "USA": "US", "HOA KỲ": "US", "MỸ": "US",
    "FRANCE": "FR", "PHÁP": "FR",
    "UNITED KINGDOM": "GB", "UK": "GB", "VƯƠNG QUỐC ANH": "GB", "ANH": "GB",
    "CANADA": "CA",
    "AUSTRALIA": "AU", "ÚC": "AU",
    "NEW ZEALAND": "NZ",
    "URUGUAY": "UY",
    "SINGAPORE": "SG",
    "VIETNAM": "VN", "VIỆT NAM": "VN",
    "TRINIDAD AND TOBAGO": "TT", "TRINIDAD & TOBAGO": "TT",
    "GABON": "GA",
    "SENEGAL": "SN", "SÉNÉGAL": "SN",
    "SAINT LUCIA": "LC", "ST. LUCIA": "LC",
    "SAINT VINCENT": "VC", "ST. VINCENT": "VC", "SAINT VINCENT AND THE GRENADINES": "VC",
    "SAINT KITTS": "KN", "ST. KITTS": "KN", "SAINT KITTS AND NEVIS": "KN",
    "ANTIGUA AND BARBUDA": "AG",
    "GERMANY": "DE", "ĐỨC": "DE",
    "POLAND": "PL", "BA LAN": "PL"
  };

  function resolveCountryCode(rawLoc) {
    const clean = String(rawLoc || "").trim().toUpperCase();
    if (!clean) return "US";
    if (/^[A-Z]{2}$/.test(clean)) return clean;
    if (COUNTRY_NAME_MAP[clean]) return COUNTRY_NAME_MAP[clean];
    for (const [k, v] of Object.entries(COUNTRY_NAME_MAP)) {
      if (clean.includes(k)) return v;
    }
    return "US";
  }

  function detectAdvertiserOnPage() {
    const text = document.body ? document.body.innerText : "";
    if (!text) return null;
    const mAdv =
      text.match(/(?:ADVERTISER|NHÀ QUẢNG CÁO)\s*\n+\s*([^\n\r]+)/i) ||
      text.match(/(?:Advertiser name|Tên nhà quảng cáo)\s*[:\n]+\s*([^\n\r]+)/i) ||
      text.match(/(?:Organization name|Tên tổ chức)\s*[:\n]+\s*([^\n\r]+)/i);
    if (!mAdv) return null;
    const companyName = mAdv[1].trim();
    if (!companyName || companyName.length < 3 || companyName.length > 95) return null;
    const mLoc =
      text.match(/(?:LOCATION|VỊ TRÍ|QUỐC GIA)\s*\n+\s*([^\n\r]+)/i) ||
      text.match(/Billing country\s*[:\n]+\s*([^\n\r]+)/i);
    const country = mLoc ? resolveCountryCode(mLoc[1]) : "US";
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

    const warnLine = info.vetoWord
      ? `<div style="font-size:10.5px;color:#fca5a5;font-weight:800;">⚠️ CẢNH BÁO TỪ KHÓA NHẠY CẢM '${info.vetoWord.toUpperCase()}' (DỄ BỊ KHÓA G2RS / LIVE XMDT!)</div>`
      : `<div style="font-size:10.5px;color:#6ee7b7;font-weight:700;">🛡️ ĐÃ KIỂM TRA TÊN SẠCH (${info.country}) • COMPANY DOC PRO</div>`;

    bar.innerHTML = `
      <div>
        ${warnLine}
        <div style="font-size:13.5px;font-weight:800;color:#fde047;">${info.companyName}</div>
      </div>
      <button id="cdp-btn-template" style="cursor:pointer;background:#10b981;color:#042f2e;border:none;border-radius:8px;padding:8px 11px;font-weight:800;font-size:11.5px;">
        🏛️ Tải Giấy ĐKKD Gốc (${info.country}) + Ghi Sheet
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
              btn.textContent = "✅ Đã tải PDF & ghi Sheet!";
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

    bindDownloadBtn(bar.querySelector("#cdp-btn-template"), "template", `🏛️ Tải Giấy ĐKKD Gốc (${info.country}) + Ghi Sheet`, "#10b981");
    bindDownloadBtn(bar.querySelector("#cdp-btn-portal"), "portal", "🌐 Bản Cổng Web", "#1e293b");
  }

  setInterval(ensureFloatingBar, 2500);
})();
