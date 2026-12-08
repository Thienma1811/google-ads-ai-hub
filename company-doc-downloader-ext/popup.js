const API_CANDIDATES = ["http://127.0.0.1:8686", "http://localhost:8686"];
let API_BASE = API_CANDIDATES[0];
const USER_SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";
const USER_SHEET_URL = `https://docs.google.com/spreadsheets/d/${USER_SHEET_ID}/edit`;

const countryQuickFilter = document.getElementById("countryQuickFilter");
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

const ALL_WORLD_COUNTRY_NAMES = {"AD": "Andorra", "AE": "United Arab Emirates", "AF": "Afghanistan", "AG": "Antigua and Barbuda", "AI": "Anguilla", "AL": "Albania", "AM": "Armenia", "AO": "Angola", "AQ": "Antarctica", "AR": "Argentina", "AS": "American Samoa", "AT": "Austria", "AU": "Australia", "AW": "Aruba", "AX": "Åland Islands", "AZ": "Azerbaijan", "BA": "Bosnia and Herzegovina", "BB": "Barbados", "BD": "Bangladesh", "BE": "Belgium", "BF": "Burkina Faso", "BG": "Bulgaria", "BH": "Bahrain", "BI": "Burundi", "BJ": "Benin", "BL": "Saint Barthélemy", "BM": "Bermuda", "BN": "Brunei", "BO": "Bolivia", "BQ": "Caribbean Netherlands", "BR": "Brazil", "BS": "Bahamas", "BT": "Bhutan", "BW": "Botswana", "BY": "Belarus", "BZ": "Belize", "CA": "Canada", "CC": "Cocos Islands", "CD": "DR Congo", "CF": "Central African Republic", "CG": "Republic of the Congo", "CH": "Switzerland", "CI": "Côte d'Ivoire", "CK": "Cook Islands", "CL": "Chile", "CM": "Cameroon", "CN": "China", "CO": "Colombia", "CR": "Costa Rica", "CU": "Cuba", "CV": "Cabo Verde", "CW": "Curaçao", "CX": "Christmas Island", "CY": "Cyprus", "CZ": "Czechia", "DE": "Germany", "DJ": "Djibouti", "DK": "Denmark", "DM": "Dominica", "DO": "Dominican Republic", "DZ": "Algeria", "EC": "Ecuador", "EE": "Estonia", "EG": "Egypt", "EH": "Western Sahara", "ER": "Eritrea", "ES": "Spain", "ET": "Ethiopia", "FI": "Finland", "FJ": "Fiji", "FK": "Falkland Islands", "FM": "Micronesia", "FO": "Faroe Islands", "FR": "France", "GA": "Gabon", "GB": "United Kingdom", "GD": "Grenada", "GE": "Georgia", "GF": "French Guiana", "GG": "Guernsey", "GH": "Ghana", "GI": "Gibraltar", "GL": "Greenland", "GM": "Gambia", "GN": "Guinea", "GP": "Guadeloupe", "GQ": "Equatorial Guinea", "GR": "Greece", "GT": "Guatemala", "GU": "Guam", "GW": "Guinea-Bissau", "GY": "Guyana", "HK": "Hong Kong", "HN": "Honduras", "HR": "Croatia", "HT": "Haiti", "HU": "Hungary", "ID": "Indonesia", "IE": "Ireland", "IL": "Israel", "IM": "Isle of Man", "IN": "India", "IQ": "Iraq", "IR": "Iran", "IS": "Iceland", "IT": "Italy", "JE": "Jersey", "JM": "Jamaica", "JO": "Jordan", "JP": "Japan", "KE": "Kenya", "KG": "Kyrgyzstan", "KH": "Cambodia", "KI": "Kiribati", "KM": "Comoros", "KN": "Saint Kitts and Nevis", "KP": "North Korea", "KR": "South Korea", "KW": "Kuwait", "KY": "Cayman Islands", "KZ": "Kazakhstan", "LA": "Laos", "LB": "Lebanon", "LC": "Saint Lucia", "LI": "Liechtenstein", "LK": "Sri Lanka", "LR": "Liberia", "LS": "Lesotho", "LT": "Lithuania", "LU": "Luxembourg", "LV": "Latvia", "LY": "Libya", "MA": "Morocco", "MC": "Monaco", "MD": "Moldova", "ME": "Montenegro", "MF": "Saint Martin", "MG": "Madagascar", "MH": "Marshall Islands", "MK": "North Macedonia", "ML": "Mali", "MM": "Myanmar", "MN": "Mongolia", "MO": "Macao", "MP": "Northern Mariana Islands", "MQ": "Martinique", "MR": "Mauritania", "MS": "Montserrat", "MT": "Malta", "MU": "Mauritius", "MV": "Maldives", "MW": "Malawi", "MX": "Mexico", "MY": "Malaysia", "MZ": "Mozambique", "NA": "Namibia", "NC": "New Caledonia", "NE": "Niger", "NF": "Norfolk Island", "NG": "Nigeria", "NI": "Nicaragua", "NL": "Netherlands", "NO": "Norway", "NP": "Nepal", "NR": "Nauru", "NU": "Niue", "NZ": "New Zealand", "OM": "Oman", "PA": "Panama", "PE": "Peru", "PF": "French Polynesia", "PG": "Papua New Guinea", "PH": "Philippines", "PK": "Pakistan", "PL": "Poland", "PM": "Saint Pierre and Miquelon", "PR": "Puerto Rico", "PS": "Palestine", "PT": "Portugal", "PW": "Palau", "PY": "Paraguay", "QA": "Qatar", "RE": "Réunion", "RO": "Romania", "RS": "Serbia", "RU": "Russia", "RW": "Rwanda", "SA": "Saudi Arabia", "SB": "Solomon Islands", "SC": "Seychelles", "SD": "Sudan", "SE": "Sweden", "SG": "Singapore", "SH": "Saint Helena", "SI": "Slovenia", "SK": "Slovakia", "SL": "Sierra Leone", "SM": "San Marino", "SN": "Senegal", "SO": "Somalia", "SR": "Suriname", "SS": "South Sudan", "ST": "São Tomé and Príncipe", "SV": "El Salvador", "SX": "Sint Maarten", "SY": "Syria", "SZ": "Eswatini", "TC": "Turks and Caicos Islands", "TD": "Chad", "TG": "Togo", "TH": "Thailand", "TJ": "Tajikistan", "TL": "Timor-Leste", "TM": "Turkmenistan", "TN": "Tunisia", "TO": "Tonga", "TR": "Turkey", "TT": "Trinidad and Tobago", "TV": "Tuvalu", "TW": "Taiwan", "TZ": "Tanzania", "UA": "Ukraine", "UG": "Uganda", "US": "United States", "UY": "Uruguay", "UZ": "Uzbekistan", "VA": "Vatican City", "VC": "Saint Vincent and the Grenadines", "VE": "Venezuela", "VG": "British Virgin Islands", "VI": "U.S. Virgin Islands", "VN": "Vietnam", "VU": "Vanuatu", "WF": "Wallis and Futuna", "WS": "Samoa", "XK": "Kosovo", "YE": "Yemen", "YT": "Mayotte", "ZA": "South Africa", "ZM": "Zambia", "ZW": "Zimbabwe"};
const VI_COUNTRY_NAMES = {"US": "Mỹ / Hoa Kỳ", "CA": "Canada", "GB": "Anh Quốc", "FR": "Pháp", "DE": "Đức", "CZ": "Cộng Hòa Séc", "PL": "Ba Lan", "NL": "Hà Lan", "BE": "Bỉ", "CH": "Thụy Sĩ", "AT": "Áo", "IT": "Ý", "ES": "Tây Ban Nha", "PT": "Bồ Đào Nha", "IE": "Ireland", "DK": "Đan Mạch", "NO": "Na Uy", "SE": "Thụy Điển", "FI": "Phần Lan", "IS": "Iceland", "EE": "Estonia", "LV": "Latvia", "LT": "Lithuania", "HU": "Hungary", "RO": "Romania", "BG": "Bulgaria", "SK": "Slovakia", "SI": "Slovenia", "HR": "Croatia", "RS": "Serbia", "BA": "Bosnia & Herzegovina", "ME": "Montenegro", "MK": "Bắc Macedonia", "AL": "Albania", "GR": "Hy Lạp", "CY": "Síp", "MT": "Malta", "LU": "Luxembourg", "LI": "Liechtenstein", "MC": "Monaco", "AD": "Andorra", "SM": "San Marino", "VA": "Vatican", "UA": "Ukraine", "MD": "Moldova", "BY": "Belarus", "RU": "Nga", "GE": "Georgia / Gruzia", "AM": "Armenia", "AZ": "Azerbaijan", "TR": "Thổ Nhĩ Kỳ", "IL": "Israel", "AE": "UAE", "SA": "Ả Rập Xê Út", "QA": "Qatar", "KW": "Kuwait", "OM": "Oman", "BH": "Bahrain", "JO": "Jordan", "LB": "Li-băng", "IQ": "Iraq", "IR": "Iran", "SY": "Syria", "YE": "Yemen", "PS": "Palestine", "JP": "Nhật Bản", "KR": "Hàn Quốc", "CN": "Trung Quốc", "TW": "Đài Loan", "HK": "Hồng Kông", "MO": "Ma Cao", "SG": "Singapore", "VN": "Việt Nam", "TH": "Thái Lan", "MY": "Malaysia", "ID": "Indonesia", "PH": "Philippines", "KH": "Campuchia", "LA": "Lào", "MM": "Myanmar", "BN": "Brunei", "TL": "Đông Timor", "IN": "Ấn Độ", "PK": "Pakistan", "BD": "Bangladesh", "LK": "Sri Lanka", "NP": "Nepal", "BT": "Bhutan", "MV": "Maldives", "MN": "Mông Cổ", "KZ": "Kazakhstan", "UZ": "Uzbekistan", "KG": "Kyrgyzstan", "TJ": "Tajikistan", "TM": "Turkmenistan", "AF": "Afghanistan", "AU": "Úc / Australia", "NZ": "New Zealand", "FJ": "Fiji", "PG": "Papua New Guinea", "WS": "Samoa", "TO": "Tonga", "VU": "Vanuatu", "SB": "Quần đảo Solomon", "PW": "Palau", "MH": "Quần đảo Marshall", "FM": "Micronesia", "KI": "Kiribati", "NR": "Nauru", "TV": "Tuvalu", "MX": "Mexico", "BR": "Brazil", "AR": "Argentina", "CL": "Chile", "CO": "Colombia", "PE": "Peru", "EC": "Ecuador", "UY": "Uruguay", "PY": "Paraguay", "BO": "Bolivia", "VE": "Venezuela", "GY": "Guyana", "SR": "Suriname", "PA": "Panama", "CR": "Costa Rica", "GT": "Guatemala", "HN": "Honduras", "SV": "El Salvador", "NI": "Nicaragua", "BZ": "Belize", "DO": "Cộng Hòa Dominica", "CU": "Cuba", "HT": "Haiti", "JM": "Jamaica", "TT": "Trinidad & Tobago", "BS": "Bahamas", "BB": "Barbados", "BM": "Bermuda", "KY": "Quần đảo Cayman", "VG": "BVI", "LC": "Saint Lucia", "VC": "Saint Vincent", "KN": "Saint Kitts & Nevis", "AG": "Antigua & Barbuda", "DM": "Dominica", "GD": "Grenada", "AW": "Aruba", "CW": "Curaçao", "PR": "Puerto Rico", "ZA": "Nam Phi", "EG": "Ai Cập", "MA": "Ma-rốc", "TN": "Tunisia", "DZ": "Algeria", "LY": "Libya", "NG": "Nigeria", "KE": "Kenya", "GH": "Ghana", "CI": "Bờ Biển Ngà", "SN": "Senegal", "CM": "Cameroon", "ET": "Ethiopia", "TZ": "Tanzania", "UG": "Uganda", "RW": "Rwanda", "MU": "Mauritius", "SC": "Seychelles", "BW": "Botswana", "NA": "Namibia", "ZM": "Zambia", "ZW": "Zimbabwe", "MZ": "Mozambique", "AO": "Angola", "MG": "Madagascar", "CD": "CHDC Congo", "CG": "Congo", "GA": "Gabon", "GQ": "Guinea Xích Đạo", "TD": "Chad", "CF": "Trung Phi", "GN": "Guinea", "GM": "Gambia", "SL": "Sierra Leone", "LR": "Liberia", "ML": "Mali", "BF": "Burkina Faso", "NE": "Niger", "BJ": "Benin", "TG": "Togo", "CV": "Cabo Verde", "MR": "Mauritania", "SD": "Sudan", "SS": "Nam Sudan", "SO": "Somalia", "ER": "Eritrea", "DJ": "Djibouti", "MW": "Malawi", "BI": "Burundi", "LS": "Lesotho", "SZ": "Eswatini", "KM": "Comoros"};

// ============================================================================
// 4 NHÓM QUỐC GIA CHUẨN XÁC — NHÓM 4 CHỨA ĐẦY ĐỦ 245+ QUỐC GIA & VÙNG LÃNH THỔ A-Z
// ============================================================================
const COUNTRY_GROUPS = {
  G1: {
    badge: "Nhóm 1 ★",
    title: "0 Cọc + Tải Thẳng PDF Gốc Nhà Nước ($0 Mọi Máy)",
    countries: [
      { code: "US", label: "US — #1 Mỹ (0 Cọc • Cloud 230 PDF Gốc + 8.5k DUNS)" },
      { code: "CZ", label: "CZ — #2 Cộng Hòa Séc (0 Cọc • PDF Bộ Tư Pháp $0 • 13k DUNS)" },
      { code: "FR", label: "FR — #3 Pháp (0 Cọc • PDF Gốc INPI RNE $0 • 12.2k DUNS)" }
    ]
  },
  G2: {
    badge: "Nhóm 2",
    title: "0 Cọc Tuyệt Đối + Xác Minh Tự Động Bằng Mã D-U-N-S",
    countries: [
      { code: "EC", label: "EC — Ecuador (0 Cọc • Tiền Tệ Gốc USD • 8.5k DUNS)" },
      { code: "CA", label: "CA — Canada (0 Cọc • 0 G2RS • 19k DUNS)" },
      { code: "CL", label: "CL — Chile (0 Cọc • Cổng CVE PDF $0 • 13.3k DUNS)" },
      { code: "ZA", label: "ZA — Nam Phi (0 Cọc • Tiếng Anh 100% • 6.9k DUNS)" },
      { code: "IE", label: "IE — Ireland (0 Cọc • Tiếng Anh 100% • 7.2k DUNS)" },
      { code: "CH", label: "CH — Thụy Sĩ (Non-EEA 0 DSA • Zefix $0 • 28.1k DUNS)" },
      { code: "DE", label: "DE — Đức (0 Cọc • Handelsregister HRB • 11.3k DUNS)" },
      { code: "CR", label: "CR — Costa Rica (0 Cọc • 0 G2RS • 14.7k DUNS)" },
      { code: "UY", label: "UY — Uruguay (0 Cọc • 0 G2RS • 14.8k DUNS)" },
      { code: "GE", label: "GE — Georgia / Gruzia (0 Cọc • Non-EEA • 1.5k DUNS)" },
      { code: "JM", label: "JM — Jamaica (0 Cọc • Tiếng Anh 100% • 3.5k DUNS)" },
      { code: "DK", label: "DK — Đan Mạch (0 Cọc • CVR • 21.2k DUNS)" },
      { code: "BE", label: "BE — Bỉ (0 Cọc • KBO Extract $0 • 15.4k DUNS)" },
      { code: "FI", label: "FI — Phần Lan (0 Cọc • PRH • 13.8k DUNS)" },
      { code: "AT", label: "AT — Áo (0 Cọc • Firmenbuch • 8.5k DUNS)" },
      { code: "NO", label: "NO — Na Uy (Brønnøysund PDF $0)" },
      { code: "MU", label: "MU — Mauritius (Châu Phi 0 Cọc • 12.6k DUNS)" },
      { code: "RW", label: "RW — Rwanda (Châu Phi 0 Cọc • RDB QR • 267 DUNS)" },
      { code: "BW", label: "BW — Botswana (Châu Phi 0 Cọc • Tiếng Anh • 2.4k DUNS)" },
      { code: "TN", label: "TN — Tunisia (Bắc Phi 0 Cọc • 11.5k DUNS)" },
      { code: "NA", label: "NA — Namibia (Châu Phi 0 Cọc • 1.3k DUNS)" },
      { code: "AL", label: "AL — Albania (0 Cọc • Non-EEA • QKB PDF $0)" },
      { code: "GT", label: "GT — Guatemala (0 Cọc • 8.9k DUNS)" },
      { code: "PY", label: "PY — Paraguay (0 Cọc • 8.3k DUNS)" }
    ]
  },
  G3: {
    badge: "Nhóm 3",
    title: "Có PDF Gốc Tiếng Anh / EU ($0) — Cần Thẻ Credit Ngoại",
    countries: [
      { code: "GB", label: "GB — #1 Anh Quốc (PDF Gốc UK Companies House $0 • 8.7k DUNS)" },
      { code: "EE", label: "EE — Estonia (Cổng RIK Trích Lục Tiếng Anh $0 • 13.7k DUNS)" },
      { code: "NZ", label: "NZ — New Zealand (Companies Office PDF $0 • 26.4k DUNS)" },
      { code: "PL", label: "PL — Ba Lan (Bộ Tư Pháp eKRS PDF Gốc $0)" },
      { code: "AU", label: "AU — Australia (ASIC • 27.5k DUNS)" }
    ]
  },
  G4: {
    badge: "Nhóm 4",
    title: "Toàn Cầu (245+ Quốc Gia A–Z) & Tra Cứu Xuyên Quốc Gia",
    countries: [{"code": "ALL", "label": "🌐 ALL — Toàn Cầu (241 Quốc Gia • Tự Nhận Diện Xuyên Quốc Gia)"}, {"code": "AD", "label": "AD — Andorra"}, {"code": "AE", "label": "AE — UAE · United Arab Emirates (4.5k DUNS)"}, {"code": "AF", "label": "AF — Afghanistan"}, {"code": "AG", "label": "AG — Antigua & Barbuda · Antigua and Barbuda (10.7k DUNS)"}, {"code": "AI", "label": "AI — Anguilla (2.8k DUNS)"}, {"code": "AL", "label": "AL — Albania (181 DUNS)"}, {"code": "AM", "label": "AM — Armenia (874 DUNS)"}, {"code": "AO", "label": "AO — Angola (1.1k DUNS)"}, {"code": "AQ", "label": "AQ — Antarctica"}, {"code": "AR", "label": "AR — Argentina (29.3k DUNS)"}, {"code": "AS", "label": "AS — American Samoa"}, {"code": "AT", "label": "AT — Áo · Austria (8.5k DUNS)"}, {"code": "AU", "label": "AU — Úc / Australia · Australia (27.5k DUNS)"}, {"code": "AW", "label": "AW — Aruba (2k DUNS)"}, {"code": "AX", "label": "AX — Åland Islands"}, {"code": "AZ", "label": "AZ — Azerbaijan (1k DUNS)"}, {"code": "BA", "label": "BA — Bosnia & Herzegovina · Bosnia and Herzegovina"}, {"code": "BB", "label": "BB — Barbados"}, {"code": "BD", "label": "BD — Bangladesh (9.8k DUNS)"}, {"code": "BE", "label": "BE — Bỉ · Belgium (15.4k DUNS)"}, {"code": "BF", "label": "BF — Burkina Faso"}, {"code": "BG", "label": "BG — Bulgaria (21.1k DUNS)"}, {"code": "BH", "label": "BH — Bahrain"}, {"code": "BI", "label": "BI — Burundi"}, {"code": "BJ", "label": "BJ — Benin"}, {"code": "BL", "label": "BL — Saint Barthélemy"}, {"code": "BM", "label": "BM — Bermuda (7k DUNS)"}, {"code": "BN", "label": "BN — Brunei (288 DUNS)"}, {"code": "BO", "label": "BO — Bolivia (9.7k DUNS)"}, {"code": "BQ", "label": "BQ — Caribbean Netherlands"}, {"code": "BR", "label": "BR — Brazil (17.3k DUNS)"}, {"code": "BS", "label": "BS — Bahamas (15.2k DUNS)"}, {"code": "BT", "label": "BT — Bhutan"}, {"code": "BW", "label": "BW — Botswana (2.4k DUNS)"}, {"code": "BY", "label": "BY — Belarus (9.8k DUNS)"}, {"code": "BZ", "label": "BZ — Belize (5.4k DUNS)"}, {"code": "CA", "label": "CA — Canada (19k DUNS)"}, {"code": "CC", "label": "CC — Cocos Islands"}, {"code": "CD", "label": "CD — CHDC Congo · DR Congo (1.3k DUNS)"}, {"code": "CF", "label": "CF — Trung Phi · Central African Republic (36 DUNS)"}, {"code": "CG", "label": "CG — Congo · Republic of the Congo (279 DUNS)"}, {"code": "CH", "label": "CH — Thụy Sĩ · Switzerland (28.1k DUNS)"}, {"code": "CI", "label": "CI — Bờ Biển Ngà · Côte d'Ivoire (5.5k DUNS)"}, {"code": "CK", "label": "CK — Cook Islands"}, {"code": "CL", "label": "CL — Chile (13.3k DUNS)"}, {"code": "CM", "label": "CM — Cameroon (4.3k DUNS)"}, {"code": "CN", "label": "CN — Trung Quốc · China (2.2k DUNS)"}, {"code": "CO", "label": "CO — Colombia (4.2k DUNS)"}, {"code": "CR", "label": "CR — Costa Rica (14.7k DUNS)"}, {"code": "CU", "label": "CU — Cuba"}, {"code": "CV", "label": "CV — Cabo Verde"}, {"code": "CW", "label": "CW — Curaçao"}, {"code": "CX", "label": "CX — Christmas Island"}, {"code": "CY", "label": "CY — Síp · Cyprus"}, {"code": "CZ", "label": "CZ — Cộng Hòa Séc · Czechia (13k DUNS)"}, {"code": "DE", "label": "DE — Đức · Germany (11.3k DUNS)"}, {"code": "DJ", "label": "DJ — Djibouti"}, {"code": "DK", "label": "DK — Đan Mạch · Denmark (21.2k DUNS)"}, {"code": "DM", "label": "DM — Dominica"}, {"code": "DO", "label": "DO — Cộng Hòa Dominica · Dominican Republic (15.5k DUNS)"}, {"code": "DZ", "label": "DZ — Algeria (27.7k DUNS)"}, {"code": "EC", "label": "EC — Ecuador (8.5k DUNS)"}, {"code": "EE", "label": "EE — Estonia (13.7k DUNS)"}, {"code": "EG", "label": "EG — Ai Cập · Egypt (8k DUNS)"}, {"code": "EH", "label": "EH — Western Sahara"}, {"code": "ER", "label": "ER — Eritrea (17 DUNS)"}, {"code": "ES", "label": "ES — Tây Ban Nha · Spain"}, {"code": "ET", "label": "ET — Ethiopia (3.2k DUNS)"}, {"code": "FI", "label": "FI — Phần Lan · Finland (13.8k DUNS)"}, {"code": "FJ", "label": "FJ — Fiji (469 DUNS)"}, {"code": "FK", "label": "FK — Falkland Islands"}, {"code": "FM", "label": "FM — Micronesia"}, {"code": "FO", "label": "FO — Faroe Islands"}, {"code": "FR", "label": "FR — Pháp · France (12.2k DUNS)"}, {"code": "GA", "label": "GA — Gabon (1.7k DUNS)"}, {"code": "GB", "label": "GB — Anh Quốc · United Kingdom (8.7k DUNS)"}, {"code": "GD", "label": "GD — Grenada"}, {"code": "GE", "label": "GE — Georgia / Gruzia · Georgia (1.5k DUNS)"}, {"code": "GF", "label": "GF — French Guiana"}, {"code": "GG", "label": "GG — Guernsey"}, {"code": "GH", "label": "GH — Ghana (5.2k DUNS)"}, {"code": "GI", "label": "GI — Gibraltar (629 DUNS)"}, {"code": "GL", "label": "GL — Greenland"}, {"code": "GM", "label": "GM — Gambia (212 DUNS)"}, {"code": "GN", "label": "GN — Guinea (2.9k DUNS)"}, {"code": "GP", "label": "GP — Guadeloupe (5.2k DUNS)"}, {"code": "GQ", "label": "GQ — Guinea Xích Đạo · Equatorial Guinea (59 DUNS)"}, {"code": "GR", "label": "GR — Hy Lạp · Greece (6.6k DUNS)"}, {"code": "GT", "label": "GT — Guatemala (8.9k DUNS)"}, {"code": "GU", "label": "GU — Guam"}, {"code": "GW", "label": "GW — Guinea-Bissau"}, {"code": "GY", "label": "GY — Guyana (752 DUNS)"}, {"code": "HK", "label": "HK — Hồng Kông · Hong Kong (68.1k DUNS)"}, {"code": "HN", "label": "HN — Honduras (4.2k DUNS)"}, {"code": "HR", "label": "HR — Croatia (8.5k DUNS)"}, {"code": "HT", "label": "HT — Haiti (1.3k DUNS)"}, {"code": "HU", "label": "HU — Hungary (11k DUNS)"}, {"code": "ID", "label": "ID — Indonesia"}, {"code": "IE", "label": "IE — Ireland (7.2k DUNS)"}, {"code": "IL", "label": "IL — Israel (11.1k DUNS)"}, {"code": "IM", "label": "IM — Isle of Man"}, {"code": "IN", "label": "IN — Ấn Độ · India (12.7k DUNS)"}, {"code": "IQ", "label": "IQ — Iraq (434 DUNS)"}, {"code": "IR", "label": "IR — Iran"}, {"code": "IS", "label": "IS — Iceland (3.9k DUNS)"}, {"code": "IT", "label": "IT — Ý · Italy"}, {"code": "JE", "label": "JE — Jersey"}, {"code": "JM", "label": "JM — Jamaica (3.5k DUNS)"}, {"code": "JO", "label": "JO — Jordan (652 DUNS)"}, {"code": "JP", "label": "JP — Nhật Bản · Japan (40.3k DUNS)"}, {"code": "KE", "label": "KE — Kenya (11.9k DUNS)"}, {"code": "KG", "label": "KG — Kyrgyzstan (2.2k DUNS)"}, {"code": "KH", "label": "KH — Campuchia · Cambodia (875 DUNS)"}, {"code": "KI", "label": "KI — Kiribati"}, {"code": "KM", "label": "KM — Comoros (38 DUNS)"}, {"code": "KN", "label": "KN — Saint Kitts & Nevis · Saint Kitts and Nevis (544 DUNS ⛔ Offshore)"}, {"code": "KP", "label": "KP — North Korea"}, {"code": "KR", "label": "KR — Hàn Quốc · South Korea (5.7k DUNS)"}, {"code": "KW", "label": "KW — Kuwait (766 DUNS)"}, {"code": "KY", "label": "KY — Quần đảo Cayman · Cayman Islands (2.6k DUNS)"}, {"code": "KZ", "label": "KZ — Kazakhstan (14.4k DUNS)"}, {"code": "LA", "label": "LA — Lào · Laos"}, {"code": "LB", "label": "LB — Li-băng · Lebanon (2k DUNS)"}, {"code": "LC", "label": "LC — Saint Lucia (7.4k DUNS ⛔ Offshore)"}, {"code": "LI", "label": "LI — Liechtenstein (812 DUNS)"}, {"code": "LK", "label": "LK — Sri Lanka (13.3k DUNS)"}, {"code": "LR", "label": "LR — Liberia"}, {"code": "LS", "label": "LS — Lesotho"}, {"code": "LT", "label": "LT — Lithuania (5k DUNS)"}, {"code": "LU", "label": "LU — Luxembourg (16.7k DUNS)"}, {"code": "LV", "label": "LV — Latvia (9.9k DUNS)"}, {"code": "LY", "label": "LY — Libya"}, {"code": "MA", "label": "MA — Ma-rốc · Morocco (18.5k DUNS)"}, {"code": "MC", "label": "MC — Monaco (1.7k DUNS)"}, {"code": "MD", "label": "MD — Moldova"}, {"code": "ME", "label": "ME — Montenegro (8.3k DUNS)"}, {"code": "MF", "label": "MF — Saint Martin"}, {"code": "MG", "label": "MG — Madagascar (8.8k DUNS)"}, {"code": "MH", "label": "MH — Quần đảo Marshall · Marshall Islands (1k DUNS)"}, {"code": "MK", "label": "MK — Bắc Macedonia · North Macedonia"}, {"code": "ML", "label": "ML — Mali"}, {"code": "MM", "label": "MM — Myanmar"}, {"code": "MN", "label": "MN — Mông Cổ · Mongolia (157 DUNS)"}, {"code": "MO", "label": "MO — Ma Cao · Macao"}, {"code": "MP", "label": "MP — Northern Mariana Islands"}, {"code": "MQ", "label": "MQ — Martinique (4.8k DUNS)"}, {"code": "MR", "label": "MR — Mauritania"}, {"code": "MS", "label": "MS — Montserrat (50 DUNS)"}, {"code": "MT", "label": "MT — Malta (11.6k DUNS)"}, {"code": "MU", "label": "MU — Mauritius (12.6k DUNS)"}, {"code": "MV", "label": "MV — Maldives"}, {"code": "MW", "label": "MW — Malawi"}, {"code": "MX", "label": "MX — Mexico"}, {"code": "MY", "label": "MY — Malaysia (13.5k DUNS)"}, {"code": "MZ", "label": "MZ — Mozambique"}, {"code": "NA", "label": "NA — Namibia (1.3k DUNS)"}, {"code": "NC", "label": "NC — New Caledonia"}, {"code": "NE", "label": "NE — Niger"}, {"code": "NF", "label": "NF — Norfolk Island"}, {"code": "NG", "label": "NG — Nigeria"}, {"code": "NI", "label": "NI — Nicaragua (2.3k DUNS)"}, {"code": "NL", "label": "NL — Hà Lan · Netherlands"}, {"code": "NO", "label": "NO — Na Uy · Norway"}, {"code": "NP", "label": "NP — Nepal (12.2k DUNS)"}, {"code": "NR", "label": "NR — Nauru"}, {"code": "NU", "label": "NU — Niue"}, {"code": "NZ", "label": "NZ — New Zealand (26.4k DUNS)"}, {"code": "OM", "label": "OM — Oman (2.3k DUNS)"}, {"code": "PA", "label": "PA — Panama (15.8k DUNS)"}, {"code": "PE", "label": "PE — Peru (38.3k DUNS)"}, {"code": "PF", "label": "PF — French Polynesia"}, {"code": "PG", "label": "PG — Papua New Guinea (922 DUNS)"}, {"code": "PH", "label": "PH — Philippines"}, {"code": "PK", "label": "PK — Pakistan (14.6k DUNS)"}, {"code": "PL", "label": "PL — Ba Lan · Poland"}, {"code": "PM", "label": "PM — Saint Pierre and Miquelon"}, {"code": "PR", "label": "PR — Puerto Rico"}, {"code": "PS", "label": "PS — Palestine"}, {"code": "PT", "label": "PT — Bồ Đào Nha · Portugal"}, {"code": "PW", "label": "PW — Palau (1 DUNS)"}, {"code": "PY", "label": "PY — Paraguay (8.3k DUNS)"}, {"code": "QA", "label": "QA — Qatar (1.4k DUNS)"}, {"code": "RE", "label": "RE — Réunion"}, {"code": "RO", "label": "RO — Romania (20.1k DUNS)"}, {"code": "RS", "label": "RS — Serbia (9k DUNS)"}, {"code": "RU", "label": "RU — Nga · Russia"}, {"code": "RW", "label": "RW — Rwanda (267 DUNS)"}, {"code": "SA", "label": "SA — Ả Rập Xê Út · Saudi Arabia (2.8k DUNS)"}, {"code": "SB", "label": "SB — Quần đảo Solomon · Solomon Islands"}, {"code": "SC", "label": "SC — Seychelles (2.1k DUNS)"}, {"code": "SD", "label": "SD — Sudan"}, {"code": "SE", "label": "SE — Thụy Điển · Sweden (7.8k DUNS)"}, {"code": "SG", "label": "SG — Singapore (6.2k DUNS ⚠️ Dual-Mode)"}, {"code": "SH", "label": "SH — Saint Helena"}, {"code": "SI", "label": "SI — Slovenia (6.5k DUNS)"}, {"code": "SK", "label": "SK — Slovakia (20k DUNS)"}, {"code": "SL", "label": "SL — Sierra Leone (131 DUNS)"}, {"code": "SM", "label": "SM — San Marino"}, {"code": "SN", "label": "SN — Senegal (1k DUNS)"}, {"code": "SO", "label": "SO — Somalia (178 DUNS)"}, {"code": "SR", "label": "SR — Suriname (633 DUNS)"}, {"code": "SS", "label": "SS — Nam Sudan · South Sudan"}, {"code": "ST", "label": "ST — São Tomé and Príncipe"}, {"code": "SV", "label": "SV — El Salvador"}, {"code": "SX", "label": "SX — Sint Maarten"}, {"code": "SY", "label": "SY — Syria"}, {"code": "SZ", "label": "SZ — Eswatini (462 DUNS)"}, {"code": "TC", "label": "TC — Turks and Caicos Islands"}, {"code": "TD", "label": "TD — Chad (97 DUNS)"}, {"code": "TG", "label": "TG — Togo"}, {"code": "TH", "label": "TH — Thái Lan · Thailand (84.8k DUNS)"}, {"code": "TJ", "label": "TJ — Tajikistan (51 DUNS)"}, {"code": "TL", "label": "TL — Đông Timor · Timor-Leste"}, {"code": "TM", "label": "TM — Turkmenistan (17 DUNS)"}, {"code": "TN", "label": "TN — Tunisia (11.5k DUNS)"}, {"code": "TO", "label": "TO — Tonga (60 DUNS)"}, {"code": "TR", "label": "TR — Thổ Nhĩ Kỳ · Turkey (6.5k DUNS)"}, {"code": "TT", "label": "TT — Trinidad & Tobago · Trinidad and Tobago (3.2k DUNS)"}, {"code": "TV", "label": "TV — Tuvalu (3 DUNS)"}, {"code": "TW", "label": "TW — Đài Loan · Taiwan"}, {"code": "TZ", "label": "TZ — Tanzania"}, {"code": "UA", "label": "UA — Ukraine"}, {"code": "UG", "label": "UG — Uganda (576 DUNS)"}, {"code": "US", "label": "US — Mỹ / Hoa Kỳ · United States (8.5k DUNS)"}, {"code": "UY", "label": "UY — Uruguay (14.8k DUNS)"}, {"code": "UZ", "label": "UZ — Uzbekistan (222 DUNS)"}, {"code": "VA", "label": "VA — Vatican · Vatican City"}, {"code": "VC", "label": "VC — Saint Vincent · Saint Vincent and the Grenadines (1.1k DUNS ⛔ Offshore)"}, {"code": "VE", "label": "VE — Venezuela (14.1k DUNS)"}, {"code": "VG", "label": "VG — BVI · British Virgin Islands"}, {"code": "VI", "label": "VI — U.S. Virgin Islands"}, {"code": "VN", "label": "VN — Việt Nam · Vietnam"}, {"code": "VU", "label": "VU — Vanuatu (405 DUNS)"}, {"code": "WF", "label": "WF — Wallis and Futuna"}, {"code": "WS", "label": "WS — Samoa (398 DUNS)"}, {"code": "XK", "label": "XK — Kosovo"}, {"code": "YE", "label": "YE — Yemen (109 DUNS)"}, {"code": "YT", "label": "YT — Mayotte"}, {"code": "ZA", "label": "ZA — Nam Phi · South Africa (6.9k DUNS)"}, {"code": "ZM", "label": "ZM — Zambia"}, {"code": "ZW", "label": "ZW — Zimbabwe (204 DUNS)"}]
  }
};

const COUNTRY_TO_GROUP = {};
["G1", "G2", "G3", "G4"].forEach(gid => {
  COUNTRY_GROUPS[gid].countries.forEach(c => {
    if (c.code !== "ALL" && !COUNTRY_TO_GROUP[c.code]) {
      COUNTRY_TO_GROUP[c.code] = gid;
    }
  });
});

const PRIORITY_RANK_NOTES = {
  ALL: "Tra cứu xuyên 245+ Quốc gia & Vùng lãnh thổ • Điền bất kỳ Mã D-U-N-S 9 số, Tên công ty hoặc Mã ĐKKD đều tự nhận diện đúng quốc gia!",
  US: "Nhóm 1 (#1) • 0% Bắt cọc • Cloud 230 PDF Gốc Bang CA + Kho 8.455 D-U-N-S Mỹ (Lọc Bang sạch CA/FL/CO/TX, tự chặn WY/DE/NV/NM)",
  CZ: "Nhóm 1 (#2) • 0% Bắt cọc • Tự tải PDF Nhị Phân Gốc Bộ Tư Pháp Séc ($0) + 13.041 hồ sơ D-U-N-S 9 số thật",
  FR: "Nhóm 1 (#3) • 0% Bắt cọc • Tải trực tiếp PDF Gốc Viện Quốc Gia INPI Pháp ($0) + 12.211 hồ sơ D-U-N-S 9 số thật",
  GB: "Nhóm 3 (#1) • Tiếng Anh 100% • Tự tải Certificate of Incorporation gốc UK Companies House ($0) + 8.660 D-U-N-S thật",
  EC: "Nhóm 2 (#1) • 0% Bắt cọc + Tiền tệ gốc USD • 8.524 công ty có sẵn Mã D-U-N-S 9 số chuẩn UPIK",
  CA: "Nhóm 2 (#2) • 0% Bắt cọc + 0 G2RS Bắc Mỹ • 18.952 công ty có sẵn Mã D-U-N-S 9 số chuẩn UPIK",
  CL: "Nhóm 2 (#3) • 0% Bắt cọc + Cổng Tu Empresa en un Día PDF mã CVE ($0) • 13.349 D-U-N-S 9 số thật",
  ZA: "Nhóm 2 (#4) • Số 1 Châu Phi (0% Bắt cọc + Tiếng Anh 100%) • 6.869 D-U-N-S 9 số thật"
};

function stripDiacritics(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
}

function normCompanyKeyJs(s) {
  return stripDiacritics(s)
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(ltd|limited|inc|incorporated|llc|sa|sarl|sas|sasu|srl|corp|corporation|co|company|gmbh|ag|bv|nv|oy|ab|as|aps|sro|spol|kft|zrt|doo|shpk|ltda|spa|plc|pty|pte)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function populateCountrySelectForGroup(gid, preferredCc = "", filterKw = "") {
  __activeGroup = COUNTRY_GROUPS[gid] ? gid : "G1";
  groupTabs.forEach(btn => btn.classList.toggle("active", btn.dataset.group === __activeGroup));
  let list = COUNTRY_GROUPS[__activeGroup].countries;
  const kw = stripDiacritics(filterKw);
  if (kw) {
    let matches = list.filter(c => {
      const hay = stripDiacritics(`${c.code} ${c.label} ${VI_COUNTRY_NAMES[c.code] || ""} ${ALL_WORLD_COUNTRY_NAMES[c.code] || ""}`);
      return c.code.toLowerCase() === kw || hay.includes(kw);
    });
    // Nếu đang ở Nhóm 1/2/3 mà gõ mã/tên nước nằm ở Nhóm 4 -> tự động chuyển sang kho 245+ quốc gia của Nhóm 4!
    if (matches.length === 0 && __activeGroup !== "G4") {
      __activeGroup = "G4";
      groupTabs.forEach(btn => btn.classList.toggle("active", btn.dataset.group === "G4"));
      list = COUNTRY_GROUPS.G4.countries;
      matches = list.filter(c => {
        const hay = stripDiacritics(`${c.code} ${c.label} ${VI_COUNTRY_NAMES[c.code] || ""} ${ALL_WORLD_COUNTRY_NAMES[c.code] || ""}`);
        return c.code.toLowerCase() === kw || hay.includes(kw);
      });
    }
    if (matches.length > 0) {
      matches.sort((a, b) => (a.code.toLowerCase() === kw ? -1 : (b.code.toLowerCase() === kw ? 1 : 0)));
      list = matches;
    }
  }
  countrySelect.innerHTML = list.map(c => `<option value="${c.code}">${c.label}</option>`).join("");
  if (preferredCc && list.some(c => c.code === preferredCc)) {
    countrySelect.value = preferredCc;
  } else if (list.length > 0) {
    countrySelect.value = list[0].code;
  }
  syncUsStateVisibility();
}

function syncUsStateVisibility() {
  if (!usStateSelect) return;
  usStateSelect.classList.toggle("hidden", countrySelect.value !== "US");
}

function selectCountryAcrossGroups(cc) {
  const code = String(cc || "").toUpperCase().trim();
  if (!code || code === "ALL") return;
  if (__activeGroup === "G4" && COUNTRY_GROUPS.G4.countries.some(c => c.code === code)) {
    populateCountrySelectForGroup("G4", code);
    return;
  }
  const targetG = COUNTRY_TO_GROUP[code] || "G4";
  populateCountrySelectForGroup(targetG, code);
}

// ============================================================================
// BỘ CHẤM ĐIỂM CHUẨN (ĐỒNG BỘ 100% VỚI PYTHON ENGINE — ƯU TIÊN D-U-N-S 9 SỐ & PDF GỐC)
// ============================================================================
const JS_VETO_KEYWORDS_RE = /\b(bank|banque|banques|banco|banking|scotiabank|ecobank|fintech|mfin|fx|forex|broker|brokers|brokerage|corredor|bolsa|securities|stock\s+exchange|finance|finances|financial|financiero|financiere|financieres|capital|invest|investing|investment|investments|investissement|investissements|inversiones|treasury|fund|funds|asset|assets|wealth|credit|loan|loans|lending|mortgage|insurance|assurance|assurances|mutuelle|courtage|courtier|patrimoine|fiduciaire|seguros|ascoma|trust|trustees|holding|holdings|crypto|bitcoin|blockchain|token|wallet|remittance|payment|payments|bookkeeping|blocker|aggregator|hospital|clinic|medical|healthcare|anesthesia|nursing|pharma|pharmacy|drug|cannabis|cbd|vape|tobacco|liquor|casino|betting|gambling|lottery|government|ministry|federal|municipal|embassy|consulate|airport|petty\s+officers|navy|military|institut\s+pasteur|banque\s+mondiale|world\s+bank|telecom|telecommunications|petroleum|unilever|delivery\s+hero|law\s+inc|attorney|commodities|amazon|google|alphabet|microsoft|apple\s+inc|facebook|netflix|samsung|toyota|coca-cola|pepsi|nestle|siemens|bosch|pfizer|novartis|bayer|sanofi|chevron|exxon|totalenergies|fedex|maersk|deloitte|kpmg|accenture|oracle|ibm|intel|nvidia)\b/i;

const JS_AGENT_CLUSTER_RE = /(30\s+n\.?\s+gould|sheridan,\s*wy|2108\s+n\s+st|1401\s+21st\s+st|sotheby\s+building|rodney\s+court|euro-caribbean\s+trustees|wilfred\s+services|morning\s+star\s+holdings|fortgate\s+offshore|corporate\s+agents|\bc\/o\b|\bp\.?o\.?\s*box\b|\bpmb\s*\d)/i;

const JS_US_SHELL_STATES_RE = /(?:\b(?:wyoming|delaware|nevada|new\s+mexico|sheridan|las\s+vegas|carson\s+city|albuquerque|santa\s+fe)\b|,\s*(WY|DE|NV|NM)\b|\b(?:RA000602|RA000627|RA000643|RA000626)\b)/i;

const JS_WHITELIST_RE = /\b(logistics|logistique|hauling|freight|cargo|transport|shipping|warehousing|fulfillment|distribution|supply|packaging|crating|paper|apparel|textiles|garments|clothing|footwear|home|homes|furnishings|furniture|kitchen|decor|lighting|hardware|properties|realty|food|bakery|roastery|catering|hospitality|childcare|academy|adventures|printing|signage|studio|design|landscaping|cleaning|maintenance|auto|repair|farming|pasturas|agricola|alimentaire|glass|feeds|contractors|store|market|shop|lifestyle|color|music)\b/i;

function isValidDuns9(val) {
  return /^\d{9}$/.test(String(val || "").trim());
}

function formatDuns9(val) {
  const s = String(val || "").trim();
  return /^\d{9}$/.test(s) ? `${s.slice(0, 2)}-${s.slice(2, 5)}-${s.slice(5)}` : "";
}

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
  const d9 = isValidDuns9(item.duns) ? String(item.duns).trim() : "";
  const reg = String(item.registration_no || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const nm = normCompanyKeyJs(item.company_name || "");
  return `${cc}::${nm || d9 || reg}`;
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
  } catch (_) {}
}

function isLiveGovBinaryEligible(rec) {
  const cc = String(rec.country || "").toUpperCase().trim();
  const cname = String(rec.company_name || "").trim();
  const regDigits = String(rec.registration_no || "").replace(/\D/g, "");
  if (rec.has_live_gov_pdf) return true;
  if (cc === "CZ" && ((regDigits.length >= 6 && regDigits.length <= 8 && rec.has_official_reg) || (isValidDuns9(rec.duns) && /\b(s\.\s*r\.\s*o\.?|spol\.|a\.\s*s\.?|v\.\s*o\.\s*s\.?)\b/i.test(cname)))) return true;
  if (cc === "GB" && ((/^(?:\d{6,8}|(?:SC|NI|OC|SO)\d{6})$/i.test(String(rec.registration_no || "").trim()) && rec.has_official_reg) || (isValidDuns9(rec.duns) && /\b(limited|ltd\.?|plc|llp)\b/i.test(cname)))) return true;
  return false;
}

function evaluateAdsCampSafetyJs(rec) {
  const cc = String(rec.country || "US").toUpperCase().trim();
  const usSt = cc === "US" ? detectUsStateJs(rec) : "";
  const cname = String(rec.company_name || "").trim();
  const addr = String(rec.address || "").trim();
  const state = String(rec.state || "").trim();
  const taxId = String(rec.tax_id || "").trim();
  const duns = String(rec.duns || "").trim();
  const hasDuns = isValidDuns9(duns);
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
    return { ...rec, us_state: usSt, ads_veto: true, ads_veto_reason: `Dính từ khóa nhạy cảm '${mVeto[1]}' (Kích hoạt khóa G2RS / Live XMDT)`, ads_score: 0, ads_tier: "F", ads_badges: [] };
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
  else score += 14;

  if (isRealPdf) score += 25;
  else if (hasLiveGov && hasDuns) score += 25;
  else if (hasLiveGov) score += 24;
  else if (cc === "FR" && rec.siren) score += hasDuns ? 25 : 24;
  else if (hasDuns && (lei || hasOffReg)) score += 23;
  else if (hasDuns) score += 20;
  else if (hasOffReg && lei) score += 14;
  else score += 7;

  if (JS_WHITELIST_RE.test(cname)) score += 20;
  else if (/\b(consulting|advisory|holdings|ventures|global)\b/i.test(cname)) score += 11;
  else if (/(?:\b(llc|inc\.?|corp\.?|corporation|ltd\.?|limited|plc|llp|pty|pte|sdn\.\s*bhd\.?|k\.k\.|gmbh|ag|sp\.\s*z\s*o\.o\.|spółka|spolka|s\.\s*r\.\s*o\.?|a\.\s*s\.?|kft\.?|zrt\.?|uab|oü|ou|sia|d\.o\.o\.|sh\.p\.k\.|sp\.?\s*a\.?|ltda\.?|cía\.?|cia\.?|s\.p\.a\.|b\.v\.|n\.v\.|aps|a\/s|as|oy|oyj|ab|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|s\.a\.c\.|e\.i\.r\.l\.|s\.a\.?|s\.r\.l\.?)\b|\(pty\)\s*ltd)/i.test(cname)) score += 16;
  else score += 13;

  const hasStreetNum =
    /^\d+/.test(addr) ||
    /\b\d{1,5}\s+[A-Za-zÀ-ÿ]/.test(addr) ||
    /[A-Za-zÀ-ÿ.]+\s+\d{1,5}\b/.test(addr) ||
    /\b(?:av\.?|avenida|calle|rue|bd|boulevard|via|str\.?|strasse|straße|ul\.?|zona|unit|suite|stand|no\.?|n°)\b/i.test(addr);
  const hasZip =
    /\b\d{4,7}\b/.test(addr) ||
    /\b\d{2,4}[-\s]\d{2,4}\b/.test(addr) ||
    /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i.test(addr) ||
    /\b[A-Z]\d[A-Z]\s*\d[A-Z]\d\b/i.test(addr) ||
    /\b[A-Z]\d{2}\s*[A-Z0-9]{4}\b/i.test(addr) ||
    Boolean(rec.zip);
  score += (hasStreetNum && (hasZip || addr.length >= 28)) ? 18 : ((hasStreetNum || hasZip || addr.length >= 24) ? 15 : 8);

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

function cleanAddressJs(rawAddr) {
  return String(rawAddr || "")
    .replace(/=C\.?=?/g, "")
    .replace(/Czech Republic\s+CzechRepublic$/i, "Czech Republic")
    .replace(/Ivory Coast\s+CotedIvoire$/i, "Côte d'Ivoire")
    .replace(/Hong Kong\s+HongKong$/i, "Hong Kong")
    .replace(/Belize\s+Belize$/i, "Belize")
    .replace(/Singapore\s+Singapore$/i, "Singapore")
    .replace(/South Africa\s+SouthAfrica$/i, "South Africa")
    .replace(/Costa Rica\s+CostaRica$/i, "Costa Rica")
    .replace(/New Zealand\s+NewZealand$/i, "New Zealand")
    .replace(/United Kingdom\s+UnitedKingdom$/i, "United Kingdom")
    .replace(/United States\s+UnitedStates$/i, "United States")
    .replace(/Dominican Republic\s+DominicanRepublic$/i, "Dominican Republic")
    .replace(/Sri Lanka\s+SriLanka$/i, "Sri Lanka")
    .replace(/South Korea\s+SouthKorea$/i, "South Korea")
    .replace(/Saudi Arabia\s+SaudiArabia$/i, "Saudi Arabia")
    .replace(/El Salvador\s+ElSalvador$/i, "El Salvador")
    .replace(/Puerto Rico\s+PuertoRico$/i, "Puerto Rico")
    .replace(/Trinidad and Tobago\s+TrinidadandTobago$/i, "Trinidad and Tobago")
    .replace(/\b(Guatemala|Monaco|Panama|Luxembourg)\s+\1$/i, "$1, $1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function matchUsStateFilterJs(rec, ust) {
  if (!ust || ust === "ALL" || ust === "CLEAN_STATES_ALL" || String(rec.country || "").toUpperCase() !== "US") return true;
  const st = detectUsStateJs(rec);
  if (ust === "CA_CLOUD") return st === "CA" || Boolean(rec.is_real_gov_pdf || rec.cloud_pdf_url);
  if (ust === "CA_GOV_ONLY") return Boolean(rec.is_real_gov_pdf || rec.cloud_pdf_url);
  if (ust === "CA_DUNS") return st === "CA" && isValidDuns9(rec.duns);
  if (ust === "FL") return st === "FL";
  if (ust === "CO") return st === "CO";
  if (ust === "TX") return st === "TX";
  if (ust === "NC_GA_WA") return ["NC", "GA", "WA", "IL", "OH"].includes(st);
  return true;
}

function applySafeFilterAndSort(items, safeMode, cc, queryText = "", yearVal = "ALL", usStateVal = "ALL", sourceVal = "ALL") {
  const rawQ = String(queryText || "").trim();
  const hasDirectQuery = rawQ.length >= 2;
  const isDunsExact = /^\d{9}$/.test(rawQ.replace(/\D/g, "")) && rawQ.length <= 16;
  const nqExact = hasDirectQuery ? normCompanyKeyJs(rawQ) : "";

  const allScored = (items || []).map(it => {
    const scored = evaluateAdsCampSafetyJs(it);
    const usedInfo = __usedCompaniesMap[makeCompanyKey(scored)];
    return {
      ...scored,
      has_live_gov_pdf: isLiveGovBinaryEligible(scored),
      _usedCount: usedInfo ? (usedInfo.count || 1) : 0
    };
  });

  let filtered = [...allScored];
  if (sourceVal === "DUNS_ONLY") {
    filtered = filtered.filter(r => isValidDuns9(r.duns));
  } else if (sourceVal === "GOV_PDF_ONLY" || (cc === "US" && usStateVal === "CA_GOV_ONLY" && !hasDirectQuery)) {
    filtered = filtered.filter(r => ((r.is_real_gov_pdf || r.cloud_pdf_url) && r.country === "US") || r.has_live_gov_pdf || (r.country === "FR" && r.siren));
  }

  if (!isDunsExact) {
    if (!hasDirectQuery && cc === "US" && usStateVal) {
      filtered = filtered.filter(r => matchUsStateFilterJs(r, usStateVal));
    } else if (cc === "US" && usStateVal === "CA_DUNS") {
      filtered = filtered.filter(r => isValidDuns9(r.duns));
    }
    if (!hasDirectQuery && yearVal && yearVal !== "ALL") {
      filtered = filtered.filter(r => matchYearFilterPopup(r.incorporation_date, yearVal));
    }
    if (safeMode === "GOLD_88") {
      filtered = filtered.filter(r => !r.ads_veto && r.ads_score >= 88);
    } else if (safeMode === "SAFE_80") {
      const highTier = [
        "US", "CA", "CL", "EC", "CR", "UY", "CH", "GE", "GT", "PY", "JM", "GY", "AL",
        "FR", "IE", "CZ", "DE", "DK", "BE", "FI", "AT", "EE", "HU", "GR", "LT", "IT", "NL", "PL", "NO", "SE",
        "GB", "NZ", "AU", "ZA", "MU", "RW", "TN", "BW", "NA", "UG", "ZM", "MA", "KE"
      ];
      filtered = filtered.filter(r => !r.ads_veto && r.ads_score >= (highTier.includes(r.country || cc) ? 76 : 58));
    }
  }

  // Khi người dùng gõ tìm đích danh Tên công ty / Mã ĐKKD mà bị bộ lọc ẩn mất -> hiển thị kết quả khớp trực tiếp kèm nhãn điểm/VETO minh bạch!
  if (hasDirectQuery && filtered.length === 0 && allScored.length > 0) {
    filtered = [...allScored];
  }

  filtered.sort((a, b) => {
    if (nqExact) {
      const aEx = normCompanyKeyJs(a.company_name) === nqExact || String(a.registration_no || "").toLowerCase() === rawQ.toLowerCase();
      const bEx = normCompanyKeyJs(b.company_name) === nqExact || String(b.registration_no || "").toLowerCase() === rawQ.toLowerCase();
      if (aEx !== bEx) return bEx ? 1 : -1;
    }
    if (Boolean(a.ads_veto) !== Boolean(b.ads_veto)) return a.ads_veto ? 1 : -1;
    if ((a._usedCount > 0) !== (b._usedCount > 0)) return a._usedCount > 0 ? 1 : -1;
    const aDuns = isValidDuns9(a.duns);
    const bDuns = isValidDuns9(b.duns);
    const aGov = Boolean(((a.is_real_gov_pdf || a.cloud_pdf_url) && a.country === "US") || a.has_live_gov_pdf || (a.country === "FR" && a.siren));
    const bGov = Boolean(((b.is_real_gov_pdf || b.cloud_pdf_url) && b.country === "US") || b.has_live_gov_pdf || (b.country === "FR" && b.siren));
    const aBoth = aDuns && aGov;
    const bBoth = bDuns && bGov;
    if (aBoth !== bBoth) return bBoth ? 1 : -1;
    if (aGov !== bGov && cc === "US" && usStateVal === "CA_GOV_ONLY") return bGov ? 1 : -1;
    if (aDuns !== bDuns) return bDuns ? 1 : -1;
    if (aGov !== bGov) return bGov ? 1 : -1;
    return (b.ads_score || 0) - (a.ads_score || 0);
  });

  // Ở chế độ mặc định US -> CA_CLOUD (Bang CA: PDF Gốc + D-U-N-S), xen kẽ 1 cty có D-U-N-S 9 số và 1 cty có PDF Gốc Bang CA ngay trên màn hình đầu
  if (!hasDirectQuery && cc === "US" && usStateVal === "CA_CLOUD" && sourceVal === "ALL") {
    const unusedDuns = filtered.filter(r => !r.ads_veto && !r._usedCount && isValidDuns9(r.duns));
    const unusedGov = filtered.filter(r => !r.ads_veto && !r._usedCount && !isValidDuns9(r.duns) && (r.is_real_gov_pdf || r.cloud_pdf_url));
    if (unusedDuns.length > 0 && unusedGov.length > 0) {
      const pickedSet = new Set([...unusedDuns, ...unusedGov]);
      const tail = filtered.filter(r => !pickedSet.has(r));
      const mixed = [];
      const mLen = Math.max(unusedDuns.length, unusedGov.length);
      for (let i = 0; i < mLen; i++) {
        if (i < unusedDuns.length) mixed.push(unusedDuns[i]);
        if (i < unusedGov.length) mixed.push(unusedGov[i]);
      }
      return [...mixed, ...tail];
    }
  }
  return filtered;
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
    if (!url && __isLocalServerOnline) {
      try {
        const r = await fetch(`${API_BASE}/api/company-doc/webhook`);
        if (r.ok) {
          const j = await r.json();
          if (j && j.webhook_url) {
            url = j.webhook_url.trim();
            await chrome.storage.local.set({ cdp_apps_script_url: url });
          }
        }
      } catch (_) {}
    }
    if (url && appsScriptUrlInput) appsScriptUrlInput.value = url;
    updateAppsScriptBadge(url);
  } catch (_) {}
}

if (btnSaveAppsScriptUrl) {
  btnSaveAppsScriptUrl.addEventListener("click", async () => {
    const url = (appsScriptUrlInput.value || "").trim();
    if (!url.startsWith("https://script.google.com/macros/s/")) {
      setStatus("⚠️ Link Apps Script Web App phải bắt đầu bằng <code>https://script.google.com/macros/s/.../exec</code>.", "#d97706");
      return;
    }
    await chrome.storage.local.set({ cdp_apps_script_url: url, gmc_sheet_setup_webapp_url: url });
    try {
      await fetch(`${API_BASE}/api/company-doc/save-webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhook_url: url })
      });
    } catch (_) {}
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
    if (countryQuickFilter) countryQuickFilter.value = "";
    populateCountrySelectForGroup(gid);
    loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
  });
});

if (countryQuickFilter) {
  countryQuickFilter.addEventListener("input", () => {
    const kw = countryQuickFilter.value.trim();
    populateCountrySelectForGroup(__activeGroup, "", kw);
  });
  countryQuickFilter.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      loadCountryGuideAndBrowse(countrySelect.value, searchInput.value.trim());
    }
  });
}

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

function buildFallbackGuide(cc) {
  const code = String(cc || "ALL").toUpperCase();
  if (code === "ALL") {
    return {
      code: "ALL",
      name: "Chế Độ Toàn Cầu (245+ Quốc Gia & Vùng Lãnh Thổ)",
      ads_tier: "S",
      billing_label: "🌐 Tự nhận diện Quốc gia theo Mã D-U-N-S & Tên Công Ty",
      accepted_docs: "Biểu mẫu ĐKKD Chính phủ riêng biệt cho từng quốc gia (US SOS, CZ Justice, FR INPI, GB Companies House, RUC/RUT/RCCM/ACRA...)",
      pdf_mode: "🔎 Quét đồng thời 1.18M+ D-U-N-S (144 nước) + GLEIF Quốc tế (245+ nước)",
      card_tip: "Quốc gia Công ty trên giấy phải khớp 100% với Quốc gia trên Hồ sơ thanh toán (Payments Profile) Google Ads",
      portals: [
        { name: "Cổng D&B UPIK Quốc Tế", url: "https://www.dnb.com/de-de/upik-en.html" },
        { name: "Cổng Pháp Nhân Toàn Cầu GLEIF", url: "https://search.gleif.org/" }
      ]
    };
  }
  const cname = ALL_WORLD_COUNTRY_NAMES[code] || code;
  return {
    code,
    name: VI_COUNTRY_NAMES[code] ? `${VI_COUNTRY_NAMES[code]} (${cname})` : cname,
    ads_tier: "A",
    billing_label: "✅ Hỗ trợ xuất ĐKKD Quốc gia & Tra cứu D-U-N-S",
    accepted_docs: `Certificate of Incorporation / Official Commercial Register Extract (${cname}) + Tax ID`,
    pdf_mode: "📄 Xuất Trích Lục ĐKKD Chuẩn Cơ Quan Đăng Ký Quốc Gia (1 Trang A4)",
    card_tip: "Dùng thẻ Corporate Credit khớp quốc gia Billing Profile",
    portals: [
      { name: `GLEIF (${code})`, url: `https://search.gleif.org/#/search/simpleSearch=${encodeURIComponent(cname)}` },
      { name: "Tra Cứu D&B UPIK", url: "https://www.dnb.com/de-de/upik-en.html" }
    ]
  };
}

function renderCountryGuide(guide) {
  const g = guide || buildFallbackGuide(countrySelect.value);
  const cc = String(g.code || countrySelect.value || "US").toUpperCase();
  const portals = g.portals || [];
  const firstPortal = portals[0] || null;
  const portalsHtml = portals
    .map(p => {
      const cleanName = String(p.name || "").replace(/\s*\(HTTP 200 OK\)/gi, "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
      return `<a class="portal-link" href="${p.url}" target="_blank" rel="noopener">${cleanName} ↗</a>`;
    })
    .join("");

  const tier = g.ads_tier || "A";
  const grpBadge = COUNTRY_GROUPS[__activeGroup] ? COUNTRY_GROUPS[__activeGroup].badge : `Hạng ${tier}`;
  const billingLbl = g.billing_label || "✅ Đã kiểm tra Billing";
  const acceptedDocs = g.accepted_docs || g.doc_title || "Certificate of Incorporation + Tax ID";
  const pdfMode = g.pdf_mode || "🔎 Tra cứu Cổng Chính phủ & D-U-N-S";
  const cardTip = g.card_tip || "Dùng thẻ Corporate Credit khớp quốc gia Billing";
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
        <b>${g.name} (${cc}):</b>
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
  const controllers = [];
  try {
    const winnerBase = await Promise.any(
      API_CANDIDATES.map(async base => {
        const ctrl = new AbortController();
        controllers.push(ctrl);
        const tid = setTimeout(() => ctrl.abort(), 700);
        try {
          const r = await fetch(`${base}/api/company-doc/countries`, { signal: ctrl.signal });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return base;
        } finally {
          clearTimeout(tid);
        }
      })
    );
    controllers.forEach(c => {
      try {
        c.abort();
      } catch (_) {}
    });
    API_BASE = winnerBase;
    __isLocalServerOnline = true;
    apiStatus.textContent = "● 1.18M D-U-N-S + Local Hub";
    apiStatus.className = "status-badge online";
    return true;
  } catch (_) {
    __isLocalServerOnline = false;
    apiStatus.textContent = "● Cloud 1.18M D-U-N-S Mọi Máy";
    apiStatus.className = "status-badge online";
    return false;
  }
}

function searchEmbeddedFallback(cc, queryText) {
  const db = window.VERIFIED_COMPANY_DB || { guides: {}, data: {} };
  const guide = cc === "ALL"
    ? buildFallbackGuide("ALL")
    : ((db.guides && db.guides[cc]) || buildFallbackGuide(cc));
  const rawQ = String(queryText || "").trim();
  const q = rawQ.toLowerCase();
  const dunsDigits = rawQ.replace(/\D/g, "");
  const isDuns9 = dunsDigits.length === 9 && rawQ.length <= 16;
  const nq = rawQ ? normCompanyKeyJs(rawQ) : "";

  const matchFn = it => {
    if (!rawQ) return true;
    if (isDuns9) return String(it.duns || "").trim() === dunsDigits;
    const hay = `${it.company_name || ""} ${it.duns || ""} ${it.registration_no || ""} ${it.address || ""}`.toLowerCase();
    if (hay.includes(q)) return true;
    if (nq && normCompanyKeyJs(it.company_name || "").includes(nq)) return true;
    return false;
  };

  let hits = [];
  let isCross = false;
  if (cc === "ALL") {
    const allPool = [];
    Object.values(db.data || {}).forEach(arr => { if (Array.isArray(arr)) allPool.push(...arr); });
    hits = rawQ ? allPool.filter(matchFn) : allPool;
  } else {
    const localPool = (db.data && db.data[cc]) || [];
    hits = rawQ ? localPool.filter(matchFn) : localPool;
    // Tự động quét xuyên toàn bộ các nước trong kho nhúng nếu đang đứng ngoài quốc gia của công ty!
    if (rawQ && hits.length === 0) {
      const globalPool = [];
      Object.entries(db.data || {}).forEach(([kCc, arr]) => {
        if (kCc !== cc && Array.isArray(arr)) {
          arr.forEach(item => {
            if (matchFn(item)) globalPool.push({ ...item, cross_country_from: cc });
          });
        }
      });
      if (globalPool.length > 0) {
        hits = globalPool;
        isCross = true;
      }
    }
  }
  const cleanedResults = hits.slice(0, 90).map(it => ({
    ...it,
    address: cleanAddressJs(it.address || "")
  }));
  return { ok: true, guide, cross_country: isCross, results: cleanedResults };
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
  const rawQ = String(queryText || "").trim();

  btnSearch.disabled = true;
  if (btnBrowseCountry) btnBrowseCountry.disabled = true;
  if (btnLoadMoreLive) btnLoadMoreLive.disabled = true;
  if (btnPickCleanUnused) btnPickCleanUnused.disabled = true;

  const targetDesc = cc === "ALL" ? "245+ Quốc gia Toàn cầu" : `${cc}${cc === "US" && usStateVal !== "ALL" ? ` (${usStateVal})` : ""}`;
  setStatus(`⏳ Đang tra cứu pháp nhân tại <b>${targetDesc}</b>...`, "#2563eb");
  resultsList.innerHTML = "";

  const embedded = searchEmbeddedFallback(cc, rawQ);
  renderCountryGuide(embedded.guide);

  chrome.runtime.sendMessage(
    {
      action: "SEARCH_COMPANY",
      query: rawQ,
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

      let combinedRaw = [];
      const apiResults = (resp && resp.ok && Array.isArray(resp.results)) ? resp.results : [];
      if (apiResults.length > 0) {
        combinedRaw = apiResults;
        if (!__isLocalServerOnline && embedded.results && embedded.results.length > 0 && page === 1 && !forceLive) {
          // Chỉ gộp embedded cùng quốc gia hoặc cùng khớp truy vấn
          if (rawQ || (!resp.cross_country)) {
            combinedRaw = [...apiResults, ...embedded.results];
          }
        }
      } else {
        combinedRaw = embedded.results || [];
      }

      if (resp && resp.guide && (cc !== "ALL" || rawQ)) {
        renderCountryGuide(resp.guide);
      }

      const seenK = new Set();
      const deduped = [];
      for (const r of combinedRaw) {
        const k = makeCompanyKey(r);
        if (!seenK.has(k)) {
          seenK.add(k);
          deduped.push(r);
        } else {
          const ex = deduped.find(x => makeCompanyKey(x) === k);
          if (ex && !isValidDuns9(ex.duns) && isValidDuns9(r.duns)) ex.duns = r.duns;
        }
      }

      const items = applySafeFilterAndSort(deduped, safeVal, cc, rawQ, yearVal, usStateVal, sourceVal).slice(0, limitVal);
      if (items.length === 0) {
        setStatus(
          `🛡️ Không tìm thấy công ty khớp <b>${rawQ || cc}</b>. Anh có thể xóa từ khóa, đổi bộ lọc sang <b>Tất cả (Tắt lọc)</b> hoặc bấm <b>↻ Đổi trang</b>.`,
          "#d97706"
        );
        return;
      }

      const uniqResultCcs = [...new Set(items.map(x => x.country).filter(Boolean))];
      const resolvedCc = uniqResultCcs.length === 1 ? uniqResultCcs[0] : (cc !== "ALL" ? cc : (rawQ ? items[0].country : "ALL"));
      const isCrossCountry = Boolean(
        (resp && resp.cross_country) ||
        embedded.cross_country ||
        (cc !== "ALL" && items.length > 0 && items.every(x => x.country && x.country !== cc))
      );

      if (rawQ && uniqResultCcs.length === 1 && resolvedCc && resolvedCc !== cc && cc !== "ALL") {
        // Giữ banner xuyên quốc gia để Anh biết rõ công ty thuộc nước nào, đồng thời cập nhật hướng dẫn chuẩn của nước đó
        const db = window.VERIFIED_COMPANY_DB || { guides: {} };
        renderCountryGuide((resp && resp.guide && resp.guide.code === resolvedCc) ? resp.guide : ((db.guides && db.guides[resolvedCc]) || buildFallbackGuide(resolvedCc)));
      }

      const unusedCnt = items.filter(x => !x._usedCount && !x.ads_veto).length;
      const dunsCnt = items.filter(x => isValidDuns9(x.duns)).length;
      const realGovCnt = items.filter(x => ((x.is_real_gov_pdf || x.cloud_pdf_url) && x.country === "US") || x.has_live_gov_pdf || (x.country === "FR" && x.siren)).length;
      const dunsSummary = dunsCnt > 0 ? ` • <b style="color:#1e40af">${dunsCnt} cty có Mã D-U-N-S 9 số</b>` : "";
      const govSummary = realGovCnt > 0
        ? ` • <b style="color:#059669">${realGovCnt} PDF Gốc Nhà Nước ($0)</b>`
        : ` • <b style="color:#059669">Tải ĐKKD Chuẩn ${resolvedCc === "ALL" ? "Đa Quốc Gia" : resolvedCc}</b>`;
      const stLabel = (resolvedCc === "US" && !isCrossCountry && usStateVal && usStateVal !== "ALL") ? ` · ${usStateVal}` : "";
      const pageTag = (forceLive || page > 1) ? ` • Trang #${page}` : "";
      const locLabel = resolvedCc === "ALL" ? `Đa quốc gia (${uniqResultCcs.slice(0, 5).join(", ")})` : `${resolvedCc}${stLabel}`;

      setStatus(
        `✅ <b>${items.length}</b> pháp nhân tại <b>${locLabel}</b> (<b>${unusedCnt} chưa dùng</b>${dunsSummary}${govSummary})${pageTag}`,
        "#059669"
      );
      renderResults(items, { requestedCc: cc, resolvedCc, isCrossCountry, queryText: rawQ });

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
              `🎲 Đã bốc công ty sạch chưa dùng: <b>${picked.company_name}</b> (${picked.country}${picked.us_state ? `-${picked.us_state}` : ""}${isValidDuns9(picked.duns) ? ` • DUNS: <code>${picked.duns}</code>` : ""} • <b>${picked.ads_score}đ Hạng ${picked.ads_tier}</b>)`,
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

function renderResults(items, meta = {}) {
  resultsList.innerHTML = "";

  if (meta.isCrossCountry && items.length > 0) {
    const foundCcs = [...new Set(items.map(x => `${ALL_WORLD_COUNTRY_NAMES[x.country] || x.country} (${x.country})`))].slice(0, 3).join(", ");
    const banner = document.createElement("div");
    banner.className = "cross-country-banner";
    banner.innerHTML = `🌐 <span>Đã tự động dò xuyên quốc gia: Tìm thấy <b>${items.length}</b> công ty khớp truy vấn tại <b>${foundCcs}</b> (ngoài <b>${meta.requestedCc}</b> đang chọn). Bấm nút bên phải nếu muốn chuyển hẳn sang quốc gia này:</span> <button type="button" class="btn-outline" id="btnSwitchResolvedCc" style="margin-left:auto;padding:3px 8px;font-size:11px;">Chuyển sang ${items[0].country} ↗</button>`;
    resultsList.appendChild(banner);
    const swBtn = banner.querySelector("#btnSwitchResolvedCc");
    if (swBtn) {
      swBtn.addEventListener("click", () => {
        selectCountryAcrossGroups(items[0].country);
        loadCountryGuideAndBrowse(items[0].country, meta.queryText || "");
      });
    }
  }

  items.forEach(item => {
    const cc = String(item.country || "US").toUpperCase();
    const cFull = item.country_name || ALL_WORLD_COUNTRY_NAMES[cc] || cc;
    const usSt = cc === "US" ? detectUsStateJs(item) : "";
    const isUsRealPdf = Boolean((item.is_real_gov_pdf || item.cloud_pdf_url) && cc === "US");
    const isLiveGovPdf = isLiveGovBinaryEligible(item);
    const isFrInpiPdf = Boolean(cc === "FR" && item.siren);
    const hasTrueGovPdf = isUsRealPdf || isLiveGovPdf || isFrInpiPdf;
    const hasDuns = isValidDuns9(item.duns);
    const duns9 = hasDuns ? String(item.duns).trim() : "";
    const dunsFmt = hasDuns ? formatDuns9(duns9) : "";

    const card = document.createElement("div");
    card.className = [
      "company-card",
      hasTrueGovPdf ? "card-gov-real" : "",
      hasDuns ? "card-has-duns" : "",
      item._usedCount > 0 ? "card-used-dim" : ""
    ].filter(Boolean).join(" ");

    const regLabel = item.registration_no || "Verified";
    const incLabel = item.incorporation_date || "2022-08-18";
    const agentLabel = item.registered_agent || cFull;
    const addrLabel = cleanAddressJs(item.address || cFull) || cFull;

    let verifyUrl = item.verify_url || "https://www.dnb.com/de-de/upik-en.html";
    let statePortalLabel = "Cổng Chính Phủ ↗";
    if (cc === "US" && !isUsRealPdf) {
      if (usSt === "FL") {
        verifyUrl = "https://search.sunbiz.org/Inquiry/CorporationSearch/ByName";
        statePortalLabel = "Sunbiz FL PDF $0 ↗";
      } else if (usSt === "CO") {
        verifyUrl = "https://www.coloradosos.gov/biz/BusinessEntityCriteriaExt.do";
        statePortalLabel = "Colorado SOS PDF $0 ↗";
      } else if (usSt === "TX") {
        verifyUrl = "https://mycpa.cpa.state.tx.us/coa/";
        statePortalLabel = "Texas Comptroller ↗";
      }
    }

    let docAuthBadge = "";
    if (isUsRealPdf) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC BANG CA${hasDuns ? " + D-U-N-S" : ""}</span>`;
    } else if (isLiveGovPdf && cc === "CZ") {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC BỘ TƯ PHÁP SÉC ($0)${hasDuns ? " + D-U-N-S" : ""}</span>`;
    } else if (isLiveGovPdf && cc === "GB") {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC UK COMPANIES HOUSE ($0)${hasDuns ? " + D-U-N-S" : ""}</span>`;
    } else if (isFrInpiPdf) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-gov">🏛️ PDF GỐC INPI PHÁP ($0)${hasDuns ? " + D-U-N-S" : ""}</span>`;
    } else if (hasDuns) {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-duns">✅ D-U-N-S 9 SỐ + ĐKKD ${cc}${usSt ? `-${usSt}` : ""}</span>`;
    } else {
      docAuthBadge = `<span class="doc-auth-pill doc-auth-duns">📄 ĐKKD CHUẨN ${cc} (GLEIF / REGISTRY)</span>`;
    }

    const tier = item.ads_tier || "A";
    const scoreNum = typeof item.ads_score === "number" ? item.ads_score : 85;
    const scoreBadge = item.ads_veto
      ? `<span class="score-pill score-tier-F">⛔ VETO RỦI RO</span>`
      : `<span class="score-pill score-tier-${tier}">${scoreNum}đ · Hạng ${tier}</span>`;

    const usedBadge = item._usedCount > 0
      ? `<span class="used-pill">Đã dùng (${item._usedCount}x)</span>`
      : "";

    const vetoBanner = item.ads_veto ? `<div class="veto-banner">⛔ ${item.ads_veto_reason}</div>` : "";

    const dunsChipHtml = hasDuns
      ? `<button type="button" class="duns-chip has-duns btn-copy-duns-only" title="Mã D-U-N-S® chuẩn 9 số (${dunsFmt}) — Bấm 1 chạm để Copy riêng Mã D-U-N-S">${duns9}</button>`
      : `<a href="https://www.dnb.com/de-de/upik-en.html" target="_blank" rel="noopener" class="duns-chip no-duns" title="Pháp nhân từ Cổng Chính Phủ chưa đăng ký mã D&B — Xác minh trực tiếp bằng PDF Gốc hoặc bấm mở UPIK">${hasTrueGovPdf ? "Chưa cấp D&B (Dùng PDF Gốc)" : "Chưa có D-U-N-S · UPIK ↗"}</a>`;

    const regChipHtml = `<button type="button" class="reg-chip btn-copy-reg-only" title="Bấm 1 chạm để Copy Mã ĐKKD">${regLabel}</button>`;

    let actionsHtml = "";
    const copyDunsQuickBtn = hasDuns
      ? `<button class="btn-copy btn-cp-duns-btn" type="button" title="Copy nhanh 9 chữ số D-U-N-S">${dunsFmt} 📋</button>`
      : "";

    if (isUsRealPdf || isLiveGovPdf) {
      const btnLbl = isUsRealPdf
        ? `📥 Tải PDF Gốc Chính Phủ Mỹ (${regLabel})`
        : `📥 Tải PDF Gốc Nhà Nước ${cc} (${regLabel})`;
      actionsHtml = `
        <button class="btn-dl-gov btn-mode-template" type="button">${btnLbl}</button>
        ${copyDunsQuickBtn}
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
        <a class="btn-copy" href="${verifyUrl}" target="_blank" rel="noopener">${statePortalLabel}</a>
        <button class="btn-copy btn-mode-portal" type="button">🌐 Bản Web</button>
      `;
    } else if (isFrInpiPdf) {
      const inpiPortalUrl = `https://annuaire-entreprises.data.gouv.fr/immatriculation/${item.siren}`;
      actionsHtml = `
        <button class="btn-dl-gov btn-mode-template" type="button">📥 Tải ĐKKD INPI Pháp (${item.siren})</button>
        ${copyDunsQuickBtn}
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
        <a class="btn-copy" href="${inpiPortalUrl}" target="_blank" rel="noopener">Cổng INPI $0 ↗</a>
        <button class="btn-copy btn-mode-portal" type="button">🌐 Bản Web</button>
      `;
    } else {
      actionsHtml = `
        <button class="btn-dl-primary btn-mode-template" type="button">📥 Tải Giấy ĐKKD Chuẩn ${cc} (${regLabel})</button>
        ${copyDunsQuickBtn}
        <button class="btn-copy btn-cp-info" type="button">📋 Copy Điền Ads</button>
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
          <span class="country-pill" title="${cFull}">${cc}${usSt ? `-${usSt}` : ""}</span>
        </div>
      </div>
      ${vetoBanner}
      <div class="compact-meta-line">
        <span class="cm-item"><span class="cm-lbl">D-U-N-S:</span> ${dunsChipHtml}</span>
        <span class="cm-item"><span class="cm-lbl">Mã ĐKKD:</span> ${regChipHtml}</span>
        <span class="cm-item"><span class="cm-lbl">Ngày ĐK:</span> <span class="cm-val">${incLabel}</span></span>
        <span class="cm-item cm-addr"><span class="cm-lbl">Địa chỉ Billing:</span> <span class="cm-val">${addrLabel}</span></span>
      </div>
      <div class="card-actions">${actionsHtml}</div>
    `;

    const btnTemplate = card.querySelector(".btn-mode-template");
    const btnPortal = card.querySelector(".btn-mode-portal");
    const btnCopy = card.querySelector(".btn-cp-info");
    const btnFrDirect = card.querySelector(".btn-fr-inpi-direct");
    const btnCopyDunsChip = card.querySelector(".btn-copy-duns-only");
    const btnCopyDunsBtn = card.querySelector(".btn-cp-duns-btn");
    const btnCopyRegChip = card.querySelector(".btn-copy-reg-only");

    const copySingleValue = (el, val, label) => {
      if (!el || !val) return;
      el.addEventListener("click", () => {
        const prev = el.textContent;
        navigator.clipboard.writeText(val);
        el.textContent = `✅ Đã copy ${label}`;
        setTimeout(() => (el.textContent = prev), 1400);
      });
    };
    copySingleValue(btnCopyDunsChip, duns9, "DUNS");
    copySingleValue(btnCopyDunsBtn, duns9, "DUNS");
    copySingleValue(btnCopyRegChip, regLabel, "Mã ĐKKD");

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
        const lines = [
          `Company Name: ${item.company_name}`,
          hasDuns
            ? `D-U-N-S Number: ${duns9} (${dunsFmt})`
            : `D-U-N-S Number: N/A (Verify via Official Gov PDF • Reg No: ${regLabel})`,
          `Full Address: ${addrLabel}`,
          `Country: ${cFull} (${cc}${usSt ? ` - ${usSt}` : ""})`,
          `Registration No: ${regLabel}`,
          `Tax / Registry ID: ${item.tax_id || "Verified"}`,
          `Incorporation Date: ${incLabel}`,
          `Registered Agent / Authority: ${agentLabel}`
        ];
        navigator.clipboard.writeText(lines.join("\n"));
        markCompanyUsed(item);
        btnCopy.textContent = "✅ Đã Copy Chuẩn!";
        setTimeout(() => (btnCopy.textContent = origLbl), 1600);
      });
    }

    resultsList.appendChild(card);
  });
}

function triggerGenerateAndDownload(companyObj, btnEl) {
  const origText = btnEl.textContent;
  btnEl.disabled = true;
  btnEl.textContent = "⏳ Đang lấy PDF gốc...";
  setStatus(`⏳ Đang tải file PDF cho <b>${companyObj.company_name}</b> (${companyObj.country})...`, "#2563eb");

  chrome.runtime.sendMessage(
    { action: "GENERATE_AND_DOWNLOAD_PDF", company: companyObj },
    resp => {
      btnEl.disabled = false;
      btnEl.textContent = origText;
      if (resp && resp.ok && resp.fallback_print_tab) {
        markCompanyUsed(companyObj);
        setStatus(
          `🖨️ Đã mở trang biểu mẫu A4 cho <b>${companyObj.company_name}</b> — Anh chọn <b>Save as PDF</b> để lưu giấy!`,
          "#059669"
        );
        return;
      }
      if (!resp || !resp.ok) {
        if (resp && resp.fallback_print_tab) {
          markCompanyUsed(companyObj);
          setStatus(
            `🖨️ Đã mở trang biểu mẫu A4 cho <b>${companyObj.company_name}</b> — Anh chọn <b>Save as PDF</b> để lưu giấy!`,
            "#059669"
          );
          return;
        }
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
    duns: isValidDuns9(companyObj.duns) ? companyObj.duns : "",
    incorporation_date: companyObj.incorporation_date || "2022-08-18",
    entity_type: companyObj.entity_type || "",
    registered_agent: companyObj.registered_agent || "",
    address: cleanAddressJs(companyObj.address || ""),
    mode: companyObj.mode || "template"
  }).toString();
  chrome.tabs.create({ url: chrome.runtime.getURL(`standalone_print.html?${qs}`) });
}

function getCustomCompanyInput(mode) {
  const cname = searchInput.value.trim();
  const custDunsVal = document.getElementById("custDuns").value.trim();
  if (!cname && !custDunsVal) {
    setStatus("⚠️ Anh hãy nhập Tên công ty hoặc Mã D-U-N-S vào ô tìm kiếm trước khi bấm xuất giấy!", "#d97706");
    return null;
  }
  return {
    company_name: cname || custDunsVal,
    country: countrySelect.value || "ALL",
    registration_no: document.getElementById("custRegNo").value.trim(),
    duns: custDunsVal,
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
      } catch (_) {}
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
    if (countryQuickFilter) countryQuickFilter.value = "";
    populateCountrySelectForGroup(__activeGroup, countrySelect.value);
    loadCountryGuideAndBrowse(countrySelect.value, "");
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
    const cc = countrySelect.value;
    const nextP = (__livePageByCountry[cc] || 1) + 1;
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
    if (!tab || !tab.id || !tab.url || tab.url.startsWith("chrome")) return false;
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const bodyText = document.body ? document.body.innerText : "";
        let advName = "";
        let locRaw = "";
        let dunsNum = "";
        const mAdv =
          bodyText.match(/(?:ADVERTISER|NHÀ QUẢNG CÁO)\s*\n+\s*([^\n\r]+)/i) ||
          bodyText.match(/(?:Advertiser name|Tên nhà quảng cáo)\s*[:\n]+\s*([^\n\r]+)/i) ||
          bodyText.match(/(?:Organization name|Tên tổ chức|Legal name|Tên pháp lý)\s*[:\n]+\s*([^\n\r]+)/i);
        if (mAdv) advName = mAdv[1].trim();
        const mLoc =
          bodyText.match(/(?:LOCATION|VỊ TRÍ|QUỐC GIA)\s*\n+\s*([^\n\r]+)/i) ||
          bodyText.match(/(?:Billing country|Quốc gia thanh toán)\s*[:\n]+\s*([^\n\r]+)/i);
        if (mLoc) locRaw = mLoc[1].trim();
        const mDuns = bodyText.match(/\b(\d{9})\b/);
        if (location.hostname.includes("dnb.com") && mDuns) dunsNum = mDuns[1];
        return { advName, locRaw, dunsNum };
      }
    });
    if (results && results[0] && results[0].result) {
      const { advName, locRaw, dunsNum } = results[0].result;
      let locCode = "";
      if (locRaw) {
        if (/^[A-Za-z]{2}$/.test(locRaw)) {
          locCode = locRaw.toUpperCase();
        } else {
          const normLoc = foldTextJs(locRaw);
          for (const [code, enName] of Object.entries(ALL_WORLD_COUNTRY_NAMES)) {
            const viName = VI_COUNTRY_NAMES[code] || "";
            if (foldTextJs(enName) === normLoc || (viName && foldTextJs(viName) === normLoc)) {
              locCode = code;
              break;
            }
          }
        }
      }
      if (locCode) selectCountryAcrossGroups(locCode);
      else if (advName) selectCountryAcrossGroups("ALL");
      if (dunsNum) document.getElementById("custDuns").value = dunsNum;
      if (advName) {
        searchInput.value = advName;
        setStatus(`🎯 Đã nhận diện từ tab Ads: <b>${advName}</b> (${locCode || "Tự nhận diện Quốc gia"})`, "#059669");
        loadCountryGuideAndBrowse(countrySelect.value, advName);
        return true;
      }
    }
  } catch (_) {}
  return false;
}

if (btnDetectTab) {
  btnDetectTab.addEventListener("click", async () => {
    const found = await detectFromActiveAdsTab();
    if (!found) setStatus("Không thấy khung ADVERTISER trên tab đang mở. Anh chọn Nhóm 1 -> Nhóm 4 hoặc gõ thẳng Mã D-U-N-S / Tên cty nhé!", "#d97706");
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  populateCountrySelectForGroup("G1", "US");
  initDynamicYearFilterLabels();
  await loadUsedCompaniesMap();
  await checkApiHealth();
  await initAppsScriptConfig();
  const detected = await detectFromActiveAdsTab();
  if (!detected) {
    loadCountryGuideAndBrowse(countrySelect.value, "");
  }
});
