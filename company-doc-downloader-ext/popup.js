const API_BASE = "http://localhost:8686";
const USER_SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";
const USER_SHEET_URL = `https://docs.google.com/spreadsheets/d/${USER_SHEET_ID}/edit`;

const countrySelect = document.getElementById("countrySelect");
const usStateSelect = document.getElementById("usStateSelect");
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
const groupTabs = document.querySelectorAll(".group-tab");

const appsScriptUrlInput = document.getElementById("appsScriptUrlInput");
const btnSaveAppsScriptUrl = document.getElementById("btnSaveAppsScriptUrl");
const btnAutoInstallAppsScript = document.getElementById("btnAutoInstallAppsScript");
const btnCopyAppsScriptCode = document.getElementById("btnCopyAppsScriptCode");
const appsScriptBadge = document.getElementById("appsScriptBadge");

let __isLocalServerOnline = false;
let __usedCompaniesMap = {};
let __isGuideExpanded = false;
let __activeGroup = "G1";

// ============================================================================
// 4 NHÓM QUỐC GIA CHÍNH XÁC — NGẮN GỌN, KHÔNG DÀN TRẢI RỐI MẮT
// ============================================================================
const COUNTRY_GROUPS = {
  G1: {
    badge: "Nhóm 1 ★",
    title: "0 Cọc + Tải Thẳng PDF Gốc Nhà Nước ($0 Mọi Máy)",
    countries: [
      { code: "US", label: "US — #1 Mỹ (0 Cọc • Cloud 230 PDF Gốc + Bang Sạch)" },
      { code: "CZ", label: "CZ — #2 Cộng Hòa Séc (0 Cọc • Tự Tải PDF Bộ Tư Pháp $0)" },
      { code: "FR", label: "FR — #3 Pháp (0 Cọc • Tải Trực Tiếp PDF INPI RNE $0)" }
    ]
  },
  G2: {
    badge: "Nhóm 2",
    title: "0 Cọc Tuyệt Đối + Xác Minh Tự Động Bằng Mã D-U-N-S",
    countries: [
      { code: "EC", label: "EC — Ecuador (0 Cọc • Tiền Tệ Gốc USD • 8.5k DUNS)" },
      { code: "CA", label: "CA — Canada (0 Cọc • 0 G2RS • 18.9k DUNS)" },
      { code: "CL", label: "CL — Chile (0 Cọc • Cổng CVE PDF $0 • 13.3k DUNS)" },
      { code: "ZA", label: "ZA — Nam Phi (0 Cọc • Tiếng Anh 100% • 6.8k DUNS)" },
      { code: "IE", label: "IE — Ireland (0 Cọc • Tiếng Anh 100% • 7.1k DUNS)" },
      { code: "CH", label: "CH — Thụy Sĩ (Non-EEA 0 DSA • Zefix $0 • 28k DUNS)" },
      { code: "DE", label: "DE — Đức (0 Cọc • Handelsregister HRB PDF $0)" },
      { code: "CR", label: "CR — Costa Rica (0 Cọc • 0 G2RS • 14.7k DUNS)" },
      { code: "UY", label: "UY — Uruguay (0 Cọc • 0 G2RS • 14.8k DUNS)" },
      { code: "GE", label: "GE — Georgia / Gruzia (0 Cọc • Non-EEA • NAPR Anh)" },
      { code: "JM", label: "JM — Jamaica (0 Cọc • Tiếng Anh 100% • 3.5k DUNS)" },
      { code: "DK", label: "DK — Đan Mạch (0 Cọc • CVR • 21.2k DUNS)" },
      { code: "BE", label: "BE — Bỉ (0 Cọc • KBO Extract $0 • 15.4k DUNS)" },
      { code: "FI", label: "FI — Phần Lan (0 Cọc • PRH • 13.8k DUNS)" },
      { code: "AT", label: "AT — Áo (0 Cọc • Firmenbuch • 8.5k DUNS)" },
      { code: "NO", label: "NO — Na Uy (Brønnøysund PDF $0)" },
      { code: "MU", label: "MU — Mauritius (Châu Phi 0 Cọc • 12.5k DUNS)" },
      { code: "RW", label: "RW — Rwanda (Châu Phi 0 Cọc • Tiếng Anh • RDB QR)" },
      { code: "BW", label: "BW — Botswana (Châu Phi 0 Cọc • Tiếng Anh • 2.4k DUNS)" },
      { code: "TN", label: "TN — Tunisia (Bắc Phi 0 Cọc • 11.5k DUNS)" },
      { code: "NA", label: "NA — Namibia (Châu Phi 0 Cọc • Tiếng Anh)" },
      { code: "AL", label: "AL — Albania (0 Cọc • Non-EEA • QKB PDF $0)" },
      { code: "GT", label: "GT — Guatemala (0 Cọc • 8.9k DUNS)" },
      { code: "PY", label: "PY — Paraguay (0 Cọc • 8.2k DUNS)" }
    ]
  },
  G3: {
    badge: "Nhóm 3",
    title: "Có PDF Gốc Tiếng Anh / EU ($0) — Cần Thẻ Credit Ngoại",
    countries: [
      { code: "GB", label: "GB — #1 Anh Quốc (Tự Tải PDF Gốc UK Companies House $0)" },
      { code: "EE", label: "EE — Estonia (Cổng RIK Xuất Trích Lục Tiếng Anh $0)" },
      { code: "NZ", label: "NZ — New Zealand (Companies Office PDF $0 • 26k DUNS)" },
      { code: "PL", label: "PL — Ba Lan (Bộ Tư Pháp eKRS PDF Gốc $0)" },
      { code: "AU", label: "AU — Australia (ASIC • 27.5k DUNS)" }
    ]
  },
  G4: {
    badge: "Nhóm 4",
    title: "Tra Cứu Mở Rộng (200+ Nước) & Cảnh Báo",
    countries: [
      { code: "ALL", label: "🌐 ALL — Tự nhận diện Mọi Quốc Gia (200+ Nước)" },
      { code: "NL", label: "NL — Hà Lan (KVK)" },
      { code: "SE", label: "SE — Thụy Điển (Bolagsverket)" },
      { code: "HU", label: "HU — Hungary (0 Cọc • 10.9k DUNS)" },
      { code: "GR", label: "GR — Hy Lạp (0 Cọc • GEMI)" },
      { code: "LT", label: "LT — Lithuania (0 Cọc • 5k DUNS)" },
      { code: "IT", label: "IT — Ý (0 Cọc Postpay)" },
      { code: "IS", label: "IS — Iceland (0 Cọc • 3.9k DUNS)" },
      { code: "RO", label: "RO — Romania (20k DUNS)" },
      { code: "BG", label: "BG — Bulgaria (21k DUNS)" },
      { code: "SK", label: "SK — Slovakia (20k DUNS)" },
      { code: "ES", label: "ES — Tây Ban Nha" },
      { code: "PT", label: "PT — Bồ Đào Nha" },
      { code: "JP", label: "JP — Nhật Bản (40.2k DUNS)" },
      { code: "PE", label: "PE — Peru (38.2k DUNS)" },
      { code: "AR", label: "AR — Argentina (29.2k DUNS)" },
      { code: "CO", label: "CO — Colombia" },
      { code: "MA", label: "MA — Morocco (18.5k DUNS)" },
      { code: "KE", label: "KE — Kenya (11.8k DUNS)" },
      { code: "UG", label: "UG — Uganda (0 Cọc • Tiếng Anh)" },
      { code: "ZM", label: "ZM — Zambia (0 Cọc • Tiếng Anh)" },
      { code: "NG", label: "NG — Nigeria (CAC RC)" },
      { code: "GH", label: "GH — Ghana (ORC)" },
      { code: "CI", label: "CI — Côte d'Ivoire (5.4k DUNS)" },
      { code: "EG", label: "EG — Ai Cập (7.9k DUNS)" },
      { code: "DZ", label: "DZ — Algeria (27.6k DUNS)" },
      { code: "SG", label: "SG — Singapore ⚠️ (Dễ bắt cọc 26/65 SGD)" },
      { code: "VN", label: "VN — Việt Nam ⚠️ (Cần Cty thật + Thẻ Credit)" },
      { code: "HK", label: "HK — Hong Kong (68k DUNS)" },
      { code: "TH", label: "TH — Thái Lan (84k DUNS)" },
      { code: "MY", label: "MY — Malaysia" },
      { code: "ID", label: "ID — Indonesia" },
      { code: "PH", label: "PH — Philippines" },
      { code: "IN", label: "IN — Ấn Độ" },
      { code: "KR", label: "KR — Hàn Quốc" },
      { code: "TW", label: "TW — Đài Loan" },
      { code: "AE", label: "AE — UAE" },
      { code: "BR", label: "BR — Brazil" },
      { code: "MX", label: "MX — Mexico" },
      { code: "TT", label: "TT — Trinidad & Tobago" },
      { code: "SN", label: "SN — Senegal ⛔ (Rớt giấy in HTML)" },
      { code: "GA", label: "GA — Gabon ⛔ (Không có PDF nhị phân)" },
      { code: "LC", label: "LC — Saint Lucia ⛔ (Offshore)" },
      { code: "VC", label: "VC — Saint Vincent ⛔ (Offshore)" },
      { code: "KN", label: "KN — Saint Kitts ⛔ (Offshore)" }
    ]
  }
};

const COUNTRY_TO_GROUP = {};
Object.entries(COUNTRY_GROUPS).forEach(([gid, gObj]) => {
  gObj.countries.forEach(c => {
    if (!COUNTRY_TO_GROUP[c.code]) COUNTRY_TO_GROUP[c.code] = gid;
  });
});

const PRIORITY_RANK_NOTES = {
  US: "Nhóm 1 (#1) • 0% Bắt cọc • Cloud 230 PDF Gốc Bang CA tải được trên MỌI MÁY + Lọc Bang sạch (FL/CO/TX, tự chặn WY/DE/NV/NM)",
  CZ: "Nhóm 1 (#2) • 0% Bắt cọc • Bấm Tải là Tool tự lấy PDF Nhị Phân Gốc từ Bộ Tư Pháp Séc ($0) trên MỌI MÁY",
  FR: "Nhóm 1 (#3) • 0% Bắt cọc • Bấm 1 chạm tải trực tiếp PDF Gốc Viện Quốc Gia INPI Pháp ($0) trên MỌI MÁY",
  GB: "Nhóm 3 (#1) • Tiếng Anh 100% • Tool tự tải Certificate of Incorporation gốc từ UK Companies House ($0) trên MỌI MÁY",
  EC: "Nhóm 2 (#1) • 0% Bắt cọc + Dùng thẳng USD của Mỹ • Chọn xác minh bằng Mã D-U-N-S 9 số ở Bước 1",
  CA: "Nhóm 2 (#2) • 0% Bắt cọc + 0 G2RS Bắc Mỹ • Chọn xác minh bằng Mã D-U-N-S 9 số ở Bước 1",
  CL: "Nhóm 2 (#3) • 0% Bắt cọc + Cổng Tu Empresa en un Día cấp PDF có mã CVE ($0)",
  ZA: "Nhóm 2 (#4) • Số 1 Châu Phi (0% Bắt cọc + Tiếng Anh 100%) • Xác minh bằng Mã D-U-N-S 9 số"
};

function populateCountrySelectForGroup(gid, preferredCc = "") {
  __activeGroup = COUNTRY_GROUPS[gid] ? gid : "G1";
  groupTabs.forEach(btn => btn.classList.toggle("active", btn.dataset.group === __activeGroup));
  const list = COUNTRY_GROUPS[__activeGroup].countries;
  countrySelect.innerHTML = list.map(c => `<option value="${c.code}">${c.label}</option>`).join("");
  if (preferredCc && list.some(c => c.code === preferredCc)) {
    countrySelect.value = preferredCc;
  } else {
    countrySelect.value = list[0].code;
  }
  syncUsStateVisibility();
}

function syncUsStateVisibility() {
  if (!usStateSelect) return;
  usStateSelect.classList.toggle("hidden", countrySelect.value !== "US");
}

function selectCountryAcrossGroups(cc) {
  const targetG = COUNTRY_TO_GROUP[cc] || "G4";
  if (__activeGroup !== targetG) {
    populateCountrySelectForGroup(targetG, cc);
  } else {
    countrySelect.value = cc;
    syncUsStateVisibility();
  }
}

// ============================================================================
// BỘ CHẤM ĐIỂM & CHẶN CỨNG TỪ KHÓA CẤM + 4 BANG ẢO MỸ (WY, DE, NV, NM)
// ============================================================================
const JS_VETO_KEYWORDS_RE = /\b(bank|banque|banques|banco|banking|scotiabank|ecobank|fintech|mfin|fx|forex|broker|brokers|brokerage|corredor|bolsa|securities|stock\s+exchange|finance|finances|financial|financiero|financiere|financieres|capital|invest|investing|investment|investments|investissement|investissements|inversiones|treasury|fund|funds|asset|assets|wealth|credit|loan|loans|lending|mortgage|insurance|assurance|assurances|mutuelle|courtage|courtier|patrimoine|fiduciaire|seguros|ascoma|trust|trustees|holding|holdings|crypto|bitcoin|blockchain|token|wallet|remittance|payment|payments|bookkeeping|blocker|aggregator|hospital|clinic|medical|healthcare|anesthesia|nursing|pharma|pharmacy|drug|cannabis|cbd|vape|tobacco|liquor|casino|betting|gambling|lottery|government|ministry|federal|municipal|embassy|consulate|airport|petty\s+officers|navy|military|institut\s+pasteur|banque\s+mondiale|world\s+bank|telecom|telecommunications|petroleum|unilever|delivery\s+hero|law\s+inc|attorney|commodities|amazon|google|alphabet|microsoft|apple\s+inc|facebook|netflix|samsung|toyota|coca-cola|pepsi|nestle|siemens|bosch|pfizer|novartis|bayer|sanofi|chevron|exxon|totalenergies|fedex|maersk|deloitte|kpmg|accenture|oracle|ibm|intel|nvidia)\b/i;

const JS_AGENT_CLUSTER_RE = /(30\s+n\.?\s+gould|sheridan,\s*wy|2108\s+n\s+st|1401\s+21st\s+st|sotheby\s+building|rodney\s+court|euro-caribbean\s+trustees|wilfred\s+services|morning\s+star\s+holdings|fortgate\s+offshore|corporate\s+agents|\bc\/o\b|\bp\.?o\.?\s*box\b|\bpmb\s*\d)/i;

const JS_US_SHELL_STATES_RE = /(?:\b(?:wyoming|delaware|nevada|new\s+mexico|sheridan|las\s+vegas|carson\s+city|albuquerque|santa\s+fe)\b|,\s*(WY|DE|NV|NM)\b|\b(?:RA000602|RA000627|RA000643|RA000626)\b)/i;

const JS_WHITELIST_RE = /\b(logistics|logistique|hauling|freight|cargo|transport|shipping|warehousing|fulfillment|distribution|supply|packaging|crating|paper|apparel|textiles|garments|clothing|footwear|home|homes|furnishings|furniture|kitchen|decor|lighting|hardware|properties|realty|food|bakery|roastery|catering|hospitality|childcare|academy|adventures|printing|signage|studio|design|landscaping|cleaning|maintenance|auto|repair|farming|pasturas|agricola|alimentaire|glass|feeds|contractors|store|market|shop|lifestyle|color|music)\b/i;

function detectUsStateJs(rec) {
  if (rec.us_state) return String(rec.us_state).toUpperCase();
  const addr = String(rec.address || "");
  const hay = `${rec.state || ""} ${addr} ${rec.tax_id || ""}`;
  const m = addr.match(/,\s*(CA|FL|TX|CO|NC|GA|WA|IL|OH|PA|VA|NY|MI|AZ|MA|MN|WI|IN|TN|MO|MD|OR|UT|SC|AL|KY|IA|KS|OK|NJ|WY|DE|NV|NM)\b/);
  if (m) return m[1].toUpperCase();
  const mz = addr.match(/\b(\d{5})\b/);
  if (mz) {
    const z3 = Number(mz[1].slice(0, 3));
    if (z3 >= 900 && z3 <= 961) return "CA";
    if (z3 >= 320 && z3 <= 349) return "FL";
    if (z3 >= 800 && z3 <= 816) return "CO";
    if (z3 >= 750 && z3 <= 799) return "TX";
    if (z3 >= 270 && z3 <= 289) return "NC";
    if (z3 >= 300 && z3 <= 319) return "GA";
    if (z3 >= 980 && z3 <= 994) return "WA";
    if (z3 >= 600 && z3 <= 629) return "IL";
    if (z3 >= 430 && z3 <= 459) return "OH";
    if (z3 >= 820 && z3 <= 831) return "WY";
    if (z3 >= 197 && z3 <= 199) return "DE";
    if (z3 >= 889 && z3 <= 898) return "NV";
    if (z3 >= 870 && z3 <= 884) return "NM";
  }
  if (/california|SOS-CA/i.test(hay)) return "CA";
  if (/florida/i.test(hay)) return "FL";
  if (/colorado/i.test(hay)) return "CO";
  if (/texas/i.test(hay)) return "TX";
  return "";
}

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
  const cc = String(rec.country || "US").toUpperCase().trim();
  const usSt = cc === "US" ? detectUsStateJs(rec) : "";
  if (typeof rec.ads_score === "number" && Array.isArray(rec.ads_badges)) {
    return { ...rec, us_state: usSt || rec.us_state || "" };
  }
  const cname = String(rec.company_name || "").trim();
  const addr = String(rec.address || "").trim();
  const state = String(rec.state || "").trim();
  const taxId = String(rec.tax_id || "").trim();
  const duns = String(rec.duns || "").trim();
  const lei = String(rec.lei || "").trim();
  const incDt = String(rec.incorporation_date || "").trim();
  const isRealPdf = Boolean((rec.is_real_gov_pdf || rec.cloud_pdf_url) && cc === "US");
  const hasLiveGov = isLiveGovBinaryEligible(rec);
  const hasOffReg = Boolean(rec.has_official_reg || lei || isRealPdf || hasLiveGov);

  const coreClean = cname.replace(/\b(llc|l\.l\.c\.|inc|inc\.|corp|corp\.|corporation|ltd|ltd\.|limited|co|company|sa|s\.a\.|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|srl|s\.r\.l\.)\b/gi, "");
  const coreLetters = coreClean.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (!cname || /^[@#=\\*?]/.test(cname) || cname.includes("=") || cname.includes("\\") || coreLetters.length < 3 || /^\d+\s*(llc|inc|ltd)\b/i.test(cname)) {
    return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: "Tên pháp nhân quá ngắn hoặc chứa ký tự lạ", ads_score: 0, ads_tier: "F", ads_badges: [] };
  }
  const mVeto = cname.match(JS_VETO_KEYWORDS_RE);
  if (mVeto) {
    return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: `Từ khóa cấm '${mVeto[1]}' (Kích hoạt khóa G2RS / Live XMDT)`, ads_score: 0, ads_tier: "F", ads_badges: [] };
  }
  if (cc === "US") {
    if (taxId.includes("SOS-CA") && state && !["california", "ca"].includes(state.toLowerCase())) {
      return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: `Lệch bang đăng ký (${state})`, ads_score: 0, ads_tier: "F", ads_badges: [] };
    }
    const mShell = `${state} ${addr}`.match(JS_US_SHELL_STATES_RE);
    if (mShell || ["WY", "DE", "NV", "NM"].includes(usSt)) {
      return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: `Bang đại lý ảo Mỹ ('${usSt || mShell[0].trim()}') — dễ dính xác minh doanh nghiệp (BOV)!`, ads_score: 0, ads_tier: "F", ads_badges: [] };
    }
  }
  const mAgent = `${addr} ${rec.registered_agent || ""}`.match(JS_AGENT_CLUSTER_RE);
  if (mAgent && !mAgent[1].toLowerCase().includes("california secretary of state")) {
    return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: `Địa chỉ đại lý ảo dùng chung ('${mAgent[1]}')`, ads_score: 0, ads_tier: "F", ads_badges: [] };
  }
  if (addr.length < 16) {
    return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: "Địa chỉ thiếu số nhà/đường phố chi tiết", ads_score: 0, ads_tier: "F", ads_badges: [] };
  }

  let score = 0;
  if (["US", "CA"].includes(cc)) score += 25;
  else if (["CL", "EC", "CR", "UY", "CH", "GE"].includes(cc)) score += 24;
  else if (["FR", "IE", "CZ", "DE", "DK", "BE", "FI", "AT", "EE", "HU", "GR", "LT", "IT", "NL", "NO", "SE", "PL"].includes(cc)) score += 22;
  else if (["GB", "NZ", "AU", "JM", "GY", "AL"].includes(cc)) score += 21;
  else if (["ZA", "MU", "RW", "TN", "BW", "NA", "UG", "ZM", "MA", "KE", "GT", "PY"].includes(cc)) score += 20;
  else if (["NG", "GH", "CI", "JP", "KR", "RO", "BG", "SK", "PE", "AR", "CO"].includes(cc)) score += 18;
  else if (["SG", "VN", "HK", "TH", "MY"].includes(cc)) score += 15;
  else score += 6;

  if (isRealPdf) score += 25;
  else if (hasLiveGov) score += 24;
  else if (cc === "FR" && rec.siren) score += 24;
  else if (duns && lei && hasOffReg) score += 21;
  else if (hasOffReg && (duns || lei)) score += 16;
  else if (duns) score += 11;
  else score += 7;

  if (JS_WHITELIST_RE.test(cname)) score += 20;
  else if (/\b(consulting|advisory|holdings|ventures|global)\b/i.test(cname)) score += 11;
  else if (/\b(llc|inc\.?|corp\.?|corporation|ltd\.?|limited|pty|gmbh|ag|sp\.\s*z\s*o\.o\.|spółka|spolka|s\.r\.o\.|a\.s\.|kft\.?|zrt\.?|uab|oü|ou|d\.o\.o\.|sh\.p\.k\.|sp\.?\s*a\.?|ltda\.?|cía\.?|cia\.?|s\.p\.a\.|b\.v\.|n\.v\.|aps|a\/s|oy|ab|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|s\.a\.?|s\.r\.l\.?)\b/i.test(cname)) score += 16;
  else score += 13;

  const hasStreetNum = /^\d+/.test(addr) || /\b\d{1,5}\s+[A-Za-z]/.test(addr);
  const hasZip = /\b\d{4,6}\b/.test(addr) || Boolean(rec.zip);
  score += (hasStreetNum && hasZip) ? 18 : ((hasStreetNum || hasZip) ? 13 : 8);

  const curY = new Date().getFullYear();
  const yrM = incDt.match(/^(\d{4})/);
  const yr = yrM ? Number(yrM[1]) : (curY - 2);
  if (yr < 1995) {
    return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: `Công ty quá cổ (${yr}) — dễ trùng tập đoàn lớn`, ads_score: 0, ads_tier: "F", ads_badges: [] };
  }
  score += (yr >= (curY - 8) && yr <= curY) ? 12 : (yr >= 2010 ? 10 : 7);
  score = Math.min(100, Math.max(0, score));
  const tier = score >= 88 ? "S" : (score >= 80 ? "A" : (score >= 65 ? "B" : "F"));
  return { ...rec, us_state: usSt, has_live_gov_pdf: hasLiveGov, ads_veto: false, ads_veto_reason: "", ads_score: score, ads_tier: tier, ads_badges: [] };
}

function matchYearFilterPopup(incDateStr, yf) {
  if (!yf || yf === "ALL") return true;
  const m = String(incDateStr || "").match(/^(\d{4})/);
  if (!m) return true;
  const yr = Number(m[1]);
  const curY = new Date().getFullYear();
  if (yf === "GOLD_DYNAMIC") return yr >= (curY - 8) && yr <= curY;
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

function matchUsStateFilterJs(rec, ust) {
  if (!ust || ust === "ALL" || ust === "CLEAN_STATES_ALL" || String(rec.country || "").toUpperCase() !== "US") return true;
  const st = detectUsStateJs(rec);
  if (ust === "CA_CLOUD") return st === "CA" || Boolean(rec.is_real_gov_pdf || rec.cloud_pdf_url);
  if (ust === "FL") return st === "FL";
  if (ust === "CO") return st === "CO";
  if (ust === "TX") return st === "TX";
  if (ust === "NC_GA_WA") return ["NC", "GA", "WA", "IL", "OH"].includes(st);
  return true;
}

function applySafeFilterAndSort(items, safeMode, cc, isDunsExact = false, yearVal = "ALL", usStateVal = "ALL") {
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
    if (cc === "US" && usStateVal) {
      enriched = enriched.filter(r => matchUsStateFilterJs(r, usStateVal));
    }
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
    const aGov = Boolean(((a.is_real_gov_pdf || a.cloud_pdf_url) && a.country === "US") || a.has_live_gov_pdf || (a.country === "FR" && a.siren));
    const bGov = Boolean(((b.is_real_gov_pdf || b.cloud_pdf_url) && b.country === "US") || b.has_live_gov_pdf || (b.country === "FR" && b.siren));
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
  } else {
    appsScriptBadge.textContent = "● Đồng Bộ Ngầm Tự Động";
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
    if (url && appsScriptUrlInput) appsScriptUrlInput.value = url;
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
    await chrome.storage.local.set({ cdp_apps_script_url: url, gmc_sheet_setup_webapp_url: url });
    try {
      await fetch(`${API_BASE}/api/company-doc/save-webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhook_url: url })
      });
    } catch (_) { }
    updateAppsScriptBadge(url);
    setStatus("✅ Đã lưu link Apps Script Web App!", "#059669");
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
    await chrome.tabs.create({ url: "https://script.google.com/home/projects/create", active: true });
  });
}

if (btnOpenFullTab) {
  if (location.search.includes("view=tab")) btnOpenFullTab.style.display = "none";
  btnOpenFullTab.addEventListener("click", async () => {
    await chrome.tabs.create({ url: chrome.runtime.getURL("popup.html?view=tab"), active: true });
    if (!location.search.includes("view=")) window.close();
  });
}

if (btnOpenPopupWin) {
  btnOpenPopupWin.addEventListener("click", async () => {
    await chrome.windows.create({ url: chrome.runtime.getURL("popup.html?view=window"), type: "popup", width: 1180, height: 860 });
    if (!location.search.includes("view=")) window.close();
  });
}

if (btnToggleExtraTools && extraToolsRow) {
  btnToggleExtraTools.addEventListener("click", () => {
    const isHidden = extraToolsRow.classList.toggle("hidden");
    btnToggleExtraTools.textContent = isHidden ? "⚙ Nâng cao ▾" : "⚙ Thu gọn ▴";
  });
}

// BẤM CHỌN 1 TRONG 4 Ô GOM NHÓM (NHÓM 1, 2, 3, 4)
groupTabs.forEach(btn => {
  btn.addEventListener("click", () => {
    const gid = btn.dataset.group;
    populateCountrySelectForGroup(gid);
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
  });
});

countrySelect.addEventListener("change", () => {
  syncUsStateVisibility();
  loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
});

if (usStateSelect) {
  usStateSelect.addEventListener("change", () => {
    loadCountryGuideAndBrowse("US", searchInput.value.trim());
  });
}

if (btnToggleCustom) {
  btnToggleCustom.addEventListener("click", () => customForm.classList.toggle("hidden"));
}

if (btnToggleGuide) {
  btnToggleGuide.addEventListener("click", () => {
    __isGuideExpanded = !__isGuideExpanded;
    const drawer = countryGuideBox.querySelector(".guide-detail-drawer");
    const expBtn = countryGuideBox.querySelector(".btn-guide-expand");
    if (drawer) drawer.classList.toggle("hidden", !__isGuideExpanded);
    if (expBtn) expBtn.textContent = __isGuideExpanded ? "Thu gọn ▴" : "Chuẩn giấy & Thẻ ▾";
  });
}

if (btnToggleAppsScript && appsScriptBox) {
  btnToggleAppsScript.addEventListener("click", () => appsScriptBox.classList.toggle("hidden"));
}

function renderCountryGuide(guide) {
  if (!guide) return;
  const cc = String(guide.code || "US").toUpperCase();
  const portals = guide.portals || [];
  const firstPortal = portals[0] || null;
  const portalsHtml = portals
    .map(p => {
      const cleanName = String(p.name || "").replace(/\s*\(HTTP 200 OK\)/gi, "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
      return `<a class="portal-link" href="${p.url}" target="_blank" rel="noopener">${cleanName} ↗</a>`;
    })
    .join("");

  const tier = guide.ads_tier || "A";
  const grpBadge = COUNTRY_GROUPS[__activeGroup] ? COUNTRY_GROUPS[__activeGroup].badge : `Hạng ${tier}`;
  const billingLbl = guide.billing_label || "✅ Đã kiểm tra Billing";
  const acceptedDocs = guide.accepted_docs || guide.doc_title || "Certificate of Incorporation + Tax ID";
  const pdfMode = guide.pdf_mode || "🔎 Tra cứu Cổng Chính phủ & D-U-N-S";
  const cardTip = guide.card_tip || "Dùng thẻ Corporate Credit khớp quốc gia Billing";
  const warnClass = tier === "F" || pdfMode.includes("CẢNH BÁO") || billingLbl.includes("THỦ PHẠM") ? "guide-cell-warn" : "";

  const noteText = PRIORITY_RANK_NOTES[cc] || `${billingLbl} • ${pdfMode}`;
  const quickPortalBtn = firstPortal
    ? `<a class="portal-link" href="${firstPortal.url}" target="_blank" rel="noopener">Cổng Gốc (${cc}) ↗</a>`
    : "";

  countryGuideBox.classList.remove("hidden");
  countryGuideBox.innerHTML = `
    <div class="guide-compact-bar">
      <div class="guide-compact-left">
        <span class="guide-tier-badge tier-${tier}">${grpBadge}</span>
        <b>${guide.name} (${cc}):</b>
        <span>${noteText}</span>
      </div>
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
          <span class="guide-cell-label">2. Nguồn Giấy &amp; Cách Tải Trên Mọi Máy</span>
          <b>${pdfMode}</b>
        </div>
        <div class="guide-cell">
          <span class="guide-cell-label">3. Loại Giấy Google Chấp Nhận (answer/9872280)</span>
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
      apiStatus.textContent = "● Server + Cloud PDF Online";
      apiStatus.className = "status-badge online";
      return true;
    }
  } catch (_) { }
  __isLocalServerOnline = false;
  apiStatus.textContent = "● Cloud Độc Lập Mọi Máy";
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
  return { ok: true, guide, results: filtered.slice(0, 80) };
}

let __searchReqSeq = 0;
let __livePageByCountry = {};

function loadCountryGuideAndBrowse(cc, queryText = "", opts = {}) {
  const reqId = ++__searchReqSeq;
  const page = Number(opts.page) || 1;
  const safeVal = (filterAdsSafe && filterAdsSafe.value) || "SAFE_80";
  const yearVal = (filterYear && filterYear.value) || "ALL";
  const sourceVal = (filterSource && filterSource.value) || "ALL";
  const usStateVal = (cc === "US" && usStateSelect) ? usStateSelect.value : "ALL";
  const limitVal = Number((filterLimit && filterLimit.value) || 25);
  const forceLive = Boolean(opts.forceLive) || sourceVal === "LIVE_ONLY";
  const isDunsExact = /^\d{9}$/.test(queryText.replace(/\D/g, "")) && queryText.length <= 14;

  btnSearch.disabled = true;
  if (btnBrowseCountry) btnBrowseCountry.disabled = true;
  if (btnLoadMoreLive) btnLoadMoreLive.disabled = true;
  if (btnPickCleanUnused) btnPickCleanUnused.disabled = true;

  setStatus(`⏳ Đang lọc pháp nhân sạch tại <b>${cc}${cc === "US" && usStateVal !== "ALL" ? ` (${usStateVal})` : ""}</b>...`, "#1d4ed8");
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
      safe_filter: safeVal,
      us_state: usStateVal
    },
    resp => {
      if (reqId !== __searchReqSeq) return;
      btnSearch.disabled = false;
      if (btnBrowseCountry) btnBrowseCountry.disabled = false;
      if (btnLoadMoreLive) btnLoadMoreLive.disabled = false;
      if (btnPickCleanUnused) btnPickCleanUnused.disabled = false;

      // Trên máy khác không có Python: ưu tiên gộp dữ liệu nhúng đã kiểm duyệt (Cloud PDF US/CZ/GB/FR) + kết quả Cloud D&B/GLEIF
      let combinedRaw = [];
      if (resp && resp.ok && Array.isArray(resp.results) && resp.results.length > 0) {
        combinedRaw = resp.results;
        if (!__isLocalServerOnline && embedded.results && embedded.results.length > 0 && page === 1 && !forceLive) {
          combinedRaw = [...embedded.results, ...resp.results];
        }
      } else {
        combinedRaw = embedded.results || [];
      }

      if (resp && resp.guide) renderCountryGuide(resp.guide);

      const seenK = new Set();
      const deduped = [];
      for (const r of combinedRaw) {
        const k = makeCompanyKey(r);
        if (!seenK.has(k)) {
          seenK.add(k);
          deduped.push(r);
        }
      }

      const items = applySafeFilterAndSort(deduped, safeVal, cc, isDunsExact, yearVal, usStateVal).slice(0, limitVal);
      if (items.length === 0) {
        setStatus(
          `🛡️ Không có công ty đạt chuẩn tại <b>${cc}</b> với bộ lọc hiện tại. Hãy chọn <b>Nhóm 1 (US / CZ / FR)</b> hoặc bấm <b>↻ Đổi trang</b>!`,
          "#d97706"
        );
        return;
      }
      const resolvedCc = items[0].country || cc;
      if (items.length === 1 && resolvedCc && resolvedCc !== cc) {
        selectCountryAcrossGroups(resolvedCc);
      }

      const unusedCnt = items.filter(x => !x._usedCount && !x.ads_veto).length;
      const realGovCnt = items.filter(x => ((x.is_real_gov_pdf || x.cloud_pdf_url) && x.country === "US") || x.has_live_gov_pdf || (x.country === "FR" && x.siren)).length;
      const govSummary = realGovCnt > 0
        ? ` • <b style="color:#059669">${realGovCnt} cty có PDF Nhị Phân Gốc Nhà Nước (Mọi máy)</b>`
        : ` • <b style="color:#1d4ed8">Tải Giấy ĐKKD Chuẩn ${resolvedCc} + Verify Mã D-U-N-S (100% Tải được)</b>`;
      const stLabel = (resolvedCc === "US" && usStateVal && usStateVal !== "ALL") ? ` · ${usStateVal}` : "";
      const pageTag = (forceLive || page > 1) ? ` • Trang #${page}` : "";

      setStatus(
        `✅ <b>${items.length}</b> công ty sạch tại <b>${resolvedCc}${stLabel}</b> (<b>${unusedCnt} chưa dùng</b>${govSummary})${pageTag}`,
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
              `🎲 Đã bốc công ty sạch chưa dùng: <b>${picked.company_name}</b> (${picked.country}${picked.us_state ? `-${picked.us_state}` : ""} • <b>${picked.ads_score}đ Hạng ${picked.ads_tier}</b>)`,
              "#059669"
            );
          }
        }
      } else if (opts.autoDownloadFirst && items.length > 0) {
        const firstCertBtn = resultsList.querySelector(".btn-mode-template");
        if (firstCertBtn) triggerGenerateAndDownload({ ...items[0], mode: "template" }, firstCertBtn);
      }
    }
  );
}

function renderResults(items) {
  resultsList.innerHTML = "";
  items.forEach(item => {
    const cc = String(item.country || "US").toUpperCase();
    const usSt = cc === "US" ? detectUsStateJs(item) : "";
    const isUsRealPdf = Boolean((item.is_real_gov_pdf || item.cloud_pdf_url) && cc === "US");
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

    let verifyUrl = item.verify_url || "https://www.dnb.com/de-de/upik-en.html";
    let statePortalLabel = "Cổng Chính Phủ ↗";
    if (cc === "US" && !isUsRealPdf) {
      if (usSt === "FL") {
        verifyUrl = "https://search.sunbiz.org/Inquiry/CorporationSearch/ByName";
        statePortalLabel = "Mở Sunbiz FL Tải PDF Gốc $0 ↗";
      } else if (usSt === "CO") {
        verifyUrl = "https://www.coloradosos.gov/biz/BusinessEntityCriteriaExt.do";
        statePortalLabel = "Mở Colorado SOS PDF $0 ↗";
      } else if (usSt === "TX") {
        verifyUrl = "https://mycpa.cpa.state.tx.us/coa/";
        statePortalLabel = "Cổng Texas Comptroller ↗";
      }
    }

    let docAuthBadge = "";
    if (isUsRealPdf) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC BANG CA (TẢI MỌI MÁY)</span>`;
    } else if (isLiveGovPdf && cc === "CZ") {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ TỰ TẢI PDF GỐC BỘ TƯ PHÁP SÉC ($0)</span>`;
    } else if (isLiveGovPdf && cc === "GB") {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ TỰ TẢI PDF GỐC UK COMPANIES HOUSE ($0)</span>`;
    } else if (isFrInpiPdf) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC INPI PHÁP ($0)</span>`;
    } else if (cc === "US" && usSt) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-duns">🇺🇸 ĐKKD BANG ${usSt} + MÃ D-U-N-S</span>`;
    } else {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-duns">📄 ĐKKD CHUẨN ${cc} + MÃ D-U-N-S</span>`;
    }

    const tier = item.ads_tier || "A";
    const scoreNum = typeof item.ads_score === "number" ? item.ads_score : 85;
    const scoreBadge = item.ads_veto
      ? `<span class="score-pill score-tier-F">⛔ VETO RỦI RO</span>`
      : `<span class="score-pill score-tier-${tier}">${scoreNum}đ · Hạng ${tier}</span>`;

    const usedBadge = item._usedCount > 0
      ? `<span class="used-pill">⚠️ Đã dùng (${item._usedCount}x)</span>`
      : "";

    const vetoBanner = item.ads_veto ? `<div class="veto-banner">⛔ ${item.ads_veto_reason}</div>` : "";

    let actionsHtml = "";
    if (isUsRealPdf || isLiveGovPdf) {
      const btnLbl = isUsRealPdf
        ? `📥 Tải PDF Gốc Chính Phủ Mỹ (${regLabel})`
        : `📥 Tải PDF Gốc Nhà Nước ${cc} (${regLabel})`;
      actionsHtml = `
        <button class="btn-dl-gov btn-mode-template" type="button">${btnLbl}</button>
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">${statePortalLabel}</a>
        <button class="btn-copy btn-mode-portal" type="button">🌐 Bản Web</button>
      `;
    } else if (isFrInpiPdf) {
      const inpiPdfUrl = `https://annuaire-entreprises.data.gouv.fr/justificatif-immatriculation-pdf/${item.siren}`;
      actionsHtml = `
        <a class="btn-dl-gov btn-fr-inpi-direct" href="${inpiPdfUrl}" target="_blank" rel="noopener">📥 Tải PDF Gốc INPI Pháp ($0) ↗</a>
        <button class="btn-copy btn-mode-template" type="button">📥 Xuất PDF ĐKKD Pháp</button>
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">Trang Gốc ↗</a>
      `;
    } else {
      actionsHtml = `
        <button class="btn-dl-primary btn-mode-template" type="button">📥 Tải Giấy ĐKKD Chuẩn ${cc} (${regLabel})</button>
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads (D-U-N-S)</button>
        <button class="btn-copy btn-mode-portal" type="button">🌐 Bản Web GLEIF</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">${statePortalLabel}</a>
      `;
    }

    card.innerHTML = `
      <div class="card-top">
        <div class="company-name">${item.company_name}</div>
        <div class="card-badges">
          ${usedBadge}
          ${docAuthBadge}
          ${scoreBadge}
          <span class="country-pill">${cc}${usSt ? `-${usSt}` : ""}</span>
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

    if (btnTemplate) btnTemplate.addEventListener("click", () => triggerGenerateAndDownload({ ...item, mode: "template" }, btnTemplate));
    if (btnPortal) btnPortal.addEventListener("click", () => triggerGenerateAndDownload({ ...item, mode: "portal" }, btnPortal));
    if (btnFrDirect) {
      btnFrDirect.addEventListener("click", () => {
        markCompanyUsed(item);
        setStatus(`✅ Đang tải trực tiếp <b>Extrait RNE gốc từ INPI Pháp ($0)</b> cho <b>${item.company_name}</b>!`, "#059669");
      });
    }
    if (btnCopy) {
      btnCopy.addEventListener("click", () => {
        const origLbl = btnCopy.textContent;
        const copyText = [
          `Company Name: ${item.company_name}`,
          `D-U-N-S Number: ${dunsLabel}`,
          `Full Address: ${addrLabel}`,
          `Country: ${item.country_name || cc} (${cc}${usSt ? ` - ${usSt}` : ""})`,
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
  setStatus(`⏳ Đang tải file PDF cho <b>${companyObj.company_name}</b> (${companyObj.country}) trên Cloud/Cổng gốc...`, "#1d4ed8");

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
        ? `<b style="color:#059669">[PDF GỐC NHÀ NƯỚC THẬT 100%]</b> `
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
      } catch (_) { }
    }
    if (!q) {
      searchInput.focus();
      setStatus("⚠️ Nhập hoặc dán <b>Mã D-U-N-S® 9 chữ số</b> vào ô tìm kiếm!", "#d97706");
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
    resultsList.innerHTML = "";
    setStatus("Đã xóa kết quả hiển thị. Bấm <b>🔍 Lọc</b> hoặc <b>🎲 Bốc 1 Cty Mới Chưa Dùng</b> để nạp lại.", "#059669");
  });
}

if (filterAdsSafe) {
  filterAdsSafe.addEventListener("change", () => loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim()));
}

if (btnPickCleanUnused) {
  btnPickCleanUnused.addEventListener("click", () => {
    if (filterAdsSafe && filterAdsSafe.value === "UNFILTERED") filterAdsSafe.value = "SAFE_80";
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim(), { pickRandomClean: true });
  });
}

if (filterYear) {
  filterYear.addEventListener("change", () => loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim()));
}

if (filterSource) {
  filterSource.addEventListener("change", () => {
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim(), { forceLive: filterSource.value === "LIVE_ONLY" });
  });
}

if (filterLimit) {
  filterLimit.addEventListener("change", () => {
    if (resultsList.querySelector(".company-card")) loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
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
  if (e.key === "Enter") loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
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
        if (location.hostname.includes("dnb.com") && mDuns) dunsNum = mDuns[1];
        return { advName, locCode, dunsNum };
      }
    });
    if (results && results[0] && results[0].result) {
      const { advName, locCode, dunsNum } = results[0].result;
      if (locCode) selectCountryAcrossGroups(locCode);
      if (dunsNum) document.getElementById("custDuns").value = dunsNum;
      if (advName) {
        searchInput.value = advName;
        setStatus(`🎯 Đã nhận diện từ tab Ads: <b>${advName}</b> (${locCode || countrySelect.value})`, "#059669");
        loadCountryGuideAndBrowse(countrySelect.value, advName);
        return true;
      }
    }
  } catch (_) { }
  return false;
}

if (btnDetectTab) {
  btnDetectTab.addEventListener("click", async () => {
    const found = await detectFromActiveAdsTab();
    if (!found) setStatus("Không thấy khung ADVERTISER trên tab đang mở. Anh chọn Nhóm 1 -> Nhóm 4 ở trên nhé!", "#d97706");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  populateCountrySelectForGroup("G1", "US");
  initDynamicYearFilterLabels();
  await loadUsedCompaniesMap();
  await initAppsScriptConfig();
  await checkApiHealth();
  const detected = await detectFromActiveAdsTab();
  if (!detected) {
    loadCountryGuideAndBrowse(countrySelect.value, "");
  }
});
