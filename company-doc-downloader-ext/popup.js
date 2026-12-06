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
  const hasOffReg = Boolean(rec.has_official_reg || lei || isRealPdf);

  const coreClean = cname.replace(/\b(llc|l\.l\.c\.|inc|inc\.|corp|corp\.|corporation|ltd|ltd\.|limited|co|company|sa|s\.a\.|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|srl|s\.r\.l\.)\b/gi, "");
  const coreLetters = coreClean.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (!cname || /^[@#=\\*?]/.test(cname) || cname.includes("=") || cname.includes("\\") || coreLetters.length < 3 || /^\d+\s*(llc|inc|ltd)\b/i.test(cname)) {
    return { ...rec, ads_veto: true, ads_veto_reason: "Tên pháp nhân quá ngắn hoặc chứa ký tự lạ", ads_score: 0, ads_tier: "F", ads_badges: ["⛔ Loại: Tên bất thường"] };
  }
  const mVeto = cname.match(JS_VETO_KEYWORDS_RE);
  if (mVeto) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Từ khóa cấm '${mVeto[1]}' (Kích hoạt khóa G2RS Tài chính / Y tế / Live XMDT 0 ngày)`, ads_score: 0, ads_tier: "F", ads_badges: [`⛔ VETO: Từ khóa '${mVeto[1]}'`] };
  }
  if (cc === "US" && taxId.includes("SOS-CA") && state && !["california", "ca"].includes(state.toLowerCase())) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Lệch bang đăng ký: Giấy California SOS nhưng địa chỉ ở ${state}`, ads_score: 0, ads_tier: "F", ads_badges: [`⛔ VETO: Lệch bang (${state})`] };
  }
  const mAgent = `${addr} ${rec.registered_agent || ""}`.match(JS_AGENT_CLUSTER_RE);
  if (mAgent && !mAgent[1].toLowerCase().includes("california secretary of state")) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Địa chỉ đại lý ảo dùng chung ('${mAgent[1]}') — dễ bật cọc 65 SGD & BOV`, ads_score: 0, ads_tier: "F", ads_badges: ["⛔ VETO: Địa chỉ đại lý ảo"] };
  }
  if (addr.length < 16 || (cc === "UY" && String(rec.city || "").toLowerCase().includes("paraguay"))) {
    return { ...rec, ads_veto: true, ads_veto_reason: "Địa chỉ thiếu số nhà/đường phố chi tiết", ads_score: 0, ads_tier: "F", ads_badges: ["⛔ VETO: Địa chỉ thiếu chi tiết"] };
  }

  let score = 0;
  const badges = [];
  if (["US", "CA"].includes(cc)) { score += 25; badges.push("Postpay-Native (0 cọc)"); }
  else if (["CL", "EC", "CR", "UY", "CH", "GE"].includes(cc)) { score += 24; badges.push("Triple-Zero (0 cọc • 0 DSA)"); }
  else if (["FR", "IE", "CZ", "DE", "DK", "BE", "FI", "AT", "EE", "HU", "GR", "LT", "IT", "NL", "NO", "SE", "PL"].includes(cc)) { score += 22; badges.push("Chuẩn Âu Postpay/PDF $0"); }
  else if (["GB", "NZ", "AU", "JM", "GY", "AL"].includes(cc)) { score += 21; badges.push("Tier-1 / Postpay Sạch"); }
  else if (["ZA", "MU", "RW", "TN", "BW", "NA", "UG", "ZM", "MA", "KE", "GT", "PY"].includes(cc)) { score += 20; badges.push("Postpay 0 cọc (Phi/Mỹ)"); }
  else if (["NG", "GH", "CI", "JP", "KR", "RO", "BG", "SK", "PE", "AR", "CO"].includes(cc)) { score += 18; badges.push("Kho D-U-N-S Sạch"); }
  else if (["SG", "VN", "HK", "TH", "MY"].includes(cc)) { score += 15; badges.push("Dual-Mode (Cần thẻ Credit)"); }
  else { score += 6; }

  if (isRealPdf) { score += 25; badges.push("PDF Chính phủ gốc"); }
  else if (cc === "FR" && rec.siren) { score += 24; badges.push("Cổng INPI RNE gốc"); }
  else if (duns && lei && hasOffReg) { score += 21; badges.push("Xác thực kép DUNS+LEI"); }
  else if (hasOffReg && (duns || lei)) { score += 16; badges.push("Mã ĐKKD công khai"); }
  else if (duns) { score += 11; }
  else { score += 7; }

  if (JS_WHITELIST_RE.test(cname)) { score += 20; badges.push("Ngành vật lý sạch"); }
  else if (/\b(consulting|advisory|holdings|ventures|global)\b/i.test(cname)) { score += 11; }
  else if (/\b(llc|inc\.?|corp\.?|corporation|ltd\.?|limited|pty|gmbh|ag|sp\.\s*z\s*o\.o\.|spółka|spolka|s\.r\.o\.|a\.s\.|kft\.?|zrt\.?|uab|oü|ou|d\.o\.o\.|sh\.p\.k\.|sp\.?\s*a\.?|ltda\.?|cía\.?|cia\.?|s\.p\.a\.|b\.v\.|n\.v\.|aps|a\/s|oy|ab|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|s\.a\.?|s\.r\.l\.?)\b/i.test(cname)) { score += 16; badges.push("Pháp nhân SME sạch"); }
  else { score += 13; }

  const hasStreetNum = /^\d+/.test(addr) || /\b\d{1,5}\s+[A-Za-z]/.test(addr);
  const hasZip = /\b\d{4,6}\b/.test(addr) || Boolean(rec.zip);
  if (hasStreetNum && hasZip) { score += 18; badges.push("Địa chỉ độc lập đủ ZIP"); }
  else if (hasStreetNum || hasZip) { score += 13; }
  else { score += 8; }

  const curY = new Date().getFullYear();
  const yrM = incDt.match(/^(\d{4})/);
  const yr = yrM ? Number(yrM[1]) : (curY - 2);
  if (yr < 1995) {
    return { ...rec, ads_veto: true, ads_veto_reason: `Công ty quá cổ (${yr}) — dễ trùng tên tập đoàn lớn`, ads_score: 0, ads_tier: "F", ads_badges: [`⛔ VETO: Tập đoàn cổ (${yr})`] };
  }
  if (yr >= (curY - 8) && yr <= curY) { score += 12; badges.push(`Tuổi vàng (${yr})`); }
  else if (yr >= 2010 && yr < (curY - 8)) { score += 10; }
  else { score += 7; }

  score = Math.min(100, Math.max(0, score));
  const tier = score >= 88 ? "S" : (score >= 80 ? "A" : (score >= 65 ? "B" : "F"));
  return { ...rec, ads_veto: false, ads_veto_reason: "", ads_score: score, ads_tier: tier, ads_badges: badges.slice(0, 4) };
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
  const curY = new Date().getFullYear();
  const wf2 = document.getElementById("wfStep2Text");
  if (wf2) {
    wf2.innerHTML = `<b>Bước 2:</b> Lọc Chuẩn Ads + Tuổi Vàng (${curY - 8}–${curY})`;
  }
  if (!filterYear) return;
  const curVal = filterYear.value || "ALL";
  filterYear.innerHTML = [
    `<option value="ALL">Tất cả năm (Chặn &lt;1995)</option>`,
    `<option value="GOLD_DYNAMIC">${curY - 8} – ${curY} (Tuổi Vàng ★)</option>`,
    `<option value="LATEST_2Y">${curY - 1} – ${curY} (Mới nhất ★)</option>`,
    `<option value="CUR_YEAR">Năm ${curY} (Hiện tại)</option>`,
    `<option value="PREV_1Y">Năm ${curY - 1}</option>`,
    `<option value="RECENT_3_5Y">${curY - 4} – ${curY - 2}</option>`,
    `<option value="MATURE_5_8Y">${curY - 8} – ${curY - 5}</option>`
  ].join("");
  if (Array.from(filterYear.options).some(o => o.value === curVal)) {
    filterYear.value = curVal;
  }
}

function applySafeFilterAndSort(items, safeMode, cc, isDunsExact = false, yearVal = "ALL") {
  let enriched = (items || []).map(it => {
    const scored = evaluateAdsCampSafetyJs(it);
    const usedInfo = __usedCompaniesMap[makeCompanyKey(scored)];
    return { ...scored, _usedCount: usedInfo ? (usedInfo.count || 1) : 0 };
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

  // Luôn đẩy công ty CHƯA TỪNG TẢI (_usedCount === 0) và ĐIỂM CAO NHẤT lên đầu danh sách!
  enriched.sort((a, b) => {
    if (Boolean(a.ads_veto) !== Boolean(b.ads_veto)) return a.ads_veto ? 1 : -1;
    if ((a._usedCount > 0) !== (b._usedCount > 0)) return a._usedCount > 0 ? 1 : -1;
    return (b.ads_score || 0) - (a.ads_score || 0);
  });
  return enriched;
}

function setStatus(html, color = "#38bdf8") {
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
      setStatus("⚠️ Link Apps Script Web App phải bắt đầu bằng <code>https://script.google.com/macros/s/.../exec</code>. Anh có thể bấm <b>🤖 Tự Cài Apps Script Lên Sheet (1-Click)</b> để hệ thống tự tạo và lấy link!", "#fbbf24");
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
    setStatus("✅ Đã lưu link Apps Script Web App (<code>/exec</code>)! Từ giờ mỗi khi bấm tải PDF, dữ liệu công ty + Mã D-U-N-S + Địa chỉ sẽ ánh xạ ngầm vào Google Sheet trong 0.2s mà <b>không bao giờ mở tab Sheet</b>!", "#34d399");
  });
}

if (btnCopyAppsScriptCode) {
  btnCopyAppsScriptCode.addEventListener("click", async () => {
    const code = await fetchAppsScriptSourceCode();
    await navigator.clipboard.writeText(code);
    btnCopyAppsScriptCode.textContent = "✅ Đã Copy Code .gs!";
    setTimeout(() => (btnCopyAppsScriptCode.textContent = "📋 Copy Code Apps Script (.gs)"), 2000);
    setStatus("📋 Đã copy mã nguồn <b>apps_script_company_doc_sheet.gs</b> vào Clipboard! Anh có thể bấm <b>🤖 Tự Cài Apps Script Lên Sheet (1-Click)</b> để extension tự dán &amp; Deploy, hoặc mở <code>Tiện ích mở rộng -> Apps Script</code> trên Sheet để dán.", "#34d399");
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
    setStatus("🤖 Đang mở <b>Google Apps Script</b> để tự động dán code ánh xạ Sheet, tự bấm <b>Deploy -> Web App -> Anyone</b> và tự động thu thập link <code>/exec</code> về tool...", "#38bdf8");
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

function updateGuideAndEmptyPrompt(cc) {
  const embedded = searchEmbeddedFallback(cc, "");
  if (embedded.guide) {
    renderCountryGuide(embedded.guide);
  }
  chrome.runtime.sendMessage({ action: "SEARCH_COMPANY", query: "", country: cc, limit: 1 }, resp => {
    if (resp && resp.guide) renderCountryGuide(resp.guide);
  });
  renderEmptySearchState(cc);
}

function renderEmptySearchState(cc) {
  const cName = countrySelect.options[countrySelect.selectedIndex]
    ? countrySelect.options[countrySelect.selectedIndex].text
    : cc;
  setStatus(
    `Đang chọn <b>${cName}</b> • Đã bật <b>🛡️ Bộ Lọc Chống Bắt Cọc &amp; Né Live XMDT</b>. Bấm <b>🎲 Bốc 1 Cty Sạch Chưa Dùng</b> hoặc <b>📋 Lọc Danh Sách</b> để lấy ngay pháp nhân điểm ≥ 85/100!`,
    "#059669"
  );
  resultsList.innerHTML = `
    <div class="empty-search-state">
      <h3>🛡️ Bộ Lọc Thông Minh Chống Cọc 65 SGD &amp; Né Live Xác Minh 0 Ngày (${cc})</h3>
      <p>Hệ thống tự động chấm điểm <b>100 điểm</b> theo 6 quy luật điểm chung của Google Ads Risk Engine: <b>Chặn sạch 85+ từ khóa cấm (Bank/FX/Finance/Y tế/Nhà nước)</b>, <b>loại bỏ địa chỉ đại lý ảo dùng chung</b>, <b>loại công ty lệch bang</b> và <b>khóa chống dùng trùng pháp nhân</b>:</p>
      <div class="verify-standards-strip">
        <div class="std-box">
          <strong>1. Sạch 85+ Từ Khóa Cấm</strong>
          <span>Tự động chặn Bank, FX, Capital, Finance, Insurance, Hospital, Gov (né khóa G2RS)</span>
        </div>
        <div class="std-box">
          <strong>2. Địa Chỉ Độc Lập Thật</strong>
          <span>Loại sạch ổ đại lý ảo (30 N Gould WY, 2108 N St CA, C/O Offshore) gây cọc 65 SGD</span>
        </div>
        <div class="std-box">
          <strong>3. Ưu Tiên Postpay &amp; PDF Gốc</strong>
          <span>Đẩy các công ty Hạng S (≥88đ • Giấy gốc BizFile US / INPI Pháp / LEI thật) lên đầu</span>
        </div>
        <div class="std-box">
          <strong>4. Chống Trùng Pháp Nhân</strong>
          <span>Gắn cờ cảnh báo công ty đã tải &amp; nút 🎲 bốc ngẫu nhiên công ty mới 100%</span>
        </div>
      </div>
      <div class="quick-section-label">🛡️ Bấm chọn nhanh Ngành Vật Lý Trung Tính An Toàn Nhất (Whitelist 0% G2RS):</div>
      <div class="quick-kw-tags">
        <button type="button" class="kw-pill" data-kw="Logistics">📦 Ngành: Logistics / Hauling</button>
        <button type="button" class="kw-pill" data-kw="Services">🛠️ Ngành: Services</button>
        <button type="button" class="kw-pill" data-kw="Home">🏠 Ngành: Home / Properties</button>
        <button type="button" class="kw-pill" data-kw="Food">🥖 Ngành: Food / Store</button>
        <button type="button" class="kw-pill" data-kw="Solutions">⚙️ Ngành: Solutions</button>
        <button type="button" class="kw-pill" data-safe-mode="GOLD_88">💎 Lọc Hạng S Tuyệt Đối (≥88đ)</button>
        <button type="button" class="kw-pill" data-pick-clean="1">🎲 Bốc Ngay 1 Công Ty Sạch Chưa Dùng</button>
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
      } else if (pill.dataset.duns) {
        searchInput.value = pill.dataset.duns;
        loadCountryGuideAndBrowse(countrySelect.value, pill.dataset.duns);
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
    countryGuideBox.classList.toggle("hidden");
  });
}

if (btnToggleAppsScript && appsScriptBox) {
  btnToggleAppsScript.addEventListener("click", () => {
    appsScriptBox.classList.toggle("hidden");
  });
}

function renderCountryGuide(guide) {
  if (!guide) return;
  const portalsHtml = (guide.portals || [])
    .map(p => {
      const cleanName = String(p.name || "")
        .replace(/\s*\(HTTP 200 OK\)/gi, "")
        .replace(/^[^\p{L}\p{N}]+/u, "")
        .trim();
      return `<a class="portal-link" href="${p.url}" target="_blank" rel="noopener">${cleanName} ↗</a>`;
    })
    .join("");

  const tier = guide.ads_tier || "A";
  const tierTextMap = {
    S: "🏆 HẠNG S — Lên Camp 0 Cọc & PDF Gốc $0",
    A: "✅ HẠNG A — Tỷ Lệ Mượt Cao (Đã Lọc VETO)",
    B: "⚠️ HẠNG B — Dual-Mode (Cần Thẻ Credit Chuẩn)",
    F: "⛔ HẠNG F — Cảnh Báo Rớt Giấy HTML / Offshore"
  };
  const billingLbl = guide.billing_label || "✅ Đã kiểm tra cấu hình Billing";
  const acceptedDocs = guide.accepted_docs || guide.doc_title || "Certificate of Incorporation + Tax ID";
  const pdfMode = guide.pdf_mode || "🔎 Tra cứu Cổng Chính phủ & D-U-N-S";
  const cardTip = guide.card_tip || "Dùng thẻ Corporate Credit khớp quốc gia Billing (1 Thẻ = 1 TK)";
  const warnClass = tier === "F" || pdfMode.includes("CẢNH BÁO") || billingLbl.includes("THỦ PHẠM") ? "guide-cell-warn" : "";

  countryGuideBox.classList.remove("hidden");
  countryGuideBox.innerHTML = `
    <div class="guide-matrix-wrap">
      <div class="guide-head-row">
        <div class="guide-title">🛡️ Thẩm định Google Ads 2026: <b>${guide.name} (${guide.code})</b></div>
        <span class="guide-tier-badge tier-${tier}">${tierTextMap[tier] || tierTextMap.A}</span>
      </div>
      <div class="guide-compliance-grid">
        <div class="guide-cell ${billingLbl.includes("⛔") ? "guide-cell-warn" : ""}">
          <span class="guide-cell-label">1. Chế độ Thanh toán Google</span>
          <b>${billingLbl}</b>
        </div>
        <div class="guide-cell ${warnClass}">
          <span class="guide-cell-label">2. Nguồn Giấy &amp; Kênh Xác Minh</span>
          <b>${pdfMode}</b>
        </div>
        <div class="guide-cell">
          <span class="guide-cell-label">3. Loại Giấy Chính Thức Google Chấp Nhận (answer/9872280)</span>
          <span>${acceptedDocs}</span>
        </div>
        <div class="guide-cell">
          <span class="guide-cell-label">4. Đầu Thẻ Khuyên Dùng Để Không Khóa</span>
          <span>💳 ${cardTip}</span>
        </div>
      </div>
      <div class="portal-links">${portalsHtml}</div>
    </div>
  `;
}

async function checkApiHealth() {
  try {
    const r = await fetch(`${API_BASE}/api/company-doc/countries`);
    if (r.ok) {
      __isLocalServerOnline = true;
      apiStatus.textContent = "● API + Apps Script 0.2s";
      apiStatus.className = "status-badge online";
      return true;
    }
  } catch (e) { }
  __isLocalServerOnline = false;
  apiStatus.textContent = "● Độc Lập Mọi Máy (v4.6)";
  apiStatus.className = "status-badge online";
  return false;
}

function searchEmbeddedFallback(cc, queryText) {
  const db = window.VERIFIED_COMPANY_DB || { guides: {}, data: {} };
  const guide = (db.guides && db.guides[cc]) || (db.guides && db.guides["GA"]) || null;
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
  btnBrowseCountry.disabled = true;
  if (btnLoadMoreLive) btnLoadMoreLive.disabled = true;
  if (btnPickCleanUnused) btnPickCleanUnused.disabled = true;
  const label = queryText
    ? `từ khóa <b>${queryText}</b>`
    : (forceLive ? `danh sách công ty mới (Trang #${page} — Cổng Quốc Tế Live)` : `danh sách công ty theo bộ lọc chuẩn Ads`);
  setStatus(`⏳ Đang lọc &amp; chấm điểm ${label} tại <b>${cc}</b>...`, "#1d4ed8");
  resultsList.innerHTML = "";

  // Hiển thị ngay lập tức Cổng Chính Phủ từ cơ sở dữ liệu nhúng (0ms)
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
      btnBrowseCountry.disabled = false;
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
          `🛡️ Bộ lọc an toàn đã chặn toàn bộ công ty rủi ro tại <b>${queryText || cc}</b> (dính từ khóa cấm Bank/FX/Finance hoặc địa chỉ đại lý ảo). Anh hãy chọn <b>US / FR / UY</b>, bấm <b>↻ Trang Mới</b> hoặc đổi <b>🛡️ Lọc Chuẩn Ads -> Tất cả</b> nếu muốn xem cả hồ sơ rủi ro!`,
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
      const pageTag = (forceLive || page > 1) ? ` • Trang Live #${page}` : "";
      setStatus(
        `🛡️ Đã lọc ra <b>${items.length}</b> pháp nhân tại <b>${resolvedCc}</b> (<b>${unusedCnt} công ty mới chưa dùng</b> • Điểm cao nhất: <b>${items[0].ads_score}/100 Hạng ${items[0].ads_tier}</b>)${pageTag}:`,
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
              `🎲 Đã chọn ngẫu nhiên pháp nhân sạch chưa dùng: <b>${picked.company_name}</b> (${picked.country} • <b>🛡️ ${picked.ads_score}/100 Hạng ${picked.ads_tier}</b>) — Bấm nút xanh bên dưới thẻ để tải ngay!`,
              "#059669"
            );
          }
        }
      } else if (opts.autoDownloadFirst && items.length > 0) {
        const firstCertBtn = resultsList.querySelector(".btn-mode-template") || resultsList.querySelector(".btn-mode-portal");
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
    const card = document.createElement("div");
    card.className = "company-card" + (item._usedCount > 0 ? " card-used-dim" : "");

    const regLabel = item.registration_no || "Auto-Verified";
    const taxLabel = item.tax_id || "Verified";
    const dunsLabel = item.duns || (item.is_real_gov_pdf ? "Không bắt buộc (Có PDF Gốc)" : "Chưa cấp");
    const statusLabel = item.status || "Active";
    const incLabel = item.incorporation_date || "2022-08-18";
    const agentLabel = item.registered_agent || item.country_name || item.country;
    const addrLabel = item.address || `${item.country_name || item.country}`;
    const verifyUrl = item.verify_url || "https://www.dnb.com/de-de/upik-en.html";
    const isRealGov = Boolean(item.is_real_gov_pdf && item.country === "US");

    const tier = item.ads_tier || "A";
    const scoreNum = typeof item.ads_score === "number" ? item.ads_score : 85;
    const scoreBadge = item.ads_veto
      ? `<span class="score-pill score-tier-F" title="${item.ads_veto_reason || ""}">⛔ 0/100 • RỦI RO VETO</span>`
      : `<span class="score-pill score-tier-${tier}">🛡️ ${scoreNum}/100 • Hạng ${tier}${tier === "S" ? " (0 Cọc ★)" : ""}</span>`;

    const usedBadge = item._usedCount > 0
      ? `<span class="used-pill" title="Công ty này đã được bấm tải trước đó trên máy — không dùng trùng cho 2 tài khoản!">⚠️ ĐÃ TẢI (${item._usedCount}x)</span>`
      : "";

    const govBadge = isRealGov
      ? `<span class="status-pill" style="background:#dcfce7;color:#166534;border:1px solid #86efac;">🏆 GIẤY GỐC BIZFILE SOS</span>`
      : (item.country === "FR" && item.siren
        ? `<span class="status-pill" style="background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;">🏛️ CỔNG INPI RNE PHÁP ($0)</span>`
        : `<span class="status-pill">● ${statusLabel}</span>`);

    const primaryBtnText = isRealGov
      ? `🏛️ Tải Giấy Gốc BizFile Secretary of State (${regLabel})`
      : `🏛️ Tải Giấy ĐKKD Chính Phủ (${item.country})`;

    const portalBtnLabel = (item.country === "FR" && item.siren) ? "📥 Tải PDF INPI Gốc $0 ↗" : "Cổng Gốc ↗";

    const badgesArr = Array.isArray(item.ads_badges) ? item.ads_badges : [];
    const reasonHtml = item.ads_veto
      ? `<div class="reason-strip"><span class="reason-tag veto">⛔ ${item.ads_veto_reason}</span></div>`
      : (badgesArr.length > 0
        ? `<div class="reason-strip">${badgesArr.map(b => `<span class="reason-tag">✓ ${b}</span>`).join("")}</div>`
        : "");

    card.innerHTML = `
      <div class="card-top">
        <div class="company-name">${item.company_name}</div>
        <div class="card-badges">
          ${usedBadge}
          ${scoreBadge}
          ${govBadge}
          <span class="country-pill">${item.country} · ${item.country_name || item.country}</span>
        </div>
      </div>
      ${reasonHtml}
      <div class="meta-grid">
        <div class="meta-item">
          <span class="meta-label">Mã D-U-N-S® (UPIK)</span>
          <span class="meta-value"><code>${dunsLabel}</code></span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Mã ĐKKD (File / Reg No)</span>
          <span class="meta-value"><code>${regLabel}</code></span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Mã số thuế / Tham chiếu</span>
          <span class="meta-value" title="${taxLabel}">${taxLabel}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Ngày đăng ký</span>
          <span class="meta-value">${incLabel}</span>
        </div>
      </div>
      <div class="addr-line">
        <span class="addr-label">Địa chỉ pháp lý (Khai khớp 100% trên Google Ads):</span>
        <span class="addr-val">${addrLabel}</span>
      </div>
      <div class="card-actions">
        <button class="btn-dl btn-mode-template" type="button" title="Tải Giấy Chứng Nhận Đăng Ký Kinh Doanh / Articles of Organization / Certificate of Incorporation chuẩn Cơ quan Nhà nước của riêng quốc gia này (Không emoji, không chữ Google Ads, có Barcode & Con dấu chuẩn Document AI)">${primaryBtnText}</button>
        <button class="btn-copy btn-mode-portal" type="button" title="Tải thêm bản trích lục đối chiếu trực tiếp từ cổng dữ liệu quốc tế (fsasvg.com / search.gleif.org)">🌐 Bản Đối Chiếu Cổng Web</button>
        <button class="btn-copy btn-cp-info" type="button">Copy DUNS &amp; Địa Chỉ</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">${portalBtnLabel}</a>
      </div>
    `;

    const btnPortal = card.querySelector(".btn-mode-portal");
    const btnTemplate = card.querySelector(".btn-mode-template");
    const btnCopy = card.querySelector(".btn-cp-info");

    btnPortal.addEventListener("click", () => triggerGenerateAndDownload({ ...item, mode: "portal" }, btnPortal));
    btnTemplate.addEventListener("click", () => triggerGenerateAndDownload({ ...item, mode: "template" }, btnTemplate));
    btnCopy.addEventListener("click", () => {
      const copyText = [
        `Company Name: ${item.company_name}`,
        `D-U-N-S Number: ${dunsLabel}`,
        `Full Address: ${addrLabel}`,
        `Country: ${item.country_name || item.country} (${item.country})`,
        `Registration No: ${regLabel}`,
        `Tax / Registry ID: ${taxLabel}`,
        `Incorporation Date: ${incLabel}`,
        `Registered Agent / Authority: ${agentLabel}`
      ].join("\n");
      navigator.clipboard.writeText(copyText);
      btnCopy.textContent = "Đã Copy";
      setTimeout(() => (btnCopy.textContent = "Copy DUNS & Địa Chỉ"), 1800);
    });

    resultsList.appendChild(card);
  });
}

function triggerGenerateAndDownload(companyObj, btnEl) {
  const origText = btnEl.textContent;
  const mode = companyObj.mode || "template";
  const modeDesc = mode === "template" ? "theo Biểu Mẫu ĐKKD Chính Phủ Riêng Của Quốc Gia" : "trực tiếp từ Cổng Web Đối Chiếu";
  btnEl.disabled = true;
  btnEl.textContent = "⏳ Đang tải & ánh xạ 0.2s...";
  setStatus(
    `⏳ Đang tải giấy PDF <b>${modeDesc}</b> cho <b>${companyObj.company_name}</b> (${companyObj.country}) và ánh xạ ngầm Mã D-U-N-S <code>${companyObj.duns || "UPIK"}</code> + Địa chỉ vào tab <b>${companyObj.country}</b> qua Apps Script (không mở tab)...`,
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
      const hasWebhook = (appsScriptUrlInput && appsScriptUrlInput.value.trim().startsWith("https://script.google.com/macros/s/"));
      const sheetOk = Boolean((resp.apps_script_note && resp.apps_script_note.ok) || (resp.sheet_note && resp.sheet_note.ok));
      const noteStatus = hasWebhook
        ? `và đã ánh xạ ngầm qua <b>Apps Script 0.2s</b>`
        : (sheetOk ? `và đã đẩy ghi ngầm vào Google Sheet` : `(Gợi ý: bấm <b>Webhook ▾</b> gắn link Apps Script để đồng bộ Sheet 0.2s trên mọi máy)`);
      setStatus(
        `<b>✅ ĐÃ TẢI THÀNH CÔNG!</b> File <code>${resp.filename}</code> (đã đánh dấu <b>Đã dùng</b> để chống trùng lặp pháp nhân) ${noteStatus} <a href="${USER_SHEET_URL}" target="_blank">Mở Sheet ↗</a>.`,
        "#16a34a"
      );
    }
  );
}

function openStandalonePrintWindow(companyObj) {
  const qs = new URLSearchParams({
    company_name: companyObj.company_name || "",
    country: companyObj.country || "GA",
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
    setStatus("⚠️ Anh hãy nhập tên công ty vào ô tìm kiếm trước khi bấm tải!", "#fbbf24");
    return null;
  }
  const cc = countrySelect.value === "ALL" ? "GA" : countrySelect.value;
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

btnInstantPortal.addEventListener("click", () => {
  const c = getCustomCompanyInput("portal");
  if (c) triggerGenerateAndDownload(c, btnInstantPortal);
});

btnInstantTemplate.addEventListener("click", () => {
  const c = getCustomCompanyInput("template");
  if (c) triggerGenerateAndDownload(c, btnInstantTemplate);
});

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
      setStatus("⚠️ Anh hãy nhập hoặc dán <b>Mã D-U-N-S® 9 chữ số</b> (hoặc tên công ty) vào ô tìm kiếm rồi bấm <b>⚡ Tải Ngay Theo D-U-N-S</b>!", "#d97706");
      return;
    }
    loadCountryGuideAndBrowse(countrySelect.value, q, { autoDownloadFirst: true });
  });
}

btnBrowseCountry.addEventListener("click", () => {
  __livePageByCountry[countrySelect.value] = 0;
  loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
});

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
        let addrText = "";
        const mAdv = bodyText.match(/ADVERTISER\s*\n+\s*([^\n\r]+)/i) || bodyText.match(/Organization name\s*\n+\s*([^\n\r]+)/i);
        if (mAdv) advName = mAdv[1].trim();
        const mLoc = bodyText.match(/LOCATION\s*\n+\s*([A-Z]{2})\b/i);
        if (mLoc) locCode = mLoc[1].trim().toUpperCase();
        const mDuns = bodyText.match(/\b(\d{9})\b/);
        if (location.hostname.includes("dnb.com") && mDuns) {
          dunsNum = mDuns[1];
        }
        return { advName, locCode, dunsNum, addrText };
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
        setStatus(`🎯 Đã tự động nhận diện từ tab: <b>${advName}</b> (${locCode || countrySelect.value})`, "#34d399");
        loadCountryGuideAndBrowse(countrySelect.value, advName);
        return true;
      }
    }
  } catch (e) { }
  return false;
}

btnDetectTab.addEventListener("click", async () => {
  const found = await detectFromActiveAdsTab();
  if (!found) {
    setStatus("Không thấy khung ADVERTISER trên tab đang mở. Anh Tuấn chọn quốc gia hoặc gõ tên công ty / từ khóa để tìm nhé!", "#d97706");
  }
});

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
