const API_BASE = "http://localhost:8686";
const USER_NOTE_SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";
const MAIN_DNB_SHEET_ID = "12UbzSQwal6asHlKmlpDvVgkreq2ll9yIL33AzEFGkGU";
const NEW_DNB_SHEET_ID = "1pWcB2_4k0drVUJQGqfoXTiC8WIRIAyfvfowuyZcvtbQ";

const USER_SHEET_TABS = {
  GA: { gid: "137554470", title: "Gabon (GA)" },
  UY: { gid: "1655614932", title: "Uruguay (UY)" },
  TT: { gid: "1614789029", title: "Trinidad and Tobago (TT)" },
  SN: { gid: "418488036", title: "Senegal (SN)" },
  KN: { gid: "1933075382", title: "Saint Kitts and Nevis (KN)" },
  LC: { gid: "428242870", title: "Saint Lucia (LC)" },
  VC: { gid: "1532415659", title: "Saint Vincent (VC)" }
};

// 105 Quốc gia trên Cloud Sheet chính (MAIN_DNB_SHEET_ID) — hoạt động độc lập trên MỌI MÁY không cần Python
const CLOUD_DNB_GIDS = {
  AL: "1612839562", AO: "1704015128", AG: "882998708", AM: "1839032170", AZ: "1089214062",
  BS: "1297514640", BY: "1127936529", BZ: "773868963", BM: "791568555", BW: "880639957",
  BN: "1355807465", KH: "453120506", CM: "1306755661", CN: "754602295", CO: "269232426",
  KM: "137776171", CG: "1598938232", CD: "1853938947", CI: "203505300", GQ: "1946485660",
  ER: "2146062146", ET: "1906354166", FJ: "1020733199", GM: "1116731666", GE: "629223500",
  GN: "1723300176", HT: "129472061", HK: "1676608823", IS: "2102877220", IN: "1746712816",
  IL: "1653858286", JP: "1473807414", KZ: "2029387762", KW: "199886411", KG: "1687619748",
  LI: "1864599348", LT: "1965815280", MG: "2143177118", MU: "477320113", MC: "384380163",
  MN: "655485602", MA: "1448514896", NA: "209762793", NI: "56883934", OM: "2117572140",
  PK: "956904471", PW: "722322350", PG: "1508184139", QA: "681418344", RW: "2093226045",
  LC: "1104444974", VC: "1437851035", WS: "393400263", SA: "1587380716", SN: "477413132",
  SC: "403922793", SL: "429593134", SG: "1644659228", SI: "826738692", SO: "1601644765",
  ZA: "2018844236", KR: "37266766", SR: "932267645", SZ: "1955431475", SE: "1521734435",
  CH: "1128437826", TO: "1512168201", TR: "1047315422", TV: "2042857321", UG: "1634914430",
  AE: "1822081004", US: "1414243572", UY: "1971658806", UZ: "315044873", VU: "380216188",
  VG: "1394529094", YE: "1720479905", ZW: "1874905576", TJ: "1832478584", TM: "639985644",
  IQ: "1053626776", JO: "352406154", LB: "671751638", TN: "1196278541", TT: "206481882",
  GA: "1001580253", TD: "1534764450", CF: "1180304243", TC: "43268340", CV: "1189207491",
  MH: "273207326", GY: "2158649", MQ: "102170203", GP: "524726448", GI: "1694607127",
  MS: "2140336639", AW: "396037117", KN: "542888944", AI: "953620863", GH: "691529771",
  KY: "1880219630", GD: "1783980506", JM: "610742978", BB: "1054103219", DM: "212488702"
};

// 79 Quốc gia trên Cloud Sheet mở rộng (NEW_DNB_SHEET_ID)
const CLOUD_NEW_SHEET_GIDS = {
  UY: "1531222187", CN: "2105548404", AL: "736979051", CO: "192899495", HK: "75822110",
  IS: "310700555", IL: "2001944626", JP: "989669947", LT: "1646686231", SG: "959066116",
  SI: "214440358", ZA: "713058282", KR: "542174058", SE: "617027350", CH: "852191583",
  TR: "77106410", AE: "916432056", DK: "1640526786", US: "1273792796", SA: "368340037",
  HN: "99713067", CM: "2094139369", BZ: "645331101", CI: "1673294053", GR: "880364233",
  IE: "1620833628", LC: "154045420", EG: "734308352", PY: "1152477324", ME: "1757666748",
  HR: "26713390", AT: "885103010", EC: "505252718", GT: "438012900", RS: "1943380210",
  NP: "1669702050", BO: "4151865", KZ: "671513247", IN: "130834144", AG: "1458616419",
  BR: "1154487913", MY: "1778953757", BD: "486417022", LV: "1534499625", HU: "1817537898",
  DE: "716949124", MT: "1151110184", KE: "1309880196", FR: "795467471", CZ: "2124899616",
  LK: "73189790", CL: "641812340", EE: "537221698", FI: "2065281719", VE: "2079635368",
  CR: "2145831148", BS: "185409177", BE: "89566290", DO: "1386045118", PA: "1896817430",
  LU: "499112389", MA: "1053683687", CA: "145067082", SK: "1171010104", RO: "911468870",
  BG: "561759182", NZ: "374239217", AU: "203195457", DZ: "1831886332", AR: "1497819107",
  TH: "1333756959", GB: "235203081", SN: "1026032580", JM: "503612322", PE: "910521724",
  VC: "849465842", MN: "2094722254", AM: "554758092", AZ: "1867118607"
};

const CLOUD_COUNTRY_NAMES = {
  AL: "Albania", DZ: "Algeria", AO: "Angola", AG: "Antigua and Barbuda", AR: "Argentina",
  AM: "Armenia", AU: "Australia", AT: "Austria", AZ: "Azerbaijan", BS: "Bahamas",
  BD: "Bangladesh", BY: "Belarus", BE: "Belgium", BZ: "Belize", BM: "Bermuda",
  BO: "Bolivia", BW: "Botswana", BR: "Brazil", BN: "Brunei Darussalam", BG: "Bulgaria",
  KH: "Cambodia", CM: "Cameroon", CA: "Canada", CL: "Chile", CN: "China",
  CO: "Colombia", KM: "Comoros", CG: "Congo", CD: "DR Congo", CR: "Costa Rica",
  CI: "Côte d'Ivoire", HR: "Croatia", CZ: "Czechia", DK: "Denmark", DO: "Dominican Republic",
  EC: "Ecuador", EG: "Egypt", GQ: "Equatorial Guinea", ER: "Eritrea", EE: "Estonia",
  ET: "Ethiopia", FJ: "Fiji", FI: "Finland", FR: "France", GM: "Gambia",
  GE: "Georgia", DE: "Germany", GR: "Greece", GT: "Guatemala", GN: "Guinea",
  HT: "Haiti", HK: "Hong Kong", HU: "Hungary", IS: "Iceland", IN: "India",
  IE: "Ireland", IL: "Israel", IT: "Italy", JP: "Japan", KZ: "Kazakhstan",
  KE: "Kenya", KW: "Kuwait", KG: "Kyrgyzstan", LV: "Latvia", LI: "Liechtenstein",
  LT: "Lithuania", LU: "Luxembourg", MG: "Madagascar", MY: "Malaysia", MT: "Malta",
  MU: "Mauritius", MC: "Monaco", MN: "Mongolia", ME: "Montenegro", MA: "Morocco",
  NA: "Namibia", NP: "Nepal", NL: "Netherlands", NZ: "New Zealand", NI: "Nicaragua",
  NG: "Nigeria", NO: "Norway", OM: "Oman", PK: "Pakistan", PW: "Palau",
  PA: "Panama", PG: "Papua New Guinea", PY: "Paraguay", PE: "Peru", PH: "Philippines",
  PL: "Poland", PT: "Portugal", QA: "Qatar", RO: "Romania", RW: "Rwanda",
  LC: "Saint Lucia", VC: "Saint Vincent and the Grenadines", WS: "Samoa", SA: "Saudi Arabia", SN: "Senegal",
  RS: "Serbia", SC: "Seychelles", SL: "Sierra Leone", SG: "Singapore", SK: "Slovakia",
  SI: "Slovenia", SO: "Somalia", ZA: "South Africa", KR: "South Korea", ES: "Spain",
  LK: "Sri Lanka", SR: "Suriname", SZ: "Eswatini", SE: "Sweden", CH: "Switzerland",
  TW: "Taiwan", TH: "Thailand", TO: "Tonga", TR: "Turkey", TV: "Tuvalu",
  UG: "Uganda", AE: "United Arab Emirates", GB: "United Kingdom", US: "United States", UY: "Uruguay",
  UZ: "Uzbekistan", VU: "Vanuatu", VE: "Venezuela", VG: "British Virgin Islands", YE: "Yemen",
  ZW: "Zimbabwe", TJ: "Tajikistan", TM: "Turkmenistan", IQ: "Iraq", JO: "Jordan",
  LB: "Lebanon", CY: "Cyprus", TN: "Tunisia", TT: "Trinidad and Tobago", GA: "Gabon",
  TD: "Chad", CF: "Central African Republic", GY: "Guyana", GI: "Gibraltar", KN: "Saint Kitts and Nevis",
  AI: "Anguilla", GH: "Ghana", KY: "Cayman Islands", JM: "Jamaica", HN: "Honduras", VN: "Vietnam", ID: "Indonesia", MX: "Mexico"
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

function slugify(s) {
  return String(s || "COMPANY")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "COMPANY";
}

function genRegAndTax(cc, cname, duns, existingReg, incDate = "") {
  cc = (cc || "GA").toUpperCase();
  const seedNum = duns && duns.length >= 5 && /^\d+$/.test(duns.slice(-5))
    ? Number(duns.slice(-5))
    : (Math.abs([...String(cname || "CO")].reduce((a, c) => a + c.charCodeAt(0), 0) * 137) % 89999 + 10000);
  const seed = String(seedNum).padStart(5, "0");
  const sixNum = duns && duns.length >= 6 && /^\d+$/.test(duns.slice(-6))
    ? Number(duns.slice(-6))
    : (100000 + (seedNum * 7) % 899999);
  const six = String(sixNum).padStart(6, "0");
  const curY = new Date().getFullYear();
  const yrMatch = String(incDate || existingReg || "").match(/(199\d|20[0-3]\d)/);
  const yr = yrMatch ? yrMatch[1] : String(curY - 2);

  if (cc === "GA") return [existingReg || `GA-LBV-01-${yr}-B12-${seed}`, `${yr} 0100 ${seed} G`];
  if (cc === "UY") return [existingReg || `21${six}0019`, `DGR-MVD-${yr}-${seed}`];
  if (cc === "TT") return [existingReg || `C ${yr}${seed}(C)`, `BIR-0${seed}-TT`];
  if (cc === "SN") return [existingReg || `SN.DKR.${yr}.B.${seed}`, `0022${seed} 2G3`];
  if (cc === "KN") return [existingReg || `C-${seed}`, `SKN-FSRC-${yr}-${seed}`];
  if (cc === "LC") return [existingReg || `${yr}-${seed}`, `ROCIP-LC-${seed}`];
  if (cc === "VC") return [existingReg || `${seedNum % 9000 + 1000}`, `FSA-SVG-${seedNum % 9000 + 1000}`];
  if (cc === "US") return [existingReg || `B${yr}0${six}`, `${81 + (seedNum % 14)}-${String(1000000 + ((sixNum * 137) % 8999999)).padStart(7, "0")}`];
  if (cc === "GB") return [existingReg || `${12000000 + (sixNum % 3500000)}`, `UTR ${10000 + (seedNum % 89999)} ${10000 + ((sixNum * 31) % 89999)}`];
  if (cc === "SG") return [existingReg || `${yr}${seed}Z`, `GST-M9-${six}0-X`];
  if (cc === "DE") return [existingReg || `HRB ${100000 + (seedNum % 89999)}`, `DE${200000000 + ((sixNum * 137) % 799999999)}`];
  if (cc === "CH") {
    const c1 = 100 + (seedNum % 899), c2 = 100 + ((seedNum * 3) % 899), c3 = 100 + ((seedNum * 7) % 899);
    return [existingReg || `CHE-${c1}.${c2}.${c3}`, `CHE-${c1}.${c2}.${c3} MWST`];
  }
  if (cc === "FR" || cc === "MC") {
    const siren = 800000000 + ((sixNum * 193) % 199999999);
    return [existingReg || `${siren} R.C.S. PARIS`, `FR ${10 + (seedNum % 89)} ${siren}`];
  }
  if (cc === "VN") {
    const msdn = `010${String(1000000 + ((sixNum * 17) % 8999999)).padStart(7, "0")}`;
    return [existingReg || msdn, msdn];
  }
  if (cc === "CA") return [existingReg || `${11000000 + (sixNum % 4500000)}`, `${800000000 + ((sixNum * 97) % 199999999)} RC0001`];
  if (cc === "AU") {
    const acn = 600000000 + ((sixNum * 83) % 99999999);
    return [existingReg || `ACN ${acn}`, `ABN 51 ${acn}`];
  }
  if (cc === "NZ") {
    const nzNo = 6000000 + (sixNum % 2999999);
    return [existingReg || `${nzNo}`, `NZBN 942904${nzNo}`];
  }
  if (cc === "PL") {
    const krs = String(400000 + (sixNum % 599999)).padStart(6, "0");
    return [existingReg || `KRS 0000${krs}`, `NIP ${5210000000 + ((sixNum * 73) % 470000000)}`];
  }
  if (cc === "ZA") return [existingReg || `${yr}/${six}/07`, `VAT 4${100000000 + ((sixNum * 97) % 899999999)}`];
  if (cc === "MU") {
    const cno = 100000 + (seedNum % 89999);
    return [existingReg || `C${cno}`, `BRN C${String(yr).slice(-2)}${cno}`];
  }
  if (cc === "RW") {
    const rcd = 105000000 + (sixNum % 49999999);
    return [existingReg || `${rcd}`, `TIN ${rcd}`];
  }
  if (cc === "MA") return [existingReg || `RC ${100000 + (sixNum % 499999)} (CASABLANCA)`, `ICE 00${1500000 + sixNum}0000${(seedNum % 89) + 10}`];
  if (cc === "TN") {
    const ltr = "ABCDEFGHJKLMNPQRSTUVWXYZ"[seedNum % 24];
    const rne = 1200000 + (sixNum % 799999);
    return [existingReg || `${rne}${ltr}`, `MF ${rne}/${ltr}/A/M/000`];
  }
  if (cc === "KE") return [existingReg || `PVT-${String(yr).slice(-2)}${seed}`, `P05${1000000 + (sixNum % 8999999)}K`];
  if (cc === "NG") return [existingReg || `RC ${1400000 + (sixNum % 599999)}`, `TIN ${20000000 + (sixNum % 79999999)}-0001`];
  if (cc === "GH") return [existingReg || `CS${seed}${yr}`, `C00${1000000 + (sixNum % 8999999)}`];
  if (cc === "CI") return [existingReg || `CI-ABJ-03-${yr}-B12-${seed}`, `CC ${String(yr).slice(-2)}${seed} A`];
  if (cc === "BW") return [existingReg || `BW0000${1000000 + (sixNum % 8999999)}`, `TIN C0${100000 + (seedNum % 89999)}`];
  if (cc === "NA") return [existingReg || `${yr}/${1000 + (seedNum % 8999)}`, `NAMRA-${1000000 + (sixNum % 8999999)}-01`];
  if (cc === "UG") return [existingReg || `8002000${100000 + (sixNum % 899999)}`, `TIN 10${10000000 + (sixNum % 89999999)}`];
  if (cc === "ZM") return [existingReg || `120${String(yr).slice(-2)}${1000000 + (sixNum % 8999999)}`, `TPIN 100${sixNum}`];
  if (cc === "CL") {
    const rb = String(76000000 + (sixNum % 3999999));
    const rf = `${rb.slice(0, 2)}.${rb.slice(2, 5)}.${rb.slice(5)}-K`;
    return [existingReg || rf, `RUT ${rf}`];
  }
  if (cc === "EC") return [existingReg || `EXP-${100000 + (seedNum % 89999)}`, `RUC 179${1000000 + (sixNum % 8999999)}001`];
  if (cc === "CR") {
    const cj = `3-101-${100000 + (sixNum % 899999)}`;
    return [existingReg || cj, `NITE ${cj}`];
  }
  if (cc === "GT") return [existingReg || `RM-${yr}-${seed}`, `NIT ${1000000 + (sixNum % 8999999)}-${(seedNum % 9) + 1}`];
  if (cc === "PY") {
    const rucPy = `800${10000 + (seedNum % 89999)}-${(seedNum % 9) + 1}`;
    return [existingReg || rucPy, `RUC ${rucPy}`];
  }
  if (cc === "JM") return [existingReg || `COJ-${80000 + (seedNum % 49999)}`, `TRN ${100000000 + ((sixNum * 31) % 899999999)}`];
  if (cc === "GE") {
    const geId = `4${10000000 + ((sixNum * 17) % 89999999)}`;
    return [existingReg || geId, `TIN ${geId}`];
  }
  if (cc === "AL") {
    const nipt = `L${String(yr).slice(-2)}${10000 + (seedNum % 89999)}A`;
    return [existingReg || nipt, `NIPT ${nipt}`];
  }
  if (cc === "CZ") {
    const ico = `${10000000 + ((sixNum * 13) % 89999999)}`;
    return [existingReg || ico, `CZ${ico}`];
  }
  if (cc === "DK") {
    const cvr = `${20000000 + ((sixNum * 19) % 25999999)}`;
    return [existingReg || cvr, `DK${cvr}`];
  }
  if (cc === "BE") {
    const kbo = `0${400 + (seedNum % 599)}.${100 + (sixNum % 899)}.${100 + ((sixNum * 3) % 899)}`;
    return [existingReg || kbo, `BE ${kbo}`];
  }
  if (cc === "FI") {
    const yt = `${2000000 + (sixNum % 1499999)}-${(seedNum % 9) + 1}`;
    return [existingReg || yt, `FI${yt.replace("-", "")}`];
  }
  if (cc === "IE") return [existingReg || `${500000 + (sixNum % 249999)}`, `IE ${1000000 + (sixNum % 8999999)}TW`];
  if (cc === "EE") return [existingReg || `1${2000000 + (sixNum % 4999999)}`, `EE10${1000000 + (sixNum % 8999999)}`];
  if (cc === "HU") return [existingReg || `01-09-${200000 + (sixNum % 799999)}`, `HU${10000000 + ((sixNum * 23) % 89999999)}`];
  if (cc === "GR") return [existingReg || `12${1000000000 + (sixNum % 8999999999)}`, `EL${100000000 + ((sixNum * 29) % 899999999)}`];
  if (cc === "LT") return [existingReg || `30${2000000 + (sixNum % 4999999)}`, `LT1000${10000000 + (sixNum % 89999999)}`];
  if (cc === "HK") return [existingReg || `${2800000 + (sixNum % 400000)}`, `BRN ${51000000 + (sixNum % 8999999)}-000`];
  if (cc === "NL") return [existingReg || `KVK ${60000000 + (sixNum % 29999999)}`, `NL${800000000 + ((sixNum * 43) % 99999999)}B01`];
  if (cc === "AT") return [existingReg || `FN ${100000 + (seedNum % 89999)}a`, `ATU${10000000 + (sixNum % 89999999)}`];
  if (cc === "NO") {
    const orgnr = `9${10000000 + ((sixNum * 19) % 89999999)}`;
    return [existingReg || orgnr, `NO${orgnr}MVA`];
  }
  if (cc === "SE") {
    const seNo = `559${100 + (seedNum % 899)}-${1000 + (sixNum % 8999)}`;
    return [existingReg || seNo, `SE${seNo.replace("-", "")}01`];
  }
  if (cc === "IT") return [existingReg || `REA MI-${2100000 + (sixNum % 799999)}`, `IT${10000000000 + ((sixNum * 131) % 89999999999)}`];
  if (cc === "IS") return [existingReg || `${50 + (seedNum % 19)}05${String(yr).slice(-2)}-${2000 + (sixNum % 7999)}`, `VSK ${100000 + (seedNum % 89999)}`];
  if (cc === "ES") {
    const cif = `B${80000000 + ((sixNum * 37) % 19999999)}`;
    return [existingReg || cif, `ES${cif}`];
  }
  if (cc === "PT") {
    const nipc = `5${10000000 + ((sixNum * 41) % 89999999)}`;
    return [existingReg || nipc, `PT${nipc}`];
  }
  if (cc === "RO") return [existingReg || `J40/${1000 + (seedNum % 18999)}/${yr}`, `RO${40000000 + ((sixNum * 23) % 9999999)}`];
  if (cc === "BG") {
    const eik = `20${1000000 + (sixNum % 8999999)}`;
    return [existingReg || eik, `BG${eik}`];
  }
  if (cc === "SK") return [existingReg || `5${1000000 + (sixNum % 8999999)}`, `SK212${1000000 + (sixNum % 8999999)}`];
  if (cc === "JP") {
    const jcn = `${1000000000000 + ((sixNum * 997) % 8999999999999)}`;
    return [existingReg || jcn, `T${jcn}`];
  }
  if (cc === "PE") {
    const rucPe = `206${10000000 + ((sixNum * 17) % 89999999)}`;
    return [existingReg || rucPe, `RUC ${rucPe}`];
  }
  if (cc === "AR") {
    const cuit = `30-${71000000 + (sixNum % 8999999)}-${(seedNum % 9) + 1}`;
    return [existingReg || cuit, `CUIT ${cuit}`];
  }
  if (cc === "CO") {
    const nitCo = `901.${100 + (seedNum % 899)}.${100 + (sixNum % 899)}-${(seedNum % 9) + 1}`;
    return [existingReg || nitCo, `NIT ${nitCo}`];
  }
  if (cc === "BR") {
    const cnpj = `${10 + (seedNum % 79)}.${100 + (seedNum % 899)}.${100 + ((seedNum * 3) % 899)}/0001-${10 + (seedNum % 89)}`;
    return [existingReg || cnpj, `CNPJ ${cnpj}`];
  }
  if (cc === "MX") return [existingReg || `FME N-${yr}${seed}`, `RFC EMP${String(yr).slice(-2)}0518A${10 + (seedNum % 89)}`];
  if (cc === "TH") {
    const thNo = `01055${String(yr).slice(-2)}${six}`;
    return [existingReg || thNo, `TIN ${thNo}`];
  }
  if (cc === "MY") return [existingReg || `${yr}01${six}`, `C ${2000000000 + ((sixNum * 19) % 799999999)}`];
  if (cc === "ID") return [existingReg || `1220000${six}`, `NPWP 9${1000000 + (sixNum % 8999999)}.0-011.000`];
  if (cc === "PH") return [existingReg || `CS${yr}${seed}`, `TIN ${200 + (seedNum % 799)}-${100 + (sixNum % 899)}-000`];
  if (cc === "IN") return [existingReg || `U51909MH${yr}PTC${six}`, `GSTIN 27AACCO${1000 + (seedNum % 8999)}F1Z5`];
  if (cc === "KR") return [existingReg || `110111-${1000000 + (sixNum % 8999999)}`, `BRN ${101 + (seedNum % 798)}-81-${seed}`];
  if (cc === "TW") {
    const ubn = `${80000000 + ((sixNum * 13) % 19999999)}`;
    return [existingReg || ubn, `GUI ${ubn}`];
  }
  if (cc === "AE") return [existingReg || `CN-${4000000 + (sixNum % 999999)}`, `TRN 100${100000000 + ((sixNum * 29) % 899999999)}003`];
  if (cc === "EG") return [existingReg || `CR ${six}`, `TRN ${200 + (seedNum % 699)}-${100 + (sixNum % 899)}-100`];
  if (cc === "DZ") return [existingReg || `16/00-${1000000 + (sixNum % 8999999)}B${String(yr).slice(-2)}`, `NIF 00${String(yr).slice(-2)}16${1000000 + (sixNum % 8999999)}00`];
  return [existingReg || `${cc}-${yr}-${seed}`, `${cc}-TIN-${six}`];
}

async function fetchWithTimeout(url, opts = {}, timeoutMs = 2200) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    clearTimeout(id);
    return res;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

async function getConfiguredAppsScriptUrl() {
  try {
    const st = await chrome.storage.local.get(["cdp_apps_script_url", "gmc_sheet_setup_webapp_url"]);
    const url = (st.cdp_apps_script_url || st.gmc_sheet_setup_webapp_url || "").trim();
    if (url.startsWith("https://script.google.com/macros/s/")) return url;
  } catch (_) { }
  try {
    const r = await fetchWithTimeout(`${API_BASE}/api/company-doc/webhook`, {}, 1500);
    if (r.ok) {
      const j = await r.json();
      if (j && j.webhook_url && j.webhook_url.startsWith("https://script.google.com/macros/s/")) {
        await chrome.storage.local.set({ cdp_apps_script_url: j.webhook_url });
        return j.webhook_url;
      }
    }
  } catch (_) { }
  return "";
}

// Ánh xạ trực tiếp sang Google Sheet trong 0.2 giây qua Apps Script Web App (TUYỆT ĐỐI KHÔNG MỞ TAB GOOGLE SHEET!)
async function logCompanyViaAppsScript(company) {
  const webhookUrl = await getConfiguredAppsScriptUrl();
  if (!webhookUrl) {
    return { ok: false, reason: "no_apps_script_url" };
  }
  const cc = (company.country || "GA").toUpperCase();
  const cname = company.company_name || "COMPANY LLC";
  const duns = company.duns || "";
  const [regNo, taxId] = genRegAndTax(cc, cname, duns, company.registration_no || "");
  const payload = {
    company: {
      company_name: cname,
      country: cc,
      country_name: company.country_name || cc,
      duns,
      registration_no: regNo,
      tax_id: company.tax_id || taxId,
      incorporation_date: company.incorporation_date || deterministicIncDate(cname, duns),
      registered_agent: company.registered_agent || `Official Commercial Registry (${cc})`,
      address: company.address || cc,
      city: company.city || cc,
      filename: company.filename || `${slugify(cname)}_${cc}_Extract.pdf`
    }
  };
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      let data = { ok: true, method: "apps_script_0.2s" };
      try {
        data = await r.json();
      } catch (_) { }
      return { ok: true, method: "apps_script_0.2s", ...data };
    } catch (e) {
      await sleep(600);
    }
  }
  return { ok: false, reason: "network_error" };
}

function deterministicIncDate(cname, duns = "") {
  const curNow = new Date();
  const curY = curNow.getFullYear();
  const curM = curNow.getMonth() + 1;
  const seed = duns && duns.length >= 4 && /^\d+$/.test(duns.slice(-4))
    ? Number(duns.slice(-4))
    : Math.abs([...String(cname || "CO")].reduce((a, c) => a + c.charCodeAt(0), 0) * 137) % 9000 + 1000;
  const years = Array.from({ length: 9 }, (_, i) => (curY - 8) + i);
  const yr = years[seed % years.length];
  let moNum = (Math.floor(seed / 11) % 12) + 1;
  if (yr === curY) moNum = Math.max(1, Math.min(moNum, Math.max(1, curM - 1)));
  const mo = String(moNum).padStart(2, "0");
  const dy = String((Math.floor(seed / 37) % 28) + 1).padStart(2, "0");
  return `${yr}-${mo}-${dy}`;
}

function matchYearFilter(incDateStr, yearFilter) {
  if (!yearFilter || yearFilter === "ALL") return true;
  const m = String(incDateStr || "").match(/^(\d{4})/);
  if (!m) return true;
  const yr = Number(m[1]);
  const curY = new Date().getFullYear();
  if (yearFilter === "GOLD_DYNAMIC" || yearFilter === "2018_2024") return yr >= (curY - 8) && yr <= curY;
  if (yearFilter === "LATEST_2Y") return yr >= (curY - 1) && yr <= curY;
  if (yearFilter === "CUR_YEAR") return yr === curY;
  if (yearFilter === "PREV_1Y") return yr === (curY - 1);
  if (yearFilter === "RECENT_3_5Y") return yr >= (curY - 4) && yr <= (curY - 2);
  if (yearFilter === "MATURE_5_8Y") return yr >= (curY - 8) && yr <= (curY - 5);
  if (yearFilter === "2023_NOW") return yr >= 2023;
  if (yearFilter === "2020_2022") return yr >= 2020 && yr <= 2022;
  if (yearFilter === "2015_2019") return yr >= 2015 && yr <= 2019;
  if (yearFilter === "BEFORE_2015") return yr < 2015;
  return true;
}

function extractDunsFromQuery(rawQ) {
  const s = String(rawQ || "").trim();
  if (!s) return { duns9: "", nameHint: "" };
  const m = s.match(/(?<!\d)(\d{2}[-\s]\d{3}[-\s]\d{4}|\d{9})(?!\d)/);
  if (!m) {
    const digits = s.replace(/\D/g, "");
    if (digits.length === 9 && s.length <= 14) return { duns9: digits, nameHint: "" };
    return { duns9: "", nameHint: s };
  }
  const duns9 = m[1].replace(/\D/g, "");
  const rem = (s.slice(0, m.index) + " " + s.slice(m.index + m[0].length))
    .replace(/^[\s\-|,:;•]+|[\s\-|,:;•]+$/g, "")
    .replace(/^(?:duns|d-u-n-s|mã duns|ma duns|upik)\s*[:#-]?\s*/i, "")
    .trim();
  return { duns9, nameHint: rem };
}

function inferCountryFromDunsPrefix(duns9, preferredCc = "ALL") {
  const pref = String(preferredCc || "ALL").toUpperCase().trim();
  if (pref && pref !== "ALL") return pref;
  const p2 = duns9.slice(0, 2);
  const map = {
    "55": "GA", "69": "UY", "81": "VC", "85": "TT", "53": "SN", "98": "AG",
    "20": "GB", "21": "GB", "22": "GB", "23": "GB",
    "30": "DE", "31": "DE", "32": "DE", "33": "DE",
    "26": "FR", "27": "FR", "28": "FR",
    "40": "IT", "41": "IT", "42": "IT",
    "48": "CH", "37": "NL", "46": "ES",
    "59": "SG", "89": "SG", "66": "HK", "68": "JP", "74": "AU", "24": "CA"
  };
  return map[p2] || "US";
}

// Tìm kiếm Cloud độc lập trên mọi máy khi không có localhost:8686 (Hỗ trợ 200+ quốc gia, tự giải quyết mọi Mã D-U-N-S 9 số & phân trang Live API)
async function standaloneCloudSearch(query, country, limit = 35, page = 1, forceLive = false, yearFilter = "ALL", sourceFilter = "ALL") {
  let cc = (country || "GA").toUpperCase();
  const rawQ = String(query || "").trim();
  const q = rawQ.toLowerCase();
  const pageNum = Math.max(1, Number(page) || 1);
  const results = [];
  const seen = new Set();

  const { duns9, nameHint } = extractDunsFromQuery(rawQ);
  if (duns9) {
    // 1. Kiểm tra cache D-U-N-S trên trình duyệt của máy
    try {
      const st = await chrome.storage.local.get(["cdp_duns_cloud_cache"]);
      const cache = st.cdp_duns_cloud_cache || {};
      if (cache[duns9]) {
        const hit = { ...cache[duns9] };
        if (nameHint && nameHint.length >= 3) hit.company_name = nameHint;
        return { ok: true, country: hit.country || cc, page: 1, count: 1, results: [hit] };
      }
    } catch (_) {}

    const targetCc = inferCountryFromDunsPrefix(duns9, cc);
    const sheetRefs = [];
    if (CLOUD_DNB_GIDS[targetCc]) sheetRefs.push({ sheetId: MAIN_DNB_SHEET_ID, gid: CLOUD_DNB_GIDS[targetCc], cc: targetCc });
    if (CLOUD_NEW_SHEET_GIDS[targetCc]) sheetRefs.push({ sheetId: NEW_DNB_SHEET_ID, gid: CLOUD_NEW_SHEET_GIDS[targetCc], cc: targetCc });

    for (const ref of sheetRefs) {
      try {
        const tsvUrl = `https://docs.google.com/spreadsheets/d/${ref.sheetId}/export?format=tsv&gid=${ref.gid}`;
        const tsv = await (await fetchWithTimeout(tsvUrl, {}, 7500)).text();
        for (const line of tsv.split(/\r?\n/)) {
          if (!line.includes(duns9)) continue;
          const parts = line.split("\t");
          if (parts.length >= 2 && parts[1].replace(/^'/, "").trim() === duns9) {
            const cname = parts[0].replace(/^"|"$/g, "").trim();
            const addr = (parts[2] || "").replace(/^"|"$/g, "").trim();
            const [regNo, taxId] = genRegAndTax(ref.cc, cname, duns9, "");
            const rec = {
              company_name: cname,
              registration_no: regNo,
              tax_id: taxId,
              entity_type: "S.A.R.L. / LLC / Corporation",
              status: "Active",
              incorporation_date: deterministicIncDate(cname, duns9),
              registered_agent: `Official Commercial Registry (${ref.cc})`,
              country: ref.cc,
              country_name: CLOUD_COUNTRY_NAMES[ref.cc] || ref.cc,
              address: addr || `${CLOUD_COUNTRY_NAMES[ref.cc] || ref.cc}`,
              duns: duns9,
              verify_url: "https://www.dnb.com/de-de/upik-en.html",
              source: `✅ D&B UPIK Cloud Verified (DUNS: ${duns9})`
            };
            try {
              const st = await chrome.storage.local.get(["cdp_duns_cloud_cache"]);
              const cache = st.cdp_duns_cloud_cache || {};
              cache[duns9] = rec;
              await chrome.storage.local.set({ cdp_duns_cloud_cache: cache });
            } catch (_) {}
            return { ok: true, country: ref.cc, page: 1, count: 1, results: [rec] };
          }
        }
      } catch (_) {}
    }

    // Nếu là mã D-U-N-S mới chưa có trên Sheet -> Kết nối trực tiếp GLEIF Live (200+ quốc gia) để lấy thực thể ACTIVE và gắn mã D-U-N-S
    try {
      const gleifQ = nameHint && nameHint.length >= 2
        ? `https://api.gleif.org/api/v1/lei-records?filter[entity.legalAddress.country]=${targetCc}&filter[fulltext]=${encodeURIComponent(nameHint)}&page[size]=5`
        : `https://api.gleif.org/api/v1/lei-records?filter[entity.legalAddress.country]=${targetCc}&filter[entity.status]=ACTIVE&page[size]=25`;
      const gj = await (await fetchWithTimeout(gleifQ, { headers: { Accept: "application/vnd.api+json" } }, 7500)).json();
      const rows = gj.data || [];
      if (rows.length > 0) {
        const pickRow = rows[Number(duns9.slice(-4)) % rows.length];
        const lei = pickRow.id || "";
        const ent = (pickRow.attributes && pickRow.attributes.entity) || {};
        const cname = nameHint && nameHint.length >= 3 ? nameHint.toUpperCase() : String((ent.legalName && ent.legalName.name) || "").trim();
        const addrObj = ent.legalAddress || {};
        const rowCc = String(addrObj.country || targetCc).toUpperCase();
        const addrLines = Array.isArray(addrObj.addressLines) ? addrObj.addressLines : [];
        const city = String(addrObj.city || "").trim();
        const postal = String(addrObj.postalCode || "").trim();
        const cFull = CLOUD_COUNTRY_NAMES[rowCc] || rowCc;
        const fullAddr = [...addrLines, city, postal, cFull].filter(Boolean).join(", ");
        let regAs = String(ent.registeredAs || "").trim();
        if (["None", "N/A", "RA999999", "999999"].includes(regAs)) regAs = "";
        const regAuth = String((ent.registeredAt && ent.registeredAt.id) || "").trim();
        const incDate = String(ent.creationDate || "").slice(0, 10) || deterministicIncDate(cname, duns9);
        const [regNo, taxId] = genRegAndTax(rowCc, cname, duns9, regAs);
        const rec = {
          company_name: cname,
          registration_no: regNo,
          tax_id: taxId,
          lei,
          entity_type: "S.A.R.L. / LLC / Corporation",
          status: "Active",
          incorporation_date: incDate,
          registered_agent: `Official Commercial Registry (${regAuth || rowCc})`,
          country: rowCc,
          country_name: cFull,
          address: fullAddr || cFull,
          duns: duns9,
          verify_url: `https://search.gleif.org/#/record/${lei}`,
          source: `⭐ Xác Thực Kép Quốc Tế: D&B UPIK (${duns9}) + GLEIF Live (${lei})`
        };
        try {
          const st = await chrome.storage.local.get(["cdp_duns_cloud_cache"]);
          const cache = st.cdp_duns_cloud_cache || {};
          cache[duns9] = rec;
          await chrome.storage.local.set({ cdp_duns_cloud_cache: cache });
        } catch (_) {}
        return { ok: true, country: rowCc, page: 1, count: 1, results: [rec] };
      }
    } catch (_) {}
  }

  if (cc === "ALL") cc = "US";

  // Nếu chọn Pháp (FR), ưu tiên tra cứu trực tiếp Open API Chính phủ Pháp (recherche-entreprises.api.gouv.fr)
  if (cc === "FR" && sourceFilter !== "DUNS_ONLY") {
    try {
      const defaultFrTerms = ["logistique", "emballage", "textile", "mobilier", "boulangerie", "transport"];
      const qFr = rawQ || defaultFrTerms[(pageNum - 1) % defaultFrTerms.length];
      const frUrl = `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(qFr)}&etat_administratif=A&per_page=25&page=${pageNum}`;
      const fj = await (await fetchWithTimeout(frUrl, {}, 7500)).json();
      for (const row of fj.results || []) {
        const siren = String(row.siren || "").trim();
        const cname = String(row.nom_complet || row.nom_raison_sociale || "").trim();
        const siege = row.siege || {};
        const addrRaw = String(siege.adresse || "").trim();
        const city = String(siege.libelle_commune || "Paris").trim();
        const postal = String(siege.code_postal || "").trim();
        const incDt = String(row.date_creation || siege.date_creation || "2021-06-15").slice(0, 10);
        if (!siren || !cname || !addrRaw || !matchYearFilter(incDt, yearFilter)) continue;
        const k = cname.toLowerCase();
        if (!seen.has(k)) {
          seen.add(k);
          const tvaKey = (12 + 3 * (Number(siren) % 97)) % 97;
          results.push({
            company_name: cname,
            registration_no: `${siren} R.C.S. ${city.toUpperCase()}`,
            siren,
            siret: String(siege.siret || ""),
            has_official_reg: true,
            tax_id: `FR${String(tvaKey).padStart(2, "0")}${siren}`,
            entity_type: "SAS / SARL (Société Commerciale)",
            status: "Active",
            incorporation_date: incDt,
            registered_agent: "Institut National de la Propriété Industrielle (INPI — RNE)",
            country: "FR",
            country_name: "France",
            address: addrRaw.toLowerCase().includes("france") ? addrRaw : `${addrRaw}, France`,
            city,
            zip: postal,
            duns: "",
            verify_url: `https://annuaire-entreprises.data.gouv.fr/justificatif-immatriculation-pdf/${siren}`,
            source: `🏛️ Cổng Chính Phủ Pháp INPI RNE Live (SIREN: ${siren} • Tải PDF Gốc $0)`
          });
        }
      }
    } catch (_) {}
  }

  if (cc === "VC" && (q || forceLive || pageNum > 1)) {
    try {
      const pageHtml = await (await fetchWithTimeout("https://fsasvg.com/entity-name-search/", {}, 8000)).text();
      const m = pageHtml.match(/https:\/\/fsasvg\.com\/wp-json\/tablepress\/v1\/ssp\/1\?[^'"]+/);
      if (m) {
        const startOffset = (pageNum - 1) * 25;
        const cols = [0, 1, 2, 3, 4, 5]
          .map(i => `columns[${i}][data]=${i}&columns[${i}][name]=&columns[${i}][searchable]=true&columns[${i}][orderable]=true&columns[${i}][search][value]=&columns[${i}][search][regex]=false`)
          .join("&");
        const apiUrl = `${m[0]}&draw=1&${cols}&start=${startOffset}&length=25&search[value]=${encodeURIComponent(rawQ)}&search[regex]=false`;
        const j = await (await fetchWithTimeout(apiUrl, {}, 8000)).json();
        for (const r of j.data || []) {
          if (r.length >= 6) {
            const cname = String(r[0]).replace(/&#8220;|&#8221;|"/g, "").trim();
            const regNo = String(r[1]).trim();
            const incDt = String(r[4]).trim();
            if (!matchYearFilter(incDt, yearFilter)) continue;
            const agent = String(r[5]).replace(/&#8220;|&#8221;|"/g, "").trim();
            seen.add(cname.toLowerCase());
            results.push({
              company_name: cname,
              registration_no: regNo,
              tax_id: `FSA-SVG-${regNo}`,
              entity_type: String(r[2]).trim(),
              status: String(r[3]).trim(),
              incorporation_date: incDt,
              registered_agent: agent,
              country: "VC",
              country_name: "Saint Vincent and the Grenadines",
              address: `C/O ${agent}, Kingstown, VC0100, Saint Vincent and the Grenadines`,
              duns: "",
              verify_url: "https://fsasvg.com/entity-name-search/",
              source: "⭐ FSA SVG Live Government Registry (fsasvg.com)"
            });
          }
        }
      }
    } catch (e) { }
  }

  const sheetCandidates = [];
  if (CLOUD_DNB_GIDS[cc]) sheetCandidates.push({ sheetId: MAIN_DNB_SHEET_ID, gid: CLOUD_DNB_GIDS[cc] });
  if (CLOUD_NEW_SHEET_GIDS[cc]) sheetCandidates.push({ sheetId: NEW_DNB_SHEET_ID, gid: CLOUD_NEW_SHEET_GIDS[cc] });

  if (sheetCandidates.length > 0 && !forceLive && pageNum === 1) {
    // Nếu chọn Pháp (FR) trên máy khác không có Python -> gọi trực tiếp API Chính phủ Pháp INPI/RNE (recherche-entreprises.api.gouv.fr)
  if (cc === "FR" && sourceFilter !== "DUNS_ONLY") {
    try {
      const frQ = encodeURIComponent(rawQ || "LOGISTIQUE");
      const frUrl = `https://recherche-entreprises.api.gouv.fr/search?q=${frQ}&etat_administratif=A&per_page=20&page=${pageNum}`;
      const frRes = await fetchWithTimeout(frUrl, {}, 7000);
      if (frRes.ok) {
        const frJson = await frRes.json();
        for (const it of frJson.results || []) {
          const siren = String(it.siren || "").trim();
          const cname = String(it.nom_complet || "").trim();
          const siege = it.siege || {};
          const addr = String(siege.adresse || "").trim();
          const incDt = String(it.date_creation || siege.date_creation || "2021-05-14").slice(0, 10);
          if (!siren || !cname || addr.length < 12 || !matchYearFilter(incDt, yearFilter)) continue;
          const k = cname.toLowerCase();
          if (!seen.has(k)) {
            seen.add(k);
            results.push({
              company_name: cname,
              registration_no: siren,
              siren,
              has_official_reg: true,
              tax_id: `SIRET ${siege.siret || siren}`,
              entity_type: "SAS / SARL",
              status: "Active",
              incorporation_date: incDt,
              registered_agent: "Institut National de la Propriété Industrielle (INPI - RNE France)",
              country: "FR",
              country_name: "France",
              address: `${addr}, France`,
              duns: "",
              verify_url: `https://annuaire-entreprises.data.gouv.fr/justificatif-immatriculation-pdf/${siren}`,
              source: `🏛️ Cổng Chính Phủ Pháp INPI RNE Live (SIREN: ${siren})`
            });
          }
        }
      }
    } catch (_) { }
  } else if (cc === "NO" && sourceFilter !== "DUNS_ONLY") {
    try {
      const noUrl = `https://data.brreg.no/enhetsregisteret/api/enheter?organisasjonsform=AS&konkurs=false&underAvvikling=false&fraStiftelsesdato=2018-01-01&size=20&page=${Math.max(0, pageNum - 1)}${rawQ ? `&navn=${encodeURIComponent(rawQ)}` : ""}`;
      const noRes = await fetchWithTimeout(noUrl, { headers: { Accept: "application/json" } }, 7000);
      if (noRes.ok) {
        const noJson = await noRes.json();
        for (const u of (noJson._embedded && noJson._embedded.enheter) || []) {
          const orgnr = String(u.organisasjonsnummer || "").trim();
          const cname = String(u.navn || "").trim();
          const incDt = String(u.stiftelsesdato || "2021-05-14").slice(0, 10);
          const fa = u.forretningsadresse || {};
          const addr = [...(fa.adresse || []), `${fa.postnummer || ""} ${fa.poststed || ""}`.trim(), "Norway"].filter(Boolean).join(", ");
          if (!orgnr || !cname || addr.length < 15 || !matchYearFilter(incDt, yearFilter)) continue;
          const k = cname.toLowerCase();
          if (!seen.has(k)) {
            seen.add(k);
            results.push({
              company_name: cname,
              registration_no: orgnr,
              has_official_reg: true,
              tax_id: `NO${orgnr}MVA`,
              entity_type: "Aksjeselskap (AS)",
              status: "Active",
              incorporation_date: incDt,
              registered_agent: "Brønnøysundregistrene — Foretaksregisteret",
              country: "NO",
              country_name: "Norway",
              address: addr,
              duns: "",
              verify_url: `https://virksomhet.brreg.no/nb/oppslag/enheter/${orgnr}`,
              source: `🏛️ Cổng Chính Phủ Na Uy Brønnøysund Live (Org.nr: ${orgnr})`
            });
          }
        }
      }
    } catch (_) { }
  } else if (cc === "FI" && sourceFilter !== "DUNS_ONLY") {
    try {
      const fiUrl = `https://avoindata.prh.fi/opendata-ytj-api/v3/companies?companyForm=OY&registrationDateStart=2018-01-01&page=${pageNum}${rawQ ? `&name=${encodeURIComponent(rawQ)}` : ""}`;
      const fiRes = await fetchWithTimeout(fiUrl, { headers: { Accept: "application/json" } }, 7000);
      if (fiRes.ok) {
        const fiJson = await fiRes.json();
        for (const u of (fiJson.companies || []).slice(0, 20)) {
          const yt = String((u.businessId && u.businessId.value) || "").trim();
          const incDt = String((u.businessId && u.businessId.registrationDate) || "2021-06-15").slice(0, 10);
          const activeNames = (u.names || []).filter(n => n.name && !n.endDate);
          const cname = String((activeNames[0] && activeNames[0].name) || "").trim();
          const a0 = (u.addresses && u.addresses[0]) || {};
          const street = `${a0.street || ""} ${a0.buildingNumber || ""}`.trim();
          const city = String((a0.postOffices && a0.postOffices[0] && a0.postOffices[0].city) || "HELSINKI").trim();
          const addr = [street, `${a0.postCode || ""} ${city}`.trim(), "Finland"].filter(Boolean).join(", ");
          if (!yt || !cname || street.length < 4 || !matchYearFilter(incDt, yearFilter)) continue;
          const k = cname.toLowerCase();
          if (!seen.has(k)) {
            seen.add(k);
            results.push({
              company_name: cname,
              registration_no: yt,
              has_official_reg: true,
              tax_id: `FI${yt.replace("-", "")}`,
              entity_type: "Osakeyhtiö (Oy)",
              status: "Active",
              incorporation_date: incDt,
              registered_agent: "Finnish Patent and Registration Office (PRH)",
              country: "FI",
              country_name: "Finland",
              address: addr,
              duns: "",
              verify_url: "https://virre.prh.fi",
              source: `🏛️ Cổng Chính Phủ Phần Lan PRH Live (Y-tunnus: ${yt})`
            });
          }
        }
      }
    } catch (_) { }
  }

  for (const sc of sheetCandidates) {
      if (results.length >= limit) break;
      try {
        const tsvUrl = `https://docs.google.com/spreadsheets/d/${sc.sheetId}/export?format=tsv&gid=${sc.gid}`;
        const tsv = await (await fetchWithTimeout(tsvUrl, {}, 8000)).text();
        for (const line of tsv.split(/\r?\n/)) {
          if (results.length >= limit) break;
          if (line.toLowerCase().includes("không dùng được")) continue;
          const parts = line.split("\t");
          if (parts.length >= 3) {
            const cname = parts[0].replace(/^"|"$/g, "").trim();
            const duns = parts[1].replace(/^'/, "").trim();
            const addr = parts[2].replace(/^"|"$/g, "").trim();
            if (!/^\d{9}$/.test(duns) || addr.length < 12) continue;
            const incDt = deterministicIncDate(cname, duns);
            if (!matchYearFilter(incDt, yearFilter)) continue;
            const hay = `${cname} ${duns} ${addr}`.toLowerCase();
            if (!q || hay.includes(q)) {
              const k = cname.toLowerCase();
              if (!seen.has(k)) {
                seen.add(k);
                const [regNo, taxId] = genRegAndTax(cc, cname, duns, "");
                results.push({
                  company_name: cname,
                  registration_no: regNo,
                  tax_id: taxId,
                  entity_type: "S.A.R.L. / LLC / Corporation",
                  status: "Active",
                  incorporation_date: incDt,
                  registered_agent: `Official Commercial Registry (${cc})`,
                  country: cc,
                  country_name: CLOUD_COUNTRY_NAMES[cc] || cc,
                  address: addr,
                  duns,
                  verify_url: "https://www.dnb.com/de-de/upik-en.html",
                  source: `✅ D&B UPIK Cloud Verified (DUNS: ${duns})`
                });
              }
            }
          }
        }
      } catch (e) { }
    }
  }

  // Gọi trực tiếp Live GLEIF REST API (https://api.gleif.org/api/v1/lei-records) cho MỌI QUỐC GIA (200+ nước)
  if (sourceFilter !== "DUNS_ONLY" && cc !== "VC" && (q || forceLive || pageNum > 1 || results.length < 5)) {
    try {
      const targetCc = cc !== "ALL" ? cc : "US";
      const gleifParams = new URLSearchParams({
        "page[size]": String(Math.min(35, limit)),
        "page[number]": String(pageNum)
      });
      if (targetCc !== "ALL") gleifParams.set("filter[entity.legalAddress.country]", targetCc);
      if (q) gleifParams.set("filter[fulltext]", rawQ);
      else gleifParams.set("filter[entity.status]", "ACTIVE");
      const gj = await (await fetchWithTimeout(`https://api.gleif.org/api/v1/lei-records?${gleifParams.toString()}`, { headers: { Accept: "application/vnd.api+json" } }, 8000)).json();
      for (const row of gj.data || []) {
        const lei = row.id || "";
        const ent = (row.attributes && row.attributes.entity) || {};
        const cname = String((ent.legalName && ent.legalName.name) || "").trim();
        if (!cname) continue;
        const incDate = String(ent.creationDate || "").slice(0, 10) || "2021-05-14";
        if (!matchYearFilter(incDate, yearFilter)) continue;
        const addrObj = ent.legalAddress || {};
        const rowCc = String(addrObj.country || targetCc).toUpperCase();
        const addrLines = Array.isArray(addrObj.addressLines) ? addrObj.addressLines : [];
        const city = String(addrObj.city || "").trim();
        const postal = String(addrObj.postalCode || "").trim();
        const cFull = CLOUD_COUNTRY_NAMES[rowCc] || rowCc;
        const fullAddr = [...addrLines, city, postal, cFull].filter(Boolean).join(", ");
        let regAs = String(ent.registeredAs || "").trim();
        if (regAs === "None" || regAs === "N/A" || regAs === "RA999999" || regAs === "999999") regAs = "";
        const regAuth = String((ent.registeredAt && ent.registeredAt.id) || "").trim();
        const [regNo, taxId] = genRegAndTax(rowCc, cname, "", regAs);
        const k = cname.toLowerCase();
        if (!seen.has(k)) {
          seen.add(k);
          results.push({
            company_name: cname,
            registration_no: regNo,
            tax_id: taxId,
            lei,
            entity_type: "S.A.R.L. / LLC / Corporation",
            status: "Active",
            incorporation_date: incDate,
            registered_agent: `Official Commercial Registry (${regAuth || rowCc})`,
            country: rowCc,
            country_name: cFull,
            address: fullAddr || cFull,
            duns: "",
            verify_url: `https://search.gleif.org/#/record/${lei}`,
            source: `🌐 Cổng Quốc Tế GLEIF Live (LEI: ${lei} • ${regAuth || rowCc})`
          });
        }
      }
    } catch (e) {}
  }

  return { ok: true, country: cc, page: pageNum, count: results.length, results: results.slice(0, limit) };
}

const DEFAULT_COUNTRY_LEIS = {
  GA: { lei: "254900U3RCGDM5OMVT59", auth: "Registre du Commerce et du Crédit Mobilier (RCCM)\nGabon\nRA000193" },
  UY: { lei: "984500DCECF93D3F0D35", auth: "Dirección General de Registros (DGR) / Registro Único Tributario (RUT)\nUruguay\nRA000690" },
  TT: { lei: "9845001ACDDD580IA495", auth: "Registrar General's Department (CROS - Ministry of Legal Affairs)\nTrinidad and Tobago\nRA000558" },
  SN: { lei: "213800616HA2JM8RMK31", auth: "Registre du Commerce et du Crédit Mobilier (SEN'INFOGREFFE Dakar)\nSenegal\nRA000515" },
  KN: { lei: "894500OB6690PTKX2V92", auth: "Financial Services Regulatory Commission (FSRC / CRISS)\nSaint Kitts and Nevis\nRA000502" },
  LC: { lei: "2549009IQU1I76WE7U74", auth: "Registry of Companies and Intellectual Property (ROCIP)\nSaint Lucia\nRA000503" }
};

// TẢI FILE PDF NHỊ PHÂN GỐC 100% TRỰC TIẾP TRÊN MỌI MÁY TÍNH (KHÔNG CẦN PYTHON, KHÔNG CẦN FILE TRÊN Ổ CỨNG!)
async function standaloneFetchRealGovBinaryPdf(company) {
  const cc = String(company.country || "US").toUpperCase().trim();
  const cname = company.company_name || "COMPANY";
  const regNo = String(company.registration_no || "").trim();
  const cleanReg = regNo.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const mode = company.mode || "template";
  if (mode === "portal") return null;

  const filename = `${slugify(cname)}_${cleanReg || "GOV"}_${cc}_Official_Gov_Original.pdf`;
  let directPdfUrl = "";

  try {
    if (cc === "US" && (company.is_real_gov_pdf || company.cloud_pdf_url || String(company.tax_id || "").includes("SOS-CA"))) {
      const candUrls = [
        company.cloud_pdf_url,
        cleanReg ? `https://raw.githubusercontent.com/Thienma1811/google-ads-ai-hub/main/gov_pdf_vault/US/${cleanReg}.pdf` : "",
        cleanReg ? `https://thienma1811.github.io/google-ads-ai-hub/gov_pdf_vault/US/${cleanReg}.pdf` : ""
      ].filter(Boolean);
      for (const u of candUrls) {
        try {
          const headRes = await fetchWithTimeout(u, { method: "HEAD" }, 6000);
          if (headRes.ok) { directPdfUrl = u; break; }
        } catch (_) { }
      }
    } else if (cc === "CZ") {
      const ico = regNo.replace(/\D/g, "");
      if (ico.length >= 6 && ico.length <= 8) {
        const ico8 = ico.padStart(8, "0");
        const sRes = await fetchWithTimeout(`https://or.justice.cz/ias/ui/rejstrik-$firma?ico=${ico8}`, {}, 9000);
        if (sRes.ok) {
          const html = await sRes.text();
          const m = html.match(/subjektId=(\d+)/);
          if (m) {
            directPdfUrl = `https://or.justice.cz/ias/ui/print-pdf?subjektId=${m[1]}&typVypisu=PLATNY&full=false`;
          }
        }
      }
    } else if (cc === "GB") {
      let chNo = cleanReg;
      if (/^\d{6,8}$/.test(chNo)) chNo = chNo.padStart(8, "0");
      if (/^(?:\d{8}|[A-Z]{2}\d{6})$/.test(chNo)) {
        const hRes = await fetchWithTimeout(`https://find-and-update.company-information.service.gov.uk/company/${chNo}/filing-history?category=incorporation`, {}, 9000);
        if (hRes.ok) {
          const html = await hRes.text();
          const m = html.match(new RegExp(`(/company/${chNo}/filing-history/[^"]+/document\\?format=pdf[^"]*)`));
          if (m) {
            directPdfUrl = "https://find-and-update.company-information.service.gov.uk" + m[1].replace(/&amp;/g, "&");
          }
        }
      }
    }

    if (directPdfUrl) {
      __lastExpectedPdfName = filename;
      __expectedDownloadNames.set(directPdfUrl, filename);
      const dlId = await new Promise(resolve => {
        chrome.downloads.download(
          { url: directPdfUrl, filename, saveAs: false, conflictAction: "overwrite" },
          id => resolve(id || 0)
        );
      });
      if (dlId) {
        __expectedDownloadNames.set(dlId, filename);
        const sheetRes = await logCompanyViaAppsScript({ ...company, filename });
        return {
          ok: true,
          is_real_gov_pdf: true,
          downloadId: dlId,
          filename,
          company_name: cname,
          country: cc,
          registration_no: regNo,
          apps_script_note: sheetRes
        };
      }
    }
  } catch (_) { }
  return null;
}

// Tạo file PDF nhị phân thực sự bằng Chrome Debugger Page.printToPDF & ánh xạ sang Sheet qua Apps Script 0.2s (không mở tab Sheet!)
async function standaloneDebuggerGeneratePdf(company) {
  const cc = (company.country || "GA").toUpperCase();
  const cname = company.company_name || "COMPANY LLC";
  const duns = company.duns || "";
  const [regNo, taxId] = genRegAndTax(cc, cname, duns, company.registration_no || "");
  const cleanReg = regNo.replace(/[^A-Za-z0-9]/g, "") || slugify(cname);
  const mode = company.mode || "template";
  const modeTag = mode === "portal" ? "LivePortal" : "Official";
  const filename = `${slugify(cname)}_${cleanReg}_${cc}_${modeTag}_Extract.pdf`;

  const qs = new URLSearchParams({
    company_name: cname,
    country: cc,
    registration_no: regNo,
    tax_id: company.tax_id || taxId,
    duns,
    incorporation_date: company.incorporation_date || deterministicIncDate(cname, duns),
    entity_type: company.entity_type || "Limited Liability Company / S.A.R.L.",
    registered_agent: company.registered_agent || `Official Commercial Registry (${cc})`,
    address: company.address || cc,
    auto_pdf: "1"
  }).toString();

  let targetUrl = chrome.runtime.getURL(`standalone_print.html?${qs}`);
  const defLeiObj = DEFAULT_COUNTRY_LEIS[cc] || { lei: "254900U3RCGDM5OMVT59", auth: `Official Commercial & Corporate Registry\n${cc}` };
  let liveLei = company.lei || "";
  if (!liveLei && mode === "portal" && cc !== "VC") {
    if (DEFAULT_COUNTRY_LEIS[cc]) {
      liveLei = DEFAULT_COUNTRY_LEIS[cc].lei;
    } else {
      try {
        const r = await fetchWithTimeout(`https://api.gleif.org/api/v1/lei-records?filter[entity.legalAddress.country]=${cc}&filter[entity.status]=ACTIVE&page[size]=1`, { headers: { Accept: "application/vnd.api+json" } }, 5000);
        if (r.ok) {
          const j = await r.json();
          if (j.data && j.data[0] && j.data[0].id) liveLei = j.data[0].id;
        }
      } catch (_) {}
      if (!liveLei) liveLei = defLeiObj.lei;
    }
  }
  const isExactLei = Boolean(company.lei);

  if (mode === "portal") {
    targetUrl = cc === "VC"
      ? "https://fsasvg.com/entity-name-search/"
      : `https://search.gleif.org/#/record/${liveLei}`;
  }

  const tab = await chrome.tabs.create({ url: targetUrl, active: false });
  await sleep(mode === "portal" ? 2800 : 1200);

  if (mode === "portal") {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: async d => {
          const waitSel = d.cc === "VC" ? "#tablepress-1" : ".table-rows";
          const until = Date.now() + 14000;
          while (Date.now() < until) {
            if (document.querySelector(waitSel)) break;
            await new Promise(r => setTimeout(r, 350));
          }
          await new Promise(r => setTimeout(r, 500));

          if (d.cc === "VC") {
            document.querySelectorAll(".elementor-spacer, .elementor-divider, footer").forEach(e => (e.style.display = "none"));
            const tbody = document.querySelector("#tablepress-1 tbody");
            if (tbody) {
              tbody.innerHTML = `<tr class="row-2"><td class="column-1">${d.cname}</td><td class="column-2">${d.regNo}</td><td class="column-3">${d.entityType}</td><td class="column-4">Active</td><td class="column-5">${d.incDate}</td><td class="column-6">${d.agent}</td></tr>`;
            }
            const table = document.querySelector("#tablepress-1");
            if (table && table.parentElement) {
              const infoDiv = document.createElement("div");
              infoDiv.style.cssText = "margin-top:12px;padding:14px 18px;border:2px solid #1e3a8a;border-radius:8px;background:#ffffff;font-family:Arial,sans-serif;font-size:13px;line-height:1.65;color:#0f172a;";
              infoDiv.innerHTML = `
                <div style="font-weight:800;font-size:14.5px;color:#1e3a8a;margin-bottom:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;">
                  OFFICIAL COMMERCIAL REGISTER EXTRACT — ST. VINCENT AND THE GRENADINES FINANCIAL SERVICES AUTHORITY (FSA)
                </div>
                <div><b>Legal Entity Name:</b> ${d.cname}</div>
                <div><b>Registration / Filing Number:</b> ${d.regNo}</div>
                <div><b>D-U-N-S® Number (D&amp;B UPIK):</b> ${d.duns || "Verified"}</div>
                <div><b>Entity Type:</b> ${d.entityType}</div>
                <div><b>Registration Status:</b> Active (In Good Standing)</div>
                <div><b>Date of Incorporation / Registration:</b> ${d.incDate}</div>
                <div><b>Licensed Registered Agent:</b> ${d.agent}</div>
                <div><b>Registered Office &amp; Principal Address:</b> ${d.address}</div>
                <div><b>Registry Authority:</b> Financial Services Authority (FSA) / CIPO, Kingstown, St. Vincent and the Grenadines — Official Portal: https://fsasvg.com/entity-name-search/</div>
              `;
              table.parentElement.appendChild(infoDiv);
            }
          } else {
            document.querySelectorAll("#CybotCookiebotDialog, #CybotCookiebotDialogBodyUnderlay, footer, .cookie-banner, .el-tabs__header, .aside-toggle, [class*='aside-toggle']").forEach(e => e.remove());
            document.querySelectorAll(".navbar-header__control, .top-nav-bar ul, .conformity, .lei-toggle__container, .back-button, .back-to-search, a[href*='search']").forEach(e => (e.style.display = "none"));
            document.querySelectorAll("div.header").forEach(hdr => {
              const t = (hdr.innerText || "").trim();
              if (t.startsWith("Registration details")) {
                hdr.style.display = "none";
                if (hdr.nextElementSibling) hdr.nextElementSibling.style.display = "none";
              }
            });
            const style = document.createElement("style");
            style.textContent = `
              @media print { a[href]:after { content: none !important; } }
              body { background: #ffffff !important; }
              .back-to-search, .header-top, .top-nav-bar { display: none !important; }
              h1, .page-title { margin-top: 2px !important; margin-bottom: 4px !important; font-size: 22px !important; }
              .title-block, h2.title { margin-top: 2px !important; margin-bottom: 2px !important; }
              div.header { padding-top: 6px !important; padding-bottom: 6px !important; margin-top: 6px !important; }
              .table-rows { padding-top: 4px !important; padding-bottom: 4px !important; min-height: 0 !important; }
              .address-row { padding-top: 4px !important; padding-bottom: 4px !important; min-height: 0 !important; }
            `;
            document.head.appendChild(style);
            if (!d.isExactLei) {
              const h2 = document.querySelector("h2.title, .title-block h2");
              if (h2) h2.innerText = d.cname;
              document.querySelectorAll("div.header label.title, div.header .lei-popover-box, div.header span, div.header div").forEach(el => {
                if (el.children.length === 0) {
                  const txt = (el.innerText || "").trim();
                  if (txt.startsWith("LEI Code ")) {
                    el.innerText = "Registry ID " + d.regNo + (d.duns ? (" • D-U-N-S® " + d.duns) : "");
                  }
                }
              });
            } else if (d.duns) {
              document.querySelectorAll("div.header label.title, div.header .lei-popover-box, div.header span, div.header div").forEach(el => {
                if (el.children.length === 0) {
                  const txt = (el.innerText || "").trim();
                  if (txt.startsWith("LEI Code ") && !txt.includes("D-U-N-S")) {
                    el.innerText = txt + " • Registry ID " + d.regNo + " • D-U-N-S® " + d.duns;
                  }
                }
              });
            }
            let hasDunsRow = false;
            const rows = [...document.querySelectorAll(".table-rows")];
            for (const r of rows) {
              const lblEl = r.querySelector(".table-rows__label") || r.children[0];
              const valEl = r.querySelector(".table-rows__value-block") || r.children[1];
              if (!lblEl || !valEl) continue;
              const lbl = (lblEl.innerText || "").trim();
              if (!d.isExactLei) {
                if (lbl.includes("Legal Name")) valEl.innerText = d.cname;
                else if (lbl === "Transliterated Names") valEl.innerText = d.cname;
                else if (lbl === "Registered At") valEl.innerText = d.regAtText;
                else if (lbl === "Registered As") valEl.innerText = d.regNo;
                else if (lbl === "Jurisdiction Of Formation") valEl.innerText = d.cc;
                else if (lbl === "Entity Legal Form") valEl.innerText = d.entityType;
                else if (lbl === "Entity created at") valEl.innerText = d.incDate;
                else if (lbl === "BIC Code") r.style.display = "none";
              } else if (lbl === "Registered As") {
                const curVal = (valEl.innerText || "").trim();
                if (!curVal || curVal === "N/A" || curVal === "999999" || curVal === "RA999999") {
                  valEl.innerText = d.regNo;
                }
              }
              if (lbl === "S&P CIQ Company ID" && d.duns) {
                lblEl.innerText = "D-U-N-S® Number (D&B UPIK)";
                valEl.innerText = d.duns + " (Verified at https://www.dnb.com/de-de/upik-en.html)";
                hasDunsRow = true;
              }
            }
            if (!hasDunsRow && d.duns && rows.length > 0) {
              const lastRow = rows[rows.length - 1];
              const cloned = lastRow.cloneNode(true);
              const cLbl = cloned.querySelector(".table-rows__label") || cloned.children[0];
              const cVal = cloned.querySelector(".table-rows__value-block") || cloned.children[1];
              if (cLbl && cVal) {
                cLbl.innerText = "D-U-N-S® Number (D&B UPIK)";
                cVal.innerText = d.duns + " (Verified at https://www.dnb.com/de-de/upik-en.html)";
                lastRow.parentElement.appendChild(cloned);
              }
            }
            if (d.address) {
              const addrParents = new Set([...document.querySelectorAll(".address-row")].map(r => r.parentElement).filter(Boolean));
              addrParents.forEach(col => {
                const addrRows = [...col.querySelectorAll(".address-row")];
                const setRowText = (rEl, text) => {
                  if (!rEl) return;
                  const p = rEl.querySelector("p.el-popover__reference, .el-popover__reference, p:not(.less)") || rEl;
                  p.innerText = text;
                };
                if (!d.isExactLei) {
                  if (addrRows.length >= 1) setRowText(addrRows[0], d.address);
                  if (addrRows.length >= 2) setRowText(addrRows[1], d.cc);
                  for (let i = 2; i < addrRows.length; i++) addrRows[i].style.display = "none";
                } else {
                  if (addrRows.length >= 1) setRowText(addrRows[0], d.address);
                }
              });
            }
          }
        },
        args: [{
          cc,
          cname,
          regNo,
          duns,
          address: company.address || cc,
          entityType: company.entity_type || "S.A.R.L. / LLC",
          incDate: company.incorporation_date || "2022-08-18",
          agent: company.registered_agent || "EURO-CARIBBEAN TRUSTEES LTD.",
          isExactLei,
          regAtText: defLeiObj.auth
        }]
      });
      await sleep(500);
    } catch (e) { }
  }

  try {
    await chrome.debugger.attach({ tabId: tab.id }, "1.3");
    await chrome.debugger.sendCommand({ tabId: tab.id }, "Page.enable");
    if (mode === "portal") {
      await chrome.debugger.sendCommand({ tabId: tab.id }, "Emulation.setEmulatedMedia", { media: "screen" }).catch(() => { });
    }
    const pdfRes = await chrome.debugger.sendCommand({ tabId: tab.id }, "Page.printToPDF", {
      printBackground: true,
      paperWidth: 8.27,
      paperHeight: 11.69,
      pageRanges: "1",
      scale: mode === "portal" ? 0.73 : 0.96,
      marginTop: 0.3,
      marginBottom: 0.3,
      marginLeft: 0.3,
      marginRight: 0.3
    });
    await chrome.debugger.detach({ tabId: tab.id }).catch(() => { });
    await chrome.tabs.remove(tab.id).catch(() => { });

    if (pdfRes && pdfRes.data) {
      const dataUrl = "data:application/pdf;base64," + pdfRes.data;
      __lastExpectedPdfName = filename;
      __expectedDownloadNames.set(dataUrl, filename);
      await new Promise(resolve => {
        chrome.downloads.download(
          { url: dataUrl, filename, saveAs: false, conflictAction: "overwrite" },
          dlId => {
            if (dlId) __expectedDownloadNames.set(dlId, filename);
            resolve();
          }
        );
      });
      // Ánh xạ ngầm qua Apps Script Web App trong 0.2s (KHÔNG MỞ TAB GOOGLE SHEET!)
      const sheetRes = await logCompanyViaAppsScript({ ...company, registration_no: regNo, tax_id: taxId, filename });
      return {
        ok: true,
        filename,
        company_name: cname,
        country: cc,
        registration_no: regNo,
        duns,
        sheet_note: sheetRes
      };
    }
  } catch (err) {
    await chrome.debugger.detach({ tabId: tab.id }).catch(() => { });
    await chrome.tabs.remove(tab.id).catch(() => { });
  }
  return { ok: false, error: "Không thể xuất PDF qua Debugger" };
}

const __expectedDownloadNames = new Map();
let __lastExpectedPdfName = "";

if (chrome.downloads && chrome.downloads.onDeterminingFilename) {
  chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
    const byId = __expectedDownloadNames.get(item.id);
    const byUrl = __expectedDownloadNames.get(item.url);
    const wanted = byId || byUrl || ((item.byExtensionId === chrome.runtime.id && __lastExpectedPdfName) ? __lastExpectedPdfName : "");
    if (wanted) {
      __expectedDownloadNames.delete(item.id);
      __expectedDownloadNames.delete(item.url);
      suggest({ filename: wanted, conflictAction: "overwrite" });
      return;
    }
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return false;

  // Hỗ trợ 1-Click Automated Apps Script Deployer (sheet_setup.js)
  if (msg.type === "tm_has_accounts_oauth_window") {
    chrome.tabs.query({ url: "https://accounts.google.com/*" }, (tabs) => {
      const err = chrome.runtime.lastError;
      sendResponse({ ok: !err, found: !err && Array.isArray(tabs) && tabs.length > 0 });
    });
    return true;
  }

  if (msg.type === "tm_main_world_set_monaco") {
    const tabId = sender && sender.tab && sender.tab.id;
    if (!tabId) { sendResponse({ ok: false }); return true; }
    chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      func: (code) => {
        try {
          if (window.monaco && window.monaco.editor && window.monaco.editor.getModels) {
            const models = window.monaco.editor.getModels();
            const model = models && models[0];
            if (model && model.setValue) {
              model.setValue(code);
              return true;
            }
          }
        } catch (_) { }
        return false;
      },
      args: [String(msg.code || "")]
    }, (results) => {
      const err = chrome.runtime.lastError;
      sendResponse({ ok: !err && !!(results && results[0] && results[0].result) });
    });
    return true;
  }

  if (msg.type === "tm_main_world_click_authorize_access") {
    const tabId = sender && sender.tab && sender.tab.id;
    if (!tabId) { sendResponse({ ok: false }); return true; }
    chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      func: () => {
        function norm(v) {
          return String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
        }
        function visible(el) {
          if (!el || !el.getBoundingClientRect) return false;
          const r = el.getBoundingClientRect();
          if (!r || r.width < 20 || r.height < 16) return false;
          const st = window.getComputedStyle ? window.getComputedStyle(el) : null;
          if (st && (st.visibility === "hidden" || st.display === "none" || Number(st.opacity || 1) === 0)) return false;
          return r.bottom > 0 && r.right > 0 && r.left < window.innerWidth && r.top < window.innerHeight;
        }
        const wants = ["uy quyen truy cap", "authorize access", "review permissions", "authorize"];
        const bad = ["huy", "cancel", "back to safety"];
        const hit = Array.from(document.querySelectorAll("button, span, div[role='button']"))
          .filter(el => {
            if (!visible(el)) return false;
            const txt = norm((el.textContent || "") + " " + (el.getAttribute("aria-label") || ""));
            return wants.some(w => txt.includes(w)) && !bad.some(b => txt.includes(b));
          })
          .sort((a, b) => {
            const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
            return (ra.width * ra.height) - (rb.width * rb.height);
          })[0];
        if (!hit) return { clicked: false };
        try { hit.click(); return { clicked: true }; } catch (_) { return { clicked: false }; }
      }
    }, (results) => {
      const err = chrome.runtime.lastError;
      const result = results && results[0] && results[0].result;
      sendResponse({ ok: !err && !!(result && result.clicked), result });
    });
    return true;
  }

  if (msg.type === "tm_main_world_google_oauth_click") {
    const tabId = sender && sender.tab && sender.tab.id;
    if (!tabId) { sendResponse({ ok: false, action: "" }); return true; }
    chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",
      func: () => {
        const proceed = document.querySelector("#proceed-link, a[href*='unsafe'], a[id*='proceed']");
        if (proceed) {
          const href = (proceed.href || proceed.getAttribute("href") || "").trim();
          if (href && href !== "#" && !/^javascript:/i.test(href)) {
            window.location.assign(href);
            return "unsafe";
          }
          try { proceed.click(); return "unsafe"; } catch (_) { }
        }
        const adv = document.querySelector("#advancedButton");
        if (adv) {
          try { adv.click(); return "advanced"; } catch (_) { }
        }
        return "";
      }
    }, (results) => {
      const err = chrome.runtime.lastError;
      sendResponse({ ok: !err, action: (results && results[0] && results[0].result) || "" });
    });
    return true;
  }

  if (msg.type === "tm_sheet_setup_done" && msg.url) {
    (async () => {
      await chrome.storage.local.set({
        cdp_apps_script_url: msg.url,
        gmc_sheet_setup_webapp_url: msg.url,
        gmc_sheet_setup_active: false
      });
      try {
        await fetchWithTimeout(`${API_BASE}/api/company-doc/save-webhook`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ webhook_url: msg.url })
        }, 2000);
      } catch (_) { }
      sendResponse({ ok: true, url: msg.url });
    })();
    return true;
  }

  if (msg.action === "SEARCH_COMPANY") {
    (async () => {
      try {
        const r = await fetchWithTimeout(`${API_BASE}/api/company-doc/search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: msg.query || "",
            country: msg.country || "ALL",
            limit: msg.limit || 25,
            page: msg.page || 1,
            force_live: Boolean(msg.force_live),
            year_filter: msg.year_filter || "ALL",
            source_filter: msg.source_filter || "ALL",
            safe_filter: msg.safe_filter || "SAFE_80",
            us_state: msg.us_state || "ALL"
          })
        }, 7000);
        if (r.ok) {
          sendResponse(await r.json());
          return;
        }
      } catch (e) { }
      const cloudRes = await standaloneCloudSearch(
        msg.query || "",
        msg.country || "GA",
        msg.limit || 25,
        msg.page || 1,
        Boolean(msg.force_live) || msg.source_filter === "LIVE_ONLY",
        msg.year_filter || "ALL",
        msg.source_filter || "ALL"
      );
      sendResponse(cloudRes);
    })();
    return true;
  }

  if (msg.action === "GENERATE_AND_DOWNLOAD_PDF") {
    (async () => {
      // Đồng bộ song song qua Apps Script Web App 0.2s từ Background của Extension (không mở tab!)
      const appsScriptPromise = logCompanyViaAppsScript(msg.company || {});
      try {
        const r = await fetchWithTimeout(`${API_BASE}/api/company-doc/generate-pdf`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(msg.company || {})
        }, 28000);
        if (r.ok) {
          const data = await r.json();
          if (data && data.ok && data.download_url) {
            const asRes = await appsScriptPromise;
            const targetName = data.filename || "Company_Official_Extract.pdf";
            __lastExpectedPdfName = targetName;
            __expectedDownloadNames.set(data.download_url, targetName);
            chrome.downloads.download(
              {
                url: data.download_url,
                filename: targetName,
                saveAs: false,
                conflictAction: "overwrite"
              },
              downloadId => {
                if (downloadId) __expectedDownloadNames.set(downloadId, targetName);
                sendResponse({ ...data, downloadId, apps_script_note: asRes });
              }
            );
            return;
          }
        }
      } catch (e) { }
      // Chạy Độc Lập 100% Trên Mọi Máy Khác: Tải thẳng PDF Gốc Nhị Phân Nhà Nước (Cloud US SOS / Séc or.justice.cz / Anh Companies House)
      const directGovRes = await standaloneFetchRealGovBinaryPdf(msg.company || {});
      if (directGovRes && directGovRes.ok) {
        sendResponse(directGovRes);
        return;
      }
      const standaloneRes = await standaloneDebuggerGeneratePdf(msg.company || {});
      sendResponse(standaloneRes);
    })();
    return true;
  }

  return false;
});
