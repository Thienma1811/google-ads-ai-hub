const API_BASE = "http://localhost:8686";
const USER_SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";
const USER_SHEET_URL = `https://docs.google.com/spreadsheets/d/${USER_SHEET_ID}/edit`;

const countrySelect = document.getElementById("countrySelect");
const searchInput = document.getElementById("searchInput");
const btnSearch = document.getElementById("btnSearch");
const btnInstantDunsDownload = document.getElementById("btnInstantDunsDownload");
const btnBrowseCountry = document.getElementById("btnBrowseCountry");
const btnLoadMoreLive = document.getElementById("btnLoadMoreLive");
const btnDetectTab = document.getElementById("btnDetectTab");
const btnClearResults = document.getElementById("btnClearResults");
const btnOpenFullTab = document.getElementById("btnOpenFullTab");
const btnOpenPopupWin = document.getElementById("btnOpenPopupWin");
const btnToggleExtraTools = document.getElementById("btnToggleExtraTools");
const extraToolsRow = document.getElementById("extraToolsRow");
const filterAdsSafe = document.getElementById("filterAdsSafe");
const filterYear = document.getElementById("filterYear");
const filterSource = document.getElementById("filterSource");
const filterLimit = document.getElementById("filterLimit");
const btnPickCleanUnused = document.getElementById("btnPickCleanUnused");
const btnInstantPortal = document.getElementById("btnInstantPortal");
const btnInstantTemplate = document.getElementById("btnInstantTemplate");
const btnToggleGuide = document.getElementById("btnToggleGuide");
const btnToggleCustom = document.getElementById("btnToggleCustom");
const btnToggleAppsScript = document.getElementById("btnToggleAppsScript");
const appsScriptBox = document.getElementById("appsScriptBox");
const customForm = document.getElementById("customForm");
const countryGuideBox = document.getElementById("countryGuideBox");
const statusMsg = document.getElementById("statusMsg");
const resultsList = document.getElementById("resultsList");
const apiStatus = document.getElementById("apiStatus");
const quickChips = document.querySelectorAll(".chip-btn");

const appsScriptUrlInput = document.getElementById("appsScriptUrlInput");
const btnSaveAppsScriptUrl = document.getElementById("btnSaveAppsScriptUrl");
const btnAutoInstallAppsScript = document.getElementById("btnAutoInstallAppsScript");
const btnCopyAppsScriptCode = document.getElementById("btnCopyAppsScriptCode");
const appsScriptBadge = document.getElementById("appsScriptBadge");

let __isLocalServerOnline = false;
let __usedCompaniesMap = {};
let __isGuideExpanded = false;

// BẢNG XẾP HẠNG ƯU TIÊN DÙNG TRƯỚC (HIỂN THỊ TÓM TẮT 1 DÒNG DỄ HIỂU TUYỆT ĐỐI)
const PRIORITY_RANK_NOTES = {
  US: { rank: "#1", summary: "0% Bắt cọc trả trước • Có sẵn 230 file PDF Gốc Bang California Thật 100% (Đậu XMDT 98%)" },
  CZ: { rank: "#2", summary: "0% Bắt cọc trả trước • Bấm Tải là Tool tự lấy PDF Nhị Phân Gốc từ Bộ Tư Pháp Séc ($0)" },
  FR: { rank: "#3", summary: "0% Bắt cọc trả trước • Bấm 1 chạm tải PDF Gốc Viện Quốc Gia INPI Pháp ($0)" },
  GB: { rank: "#4", summary: "Tiếng Anh 100% • Tool tự tải Certificate of Incorporation gốc từ UK Companies House ($0)" },
  EC: { rank: "#5", summary: "0% Bắt cọc + Dùng thẳng USD của Mỹ • Chọn xác minh bằng Mã D-U-N-S 9 số ở Bước 1" },
  ZA: { rank: "#6", summary: "Số 1 Châu Phi (0% Bắt cọc + Tiếng Anh 100%) • Chọn xác minh bằng Mã D-U-N-S 9 số" },
  CL: { rank: "#7", summary: "Triple-Zero Nam Mỹ (0% Bắt cọc + 0 G2RS) • Chọn xác minh bằng Mã D-U-N-S 9 số" },
  CA: { rank: "#8", summary: "0% Bắt cọc + 0 G2RS Bắc Mỹ • Chọn xác minh bằng Mã D-U-N-S 9 số" }
};

// ============================================================================
// BỘ CHẤM ĐIỂM & LỌC THÔNG MINH 100 ĐIỂM TRÊN FRONTEND (ĐỒNG BỘ 100% VỚI PYTHON)
// ============================================================================
const JS_VETO_KEYWORDS_RE = /\b(bank|banque|banques|banco|banking|scotiabank|ecobank|fintech|mfin|fx|forex|broker|brokers|brokerage|corredor|bolsa|securities|stock\s+exchange|finance|finances|financial|financiero|financiere|financieres|capital|invest|investing|investment|investments|investissement|investissements|inversiones|treasury|fund|funds|asset|assets|wealth|credit|loan|loans|lending|mortgage|insurance|assurance|assurances|mutuelle|courtage|courtier|patrimoine|fiduciaire|seguros|ascoma|trust|trustees|holding|holdings|crypto|bitcoin|blockchain|token|wallet|remittance|payment|payments|bookkeeping|blocker|aggregator|hospital|clinic|medical|healthcare|anesthesia|nursing|pharma|pharmacy|drug|cannabis|cbd|vape|tobacco|liquor|casino|betting|gambling|lottery|government|ministry|federal|municipal|embassy|consulate|airport|petty\s+officers|navy|military|institut\s+pasteur|banque\s+mondiale|world\s+bank|telecom|telecommunications|petroleum|unilever|delivery\s+hero|law\s+inc|attorney|commodities)\b/i;

const JS_AGENT_CLUSTER_RE = /(30\s+n\.?\s+gould|sheridan,\s*wy|2108\s+n\s+st|1401\s+21st\s+st|sotheby\s+building|rodney\s+court|euro-caribbean\s+trustees|wilfred\s+services|morning\s+star\s+holdings|fortgate\s+offshore|corporate\s+agents|\bc\/o\b|\bp\.?o\.?\s*box\b|\bpmb\s*\d)/i;

const JS_WHITELIST_RE = /\b(logistics|logistique|hauling|freight|cargo|transport|shipping|warehousing|fulfillment|distribution|supply|packaging|crating|paper|apparel|textiles|garments|clothing|footwear|home|homes|furnishings|furniture|kitchen|decor|lighting|hardware|properties|realty|food|bakery|roastery|catering|hospitality|childcare|academy|adventures|printing|signage|studio|design|landscaping|cleaning|maintenance|auto|repair|farming|pasturas|agricola|alimentaire|glass|feeds|contractors|store|market|shop|lifestyle|color|music)\b/i;

function makeCompanyKey(item) {
  const cc = String(item.country || "US").toUpperCase().trim();
  const reg = String(item.registration_no || item.duns || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const nm = String(item.company_name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${cc}::${reg || nm}`;
}

async function loadUsedCompaniesMap() {
  try {
    const st = await chrome.storage.local.get(["cdp_used_companies"]);
    __usedCompaniesMap = st.cdp_used_companies || {};
  } catch (_) {
    __usedCompaniesMap = {};
  }
}

async function markCompanyUsed(item) {
  const key = makeCompanyKey(item);
  const prev = __usedCompaniesMap[key] || { count: 0 };
  __usedCompaniesMap[key] = {
    count: (prev.count || 0) + 1,
    company_name: item.company_name || "",
    country: item.country || "",
    lastAt: new Date().toISOString()
  };
  try {
    await chrome.storage.local.set({ cdp_used_companies: __usedCompaniesMap });
  } catch (_) { }
}

function isLiveGovBinaryEligible(rec) {
  const cc = String(rec.country || "").toUpperCase().trim();
  const regDigits = String(rec.registration_no || "").replace(/\D/g, "");
  if (rec.has_live_gov_pdf) return true;
  if (cc === "CZ" && regDigits.length >= 6 && regDigits.length <= 8) return true;
  if (cc === "GB" && /^(?:\d{6,8}|(?:SC|NI|OC|SO)\d{6})$/i.test(String(rec.registration_no || "").trim())) return true;
  return false;
}

function evaluateAdsCampSafetyJs(rec) {
  if (typeof rec.ads_score === "number" && Array.isArray(rec.ads_badges)) {
    return rec;
  }
  const cname = String(rec.company_name || "").trim();
  const addr = String(rec.address || "").trim();
  const cc = String(rec.country || "US").toUpperCase().trim();
  const state = String(rec.state || "").trim();
  const taxId = String(rec.tax_id || "").trim();
  const duns = String(rec.duns || "").trim();
  const lei = String(rec.lei || "").trim();
  const incDt = String(rec.incorporation_date || "").trim();
  const isRealPdf = Boolean(rec.is_real_gov_pdf && cc === "US");
  const hasLiveGov = isLiveGovBinaryEligible(rec);
  const hasOffReg = Boolean(rec.has_official_reg || lei || isRealPdf || hasLiveGov);

  const coreClean = cname.replace(/\b(llc|l\.l\.c\.|inc|inc\.|corp|corp\.|corporation|ltd|ltd\.|limited|co|company|sa|s\.a\.|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|srl|s\.r\.l\.)\b/gi, "");
  const coreLetters = coreClean.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (!cname || /^[@#=\\*?]/.test(cname) || cname.includes("=") || cname.includes("\\") || coreLetters.length < 3 || /^\d+\s*(llc|inc|ltd)\b/i.test(cname)) {
    return { ...rec, ads_veto: true, ads_veto_reason: "Tên pháp nhân quá ngắn hoặc chứa ký tự lạ", ads_score: 0, ads_tier: "F", ads_badges: ["⛔ Loại: Tên bất thường"] };
  }
  const mVeto = cname.match(JS_VETO_KEYWORDS_RE);
  if (mVeto) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Từ khóa cấm '${mVeto[1]}' (Kích hoạt khóa G2RS Tài chính / Y tế / Live XMDT)`, ads_score: 0, ads_tier: "F", ads_badges: [`⛔ VETO: Từ khóa '${mVeto[1]}'`] };
  }
  if (cc === "US" && taxId.includes("SOS-CA") && state && !["california", "ca"].includes(state.toLowerCase())) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Lệch bang đăng ký: Giấy California SOS nhưng địa chỉ ở ${state}`, ads_score: 0, ads_tier: "F", ads_badges: [`⛔ VETO: Lệch bang (${state})`] };
  }
  const mAgent = `${addr} ${rec.registered_agent || ""}`.match(JS_AGENT_CLUSTER_RE);
  if (mAgent && !mAgent[1].toLowerCase().includes("california secretary of state")) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Địa chỉ đại lý ảo dùng chung ('${mAgent[1]}')`, ads_score: 0, ads_tier: "F", ads_badges: ["⛔ VETO: Địa chỉ đại lý ảo"] };
  }
  if (addr.length < 16 || (cc === "UY" && String(rec.city || "").toLowerCase().includes("paraguay"))) {
    return { ...rec, ads_veto: true, ads_veto_reason: "Địa chỉ thiếu số nhà/đường phố chi tiết", ads_score: 0, ads_tier: "F", ads_badges: ["⛔ VETO: Địa chỉ thiếu chi tiết"] };
  }

  let score = 0;
  const badges = [];
  if (["US", "CA"].includes(cc)) { score += 25; badges.push("0 Cọc Trả Trước"); }
  else if (["CL", "EC", "CR", "UY", "CH", "GE"].includes(cc)) { score += 24; badges.push("Triple-Zero 0 Cọc"); }
  else if (["FR", "IE", "CZ", "DE", "DK", "BE", "FI", "AT", "EE", "HU", "GR", "LT", "IT", "NL", "NO", "SE", "PL"].includes(cc)) { score += 22; badges.push("Postpay Châu Âu"); }
  else if (["GB", "NZ", "AU", "JM", "GY", "AL"].includes(cc)) { score += 21; badges.push("Pháp nhân Tier-1"); }
  else if (["ZA", "MU", "RW", "TN", "BW", "NA", "UG", "ZM", "MA", "KE", "GT", "PY"].includes(cc)) { score += 20; badges.push("Postpay 0 Cọc"); }
  else if (["NG", "GH", "CI", "JP", "KR", "RO", "BG", "SK", "PE", "AR", "CO"].includes(cc)) { score += 18; badges.push("D-U-N-S Sạch"); }
  else if (["SG", "VN", "HK", "TH", "MY"].includes(cc)) { score += 15; badges.push("Dual-Mode"); }
  else { score += 6; }

  if (isRealPdf) { score += 25; badges.push("PDF Gốc Bang Mỹ"); }
  else if (hasLiveGov) { score += 24; badges.push("Tự Tải PDF Gốc $0"); }
  else if (cc === "FR" && rec.siren) { score += 24; badges.push("PDF Gốc INPI $0"); }
  else if (duns && lei && hasOffReg) { score += 21; badges.push("DUNS + LEI Thật"); }
  else if (hasOffReg && (duns || lei)) { score += 16; badges.push("Mã ĐKKD Thật"); }
  else if (duns) { score += 11; }
  else { score += 7; }

  if (JS_WHITELIST_RE.test(cname)) { score += 20; badges.push("Ngành sạch"); }
  else if (/\b(consulting|advisory|holdings|ventures|global)\b/i.test(cname)) { score += 11; }
  else if (/\b(llc|inc\.?|corp\.?|corporation|ltd\.?|limited|pty|gmbh|ag|sp\.\s*z\s*o\.o\.|spółka|spolka|s\.r\.o\.|a\.s\.|kft\.?|zrt\.?|uab|oü|ou|d\.o\.o\.|sh\.p\.k\.|sp\.?\s*a\.?|ltda\.?|cía\.?|cia\.?|s\.p\.a\.|b\.v\.|n\.v\.|aps|a\/s|oy|ab|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|s\.a\.?|s\.r\.l\.?)\b/i.test(cname)) { score += 16; badges.push("SME sạch"); }
  else { score += 13; }

  const hasStreetNum = /^\d+/.test(addr) || /\b\d{1,5}\s+[A-Za-z]/.test(addr);
  const hasZip = /\b\d{4,6}\b/.test(addr) || Boolean(rec.zip);
  if (hasStreetNum && hasZip) { score += 18; badges.push("Đủ số nhà & ZIP"); }
  else if (hasStreetNum || hasZip) { score += 13; }
  else { score += 8; }

  const curY = new Date().getFullYear();
  const yrM = incDt.match(/^(\d{4})/);
  const yr = yrM ? Number(yrM[1]) : (curY - 2);
  if (yr < 1995) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Công ty quá cổ (${yr}) — dễ trùng tên tập đoàn lớn`, ads_score: 0, ads_tier: "F", ads_badges: [`⛔ VETO: Tập đoàn cổ (${yr})`] };
  }
  if (yr >= (curY - 8) && yr <= curY) { score += 12; }
  else if (yr >= 2010 && yr < (curY - 8)) { score += 10; }
  else { score += 7; }

  score = Math.min(100, Math.max(0, score));
  const tier = score >= 88 ? "S" : (score >= 80 ? "A" : (score >= 65 ? "B" : "F"));
  return { ...rec, has_live_gov_pdf: hasLiveGov, ads_veto: false, ads_veto_reason: "", ads_score: score, ads_tier: tier, ads_badges: badges.slice(0, 3) };
}

function matchYearFilterPopup(incDateStr, yf) {
  if (!yf || yf === "ALL") return true;
  const m = String(incDateStr || "").match(/^(\d{4})/);
  if (!m) return true;
  const yr = Number(m[1]);
  const curY = new Date().getFullYear();
  if (yf === "GOLD_DYNAMIC" || yf === "2018_2024") return yr >= (curY - 8) && yr <= curY;
  if (yf === "LATEST_2Y") return yr >= (curY - 1) && yr <= curY;
  if (yf === "CUR_YEAR") return yr === curY;
  if (yf === "PREV_1Y") return yr === (curY - 1);
  if (yf === "RECENT_3_5Y") return yr >= (curY - 4) && yr <= (curY - 2);
  if (yf === "MATURE_5_8Y") return yr >= (curY - 8) && yr <= (curY - 5);
  return true;
}

function initDynamicYearFilterLabels() {
  if (!filterYear) return;
  const curY = new Date().getFullYear();
  const curVal = filterYear.value || "ALL";
  filterYear.innerHTML = [
    `<option value="ALL">Mọi năm sạch (&ge;1995)</option>`,
    `<option value="GOLD_DYNAMIC">${curY - 8}–${curY} (Tuổi Vàng ★)</option>`,
    `<option value="LATEST_2Y">${curY - 1}–${curY} (Mới nhất ★)</option>`,
    `<option value="CUR_YEAR">Năm ${curY}</option>`,
    `<option value="PREV_1Y">Năm ${curY - 1}</option>`,
    `<option value="RECENT_3_5Y">${curY - 4}–${curY - 2}</option>`,
    `<option value="MATURE_5_8Y">${curY - 8}–${curY - 5}</option>`
  ].join("");
  if (Array.from(filterYear.options).some(o => o.value === curVal)) {
    filterYear.value = curVal;
  }
}

function applySafeFilterAndSort(items, safeMode, cc, isDunsExact = false, yearVal = "ALL") {
  let enriched = (items || []).map(it => {
    const scored = evaluateAdsCampSafetyJs(it);
    const usedInfo = __usedCompaniesMap[makeCompanyKey(scored)];
    return {
      ...scored,
      has_live_gov_pdf: isLiveGovBinaryEligible(scored),
      _usedCount: usedInfo ? (usedInfo.count || 1) : 0
    };
  });

  if (!isDunsExact) {
    if (yearVal && yearVal !== "ALL") {
      enriched = enriched.filter(r => matchYearFilterPopup(r.incorporation_date, yearVal));
    }
    if (safeMode === "GOLD_88") {
      enriched = enriched.filter(r => !r.ads_veto && r.ads_score >= 88);
    } else if (safeMode === "SAFE_80") {
      if ([
        "US", "CA", "CL", "EC", "CR", "UY", "CH", "GE", "GT", "PY", "JM", "GY", "AL",
        "FR", "IE", "CZ", "DE", "DK", "BE", "FI", "AT", "EE", "HU", "GR", "LT", "IT", "NL", "PL", "NO", "SE",
        "GB", "NZ", "AU", "ZA", "MU", "RW", "TN", "BW", "NA", "UG", "ZM", "MA", "KE", "ALL"
      ].includes(cc)) {
        enriched = enriched.filter(r => !r.ads_veto && r.ads_score >= 78);
      } else {
        enriched = enriched.filter(r => !r.ads_veto && r.ads_score >= 58);
      }
    }
  }

  enriched.sort((a, b) => {
    if (Boolean(a.ads_veto) !== Boolean(b.ads_veto)) return a.ads_veto ? 1 : -1;
    if ((a._usedCount > 0) !== (b._usedCount > 0)) return a._usedCount > 0 ? 1 : -1;
    const aGov = Boolean((a.is_real_gov_pdf && a.country === "US") || a.has_live_gov_pdf || (a.country === "FR" && a.siren));
    const bGov = Boolean((b.is_real_gov_pdf && b.country === "US") || b.has_live_gov_pdf || (b.country === "FR" && b.siren));
    if (aGov !== bGov) return bGov ? 1 : -1;
    return (b.ads_score || 0) - (a.ads_score || 0);
  });
  return enriched;
}

function setStatus(html, color = "#059669") {
  statusMsg.innerHTML = html;
  statusMsg.style.borderLeftColor = color;
}

function updateAppsScriptBadge(url) {
  if (!appsScriptBadge) return;
  const clean = (url || "").trim();
  if (clean.startsWith("https://script.google.com/macros/s/")) {
    appsScriptBadge.textContent = "● Đã Kết Nối Apps Script (0.2s)";
    appsScriptBadge.style.background = "#ecfdf5";
    appsScriptBadge.style.color = "#065f46";
    appsScriptBadge.style.borderColor = "#a7f3d0";
  } else {
    appsScriptBadge.textContent = "● Đồng Bộ Ngầm Tự Động";
    appsScriptBadge.style.background = "#f1f5f9";
    appsScriptBadge.style.color = "#334155";
    appsScriptBadge.style.borderColor = "#cbd5e1";
  }
}

async function fetchAppsScriptSourceCode() {
  const url = chrome.runtime.getURL("apps_script_company_doc_sheet.gs");
  return await (await fetch(url)).text();
}

async function initAppsScriptConfig() {
  try {
    const st = await chrome.storage.local.get(["cdp_apps_script_url", "gmc_sheet_setup_webapp_url"]);
    let url = (st.cdp_apps_script_url || st.gmc_sheet_setup_webapp_url || "").trim();
    if (!url) {
      try {
        const r = await fetch(`${API_BASE}/api/company-doc/webhook`);
        if (r.ok) {
          const j = await r.json();
          if (j && j.webhook_url) {
            url = j.webhook_url.trim();
            await chrome.storage.local.set({ cdp_apps_script_url: url });
          }
        }
      } catch (_) { }
    }
    if (url && appsScriptUrlInput) {
      appsScriptUrlInput.value = url;
    }
    updateAppsScriptBadge(url);
  } catch (_) { }
}

if (btnSaveAppsScriptUrl) {
  btnSaveAppsScriptUrl.addEventListener("click", async () => {
    const url = (appsScriptUrlInput.value || "").trim();
    if (!url.startsWith("https://script.google.com/macros/s/")) {
      setStatus("⚠️ Link Apps Script Web App phải bắt đầu bằng <code>https://script.google.com/macros/s/.../exec</code>.", "#fbbf24");
      return;
    }
    await chrome.storage.local.set({
      cdp_apps_script_url: url,
      gmc_sheet_setup_webapp_url: url
    });
    try {
      await fetch(`${API_BASE}/api/company-doc/save-webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhook_url: url })
      });
    } catch (_) { }
    updateAppsScriptBadge(url);
    setStatus("✅ Đã lưu link Apps Script Web App! Mọi lần bấm tải sẽ ghi ngầm vào Sheet trong 0.2s.", "#059669");
  });
}

if (btnCopyAppsScriptCode) {
  btnCopyAppsScriptCode.addEventListener("click", async () => {
    const code = await fetchAppsScriptSourceCode();
    await navigator.clipboard.writeText(code);
    btnCopyAppsScriptCode.textContent = "✅ Đã Copy!";
    setTimeout(() => (btnCopyAppsScriptCode.textContent = "Copy Code .gs"), 2000);
  });
}

if (btnAutoInstallAppsScript) {
  btnAutoInstallAppsScript.addEventListener("click", async () => {
    const code = await fetchAppsScriptSourceCode();
    await navigator.clipboard.writeText(code);
    await chrome.storage.local.set({
      gmc_sheet_setup_active: true,
      gmc_sheet_setup_manual_code: code,
      gmc_sheet_setup_spreadsheet_id: USER_SHEET_ID,
      gmc_sheet_setup_script_url: "https://script.google.com/home/projects/create",
      gmc_sheet_setup_webapp_url: "",
      gmc_sheet_setup_auth_clicked: false,
      gmc_sheet_setup_auth_clicked_at: 0,
      gmc_sheet_setup_redeploy_after_auth: false
    });
    setStatus("🤖 Đang mở Google Apps Script để tự động dán code &amp; Deploy...", "#1d4ed8");
    await chrome.tabs.create({ url: "https://script.google.com/home/projects/create", active: true });
  });
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.cdp_apps_script_url || changes.gmc_sheet_setup_webapp_url)) {
    const newUrl = (changes.cdp_apps_script_url && changes.cdp_apps_script_url.newValue) ||
      (changes.gmc_sheet_setup_webapp_url && changes.gmc_sheet_setup_webapp_url.newValue) || "";
    if (newUrl && appsScriptUrlInput) {
      appsScriptUrlInput.value = newUrl;
      updateAppsScriptBadge(newUrl);
    }
  }
});

function syncChipHighlight(cc) {
  quickChips.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.cc === cc);
  });
}

if (btnOpenFullTab) {
  if (location.search.includes("view=tab")) {
    btnOpenFullTab.style.display = "none";
  }
  btnOpenFullTab.addEventListener("click", async () => {
    const fullUrl = chrome.runtime.getURL("popup.html?view=tab");
    await chrome.tabs.create({ url: fullUrl, active: true });
    if (!location.search.includes("view=")) window.close();
  });
}

if (btnOpenPopupWin) {
  btnOpenPopupWin.addEventListener("click", async () => {
    const winUrl = chrome.runtime.getURL("popup.html?view=window");
    await chrome.windows.create({
      url: winUrl,
      type: "popup",
      width: 1180,
      height: 860
    });
    if (!location.search.includes("view=")) window.close();
  });
}

if (btnToggleExtraTools && extraToolsRow) {
  btnToggleExtraTools.addEventListener("click", () => {
    const isHidden = extraToolsRow.classList.toggle("hidden");
    btnToggleExtraTools.textContent = isHidden ? "⚙ Nâng cao ▾" : "⚙ Thu gọn ▴";
  });
}

function renderEmptySearchState(cc) {
  setStatus(
    `Đang chọn <b>${cc}</b> • Bấm <b>🎲 Bốc 1 Cty Mới Chưa Dùng</b> hoặc chọn ngành sạch bên dưới để lọc ngay:`,
    "#059669"
  );
  resultsList.innerHTML = `
    <div class="empty-search-state">
      <h3>Chọn nhanh ngành hàng sạch (0% từ khóa nhạy cảm) hoặc bốc ngẫu nhiên 1 công ty mới:</h3>
      <p>Ưu tiên dùng <b>#1 Mỹ (US)</b>, <b>#2 Séc (CZ)</b>, <b>#3 Pháp (FR)</b>, <b>#4 Anh (GB)</b> nếu cần sẵn file PDF Gốc Nhà Nước Thật 100%, hoặc <b>#5 Ecuador USD / #6 Nam Phi</b> để verify bằng Mã D-U-N-S.</p>
      <div class="quick-kw-tags">
        <button type="button" class="kw-pill" data-pick-clean="1">🎲 Bốc 1 Công Ty Mới Chưa Dùng</button>
        <button type="button" class="kw-pill" data-kw="Logistics">📦 Logistics</button>
        <button type="button" class="kw-pill" data-kw="Home">🏠 Home / Decor</button>
        <button type="button" class="kw-pill" data-kw="Food">🥖 Food / Store</button>
        <button type="button" class="kw-pill" data-kw="Services">🛠️ Services</button>
        <button type="button" class="kw-pill" data-safe-mode="GOLD_88">💎 Hạng S Tuyệt Đối (&ge;88đ)</button>
      </div>
    </div>
  `;
  resultsList.querySelectorAll(".kw-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      if (pill.dataset.pickClean) {
        if (btnPickCleanUnused) btnPickCleanUnused.click();
      } else if (pill.dataset.safeMode && filterAdsSafe) {
        filterAdsSafe.value = pill.dataset.safeMode;
        loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
      } else if (pill.dataset.kw) {
        searchInput.value = pill.dataset.kw;
        loadCountryGuideAndBrowse(countrySelect.value, pill.dataset.kw);
      }
    });
  });
}

quickChips.forEach(btn => {
  btn.addEventListener("click", () => {
    const cc = btn.dataset.cc;
    countrySelect.value = cc;
    syncChipHighlight(cc);
    loadCountryGuideAndBrowse(cc, searchInput.value.trim());
  });
});

countrySelect.addEventListener("change", () => {
  const cc = countrySelect.value;
  syncChipHighlight(cc);
  loadCountryGuideAndBrowse(cc, searchInput.value.trim());
});

if (btnToggleCustom) {
  btnToggleCustom.addEventListener("click", () => {
    customForm.classList.toggle("hidden");
  });
}

if (btnToggleGuide) {
  btnToggleGuide.addEventListener("click", () => {
    __isGuideExpanded = !__isGuideExpanded;
    const drawer = countryGuideBox.querySelector(".guide-detail-drawer");
    const expBtn = countryGuideBox.querySelector(".btn-guide-expand");
    if (drawer) {
      drawer.classList.toggle("hidden", !__isGuideExpanded);
    }
    if (expBtn) {
      expBtn.textContent = __isGuideExpanded ? "Thu gọn ▴" : "Chuẩn giấy & Thẻ ▾";
    }
  });
}

if (btnToggleAppsScript && appsScriptBox) {
  btnToggleAppsScript.addEventListener("click", () => {
    appsScriptBox.classList.toggle("hidden");
  });
}

function renderCountryGuide(guide) {
  if (!guide) return;
  const cc = String(guide.code || "US").toUpperCase();
  const portals = guide.portals || [];
  const firstPortal = portals[0] || null;
  const portalsHtml = portals
    .map(p => {
      const cleanName = String(p.name || "")
        .replace(/\s*\(HTTP 200 OK\)/gi, "")
        .replace(/^[^\p{L}\p{N}]+/u, "")
        .trim();
      return `<a class="portal-link" href="${p.url}" target="_blank" rel="noopener">${cleanName} ↗</a>`;
    })
    .join("");

  const tier = guide.ads_tier || "A";
  const prioInfo = PRIORITY_RANK_NOTES[cc];
  const billingLbl = guide.billing_label || "✅ Đã kiểm tra Billing";
  const acceptedDocs = guide.accepted_docs || guide.doc_title || "Certificate of Incorporation + Tax ID";
  const pdfMode = guide.pdf_mode || "🔎 Tra cứu Cổng Chính phủ & D-U-N-S";
  const cardTip = guide.card_tip || "Dùng thẻ Corporate Credit khớp quốc gia Billing (1 Thẻ = 1 TK)";
  const warnClass = tier === "F" || pdfMode.includes("CẢNH BÁO") || billingLbl.includes("THỦ PHẠM") ? "guide-cell-warn" : "";

  const oneLineSummary = prioInfo
    ? `<span class="guide-tier-badge tier-${tier}">Ưu tiên ${prioInfo.rank}</span> <b>${guide.name} (${cc}):</b> <span>${prioInfo.summary}</span>`
    : `<span class="guide-tier-badge tier-${tier}">Hạng ${tier}</span> <b>${guide.name} (${cc}):</b> <span>${billingLbl} • ${pdfMode}</span>`;

  const quickPortalBtn = firstPortal
    ? `<a class="portal-link" href="${firstPortal.url}" target="_blank" rel="noopener">Cổng Gốc (${cc}) ↗</a>`
    : "";

  countryGuideBox.classList.remove("hidden");
  countryGuideBox.innerHTML = `
    <div class="guide-compact-bar">
      <div class="guide-compact-left">${oneLineSummary}</div>
      <div class="guide-compact-right">
        ${quickPortalBtn}
        <button type="button" class="btn-guide-expand">${__isGuideExpanded ? "Thu gọn ▴" : "Chuẩn giấy &amp; Thẻ ▾"}</button>
      </div>
    </div>
    <div class="guide-detail-drawer ${__isGuideExpanded ? "" : "hidden"}">
      <div class="guide-compliance-grid">
        <div class="guide-cell ${billingLbl.includes("⛔") ? "guide-cell-warn" : ""}">
          <span class="guide-cell-label">1. Chế độ Thanh toán Google Ads</span>
          <b>${billingLbl}</b>
        </div>
        <div class="guide-cell ${warnClass}">
          <span class="guide-cell-label">2. Nguồn Giấy &amp; Cách Xác Minh</span>
          <b>${pdfMode}</b>
        </div>
        <div class="guide-cell">
          <span class="guide-cell-label">3. Loại Giấy Chính Thức Google Chấp Nhận (answer/9872280)</span>
          <span>${acceptedDocs}</span>
        </div>
        <div class="guide-cell">
          <span class="guide-cell-label">4. Đầu Thẻ Khuyên Dùng</span>
          <span>💳 ${cardTip}</span>
        </div>
      </div>
      <div class="portal-links">${portalsHtml}</div>
    </div>
  `;

  const expandBtn = countryGuideBox.querySelector(".btn-guide-expand");
  if (expandBtn) {
    expandBtn.addEventListener("click", () => {
      __isGuideExpanded = !__isGuideExpanded;
      const drawer = countryGuideBox.querySelector(".guide-detail-drawer");
      if (drawer) drawer.classList.toggle("hidden", !__isGuideExpanded);
      expandBtn.textContent = __isGuideExpanded ? "Thu gọn ▴" : "Chuẩn giấy & Thẻ ▾";
    });
  }
}

async function checkApiHealth() {
  try {
    const r = await fetch(`${API_BASE}/api/company-doc/countries`);
    if (r.ok) {
      __isLocalServerOnline = true;
      apiStatus.textContent = "● Server PDF Gốc Online";
      apiStatus.className = "status-badge online";
      return true;
    }
  } catch (e) { }
  __isLocalServerOnline = false;
  apiStatus.textContent = "● Chế độ Độc lập";
  apiStatus.className = "status-badge online";
  return false;
}

function searchEmbeddedFallback(cc, queryText) {
  const db = window.VERIFIED_COMPANY_DB || { guides: {}, data: {} };
  const guide = (db.guides && db.guides[cc]) || (db.guides && db.guides["US"]) || null;
  let pool = [];
  if (cc === "ALL") {
    Object.values(db.data || {}).forEach(arr => pool.push(...arr));
  } else {
    pool = (db.data && db.data[cc]) || [];
  }
  const q = (queryText || "").trim().toLowerCase();
  const filtered = q
    ? pool.filter(it => `${it.company_name} ${it.duns} ${it.registration_no} ${it.address}`.toLowerCase().includes(q))
    : pool;
  return { ok: true, guide, results: filtered.slice(0, 35) };
}

let __searchReqSeq = 0;
let __livePageByCountry = {};

function loadCountryGuideAndBrowse(cc, queryText = "", opts = {}) {
  const reqId = ++__searchReqSeq;
  const page = Number(opts.page) || 1;
  const safeVal = (filterAdsSafe && filterAdsSafe.value) || "SAFE_80";
  const yearVal = (filterYear && filterYear.value) || "ALL";
  const sourceVal = (filterSource && filterSource.value) || "ALL";
  const limitVal = Number((filterLimit && filterLimit.value) || 25);
  const forceLive = Boolean(opts.forceLive) || sourceVal === "LIVE_ONLY";
  const isDunsExact = /^\d{9}$/.test(queryText.replace(/\D/g, "")) && queryText.length <= 14;

  btnSearch.disabled = true;
  if (btnBrowseCountry) btnBrowseCountry.disabled = true;
  if (btnLoadMoreLive) btnLoadMoreLive.disabled = true;
  if (btnPickCleanUnused) btnPickCleanUnused.disabled = true;

  setStatus(`⏳ Đang lọc pháp nhân sạch tại <b>${cc}</b>...`, "#1d4ed8");
  resultsList.innerHTML = "";

  const embedded = searchEmbeddedFallback(cc, queryText);
  if (embedded.guide && embedded.guide.code === cc) {
    renderCountryGuide(embedded.guide);
  }

  chrome.runtime.sendMessage(
    {
      action: "SEARCH_COMPANY",
      query: queryText,
      country: cc,
      limit: limitVal,
      page,
      force_live: forceLive,
      year_filter: yearVal,
      source_filter: sourceVal,
      safe_filter: safeVal
    },
    resp => {
      if (reqId !== __searchReqSeq) return;
      btnSearch.disabled = false;
      if (btnBrowseCountry) btnBrowseCountry.disabled = false;
      if (btnLoadMoreLive) btnLoadMoreLive.disabled = false;
      if (btnPickCleanUnused) btnPickCleanUnused.disabled = false;

      let finalResp = resp;
      if (!finalResp || !finalResp.ok || !Array.isArray(finalResp.results) || finalResp.results.length === 0) {
        finalResp = embedded;
      }
      if (finalResp.guide) {
        renderCountryGuide(finalResp.guide);
      }
      const rawItems = finalResp.results || [];
      const items = applySafeFilterAndSort(rawItems, safeVal, cc, isDunsExact, yearVal).slice(0, limitVal);
      if (items.length === 0) {
        setStatus(
          `🛡️ Không có công ty nào đạt ngưỡng sạch tại <b>${queryText || cc}</b>. Hãy bấm <b>#1 Mỹ (US) / #2 Séc (CZ) / #3 Pháp (FR)</b> hoặc bấm <b>↻ Đổi trang</b>!`,
          "#d97706"
        );
        return;
      }
      const resolvedCc = items[0].country || cc;
      if (items.length === 1 && resolvedCc && resolvedCc !== cc) {
        const hasOpt = Array.from(countrySelect.options).some(o => o.value === resolvedCc);
        if (hasOpt) {
          countrySelect.value = resolvedCc;
          syncChipHighlight(resolvedCc);
        }
      }
      const unusedCnt = items.filter(x => !x._usedCount && !x.ads_veto).length;
      const realGovCnt = items.filter(x => (x.is_real_gov_pdf && x.country === "US") || x.has_live_gov_pdf || (x.country === "FR" && x.siren)).length;
      const govSummary = realGovCnt > 0
        ? ` • <b style="color:#059669">${realGovCnt} cty có sẵn PDF Gốc Nhà Nước Thật 100%</b>`
        : ` • <b>Verify nhanh bằng Mã D-U-N-S 9 số</b>`;
      const pageTag = (forceLive || page > 1) ? ` • Trang #${page}` : "";

      setStatus(
        `✅ <b>${items.length}</b> công ty sạch tại <b>${resolvedCc}</b> (<b>${unusedCnt} chưa dùng</b>${govSummary})${pageTag}`,
        "#059669"
      );
      renderResults(items);

      if (opts.pickRandomClean) {
        const unusedPool = items.filter(x => !x._usedCount && !x.ads_veto);
        const targetPool = unusedPool.length > 0 ? unusedPool : items.filter(x => !x.ads_veto);
        if (targetPool.length > 0) {
          const picked = targetPool[Math.floor(Math.random() * Math.min(8, targetPool.length))];
          const idxPick = items.indexOf(picked);
          const cards = resultsList.querySelectorAll(".company-card");
          if (cards[idxPick]) {
            cards[idxPick].classList.add("card-picked-highlight");
            cards[idxPick].scrollIntoView({ behavior: "smooth", block: "center" });
            setStatus(
              `🎲 Đã chọn công ty mới chưa dùng: <b>${picked.company_name}</b> (${picked.country} • <b>${picked.ads_score}/100 Hạng ${picked.ads_tier}</b>)`,
              "#059669"
            );
          }
        }
      } else if (opts.autoDownloadFirst && items.length > 0) {
        const firstCertBtn = resultsList.querySelector(".btn-mode-template");
        if (firstCertBtn) {
          triggerGenerateAndDownload({ ...items[0], mode: "template" }, firstCertBtn);
        }
      }
    }
  );
}

function renderResults(items) {
  resultsList.innerHTML = "";
  items.forEach(item => {
    const cc = String(item.country || "US").toUpperCase();
    const isUsRealPdf = Boolean(item.is_real_gov_pdf && cc === "US");
    const isLiveGovPdf = isLiveGovBinaryEligible(item);
    const isFrInpiPdf = Boolean(cc === "FR" && item.siren);
    const hasTrueGovPdf = isUsRealPdf || isLiveGovPdf || isFrInpiPdf;

    const card = document.createElement("div");
    card.className = [
      "company-card",
      hasTrueGovPdf ? "card-gov-real" : "",
      item._usedCount > 0 ? "card-used-dim" : ""
    ].filter(Boolean).join(" ");

    const regLabel = item.registration_no || "Verified";
    const dunsLabel = item.duns || (hasTrueGovPdf ? "Có PDF Gốc" : "Tra UPIK");
    const incLabel = item.incorporation_date || "2022-08-18";
    const agentLabel = item.registered_agent || item.country_name || cc;
    const addrLabel = item.address || `${item.country_name || cc}`;
    const verifyUrl = item.verify_url || "https://www.dnb.com/de-de/upik-en.html";

    // NHÃN PHÂN BIỆT LOẠI GIẤY CHÍNH XÁC 100%
    let docAuthBadge = "";
    if (isUsRealPdf) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC BANG MỸ THẬT 100%</span>`;
    } else if (isLiveGovPdf && cc === "CZ") {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ TỰ TẢI PDF GỐC BỘ TƯ PHÁP SÉC ($0)</span>`;
    } else if (isLiveGovPdf && cc === "GB") {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ TỰ TẢI PDF GỐC UK COMPANIES HOUSE ($0)</span>`;
    } else if (isFrInpiPdf) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC INPI PHÁP ($0)</span>`;
    } else {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-duns">🔎 XÁC MINH BẰNG MÃ D-U-N-S</span>`;
    }

    const tier = item.ads_tier || "A";
    const scoreNum = typeof item.ads_score === "number" ? item.ads_score : 85;
    const scoreBadge = item.ads_veto
      ? `<span class="score-pill score-tier-F">⛔ VETO RỦI RO</span>`
      : `<span class="score-pill score-tier-${tier}">${scoreNum}đ · Hạng ${tier}</span>`;

    const usedBadge = item._usedCount > 0
      ? `<span class="used-pill" title="Đã tải trước đó — tránh dùng trùng cho 2 tài khoản">⚠️ Đã dùng (${item._usedCount}x)</span>`
      : "";

    const vetoBanner = item.ads_veto
      ? `<div class="veto-banner">⛔ ${item.ads_veto_reason}</div>`
      : "";

    // NÚT BẤM RÕ RÀNG THEO ĐÚNG CƠ CHẾ XÁC MINH THẬT CỦA TỪNG NƯỚC
    let actionsHtml = "";
    if (isUsRealPdf || isLiveGovPdf) {
      const btnLbl = isUsRealPdf
        ? `📥 Tải PDF Gốc Chính Phủ Mỹ (${regLabel})`
        : `📥 Tải PDF Gốc Nhà Nước ${cc} (${regLabel})`;
      actionsHtml = `
        <button class="btn-dl-gov btn-mode-template" type="button">${btnLbl}</button>
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">Cổng Chính Phủ ↗</a>
        <button class="btn-copy btn-mode-portal" type="button" title="Bản trích lục web phụ">🌐 Bản Web</button>
      `;
    } else if (isFrInpiPdf) {
      const inpiPdfUrl = `https://annuaire-entreprises.data.gouv.fr/justificatif-immatriculation-pdf/${item.siren}`;
      actionsHtml = `
        <a class="btn-dl-gov btn-fr-inpi-direct" href="${inpiPdfUrl}" target="_blank" rel="noopener">📥 Tải PDF Gốc INPI Pháp ($0) ↗</a>
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
        <button class="btn-copy btn-mode-template" type="button">📄 Bản Trích Lục Phụ</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">Trang Gốc ↗</a>
      `;
    } else {
      actionsHtml = `
        <button class="btn-dl-primary btn-cp-info" type="button">📋 Copy Chuẩn Điền Ads (D-U-N-S + Địa Chỉ)</button>
        <button class="btn-copy btn-mode-template" type="button" title="Bản trích lục thông tin đăng ký để lưu hồ sơ đối chiếu">📄 Tải Trích Lục Đối Chiếu</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">Cổng Gốc ↗</a>
      `;
    }

    card.innerHTML = `
      <div class="card-top">
        <div class="company-name">${item.company_name}</div>
        <div class="card-badges">
          ${usedBadge}
          ${docAuthBadge}
          ${scoreBadge}
          <span class="country-pill">${cc}</span>
        </div>
      </div>
      ${vetoBanner}
      <div class="compact-meta-line">
        <span class="cm-item"><span class="cm-lbl">D-U-N-S:</span> <span class="cm-val"><code>${dunsLabel}</code></span></span>
        <span class="cm-item"><span class="cm-lbl">Mã ĐKKD:</span> <span class="cm-val"><code>${regLabel}</code></span></span>
        <span class="cm-item"><span class="cm-lbl">Ngày ĐK:</span> <span class="cm-val">${incLabel}</span></span>
        <span class="cm-item cm-addr"><span class="cm-lbl">Địa chỉ Billing:</span> <span class="cm-val">${addrLabel}</span></span>
      </div>
      <div class="card-actions">${actionsHtml}</div>
    `;

    const btnTemplate = card.querySelector(".btn-mode-template");
    const btnPortal = card.querySelector(".btn-mode-portal");
    const btnCopy = card.querySelector(".btn-cp-info");
    const btnFrDirect = card.querySelector(".btn-fr-inpi-direct");

    if (btnTemplate) {
      btnTemplate.addEventListener("click", () => triggerGenerateAndDownload({ ...item, mode: "template" }, btnTemplate));
    }
    if (btnPortal) {
      btnPortal.addEventListener("click", () => triggerGenerateAndDownload({ ...item, mode: "portal" }, btnPortal));
    }
    if (btnFrDirect) {
      btnFrDirect.addEventListener("click", () => {
        markCompanyUsed(item);
        setStatus(`✅ Đang tải trực tiếp <b>Extrait RNE gốc từ Viện Quốc gia INPI Pháp ($0)</b> cho <b>${item.company_name}</b> (SIREN: <code>${item.siren}</code>)!`, "#059669");
      });
    }
    if (btnCopy) {
      btnCopy.addEventListener("click", () => {
        const origLbl = btnCopy.textContent;
        const copyText = [
          `Company Name: ${item.company_name}`,
          `D-U-N-S Number: ${dunsLabel}`,
          `Full Address: ${addrLabel}`,
          `Country: ${item.country_name || cc} (${cc})`,
          `Registration No: ${regLabel}`,
          `Tax / Registry ID: ${item.tax_id || "Verified"}`,
          `Incorporation Date: ${incLabel}`,
          `Registered Agent / Authority: ${agentLabel}`
        ].join("\n");
        navigator.clipboard.writeText(copyText);
        markCompanyUsed(item);
        btnCopy.textContent = "✅ Đã Copy Khớp 100%!";
        setTimeout(() => (btnCopy.textContent = origLbl), 1800);
      });
    }

    resultsList.appendChild(card);
  });
}

function triggerGenerateAndDownload(companyObj, btnEl) {
  const origText = btnEl.textContent;
  btnEl.disabled = true;
  btnEl.textContent = "⏳ Đang lấy PDF gốc...";
  setStatus(
    `⏳ Đang tải file PDF cho <b>${companyObj.company_name}</b> (${companyObj.country}) &amp; đồng bộ Sheet ngầm...`,
    "#1d4ed8"
  );

  chrome.runtime.sendMessage(
    { action: "GENERATE_AND_DOWNLOAD_PDF", company: companyObj },
    resp => {
      btnEl.disabled = false;
      btnEl.textContent = origText;
      if (!resp || !resp.ok) {
        openStandalonePrintWindow(companyObj);
        return;
      }
      markCompanyUsed(companyObj);
      const realTag = resp.is_real_gov_pdf
        ? `<b style="color:#059669">[PDF NHỊ PHÂN GỐC CHÍNH PHỦ THẬT 100%]</b> `
        : "";
      setStatus(
        `✅ Đã tải ${realTag}<code>${resp.filename}</code> (Đã đánh dấu chống trùng) • <a href="${USER_SHEET_URL}" target="_blank">Mở Sheet ↗</a>`,
        "#059669"
      );
    }
  );
}

function openStandalonePrintWindow(companyObj) {
  const qs = new URLSearchParams({
    company_name: companyObj.company_name || "",
    country: companyObj.country || "US",
    registration_no: companyObj.registration_no || "",
    tax_id: companyObj.tax_id || "",
    duns: companyObj.duns || "",
    incorporation_date: companyObj.incorporation_date || "2022-08-18",
    entity_type: companyObj.entity_type || "",
    registered_agent: companyObj.registered_agent || "",
    address: companyObj.address || "",
    mode: companyObj.mode || "template"
  }).toString();
  chrome.tabs.create({ url: chrome.runtime.getURL(`standalone_print.html?${qs}`) });
}

function getCustomCompanyInput(mode) {
  const cname = searchInput.value.trim();
  if (!cname) {
    setStatus("⚠️ Anh hãy nhập tên công ty vào ô tìm kiếm trước khi bấm tải!", "#d97706");
    return null;
  }
  const cc = countrySelect.value === "ALL" ? "US" : countrySelect.value;
  return {
    company_name: cname,
    country: cc,
    registration_no: document.getElementById("custRegNo").value.trim(),
    duns: document.getElementById("custDuns").value.trim(),
    incorporation_date: document.getElementById("custIncDate").value.trim(),
    entity_type: document.getElementById("custType").value.trim(),
    address: document.getElementById("custAddress").value.trim(),
    mode
  };
}

if (btnInstantPortal) {
  btnInstantPortal.addEventListener("click", () => {
    const c = getCustomCompanyInput("portal");
    if (c) triggerGenerateAndDownload(c, btnInstantPortal);
  });
}

if (btnInstantTemplate) {
  btnInstantTemplate.addEventListener("click", () => {
    const c = getCustomCompanyInput("template");
    if (c) triggerGenerateAndDownload(c, btnInstantTemplate);
  });
}

btnSearch.addEventListener("click", () => {
  loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
});

if (btnInstantDunsDownload) {
  btnInstantDunsDownload.addEventListener("click", async () => {
    let q = searchInput.value.trim();
    if (!q) {
      try {
        const clip = (await navigator.clipboard.readText()).trim();
        if (clip && /\d{8,9}/.test(clip.replace(/\D/g, ""))) {
          q = clip;
          searchInput.value = clip;
        }
      } catch (e) { }
    }
    if (!q) {
      searchInput.focus();
      setStatus("⚠️ Anh hãy nhập hoặc dán <b>Mã D-U-N-S® 9 chữ số</b> vào ô tìm kiếm!", "#d97706");
      return;
    }
    loadCountryGuideAndBrowse(countrySelect.value, q, { autoDownloadFirst: true });
  });
}

if (btnBrowseCountry) {
  btnBrowseCountry.addEventListener("click", () => {
    __livePageByCountry[countrySelect.value] = 0;
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
  });
}

if (btnClearResults) {
  btnClearResults.addEventListener("click", () => {
    searchInput.value = "";
    renderEmptySearchState(countrySelect.value);
  });
}

if (filterAdsSafe) {
  filterAdsSafe.addEventListener("change", () => {
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
  });
}

if (btnPickCleanUnused) {
  btnPickCleanUnused.addEventListener("click", () => {
    if (filterAdsSafe && filterAdsSafe.value === "UNFILTERED") {
      filterAdsSafe.value = "SAFE_80";
    }
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim(), { pickRandomClean: true });
  });
}

if (filterYear) {
  filterYear.addEventListener("change", () => {
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
  });
}

if (filterSource) {
  filterSource.addEventListener("change", () => {
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim(), {
      forceLive: filterSource.value === "LIVE_ONLY"
    });
  });
}

if (filterLimit) {
  filterLimit.addEventListener("change", () => {
    if (resultsList.querySelector(".company-card")) {
      loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
    }
  });
}

if (btnLoadMoreLive) {
  btnLoadMoreLive.addEventListener("click", () => {
    const cc = countrySelect.value === "ALL" ? "US" : countrySelect.value;
    const nextP = (__livePageByCountry[cc] || 0) + 1;
    __livePageByCountry[cc] = nextP;
    loadCountryGuideAndBrowse(cc, searchInput.value.trim(), { page: nextP, forceLive: true });
  });
}

searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
  }
});

async function detectFromActiveAdsTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return false;
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const bodyText = document.body ? document.body.innerText : "";
        let advName = "";
        let locCode = "";
        let dunsNum = "";
        const mAdv = bodyText.match(/ADVERTISER\s*\n+\s*([^\n\r]+)/i) || bodyText.match(/Organization name\s*\n+\s*([^\n\r]+)/i);
        if (mAdv) advName = mAdv[1].trim();
        const mLoc = bodyText.match(/LOCATION\s*\n+\s*([A-Z]{2})\b/i);
        if (mLoc) locCode = mLoc[1].trim().toUpperCase();
        const mDuns = bodyText.match(/\b(\d{9})\b/);
        if (location.hostname.includes("dnb.com") && mDuns) {
          dunsNum = mDuns[1];
        }
        return { advName, locCode, dunsNum };
      }
    });
    if (results && results[0] && results[0].result) {
      const { advName, locCode, dunsNum } = results[0].result;
      if (locCode) {
        const opt = Array.from(countrySelect.options).find(o => o.value === locCode);
        if (opt) {
          countrySelect.value = locCode;
          syncChipHighlight(locCode);
        }
      }
      if (dunsNum) {
        document.getElementById("custDuns").value = dunsNum;
      }
      if (advName) {
        searchInput.value = advName;
        setStatus(`🎯 Đã nhận diện từ tab Ads: <b>${advName}</b> (${locCode || countrySelect.value})`, "#059669");
        loadCountryGuideAndBrowse(countrySelect.value, advName);
        return true;
      }
    }
  } catch (e) { }
  return false;
}

if (btnDetectTab) {
  btnDetectTab.addEventListener("click", async () => {
    const found = await detectFromActiveAdsTab();
    if (!found) {
      setStatus("Không thấy khung ADVERTISER trên tab đang mở. Anh chọn quốc gia ưu tiên #1 -> #8 ở trên nhé!", "#d97706");
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  initDynamicYearFilterLabels();
  await loadUsedCompaniesMap();
  await initAppsScriptConfig();
  await checkApiHealth();
  const detected = await detectFromActiveAdsTab();
  if (!detected) {
    loadCountryGuideAndBrowse(countrySelect.value, "");
  }
});
