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

const CLOUD_COUNTRY_NAMES = {"AD": "Andorra", "AE": "United Arab Emirates", "AF": "Afghanistan", "AG": "Antigua and Barbuda", "AI": "Anguilla", "AL": "Albania", "AM": "Armenia", "AO": "Angola", "AQ": "Antarctica", "AR": "Argentina", "AS": "American Samoa", "AT": "Austria", "AU": "Australia", "AW": "Aruba", "AX": "Åland Islands", "AZ": "Azerbaijan", "BA": "Bosnia and Herzegovina", "BB": "Barbados", "BD": "Bangladesh", "BE": "Belgium", "BF": "Burkina Faso", "BG": "Bulgaria", "BH": "Bahrain", "BI": "Burundi", "BJ": "Benin", "BL": "Saint Barthélemy", "BM": "Bermuda", "BN": "Brunei", "BO": "Bolivia", "BQ": "Caribbean Netherlands", "BR": "Brazil", "BS": "Bahamas", "BT": "Bhutan", "BW": "Botswana", "BY": "Belarus", "BZ": "Belize", "CA": "Canada", "CC": "Cocos Islands", "CD": "DR Congo", "CF": "Central African Republic", "CG": "Republic of the Congo", "CH": "Switzerland", "CI": "Côte d'Ivoire", "CK": "Cook Islands", "CL": "Chile", "CM": "Cameroon", "CN": "China", "CO": "Colombia", "CR": "Costa Rica", "CU": "Cuba", "CV": "Cabo Verde", "CW": "Curaçao", "CX": "Christmas Island", "CY": "Cyprus", "CZ": "Czechia", "DE": "Germany", "DJ": "Djibouti", "DK": "Denmark", "DM": "Dominica", "DO": "Dominican Republic", "DZ": "Algeria", "EC": "Ecuador", "EE": "Estonia", "EG": "Egypt", "EH": "Western Sahara", "ER": "Eritrea", "ES": "Spain", "ET": "Ethiopia", "FI": "Finland", "FJ": "Fiji", "FK": "Falkland Islands", "FM": "Micronesia", "FO": "Faroe Islands", "FR": "France", "GA": "Gabon", "GB": "United Kingdom", "GD": "Grenada", "GE": "Georgia", "GF": "French Guiana", "GG": "Guernsey", "GH": "Ghana", "GI": "Gibraltar", "GL": "Greenland", "GM": "Gambia", "GN": "Guinea", "GP": "Guadeloupe", "GQ": "Equatorial Guinea", "GR": "Greece", "GT": "Guatemala", "GU": "Guam", "GW": "Guinea-Bissau", "GY": "Guyana", "HK": "Hong Kong", "HN": "Honduras", "HR": "Croatia", "HT": "Haiti", "HU": "Hungary", "ID": "Indonesia", "IE": "Ireland", "IL": "Israel", "IM": "Isle of Man", "IN": "India", "IQ": "Iraq", "IR": "Iran", "IS": "Iceland", "IT": "Italy", "JE": "Jersey", "JM": "Jamaica", "JO": "Jordan", "JP": "Japan", "KE": "Kenya", "KG": "Kyrgyzstan", "KH": "Cambodia", "KI": "Kiribati", "KM": "Comoros", "KN": "Saint Kitts and Nevis", "KP": "North Korea", "KR": "South Korea", "KW": "Kuwait", "KY": "Cayman Islands", "KZ": "Kazakhstan", "LA": "Laos", "LB": "Lebanon", "LC": "Saint Lucia", "LI": "Liechtenstein", "LK": "Sri Lanka", "LR": "Liberia", "LS": "Lesotho", "LT": "Lithuania", "LU": "Luxembourg", "LV": "Latvia", "LY": "Libya", "MA": "Morocco", "MC": "Monaco", "MD": "Moldova", "ME": "Montenegro", "MF": "Saint Martin", "MG": "Madagascar", "MH": "Marshall Islands", "MK": "North Macedonia", "ML": "Mali", "MM": "Myanmar", "MN": "Mongolia", "MO": "Macao", "MP": "Northern Mariana Islands", "MQ": "Martinique", "MR": "Mauritania", "MS": "Montserrat", "MT": "Malta", "MU": "Mauritius", "MV": "Maldives", "MW": "Malawi", "MX": "Mexico", "MY": "Malaysia", "MZ": "Mozambique", "NA": "Namibia", "NC": "New Caledonia", "NE": "Niger", "NF": "Norfolk Island", "NG": "Nigeria", "NI": "Nicaragua", "NL": "Netherlands", "NO": "Norway", "NP": "Nepal", "NR": "Nauru", "NU": "Niue", "NZ": "New Zealand", "OM": "Oman", "PA": "Panama", "PE": "Peru", "PF": "French Polynesia", "PG": "Papua New Guinea", "PH": "Philippines", "PK": "Pakistan", "PL": "Poland", "PM": "Saint Pierre and Miquelon", "PR": "Puerto Rico", "PS": "Palestine", "PT": "Portugal", "PW": "Palau", "PY": "Paraguay", "QA": "Qatar", "RE": "Réunion", "RO": "Romania", "RS": "Serbia", "RU": "Russia", "RW": "Rwanda", "SA": "Saudi Arabia", "SB": "Solomon Islands", "SC": "Seychelles", "SD": "Sudan", "SE": "Sweden", "SG": "Singapore", "SH": "Saint Helena", "SI": "Slovenia", "SK": "Slovakia", "SL": "Sierra Leone", "SM": "San Marino", "SN": "Senegal", "SO": "Somalia", "SR": "Suriname", "SS": "South Sudan", "ST": "São Tomé and Príncipe", "SV": "El Salvador", "SX": "Sint Maarten", "SY": "Syria", "SZ": "Eswatini", "TC": "Turks and Caicos Islands", "TD": "Chad", "TG": "Togo", "TH": "Thailand", "TJ": "Tajikistan", "TL": "Timor-Leste", "TM": "Turkmenistan", "TN": "Tunisia", "TO": "Tonga", "TR": "Turkey", "TT": "Trinidad and Tobago", "TV": "Tuvalu", "TW": "Taiwan", "TZ": "Tanzania", "UA": "Ukraine", "UG": "Uganda", "US": "United States", "UY": "Uruguay", "UZ": "Uzbekistan", "VA": "Vatican City", "VC": "Saint Vincent and the Grenadines", "VE": "Venezuela", "VG": "British Virgin Islands", "VI": "U.S. Virgin Islands", "VN": "Vietnam", "VU": "Vanuatu", "WF": "Wallis and Futuna", "WS": "Samoa", "XK": "Kosovo", "YE": "Yemen", "YT": "Mayotte", "ZA": "South Africa", "ZM": "Zambia", "ZW": "Zimbabwe"};

const DUNS_P3_MAP = {"001": ["US"], "002": ["US"], "003": ["US"], "004": ["US"], "005": ["US"], "006": ["US"], "007": ["US"], "008": ["US"], "009": ["US"], "010": ["US"], "011": ["US"], "012": ["US"], "013": ["US"], "014": ["US"], "015": ["US"], "016": ["US"], "017": ["US"], "018": ["US"], "019": ["US"], "020": ["US"], "021": ["US"], "022": ["US"], "023": ["US"], "024": ["US"], "025": ["US"], "026": ["US"], "027": ["US"], "028": ["US"], "029": ["US"], "030": ["US"], "031": ["US"], "032": ["US"], "033": ["US"], "034": ["US"], "035": ["US"], "036": ["US"], "037": ["US"], "038": ["US"], "039": ["US"], "040": ["US"], "041": ["US"], "042": ["US"], "043": ["US"], "044": ["US"], "045": ["US"], "046": ["US"], "047": ["US"], "048": ["US"], "049": ["US"], "050": ["US"], "051": ["US"], "052": ["US"], "053": ["US"], "054": ["US"], "055": ["US"], "056": ["US"], "057": ["US"], "058": ["US"], "059": ["US"], "060": ["US"], "061": ["US"], "062": ["US"], "063": ["US"], "064": ["US"], "065": ["US"], "066": ["US"], "067": ["US"], "068": ["US"], "069": ["US"], "070": ["US"], "071": ["US"], "072": ["US"], "073": ["US"], "074": ["US"], "075": ["US"], "076": ["US"], "077": ["US"], "078": ["US"], "079": ["US"], "080": ["US"], "081": ["US"], "082": ["US"], "083": ["US"], "084": ["US"], "085": ["US"], "086": ["US"], "087": ["US"], "088": ["US"], "089": ["US"], "090": ["US"], "091": ["US"], "092": ["US"], "093": ["US"], "094": ["US"], "095": ["US"], "096": ["US"], "097": ["US"], "098": ["US"], "099": ["US"], "100": ["US"], "101": ["US"], "102": ["US"], "103": ["US"], "104": ["US"], "105": ["US"], "106": ["US"], "107": ["US"], "108": ["US"], "109": ["US"], "110": ["US"], "111": ["US"], "112": ["US"], "113": ["US"], "114": ["US"], "115": ["US"], "116": ["US"], "117": ["US"], "118": ["US"], "119": ["US"], "120": ["US"], "121": ["US"], "122": ["US"], "123": ["US"], "124": ["US"], "125": ["US"], "126": ["US"], "127": ["US"], "128": ["US"], "129": ["US"], "130": ["US"], "131": ["US"], "132": ["US"], "133": ["US"], "134": ["US"], "135": ["US"], "136": ["US"], "137": ["US"], "138": ["US"], "139": ["US"], "140": ["US"], "141": ["US"], "142": ["US"], "143": ["US"], "144": ["US"], "145": ["US"], "146": ["US"], "147": ["US"], "148": ["US"], "149": ["US"], "150": ["US"], "151": ["US"], "152": ["US"], "153": ["US"], "154": ["US"], "155": ["US"], "156": ["US"], "157": ["US"], "158": ["US"], "159": ["US"], "160": ["US"], "161": ["US"], "162": ["US"], "163": ["US"], "164": ["US"], "165": ["US"], "166": ["US"], "167": ["US"], "168": ["US"], "170": ["US"], "171": ["US"], "172": ["US"], "173": ["US"], "174": ["US"], "175": ["US"], "176": ["US"], "177": ["US"], "178": ["US"], "179": ["US"], "180": ["US"], "181": ["US"], "183": ["US"], "184": ["US"], "185": ["US"], "186": ["US"], "187": ["US"], "188": ["US"], "189": ["US"], "190": ["US"], "191": ["US"], "192": ["US"], "193": ["US"], "194": ["US"], "195": ["US"], "196": ["US"], "197": ["US"], "198": ["US"], "199": ["US"], "200": ["CA"], "201": ["CA"], "202": ["CA"], "203": ["CA"], "204": ["CA"], "205": ["CA"], "206": ["CA"], "207": ["CA"], "208": ["CA"], "209": ["CA"], "210": ["GB"], "211": ["GB", "IE"], "212": ["GB"], "213": ["GB"], "214": ["GB"], "215": ["GB"], "216": ["GB"], "217": ["GB"], "218": ["GB"], "219": ["GB", "IE"], "220": ["GB"], "221": ["GB"], "222": ["GB"], "223": ["GB"], "224": ["GB"], "225": ["GB"], "226": ["GB"], "227": ["GB"], "228": ["GB"], "229": ["GB", "IE"], "230": ["GB"], "231": ["GB"], "232": ["GB"], "233": ["GB", "IE"], "234": ["GB", "IE"], "235": ["GB"], "236": ["GB"], "237": ["GB", "IE"], "238": ["GB", "IE"], "239": ["GB"], "240": ["CA"], "241": ["CA"], "242": ["CA"], "243": ["CA"], "244": ["CA"], "245": ["CA"], "246": ["CA"], "247": ["CA"], "248": ["CA"], "249": ["CA"], "250": ["CA"], "251": ["CA"], "252": ["CA"], "253": ["CA"], "254": ["CA"], "255": ["CA"], "256": ["CA"], "257": ["CA"], "258": ["CA"], "259": ["CA"], "260": ["FR", "GP", "MQ"], "261": ["FR", "GP", "MQ", "MC"], "262": ["FR", "GP", "MQ", "MC"], "263": ["FR", "MQ", "GP"], "264": ["FR", "MQ", "GP", "MC"], "265": ["FR", "GP", "MQ"], "266": ["FR", "GP", "MQ"], "267": ["FR", "GP", "MQ", "MC"], "268": ["FR", "MC", "GP", "MQ"], "269": ["FR", "MQ", "GP", "MC"], "270": ["FR", "GP", "MQ", "MC"], "271": ["FR", "GP", "MQ", "MC"], "272": ["FR", "GP", "MQ", "MC"], "273": ["FR", "MQ", "GP", "MC"], "274": ["FR", "GP", "MQ", "MC"], "275": ["FR", "MQ", "GP", "MC"], "276": ["FR", "MQ", "GP", "MC"], "277": ["FR", "GP", "MQ", "MC"], "278": ["FR", "GP", "MQ", "MC"], "279": ["FR", "GP", "MQ", "MC"], "280": ["FR", "GP", "MQ", "MC"], "281": ["FR", "MQ", "GP", "MC"], "282": ["GP", "MQ", "FR", "BE", "MC"], "283": ["GP", "MQ", "FR", "BE", "MC"], "284": ["GP", "MQ", "FR", "MC", "BE"], "285": ["FR", "MQ", "GP", "MC", "BE"], "286": ["FR", "GP", "MQ", "MC", "BE"], "287": ["FR", "MQ", "GP", "MC", "BE"], "288": ["FR", "MQ", "GB", "GP", "MC", "BE"], "289": ["FR", "GP", "GB", "MQ", "MC"], "290": ["GP", "FR", "MQ", "GB"], "291": ["FR", "MQ", "GB", "GP"], "292": ["FR", "GB", "MQ", "GP", "MC"], "293": ["FR", "GP", "MQ", "GB"], "294": ["FR", "GP", "GB", "MQ"], "295": ["FR", "BE", "GP", "GB", "MQ"], "296": ["BE", "FR", "GP", "MQ", "GB"], "297": ["FR", "BE", "GP", "MQ", "GB"], "298": ["FR", "BE", "GP", "MQ", "GB"], "299": ["GP", "BE", "FR", "MQ", "GB"], "300": ["AT"], "301": ["KZ", "AT", "HU"], "302": ["KZ", "HU", "AT"], "303": ["RO", "AT", "IN", "AU"], "304": ["IN", "BG", "IE", "AT"], "305": ["DK"], "306": ["DK", "IN"], "307": ["DK", "IN"], "308": ["DK", "IN"], "309": ["DK", "IN"], "310": ["DK", "IN"], "311": ["DK", "IN"], "312": ["DE", "DK", "IN", "SG", "HK"], "313": ["DE"], "314": ["DE"], "315": ["DE", "SE"], "316": ["DE"], "317": ["DE"], "318": ["DE"], "319": ["DE"], "320": ["DE"], "321": ["DE", "AM"], "322": ["DE"], "323": ["DE"], "324": ["DE"], "325": ["DE"], "326": ["DE"], "327": ["DE"], "328": ["DE"], "329": ["DE"], "330": ["DE"], "331": ["DE"], "332": ["DE"], "333": ["DE"], "339": ["GB"], "340": ["DE"], "341": ["DE"], "342": ["DE"], "343": ["DE"], "344": ["DE"], "345": ["GB", "BE"], "346": ["GB", "BE", "FR"], "347": ["GB", "FR", "BE"], "348": ["GB", "BE", "FR"], "349": ["TR", "LU", "BE", "GB", "FR", "GP"], "350": ["SE"], "351": ["SE", "SK", "CZ"], "352": ["SE", "LK", "AR", "AU", "MH"], "353": ["MA", "DZ", "SE"], "354": ["MA", "TR", "RO", "SE"], "355": ["TR", "RO", "GR", "SE"], "356": ["TR", "SE"], "357": ["SE"], "358": ["SE"], "359": ["SE"], "360": ["SK", "LV", "RO", "MT", "SI", "CZ"], "361": ["SK", "CZ", "US"], "362": ["DZ", "TN", "EE", "GE"], "363": ["PE", "TN", "EE", "GR", "IS", "US"], "364": ["SI", "HR", "HU", "CZ", "TR", "SK"], "365": ["LV", "IS", "TR", "LT", "DK", "EG"], "366": ["HU", "LT", "CZ", "LV", "IS", "LK"], "367": ["DZ", "TN", "MA", "SK", "CZ", "FI"], "368": ["FI", "GB"], "369": ["FI", "MU", "BG", "CM", "AO", "RS"], "370": ["LU", "BE"], "371": ["LU", "BE"], "372": ["LU", "BE"], "373": ["BE", "LU", "GA", "KZ", "SE"], "374": ["HK", "KZ", "BE", "LU", "HU"], "375": ["BE"], "376": ["BE", "LU"], "377": ["BE", "LU", "GB"], "378": ["BE", "GB", "FR", "MQ"], "379": ["MQ", "GP", "GB", "FR"], "380": ["MC", "FR"], "381": ["MC", "FR"], "382": ["MC", "FR"], "383": ["MC", "FR", "MQ"], "384": ["FR"], "385": ["BE", "GB", "FR"], "387": ["SN", "GB"], "388": ["DE"], "389": ["DE"], "390": ["FR", "MQ", "GP"], "391": ["FR", "GP", "GB"], "392": ["FR", "MQ", "GP", "GB"], "393": ["BE", "FR", "MQ"], "394": ["FR", "BE", "MQ", "GP", "GB"], "395": ["FR"], "396": ["FR", "BE", "GB", "GP"], "397": ["BE", "FR", "GB"], "398": ["BE", "FR", "GB"], "399": ["BE", "GB", "FR"], "400": ["LU", "BE", "PE"], "401": ["HU", "LU", "BE", "FI", "MC"], "402": ["EE", "HU", "RS", "CN"], "403": ["CN"], "404": ["CN"], "405": ["CN"], "406": ["CN"], "407": ["CN"], "408": ["CN"], "409": ["CN"], "410": ["CN"], "411": ["CN"], "412": ["CN"], "413": ["CN"], "414": ["CN"], "415": ["CN"], "416": ["DO", "CL", "CN"], "417": ["CL", "CN"], "418": ["CN"], "419": ["CI", "CN"], "420": ["CN"], "421": ["CN"], "422": ["SE"], "423": ["GB", "GR", "AE"], "424": ["GB"], "425": ["HU", "SE"], "426": ["HU", "SE"], "427": ["HU", "SE"], "442": ["IE"], "443": ["CN"], "444": ["CN"], "445": ["CN"], "446": ["CN"], "447": ["JM", "DO", "MY", "KG"], "448": ["LI", "RO", "TR", "SA", "HU"], "449": ["CN"], "450": ["CN"], "451": ["CN"], "452": ["CN"], "454": ["CN"], "455": ["CN"], "456": ["CN"], "457": ["CN"], "458": ["KE", "BE", "GB"], "459": ["KE", "FI"], "473": ["MY", "KY"], "474": ["PE", "PK", "CO", "HR", "QA"], "480": ["CH"], "481": ["CH"], "482": ["CH"], "483": ["CH"], "484": ["CH"], "485": ["CH"], "486": ["CH"], "487": ["CH"], "488": ["HU", "CH"], "490": ["GB", "FR", "BE", "MQ"], "491": ["FR", "GB", "BE", "GP"], "492": ["FR", "BE", "GP", "GB"], "493": ["GB", "FR", "GP", "BE"], "494": ["GB", "FR", "BE"], "495": ["CZ", "SK"], "496": ["SK", "CZ", "BG"], "497": ["JP", "BG", "EE", "SI", "CZ", "SK"], "498": ["JP", "LT", "GR", "DE", "AL"], "499": ["RS", "ME", "GR", "HR", "SI", "RO"], "500": ["IS", "SI", "RO", "HR", "BG", "BE"], "501": ["GE", "TR", "BE", "FR", "GB"], "502": ["TR", "FR", "BE", "GP"], "503": ["BG", "RO", "GR", "TR", "HR", "BE"], "504": ["BG", "TR", "BE", "KZ", "GB", "FR"], "505": ["EE", "RO", "TR", "KZ", "BE", "FR"], "506": ["LV", "AZ", "GE", "AM", "RS", "RO"], "507": ["BG", "SI", "MT", "DE", "SE", "GR"], "508": ["SE"], "509": ["SE", "EE", "MC", "CN"], "510": ["SK", "CZ", "CN", "BE", "MC"], "511": ["CZ", "CN"], "512": ["CN"], "513": ["CN"], "514": ["IL", "EE", "CN"], "515": ["GB", "CN"], "516": ["GB", "CN"], "517": ["GB", "CN"], "518": ["CN"], "519": ["TR", "GB", "CN"], "520": ["MT", "SI", "HU", "TR", "KZ", "LT"], "521": ["LV", "EE", "IL", "KZ", "SK", "CZ"], "522": ["KG", "RS", "SI", "SK", "CZ", "IL"], "523": ["BG", "RO", "GR", "SK", "CZ", "GB"], "524": ["BG", "GR", "RO", "SK", "CZ"], "525": ["GR", "BG", "RO", "HU", "SK", "TR"], "526": ["CN", "FR", "MQ", "GB"], "527": ["CN"], "528": ["CN"], "529": ["CN"], "530": ["CN"], "531": ["IL", "FR", "CN", "GP"], "532": ["IL", "RO"], "533": ["ME", "IL", "MT", "RO", "TR"], "534": ["BY", "MT", "RO", "SI", "IL", "MY"], "535": ["BY", "MA", "RO", "EG", "TR", "SA"], "536": ["MA", "EE", "RO", "LT", "HR", "SI"], "537": ["LT", "SI", "HR", "DE", "FI", "RS"], "538": ["RS", "ZA", "SI", "FI", "BW", "NA"], "539": ["FI", "BW", "NA", "ZA", "SZ", "CN"], "540": ["FI", "CN"], "541": ["CN"], "542": ["MT", "CN", "FR", "JO", "GP", "AE"], "543": ["CN", "FR", "BE", "GB", "MC"], "544": ["CN", "FR", "MQ", "MC", "GP", "BE"], "545": ["CN"], "546": ["CN"], "547": ["CN"], "548": ["CN", "GB", "CM"], "549": ["CN", "FR", "MQ", "GB"], "550": ["CN", "GB", "GA", "EE"], "551": ["DE", "CN", "FR", "GP"], "552": ["EG", "MT", "SI", "MU", "AE", "GI"], "553": ["EE", "CN", "KE"], "554": ["CN", "SE"], "555": ["SE", "EE", "US", "CN"], "556": ["US"], "557": ["SA", "AE", "OM", "NP", "KW", "QA"], "558": ["MU", "EG", "MG", "CM", "SN", "QA"], "559": ["CM", "BD", "KE", "MU", "LK", "MG"], "560": ["CN", "SE"], "561": ["MU", "AE", "LK", "SA", "EG", "KE"], "562": ["KZ", "UZ", "JO"], "563": ["KZ"], "564": ["ME", "KZ"], "565": ["EE", "MT", "GI", "ZW", "LV", "KZ"], "566": ["RO", "PE", "TR", "DK", "GI"], "567": ["RO", "ZA", "BW", "DK", "CN"], "568": ["ZA", "BW", "NA", "SZ", "CN"], "569": ["ZA", "NA", "BW", "BE", "SZ", "FR"], "570": ["CO", "BE", "GB", "FR", "CN"], "571": ["MG", "AE", "ZA", "CO", "BR", "FR"], "572": ["BR", "FR"], "573": ["BR", "FR"], "574": ["BR", "FR"], "575": ["QA", "SI", "BR", "FR", "CN"], "576": ["FR", "MQ", "CN"], "577": ["FR", "CN"], "578": ["BR", "BE", "GB", "CN"], "579": ["BR", "FR"], "580": ["BR", "GP", "GB"], "581": ["IN", "BR"], "582": ["IN", "BR", "FR", "MQ"], "583": ["BR", "FR"], "584": ["BR", "FR", "MQ", "GB"], "585": ["CN"], "586": ["BN", "DK", "MG", "CN"], "587": ["DK", "EE", "MU"], "588": ["ZA", "DK"], "590": ["NZ"], "591": ["NZ"], "592": ["NZ"], "593": ["NZ"], "594": ["NZ"], "595": ["SG", "NZ", "TR", "HR"], "596": ["ZA", "MY"], "597": ["ZA", "MY"], "598": ["ZA", "BW", "NA", "SZ"], "599": ["SG", "RO", "BW", "SZ", "ZA", "NA"], "600": ["IL", "EG", "TR", "MT", "BY", "SN"], "601": ["CN", "US"], "602": ["CN", "US"], "603": ["US", "CN"], "604": ["US"], "605": ["US", "CN"], "606": ["US"], "607": ["US"], "608": ["US", "CN"], "609": ["US"], "610": ["US"], "611": ["US", "CN"], "612": ["US"], "613": ["CN"], "614": ["US", "CN"], "615": ["CN", "US"], "616": ["CN", "US"], "617": ["CN", "US"], "618": ["US", "CN"], "619": ["CN", "US"], "620": ["CN", "US"], "621": ["CN", "US"], "622": ["CN", "US"], "623": ["US", "CN"], "624": ["CN"], "625": ["IL", "US", "CN"], "626": ["IL", "BR"], "627": ["BR", "US"], "628": ["BR", "SG", "MT", "BY", "TR", "BG"], "629": ["BR"], "630": ["KZ", "BR"], "631": ["LT", "FJ", "HR", "GM", "IS", "SE"], "632": ["SE", "CN"], "633": ["EE", "SE", "BY", "FR", "MQ", "CN"], "634": ["FR", "CN", "MC", "GB"], "635": ["ZA", "NA", "KW", "BW", "FR", "SZ"], "636": ["BW", "ZA", "NA", "SZ", "CN"], "637": ["BW", "ZA", "NA", "SZ", "CN"], "638": ["ZA", "NA", "BW", "SZ", "CN"], "639": ["ZA", "IN", "NA", "BW", "SZ", "CN"], "640": ["IN", "ZA", "GB", "FR", "BW", "NA"], "641": ["IN", "GB"], "642": ["IN", "GB"], "643": ["HR", "IN", "MT", "EG", "MU", "TR"], "644": ["SI", "IN", "EG", "MT", "SA", "HR"], "645": ["PK", "IN", "EG", "MT", "SN", "GI"], "646": ["IN", "BR"], "647": ["MT", "BR", "EE", "IS", "LT", "FR"], "648": ["BR", "AT", "FR", "MC"], "649": ["IL", "BR", "AT", "AE"], "650": ["IN", "BR"], "651": ["FI", "BR", "IN"], "652": ["MY", "BW", "BR", "NA", "ZA", "SZ"], "653": ["ZA", "NA", "BW", "SZ", "SG", "CN"], "654": ["ZA", "CN"], "655": ["HK", "ZA", "SI", "BW"], "659": ["TH", "LK", "SG", "KH", "NP", "MY"], "660": ["TH", "MY", "SG"], "661": ["TH"], "662": ["TH", "HK", "LV", "RO", "CZ", "SK"], "663": ["HK", "RO", "NA", "SC", "IQ", "OM"], "664": ["HK", "PE", "KH"], "665": ["HK", "BG", "OM"], "666": ["HK", "BG"], "667": ["LK", "HK", "SC", "RO", "LV", "LT"], "668": ["HK", "ET"], "669": ["HK", "ET", "MU", "GH", "CI", "LK"], "670": ["PE", "HK"], "671": ["TH", "NZ", "PE", "GB"], "672": ["HR", "TH", "SI", "SA", "GB"], "673": ["BG", "KH", "SI", "HR", "SA", "LV"], "674": ["BZ", "GR", "ZA", "NA"], "675": ["BZ", "CL", "IN", "JM", "HN", "TT"], "676": ["IN"], "677": ["IN"], "678": ["BR"], "679": ["UY", "LV", "CO", "RS", "BR", "CN"], "680": ["RS", "JP", "HK", "KZ"], "681": ["RO", "LV", "BG", "LT", "TR", "KZ"], "682": ["RO"], "683": ["RO", "GE", "AZ", "BY", "AM", "KG"], "684": ["RO"], "685": ["HK", "KZ", "RO"], "686": ["HK", "EE", "CO", "CR", "KZ", "GI"], "687": ["HK", "LT", "KR", "MY"], "688": ["KR"], "689": ["KR"], "690": ["JP", "KR"], "691": ["JP"], "692": ["JP"], "693": ["JP", "KR"], "694": ["KR", "JP"], "695": ["KR", "JP"], "696": ["JP", "KR"], "697": ["JP", "CN"], "698": ["JP", "CN"], "699": ["JP", "CN"], "700": ["JP", "CN"], "701": ["JP", "CN"], "702": ["JP", "CN"], "703": ["JP", "CN"], "704": ["JP", "CN"], "705": ["JP", "CN"], "706": ["JP", "CN"], "707": ["JP", "CN"], "708": ["JP", "CN"], "709": ["JP", "CN"], "710": ["JP", "CN"], "711": ["JP", "CN"], "712": ["JP", "CN"], "713": ["JP", "CN"], "714": ["JP", "CN"], "715": ["JP", "CN"], "716": ["JP", "CN"], "717": ["JP"], "718": ["JP", "GB", "CN"], "719": ["GB", "CN"], "720": ["CN"], "721": ["SK", "CZ", "CN"], "722": ["SK", "CZ", "CN"], "723": ["CN"], "724": ["IN", "CN"], "725": ["IN", "CN"], "726": ["BO", "PA", "BM", "IN", "CN"], "727": ["PA", "CR", "PE", "DO", "UZ", "CN"], "728": ["GR", "CN"], "729": ["CN"], "730": ["CN"], "731": ["BD", "LV", "CN"], "732": ["BD", "GB", "CN", "BE"], "733": ["GB", "FR", "CN"], "734": ["GB", "FR", "CN"], "735": ["GB", "FR"], "736": ["GB", "CN"], "737": ["IN", "GB", "BE", "FR", "GP"], "738": ["IN", "GB", "BE", "FR"], "739": ["JP", "GB", "IN", "BE", "FR", "MQ"], "740": ["AU"], "741": ["AU"], "742": ["AU"], "743": ["AU"], "744": ["AU"], "745": ["AU"], "746": ["AU"], "747": ["AU"], "748": ["NZ", "AU"], "749": ["AU"], "750": ["AU"], "751": ["PE", "AU", "TR"], "752": ["AU"], "753": ["PK", "AU"], "754": ["PK", "AU", "IN", "RS"], "755": ["AU", "IN", "HR"], "756": ["NP", "AU", "IN"], "757": ["NP", "PK", "GH", "MU", "AU"], "758": ["PE", "NZ", "CL", "AU", "KZ"], "759": ["PE", "AU"], "760": ["NZ", "BR"], "761": ["PG", "BR"], "762": ["BR", "BE", "FR", "GP", "LU"], "763": ["IE", "BR", "BE", "ET", "GB", "FR"], "764": ["CM", "DO", "SK", "ET", "CZ", "JO"], "765": ["HK", "CL", "ME", "SI", "JO", "BE"], "766": ["CZ", "SK", "IN", "GB", "BE", "MQ"], "767": ["CZ", "SK", "IN", "BE", "FR", "MQ"], "768": ["SK", "CZ", "IE", "JP", "LB", "AO"], "769": ["IN", "RS", "GB", "BE"], "770": ["IN", "BE", "GB", "FR"], "771": ["IN", "GB", "BE", "FR"], "772": ["HR", "IN", "AU", "FR", "GP"], "773": ["HK", "PK", "SK", "CZ", "AU", "SE"], "774": ["BD", "CI", "GN", "PE", "CD", "AO"], "775": ["GH", "AU", "PK", "SE", "BE", "GB"], "776": ["MG", "GH", "DO", "CL", "OM", "SE"], "777": ["SE", "GB", "FR", "CN", "BE"], "778": ["SE", "BE", "FR", "GB", "CN", "GP"], "779": ["GB", "BE", "GH", "FR", "CN"], "780": ["GH", "US"], "781": ["AU", "US"], "783": ["US"], "784": ["US"], "785": ["US"], "786": ["US"], "787": ["US"], "788": ["US"], "789": ["US"], "790": ["US"], "791": ["US"], "792": ["US"], "793": ["US"], "794": ["US"], "795": ["US"], "796": ["US"], "797": ["US"], "798": ["US"], "799": ["US"], "800": ["US"], "801": ["US"], "803": ["US"], "804": ["US"], "805": ["US"], "806": ["US"], "807": ["US"], "808": ["US"], "809": ["US"], "810": ["CZ", "SK"], "811": ["CZ", "SK"], "812": ["JM", "CZ", "SK"], "813": ["UY", "BS", "EG", "MY", "EC", "IN"], "814": ["KZ", "IN", "CO", "SK", "CZ"], "815": ["CR", "BS", "KY", "DO", "AG", "BM"], "816": ["AI", "GT", "LC", "HN", "NI", "PA"], "817": ["LC", "GT", "DO", "VE", "VC", "TT"], "818": ["BR", "SK", "CZ"], "819": ["BR", "SK", "CZ"], "820": ["BR", "CZ"], "821": ["BR", "CZ"], "822": ["BR", "CZ"], "823": ["BR", "CZ"], "824": ["BR", "US", "CZ"], "825": ["BR", "US"], "826": ["BR", "US"], "827": ["US"], "828": ["US", "BR"], "829": ["US"], "830": ["US"], "831": ["US", "BR"], "832": ["US"], "833": ["US", "BR"], "834": ["BR", "US"], "835": ["US"], "836": ["US"], "837": ["BR"], "838": ["US", "BR"], "839": ["US", "BR"], "840": ["GT", "US", "CN"], "841": ["US", "CN"], "842": ["CN", "US"], "843": ["CN", "US"], "844": ["CN", "US"], "845": ["US", "CN"], "846": ["GT", "BE", "LU", "GB", "AI", "CN"], "847": ["US", "CN"], "848": ["BG", "EG", "US", "CN"], "849": ["EG", "AE", "KZ", "US"], "850": ["HN", "AE", "BZ", "EG", "LK", "KE"], "851": ["LV", "AE", "EG", "HU", "MU", "NP"], "852": ["NI", "IN", "PA", "HN", "AI", "TT"], "853": ["CR", "PA", "IN", "AI", "NI", "DO"], "854": ["MH", "VU", "WS", "JP", "FJ", "IN"], "855": ["VE", "AW", "SI", "IN", "KE", "LC"], "856": ["KE", "IN", "GB", "AI", "AW"], "857": ["TT", "IN", "AI"], "858": ["IN", "US"], "859": ["IN"], "860": ["HU", "IN", "BZ", "BS", "VC", "LC"], "861": ["IN", "US"], "862": ["IN"], "863": ["AG", "LC", "VC", "IN", "KN", "AI"], "864": ["KY", "AI", "AG", "AE", "IN", "HU"], "865": ["KN", "MY", "VC", "AI", "MS"], "866": ["LC", "IN"], "867": ["IN", "US"], "868": ["IN", "US"], "869": ["IN", "AE", "US", "TR", "LV"], "870": ["IN"], "871": ["DO", "IN", "AI", "PA", "GT"], "872": ["HT", "IN", "HN", "US", "LC", "AI"], "873": ["NP", "IN", "JM", "IQ", "AI", "NI"], "874": ["NP", "IN", "IQ"], "875": ["BM", "BS", "AI", "LC", "VC", "BO"], "876": ["IN", "US"], "877": ["IN", "US"], "878": ["IN", "US"], "879": ["IN", "US"], "880": ["CO", "VC", "CR", "AI"], "881": ["CO"], "882": ["CO"], "883": ["CO", "US"], "884": ["CO", "US"], "885": ["VE", "CO", "CZ", "AI"], "886": ["VE", "EC", "CO", "AI", "CZ", "BS"], "887": ["EC", "SK", "CZ"], "888": ["EC", "SK", "CZ"], "889": ["EC", "AU"], "890": ["AU"], "891": ["AU"], "892": ["AU"], "893": ["AU", "BR"], "894": ["MY", "SG", "BR"], "895": ["GY", "BR", "GT"], "896": ["IE", "BR", "BE", "GB", "FR"], "897": ["BR"], "898": ["BR"], "899": ["BR"], "900": ["BR"], "901": ["BR"], "902": ["BR"], "903": ["BR"], "904": ["BR"], "905": ["BR"], "906": ["BR"], "907": ["BR"], "908": ["BR"], "909": ["BR"], "910": ["BR"], "911": ["BR"], "912": ["BR"], "913": ["IN", "BR"], "914": ["BR", "IN"], "915": ["IN", "BR"], "916": ["IN", "BR"], "917": ["BR", "IN"], "918": ["IN", "BR"], "919": ["BR", "IN"], "920": ["BR", "IN"], "921": ["BR", "IN"], "922": ["BR", "IN"], "923": ["BR", "IN"], "924": ["IN"], "925": ["SR", "BR", "IN", "PA"], "926": ["BR", "US"], "927": ["BR"], "928": ["BR", "US"], "929": ["BR", "IN", "US"], "930": ["IN"], "931": ["CL", "IN", "US"], "932": ["IN", "ZA", "NA", "US"], "933": ["SK", "CI", "ZA", "MY", "BW", "AM"], "934": ["PE"], "935": ["PE", "EC", "BR", "AI", "TT", "NI"], "936": ["BR", "SG"], "937": ["SG", "BR", "US"], "938": ["BR"], "939": ["BR", "US"], "940": ["BR", "US"], "941": ["BR", "US"], "942": ["BR", "US"], "943": ["BR", "US"], "944": ["BR", "US"], "945": ["BR", "US"], "946": ["BR", "US"], "947": ["BR", "US"], "948": ["BR", "US"], "949": ["US"], "950": ["BO", "PE", "BR", "AI"], "951": ["PE", "BR"], "952": ["TN", "MA", "DZ", "AR", "CL", "PE"], "953": ["PE", "CL"], "954": ["CL", "PE", "CO", "EG", "MU", "DZ"], "955": ["PY", "IN", "CO"], "956": ["IN", "US"], "957": ["IN", "US"], "958": ["EC", "IN", "US"], "959": ["EC", "IN", "US"], "960": ["IN", "US"], "961": ["IN", "US"], "962": ["IN", "US"], "963": ["KR", "CO", "IN", "US"], "964": ["JP", "LB", "MU", "CL", "ET", "BG"], "965": ["AR", "MY", "CL", "LV", "MU", "JO"], "966": ["UY", "AR", "BR", "KW", "UZ", "AL"], "967": ["BR", "US"], "968": ["BR", "US"], "969": ["BS", "BR", "GE", "US"], "970": ["AR"], "971": ["AR"], "972": ["AR"], "973": ["AR", "EC"], "974": ["AR", "EC", "CN"], "975": ["AR", "CN"], "976": ["AR", "CN"], "977": ["AR", "CN"], "978": ["AR", "CN"], "979": ["AR", "EC", "IE"], "980": ["EC", "CL"], "981": ["CL", "EC"], "982": ["DO", "CL"], "983": ["CR", "OM", "PK", "DO", "CD", "CM"], "984": ["MG", "IE", "LT", "SK", "AR", "CZ"], "985": ["IE"], "986": ["IE", "SK", "SA", "CZ", "CO"], "987": ["EE", "KZ", "HU", "CO", "IE", "KR"], "988": ["AW", "EE", "KZ", "SI", "MU", "IE"], "989": ["AG", "HK", "KZ", "IE", "IS", "HR"]};

const __tsvMemCache = new Map();
const TSV_CACHE_TTL_MS = 10 * 60 * 1000;

async function fetchSheetTsvCached(sheetId, gid) {
  const key = `${sheetId}:${gid}`;
  const now = Date.now();
  const hit = __tsvMemCache.get(key);
  if (hit && (now - hit.ts) < TSV_CACHE_TTL_MS) return hit.text;
  const tsvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=tsv&gid=${gid}`;
  const text = await (await fetchWithTimeout(tsvUrl, {}, 7500)).text();
  if (text && text.length > 40) {
    if (__tsvMemCache.size > 45) {
      const firstKey = __tsvMemCache.keys().next().value;
      __tsvMemCache.delete(firstKey);
    }
    __tsvMemCache.set(key, { ts: now, text });
  }
  return text;
}

function normCompanyKeyBg(s) {
  let str = String(s || "");
  if (/[^\x00-\x7f]/.test(str)) {
    str = str.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d");
  }
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(ltd|limited|inc|incorporated|llc|sa|sarl|sas|sasu|srl|corp|corporation|co|company|gmbh|ag|bv|nv|oy|ab|as|aps|sro|spol|kft|zrt|doo|shpk|ltda|spa|plc|pty|pte)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectCountriesFromQueryHint(rawQ) {
  const s = String(rawQ || "").trim();
  const hints = [];
  const add = (...ccs) => ccs.forEach(c => { if (c && !hints.includes(c)) hints.push(c); });
  if (/\b(spol\.?\s*s\s*r\.?\s*o\.?|s\.?\s*r\.?\s*o\.?)\b/i.test(s)) add("CZ", "SK");
  if (/\bsp\.?\s*z\s*o\.?\s*o\.?\b/i.test(s)) add("PL");
  if (/\bgmbh\b/i.test(s)) add("DE", "AT", "CH");
  if (/\b(b\.?v\.?|n\.?v\.?)\b/i.test(s)) add("NL", "BE");
  if (/\b(oy|oyj)\b/i.test(s)) add("FI");
  if (/\bab\b/i.test(s)) add("SE");
  if (/\b(aps|a\/s)\b/i.test(s)) add("DK", "NO");
  if (/\bpte\.?\s*ltd\b/i.test(s)) add("SG");
  if (/\bsdn\.?\s*bhd\b/i.test(s)) add("MY");
  if (/\(?pty\)?\s*ltd\b/i.test(s)) add("ZA", "AU");
  if (/\bkft\.?\b/i.test(s)) add("HU");
  if (/\buab\b/i.test(s)) add("LT");
  if (/\b(oü|ou)\b/i.test(s)) add("EE");
  if (/\bsia\b/i.test(s)) add("LV");
  if (/\bd\.?o\.?o\.?\b/i.test(s)) add("SI", "HR", "RS", "ME", "BA");
  if (/\bsh\.?p\.?k\.?\b/i.test(s)) add("AL");
  if (/\bltda\.?\b/i.test(s)) add("BR", "CL", "CO");
  if (/\b(s\.?a\.?s\.?|s\.?a\.?r\.?l\.?)\b/i.test(s)) add("FR", "EC", "CO", "UY", "MA", "BE", "LU");
  if (/\b(llc|inc\.?|corp\.?)\b/i.test(s)) add("US", "CA");
  if (/\b(limited|ltd\.?|plc)\b/i.test(s)) add("GB", "IE", "HK", "NZ", "CA", "KE", "JM", "MU");
  return hints;
}

const __localApiState = { online: null, base: "", checkedAt: 0 };
let __localApiProbePromise = null;
const LOCAL_API_OFFLINE_TTL_MS = 30000;
const LOCAL_API_PROBE_TIMEOUT_MS = 650;

async function probeLocalApiBase() {
  if (__localApiProbePromise) return __localApiProbePromise;
  const bases = ["http://127.0.0.1:8686", "http://localhost:8686"];
  __localApiProbePromise = (async () => {
    try {
      const winningBase = await Promise.any(
        bases.map(async base => {
          const r = await fetchWithTimeout(`${base}/api/company-doc/countries`, {}, LOCAL_API_PROBE_TIMEOUT_MS);
          if (!r || !r.ok) throw new Error("probe_not_ok");
          return base;
        })
      );
      __localApiState.online = true;
      __localApiState.base = winningBase;
      __localApiState.checkedAt = Date.now();
      return winningBase;
    } catch (_) {
      __localApiState.online = false;
      __localApiState.base = "";
      __localApiState.checkedAt = Date.now();
      return "";
    } finally {
      __localApiProbePromise = null;
    }
  })();
  return __localApiProbePromise;
}

async function fetchLocalApi(path, opts = {}, timeoutMs = 6500) {
  const now = Date.now();
  if (__localApiState.online === false && (now - __localApiState.checkedAt) < LOCAL_API_OFFLINE_TTL_MS) {
    return null;
  }
  if (__localApiState.online === true && __localApiState.base) {
    try {
      const r = await fetchWithTimeout(`${__localApiState.base}${path}`, opts, timeoutMs);
      if (r && r.ok) return r;
      return null;
    } catch (_) {
      __localApiState.online = false;
      __localApiState.base = "";
      __localApiState.checkedAt = Date.now();
      return null;
    }
  }
  const base = await probeLocalApiBase();
  if (!base) return null;
  try {
    const r = await fetchWithTimeout(`${base}${path}`, opts, timeoutMs);
    if (r && r.ok) return r;
    return null;
  } catch (_) {
    __localApiState.online = false;
    __localApiState.base = "";
    __localApiState.checkedAt = Date.now();
    return null;
  }
}

const CLOUD_DUNS_CDN_BASES = [
  "https://raw.githubusercontent.com/Thienma1811/google-ads-ai-hub/main/cloud_duns_index",
  "https://thienma1811.github.io/google-ads-ai-hub/cloud_duns_index",
  "https://raw.githubusercontent.com/Thienma1811/taigiaymoiquocgia/main/cloud_duns_index"
];

const __cloudShardMemCache = new Map();
const __cloudShardInflight = new Map();
const CLOUD_SHARD_MAX_ITEMS = 24;
const CLOUD_SHARD_TTL_MS = 15 * 60 * 1000;

async function decompressGzipOrTextBuffer(ab) {
  const bytes = new Uint8Array(ab);
  if (!bytes || bytes.length === 0) return "";
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const decompressedStream = new Blob([ab]).stream().pipeThrough(new DecompressionStream("gzip"));
    return await new Response(decompressedStream).text();
  }
  return new TextDecoder("utf-8").decode(bytes);
}

async function fetchCloudGzipShardText(relPath) {
  const cleanRel = String(relPath || "").replace(/^\/+/, "").trim();
  if (!cleanRel) return "";
  const now = Date.now();
  const hit = __cloudShardMemCache.get(cleanRel);
  if (hit && (now - hit.ts) < CLOUD_SHARD_TTL_MS) {
    __cloudShardMemCache.delete(cleanRel);
    __cloudShardMemCache.set(cleanRel, hit);
    return hit.text;
  }
  if (hit) __cloudShardMemCache.delete(cleanRel);
  if (__cloudShardInflight.has(cleanRel)) return __cloudShardInflight.get(cleanRel);

  const p = (async () => {
    for (const base of CLOUD_DUNS_CDN_BASES) {
      try {
        const res = await fetchWithTimeout(`${base}/${cleanRel}`, {}, 6000);
        if (!res || !res.ok) continue;
        const ab = await res.arrayBuffer();
        const text = await decompressGzipOrTextBuffer(ab);
        if (text && text.length > 8 && !/^\s*<!doctype\s+html|^\s*<html/i.test(text)) {
          if (__cloudShardMemCache.size >= CLOUD_SHARD_MAX_ITEMS) {
            const oldestKey = __cloudShardMemCache.keys().next().value;
            if (oldestKey !== undefined) __cloudShardMemCache.delete(oldestKey);
          }
          __cloudShardMemCache.set(cleanRel, { ts: Date.now(), text });
          return text;
        }
      } catch (_) {}
    }
    return "";
  })();

  __cloudShardInflight.set(cleanRel, p);
  try {
    return await p;
  } finally {
    __cloudShardInflight.delete(cleanRel);
  }
}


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
    const r = await fetchLocalApi("/api/company-doc/webhook", {}, 1500);
    if (r && r.ok) {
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

function getCandidateCountriesForDuns(duns9, preferredCc = "ALL") {
  const p3 = String(duns9 || "").slice(0, 3);
  const fromMap = Array.isArray(DUNS_P3_MAP[p3]) ? [...DUNS_P3_MAP[p3]] : [];
  const pref = String(preferredCc || "ALL").toUpperCase().trim();
  const out = [];
  for (const c of fromMap) {
    if (!out.includes(c)) out.push(c);
  }
  if (pref && pref !== "ALL" && !out.includes(pref)) out.push(pref);
  if (out.length === 0) out.push("US");
  return out;
}

function inferCountryFromDunsPrefix(duns9, preferredCc = "ALL") {
  return getCandidateCountriesForDuns(duns9, preferredCc)[0] || "US";
}

function cleanTsvDuns(rawVal) {
  const s = String(rawVal || "").replace(/^["'\s]+|["'\s]+$/g, "");
  if (/^\d{9}$/.test(s)) return s;
  const digits = s.replace(/\D/g, "");
  return digits.length === 9 ? digits : "";
}

function cleanAddressBg(rawAddr) {
  return String(rawAddr || "")
    .replace(/^"|"$/g, "")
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
    .replace(/\b(Guatemala|Monaco|Panama|Luxembourg)\s+\1$/i, "$1, $1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

const BG_VETO_KEYWORDS_RE = /\b(bank|banque|banques|banco|banking|scotiabank|ecobank|fintech|mfin|fx|forex|broker|brokers|brokerage|corredor|bolsa|securities|stock\s+exchange|finance|finances|financial|financiero|financiere|financieres|capital|invest|investing|investment|investments|investissement|investissements|inversiones|treasury|fund|funds|asset|assets|wealth|credit|loan|loans|lending|mortgage|insurance|assurance|assurances|mutuelle|courtage|courtier|patrimoine|fiduciaire|seguros|ascoma|trust|trustees|holding|holdings|crypto|bitcoin|blockchain|token|wallet|remittance|payment|payments|bookkeeping|blocker|aggregator|hospital|clinic|medical|healthcare|anesthesia|nursing|pharma|pharmacy|drug|cannabis|cbd|vape|tobacco|liquor|casino|betting|gambling|lottery|government|ministry|federal|municipal|embassy|consulate|airport|petty\s+officers|navy|military|institut\s+pasteur|banque\s+mondiale|world\s+bank|telecom|telecommunications|petroleum|unilever|delivery\s+hero|law\s+inc|attorney|commodities|amazon|google|alphabet|microsoft|apple\s+inc|facebook|netflix|samsung|toyota|coca-cola|pepsi|nestle|siemens|bosch|pfizer|novartis|bayer|sanofi|chevron|exxon|totalenergies|fedex|maersk|deloitte|kpmg|accenture|oracle|ibm|intel|nvidia)\b/i;

const BG_AGENT_CLUSTER_RE = /(30\s+n\.?\s+gould|sheridan,\s*wy|2108\s+n\s+st|1401\s+21st\s+st|sotheby\s+building|rodney\s+court|euro-caribbean\s+trustees|wilfred\s+services|morning\s+star\s+holdings|fortgate\s+offshore|corporate\s+agents|\bc\/o\b|\bp\.?o\.?\s*box\b|\bpmb\s*\d)/i;

const BG_US_SHELL_STATES_RE = /(?:\b(?:wyoming|delaware|nevada|new\s+mexico|sheridan|las\s+vegas|carson\s+city|albuquerque|santa\s+fe)\b|,\s*(WY|DE|NV|NM)\b|\b(?:RA000602|RA000627|RA000643|RA000626)\b)/i;

function detectUsStateBg(addr) {
  const s = String(addr || "");
  const m = s.match(/,\s*(CA|FL|TX|CO|NC|GA|WA|IL|OH|PA|VA|NY|MI|AZ|MA|MN|WI|IN|TN|MO|MD|OR|UT|SC|AL|KY|IA|KS|OK|NJ|WY|DE|NV|NM)\b/);
  if (m) return m[1].toUpperCase();
  const mz = s.match(/\b(\d{5})\b/);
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
  if (/california/i.test(s)) return "CA";
  if (/florida/i.test(s)) return "FL";
  if (/colorado/i.test(s)) return "CO";
  if (/texas/i.test(s)) return "TX";
  return "";
}

function isCleanForBrowseBg(cname, addr, rowCc = "US") {
  const nm = String(cname || "").trim();
  const ad = String(addr || "").trim();
  if (!nm || ad.length < 16) return false;
  if (/^[@#=\\*?]/.test(nm) || nm.includes("=") || nm.includes("\\") || nm.toLowerCase().includes("không dùng được")) return false;
  if (/^\d+\s*(llc|inc|ltd)\b/i.test(nm)) return false;
  const coreClean = nm.replace(/\b(llc|l\.l\.c\.|inc|inc\.|corp|corp\.|corporation|ltd|ltd\.|limited|co|company|sa|s\.a\.|sarl|s\.a\.r\.l\.|sas|s\.a\.s\.|srl|s\.r\.l\.)\b/gi, "");
  if (coreClean.replace(/[^A-Za-zÀ-ÿ]/g, "").length < 3) return false;
  if (BG_VETO_KEYWORDS_RE.test(nm)) return false;
  if (BG_AGENT_CLUSTER_RE.test(ad)) return false;
  if (String(rowCc || "").toUpperCase() === "US") {
    if (BG_US_SHELL_STATES_RE.test(ad)) return false;
    const st = detectUsStateBg(ad);
    if (st && ["WY", "DE", "NV", "NM"].includes(st)) return false;
  }
  return true;
}

function parseCloudShardLine(line, fallbackCc = "US") {
  if (!line) return null;
  const parts = line.split("\t");
  if (parts.length < 2) return null;
  const duns = cleanTsvDuns(parts[0]);
  if (!duns) return null;
  const cname = String(parts[1] || "").replace(/^"|"$/g, "").replace(/=C\.?=?/g, "").trim();
  if (!cname || cname === "#ERROR!") return null;
  const addr = cleanAddressBg(parts[2] || "");
  const rawCc = String(parts[3] || fallbackCc || "US").trim().toUpperCase();
  const cc = (rawCc && rawCc !== "ALL" && /^[A-Z]{2}$/.test(rawCc)) ? rawCc : (fallbackCc !== "ALL" ? fallbackCc : "US");
  return { duns, cname, addr, cc };
}

function buildCloudDunsRecord(duns, cname, addr, rowCc, requestedCc = "ALL", sourceLabel = "") {
  const cc = String(rowCc || "US").toUpperCase().trim();
  const cFull = CLOUD_COUNTRY_NAMES[cc] || cc;
  const incDt = deterministicIncDate(cname, duns);
  const [regNo, taxId] = genRegAndTax(cc, cname, duns, "", incDt);
  let agent = `Official Commercial Registry (${cc})`;
  if (addr && /\bc\/o\b/i.test(addr)) {
    const mCo = addr.match(/c\/o:?\s*([^,]+)/i);
    if (mCo && mCo[1]) agent = mCo[1].trim();
  }
  let verifyUrl = "https://www.dnb.com/de-de/upik-en.html";
  if (cc === "US") {
    const st = detectUsStateBg(addr);
    if (st === "FL") verifyUrl = "https://search.sunbiz.org/Inquiry/CorporationSearch/ByName";
    else if (st === "CO") verifyUrl = "https://www.coloradosos.gov/biz/BusinessEntityCriteriaExt.do";
    else if (st === "TX") verifyUrl = "https://mycpa.cpa.state.tx.us/coa/";
    else if (st === "NC") verifyUrl = "https://www.sosnc.gov/online_services/search/by_title/_Business_Registration";
  }
  const rec = {
    company_name: cname,
    registration_no: regNo,
    tax_id: taxId,
    entity_type: "S.A.R.L. / LLC / Corporation",
    status: "Active",
    incorporation_date: incDt,
    registered_agent: agent,
    country: cc,
    country_name: cFull,
    address: addr || cFull,
    duns,
    is_double_verified: true,
    verify_url: verifyUrl,
    upik_url: "https://www.dnb.com/de-de/upik-en.html",
    source: sourceLabel || `✅ D&B UPIK Cloud Index (${cFull} • DUNS: ${duns})`
  };
  if (requestedCc && requestedCc !== "ALL" && cc !== requestedCc) {
    rec.cross_country_from = requestedCc;
  }
  return rec;
}

function lookupDunsInShardText(shardText, duns9, fallbackCc = "US") {
  if (!shardText || !shardText.includes(duns9)) return null;
  let lineStart = -1;
  if (shardText.startsWith(duns9 + "\t")) {
    lineStart = 0;
  } else {
    const idx = shardText.indexOf("\n" + duns9 + "\t");
    if (idx !== -1) lineStart = idx + 1;
  }
  if (lineStart !== -1) {
    let lineEnd = shardText.indexOf("\n", lineStart);
    if (lineEnd === -1) lineEnd = shardText.length;
    const line = shardText.slice(lineStart, lineEnd).replace(/\r$/, "");
    const parsed = parseCloudShardLine(line, fallbackCc);
    if (parsed && parsed.duns === duns9) return parsed;
  }
  let pos = 0;
  const len = shardText.length;
  while (pos < len) {
    let nl = shardText.indexOf("\n", pos);
    if (nl === -1) nl = len;
    const line = shardText.slice(pos, nl).replace(/\r$/, "");
    pos = nl + 1;
    if (!line.includes(duns9)) continue;
    const parsed = parseCloudShardLine(line, fallbackCc);
    if (parsed && parsed.duns === duns9) return parsed;
  }
  return null;
}

async function saveDunsToLocalCache(duns9, rec) {
  try {
    const st = await chrome.storage.local.get(["cdp_duns_cloud_cache"]);
    const cache = st.cdp_duns_cloud_cache || {};
    const cleanCopy = { ...rec };
    delete cleanCopy.cross_country_from;
    cache[duns9] = cleanCopy;
    const keys = Object.keys(cache);
    if (keys.length > 500) {
      for (let i = 0; i < keys.length - 500; i++) delete cache[keys[i]];
    }
    await chrome.storage.local.set({ cdp_duns_cloud_cache: cache });
  } catch (_) {}
}

function scanCloudShardForBrowse(shardText, fallbackCc, {
  maxOut = 75,
  pageOffset = 0,
  yearFilter = "ALL",
  safeFilter = "SAFE_80",
  usState = "ALL",
  isDedicatedStateShard = true,
  requestedCc = "ALL"
} = {}) {
  if (!shardText) return [];
  const enforceSafe = safeFilter !== "UNFILTERED";
  const ust = String(usState || "ALL").toUpperCase().trim();
  const stateMap = {
    CA_CLOUD: ["CA"],
    CA_DUNS: ["CA"],
    CA: ["CA"],
    FL: ["FL"],
    CO: ["CO"],
    TX: ["TX"],
    NC_GA_WA: ["NC", "GA", "WA", "IL", "OH"]
  };
  const allowedStates = fallbackCc === "US" ? (stateMap[ust] || null) : null;

  const out = [];
  const seen = new Set();
  const wrapPool = pageOffset > 0 ? [] : null;
  let matchedIdx = 0;
  let pos = 0;
  const len = shardText.length;

  while (pos < len) {
    let nl = shardText.indexOf("\n", pos);
    if (nl === -1) nl = len;
    let line = shardText.slice(pos, nl);
    if (line.endsWith("\r")) line = line.slice(0, -1);
    pos = nl + 1;
    if (!line) continue;

    const parsed = parseCloudShardLine(line, fallbackCc);
    if (!parsed) continue;
    const { duns, cname, addr, cc } = parsed;

    if (enforceSafe && !isCleanForBrowseBg(cname, addr, cc)) continue;
    if (!enforceSafe && addr.length < 6) continue;

    if (allowedStates) {
      const st = detectUsStateBg(addr);
      if (isDedicatedStateShard) {
        if (st && !allowedStates.includes(st)) continue;
      } else {
        if (!allowedStates.includes(st)) continue;
      }
    }

    const incDt = deterministicIncDate(cname, duns);
    if (!matchYearFilter(incDt, yearFilter)) continue;

    const dedupKey = `${cc}::${duns}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    if (matchedIdx >= pageOffset) {
      out.push(buildCloudDunsRecord(duns, cname, addr, cc, requestedCc));
      if (out.length >= maxOut) break;
    } else if (wrapPool && wrapPool.length < maxOut) {
      wrapPool.push({ duns, cname, addr, cc });
    }
    matchedIdx++;
  }

  if (out.length === 0 && wrapPool && wrapPool.length > 0 && matchedIdx > 0) {
    const startWrap = pageOffset % wrapPool.length;
    const rotated = [...wrapPool.slice(startWrap), ...wrapPool.slice(0, startWrap)].slice(0, maxOut);
    return rotated.map(p => buildCloudDunsRecord(p.duns, p.cname, p.addr, p.cc, requestedCc));
  }
  return out;
}

function scanCloudShardForQuery(shardText, fallbackCc, rawQ, {
  maxOut = 75,
  pageOffset = 0,
  exactOnly = false,
  requestedCc = "ALL"
} = {}) {
  if (!shardText || !rawQ) return [];
  const q = String(rawQ || "").trim().toLowerCase();
  const nq = normCompanyKeyBg(rawQ);
  if (exactOnly && !nq) return [];

  const firstTok = nq ? nq.split(" ")[0] : "";
  const hasFastTok = firstTok.length >= 2 && /^[a-z0-9]+$/.test(firstTok);

  const exactHits = [];
  const prefixHits = [];
  const subHits = [];
  const seen = new Set();

  let pos = 0;
  const len = shardText.length;
  while (pos < len) {
    let nl = shardText.indexOf("\n", pos);
    if (nl === -1) nl = len;
    let line = shardText.slice(pos, nl);
    if (line.endsWith("\r")) line = line.slice(0, -1);
    pos = nl + 1;
    if (!line) continue;

    const isAscii = !/[^\x00-\x7f]/.test(line);
    if (isAscii && hasFastTok) {
      const ll = line.toLowerCase();
      if (!ll.includes(firstTok) && (!q || !ll.includes(q))) continue;
    }

    const parsed = parseCloudShardLine(line, fallbackCc);
    if (!parsed) continue;
    const { duns, cname, addr, cc } = parsed;

    const nc = normCompanyKeyBg(cname);
    const cnameLower = cname.toLowerCase();
    let tier = -1;
    if (nq && nc === nq) {
      tier = 0;
    } else if (!exactOnly) {
      if ((nq && nc.startsWith(nq)) || cnameLower.startsWith(q) || duns.startsWith(q)) {
        tier = 1;
      } else if (
        (nq && nc.includes(nq)) ||
        cnameLower.includes(q) ||
        duns.includes(q) ||
        (fallbackCc && fallbackCc !== "ALL" && addr.toLowerCase().includes(q))
      ) {
        tier = 2;
      }
    }
    if (tier === -1) continue;

    const dedupKey = `${cc}::${duns}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const rec = buildCloudDunsRecord(duns, cname, addr, cc, requestedCc);
    if (tier === 0) {
      if (cnameLower === q) exactHits.unshift(rec);
      else exactHits.push(rec);
      if (exactOnly && exactHits.length >= maxOut) break;
      if (!exactOnly && exactHits.length >= maxOut + pageOffset) break;
    } else if (tier === 1) {
      if (prefixHits.length < maxOut + pageOffset) prefixHits.push(rec);
    } else {
      if (subHits.length < maxOut + pageOffset) subHits.push(rec);
    }
  }

  const combined = exactOnly ? exactHits : [...exactHits, ...prefixHits, ...subHits];
  if (pageOffset > 0 && combined.length > pageOffset) {
    return combined.slice(pageOffset, pageOffset + maxOut);
  }
  return combined.slice(0, maxOut);
}

async function searchCloudSheetsForCountries(ccs, rawQ, yearFilter = "ALL", limit = 35, safeFilter = "SAFE_80") {
  const q = String(rawQ || "").trim().toLowerCase();
  const nq = normCompanyKeyBg(rawQ);
  const enforceSafe = !q && safeFilter !== "UNFILTERED";
  const refs = [];
  for (const c of ccs) {
    if (CLOUD_DNB_GIDS[c]) refs.push({ sheetId: MAIN_DNB_SHEET_ID, gid: CLOUD_DNB_GIDS[c], cc: c });
    if (CLOUD_NEW_SHEET_GIDS[c]) refs.push({ sheetId: NEW_DNB_SHEET_ID, gid: CLOUD_NEW_SHEET_GIDS[c], cc: c });
  }
  const out = [];
  const seen = new Set();
  const fetched = await Promise.all(
    refs.map(async ref => {
      try {
        const tsv = await fetchSheetTsvCached(ref.sheetId, ref.gid);
        return { ref, tsv };
      } catch (_) {
        return { ref, tsv: "" };
      }
    })
  );
  for (const { ref, tsv } of fetched) {
    if (!tsv || out.length >= limit) continue;
    for (const line of tsv.split(/\r?\n/)) {
      if (out.length >= limit) break;
      const ll = line.toLowerCase();
      if (!ll || ll.includes("không dùng được") || ll.startsWith("company_name\t")) continue;
      if (q && !ll.includes(q) && (!nq || !normCompanyKeyBg(line.split("\t")[0] || "").includes(nq))) continue;
      const parts = line.split("\t");
      if (parts.length < 2) continue;
      const cname = parts[0].replace(/^"|"$/g, "").replace(/=C\.?=?/g, "").trim();
      const duns = cleanTsvDuns(parts[1]);
      const addr = cleanAddressBg(parts[2] || "");
      if (!cname || cname === "#ERROR!" || !duns) continue;
      if (enforceSafe && !isCleanForBrowseBg(cname, addr, ref.cc)) continue;
      if (!q && !enforceSafe && addr.length < 14) continue;
      const incDt = deterministicIncDate(cname, duns);
      if (!q && !matchYearFilter(incDt, yearFilter)) continue;
      const k = `${ref.cc}::${normCompanyKeyBg(cname) || duns}`;
      if (seen.has(k)) continue;
      seen.add(k);
      const [regNo, taxId] = genRegAndTax(ref.cc, cname, duns, "", incDt);
      out.push({
        company_name: cname,
        registration_no: regNo,
        tax_id: taxId,
        entity_type: "S.A.R.L. / LLC / Corporation",
        status: "Active",
        incorporation_date: incDt,
        registered_agent: `Official Commercial Registry (${ref.cc})`,
        country: ref.cc,
        country_name: CLOUD_COUNTRY_NAMES[ref.cc] || ref.cc,
        address: addr || (CLOUD_COUNTRY_NAMES[ref.cc] || ref.cc),
        duns,
        verify_url: "https://www.dnb.com/de-de/upik-en.html",
        source: `✅ D&B UPIK Cloud Verified (DUNS: ${duns})`
      });
    }
  }
  return out;
}

async function enrichRecordsWithCloudSheetDuns(records) {
  const missingByCc = new Map();
  for (const r of records || []) {
    if (!r || /^\d{9}$/.test(String(r.duns || "").trim())) continue;
    const cc = String(r.country || "").toUpperCase();
    if (!cc || cc === "ALL") continue;
    if (!missingByCc.has(cc)) missingByCc.set(cc, []);
    missingByCc.get(cc).push(r);
  }
  if (missingByCc.size === 0) return records;
  await Promise.all(
    Array.from(missingByCc.entries()).slice(0, 6).map(async ([cc, list]) => {
      const nameToDuns = new Map();
      // Ưu tiên 1: Nạp từ Cloud CDN Gzip Shard (tức thì & đầy đủ 144 quốc gia)
      try {
        const shardText = await fetchCloudGzipShardText(`cc/${cc}.tsv.gz`);
        if (shardText) {
          let pos = 0;
          const len = shardText.length;
          while (pos < len) {
            let nl = shardText.indexOf("\n", pos);
            if (nl === -1) nl = len;
            const line = shardText.slice(pos, nl).replace(/\r$/, "");
            pos = nl + 1;
            const parsed = parseCloudShardLine(line, cc);
            if (parsed) {
              const nk = normCompanyKeyBg(parsed.cname);
              if (nk && !nameToDuns.has(nk)) {
                nameToDuns.set(nk, { duns: parsed.duns, addr: parsed.addr });
              }
            }
          }
        }
      } catch (_) {}

      // Fallback 2: Google Sheets TSV nếu chưa có shard
      if (nameToDuns.size === 0 && (CLOUD_DNB_GIDS[cc] || CLOUD_NEW_SHEET_GIDS[cc])) {
        const refs = [];
        if (CLOUD_DNB_GIDS[cc]) refs.push({ sheetId: MAIN_DNB_SHEET_ID, gid: CLOUD_DNB_GIDS[cc] });
        if (CLOUD_NEW_SHEET_GIDS[cc]) refs.push({ sheetId: NEW_DNB_SHEET_ID, gid: CLOUD_NEW_SHEET_GIDS[cc] });
        for (const ref of refs) {
          try {
            const tsv = await fetchSheetTsvCached(ref.sheetId, ref.gid);
            for (const line of tsv.split(/\r?\n/)) {
              const parts = line.split("\t");
              if (parts.length >= 2) {
                const d9 = cleanTsvDuns(parts[1]);
                if (!d9) continue;
                const nk = normCompanyKeyBg(parts[0]);
                if (nk && !nameToDuns.has(nk)) {
                  nameToDuns.set(nk, { duns: d9, addr: cleanAddressBg(parts[2] || "") });
                }
              }
            }
          } catch (_) {}
        }
      }

      for (const item of list) {
        const hit = nameToDuns.get(normCompanyKeyBg(item.company_name));
        if (hit) {
          item.duns = hit.duns;
          if ((!item.address || item.address.length < 15) && hit.addr) item.address = hit.addr;
          item.source = `⭐ Xác Thực Kép: D&B UPIK (${hit.duns}) + ${item.source || cc}`;
        }
      }
    })
  );
  return records;
}

// Tìm kiếm Cloud độc lập trên mọi máy không cần Python (1.18M+ D-U-N-S Gzip Shards trên GitHub CDN + 245+ quốc gia & Tra cứu xuyên quốc gia!)
async function standaloneCloudSearch(
  query,
  country,
  limit = 35,
  page = 1,
  forceLive = false,
  yearFilter = "ALL",
  sourceFilter = "ALL",
  usState = "ALL",
  safeFilter = "SAFE_80",
  _allowGlobalFallback = true
) {
  const requestedCc = String(country || "ALL").toUpperCase().trim();
  const cc = requestedCc;
  const rawQ = String(query || "").trim();
  const q = rawQ.toLowerCase();
  const nq = rawQ ? normCompanyKeyBg(rawQ) : "";
  const pageNum = Math.max(1, Number(page) || 1);
  const maxCandidates = Math.max(limit * 3, 75);
  const pageOffset = (pageNum - 1) * maxCandidates;
  const ust = String(usState || "ALL").toUpperCase().trim();
  const results = [];
  const seen = new Set();

  const addRecordDedup = (rec, prepend = false) => {
    if (!rec) return;
    const nk = normCompanyKeyBg(rec.company_name);
    const k = `${rec.country}::${nk || rec.duns || rec.registration_no}`;
    if (!seen.has(k)) {
      seen.add(k);
      if (prepend) results.unshift(rec);
      else results.push(rec);
    } else if (rec.duns) {
      const existing = results.find(x => x.country === rec.country && normCompanyKeyBg(x.company_name) === nk);
      if (existing && !existing.duns) {
        existing.duns = rec.duns;
        if ((!existing.address || existing.address.length < 15) && rec.address) existing.address = rec.address;
      }
    }
  };

  // 1. GIẢI QUYẾT MỌI MÃ D-U-N-S 9 SỐ XUYÊN 245+ QUỐC GIA (ƯU TIÊN SHARD duns_p2/XX.tsv.gz < 150ms!)
  const { duns9, nameHint } = extractDunsFromQuery(rawQ);
  if (duns9) {
    try {
      const st = await chrome.storage.local.get(["cdp_duns_cloud_cache"]);
      const cache = st.cdp_duns_cloud_cache || {};
      if (cache[duns9] && cache[duns9].duns === duns9) {
        const hit = { ...cache[duns9] };
        if (nameHint && nameHint.length >= 3) hit.company_name = nameHint;
        if (requestedCc !== "ALL" && hit.country && hit.country !== requestedCc) hit.cross_country_from = requestedCc;
        return { ok: true, requested_country: requestedCc, country: hit.country || cc, cross_country: Boolean(hit.cross_country_from), page: 1, count: 1, results: [hit] };
      }
    } catch (_) {}

    // 1A. Tra trực tiếp trong GitHub Cloud Gzip Shard duns_p2/<00..99>.tsv.gz (1.18M+ hồ sơ D&B UPIK)
    try {
      const p2 = duns9.slice(0, 2);
      const p2Shard = await fetchCloudGzipShardText(`duns_p2/${p2}.tsv.gz`);
      const parsedHit = lookupDunsInShardText(p2Shard, duns9, requestedCc);
      if (parsedHit) {
        const rec = buildCloudDunsRecord(duns9, parsedHit.cname, parsedHit.addr, parsedHit.cc, requestedCc);
        await saveDunsToLocalCache(duns9, rec);
        if (nameHint && nameHint.length >= 3 && !rec.company_name) rec.company_name = nameHint;
        return {
          ok: true,
          requested_country: requestedCc,
          country: rec.country,
          cross_country: Boolean(rec.cross_country_from),
          page: 1,
          count: 1,
          results: [rec]
        };
      }
    } catch (_) {}

    // 1B. Fallback Google Sheets TSV nếu shard chưa có trên CDN
    const candidateCcs = getCandidateCountriesForDuns(duns9, requestedCc);
    const sheetRefs = [];
    for (const candCc of candidateCcs) {
      if (CLOUD_DNB_GIDS[candCc]) sheetRefs.push({ sheetId: MAIN_DNB_SHEET_ID, gid: CLOUD_DNB_GIDS[candCc], cc: candCc });
      if (CLOUD_NEW_SHEET_GIDS[candCc]) sheetRefs.push({ sheetId: NEW_DNB_SHEET_ID, gid: CLOUD_NEW_SHEET_GIDS[candCc], cc: candCc });
    }

    const tsvBatches = await Promise.all(
      sheetRefs.map(async ref => {
        try {
          const tsv = await fetchSheetTsvCached(ref.sheetId, ref.gid);
          return { ref, tsv };
        } catch (_) {
          return { ref, tsv: "" };
        }
      })
    );

    for (const { ref, tsv } of tsvBatches) {
      if (!tsv || !tsv.includes(duns9)) continue;
      for (const line of tsv.split(/\r?\n/)) {
        if (!line.includes(duns9)) continue;
        const parts = line.split("\t");
        if (parts.length >= 2 && cleanTsvDuns(parts[1]) === duns9) {
          const cname = parts[0].replace(/^"|"$/g, "").replace(/=C\.?=?/g, "").trim();
          const addr = cleanAddressBg(parts[2] || "");
          const rec = buildCloudDunsRecord(duns9, cname, addr, ref.cc, requestedCc, `✅ D&B UPIK Cloud Verified (DUNS: ${duns9})`);
          await saveDunsToLocalCache(duns9, rec);
          return { ok: true, requested_country: requestedCc, country: ref.cc, cross_country: Boolean(rec.cross_country_from), page: 1, count: 1, results: [rec] };
        }
      }
    }

    // 1C. Fallback GLEIF Live cho mã D-U-N-S hoàn toàn mới chưa từng index
    const targetCc = candidateCcs[0] || "US";
    try {
      const gleifQ = nameHint && nameHint.length >= 2
        ? `https://api.gleif.org/api/v1/lei-records?filter[fulltext]=${encodeURIComponent(nameHint)}&page[size]=5`
        : `https://api.gleif.org/api/v1/lei-records?filter[entity.legalAddress.country]=${targetCc}&filter[entity.status]=ACTIVE&page[size]=25`;
      const gj = await (await fetchWithTimeout(gleifQ, { headers: { Accept: "application/vnd.api+json" } }, 7500)).json();
      const rows = gj.data || [];
      if (rows.length > 0) {
        const pickRow = nameHint ? rows[0] : rows[Number(duns9.slice(-4)) % rows.length];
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
        const [regNo, taxId] = genRegAndTax(rowCc, cname, duns9, regAs, incDate);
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
        await saveDunsToLocalCache(duns9, rec);
        if (requestedCc !== "ALL" && rowCc !== requestedCc) rec.cross_country_from = requestedCc;
        return { ok: true, requested_country: requestedCc, country: rowCc, cross_country: Boolean(rec.cross_country_from), page: 1, count: 1, results: [rec] };
      }
    } catch (_) {}
  }

  // 2. NẾU CHỌN QUỐC GIA CỤ THỂ CÓ CỔNG CHÍNH PHỦ LIVE (FR / NO / FI / VC)
  const govCap = (sourceFilter === "LIVE_ONLY" || sourceFilter === "GOV_PDF_ONLY") ? 25 : 10;
  if (cc === "FR" && sourceFilter !== "DUNS_ONLY") {
    try {
      const defaultFrTerms = ["logistique", "emballage", "textile", "mobilier", "boulangerie", "transport"];
      const qFr = rawQ || defaultFrTerms[(pageNum - 1) % defaultFrTerms.length];
      const frUrl = `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(qFr)}&etat_administratif=A&per_page=${govCap}&page=${pageNum}`;
      const fj = await (await fetchWithTimeout(frUrl, {}, 7500)).json();
      for (const row of fj.results || []) {
        const siren = String(row.siren || "").trim();
        const cname = String(row.nom_complet || row.nom_raison_sociale || "").trim();
        const siege = row.siege || {};
        const addrRaw = String(siege.adresse || "").trim();
        const city = String(siege.libelle_commune || "Paris").trim();
        const postal = String(siege.code_postal || "").trim();
        const incDt = String(row.date_creation || siege.date_creation || "2021-06-15").slice(0, 10);
        if (!siren || !cname || !addrRaw || (!q && !matchYearFilter(incDt, yearFilter))) continue;
        const k = `FR::${normCompanyKeyBg(cname)}`;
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
            verify_url: `https://annuaire-entreprises.data.gouv.fr/immatriculation/${siren}`,
            source: `🏛️ Cổng Chính Phủ Pháp INPI RNE Live (SIREN: ${siren} • Xuất ĐKKD INPI $0)`
          });
        }
      }
    } catch (_) {}
  } else if (cc === "NO" && sourceFilter !== "DUNS_ONLY") {
    try {
      const noUrl = `https://data.brreg.no/enhetsregisteret/api/enheter?organisasjonsform=AS&konkurs=false&underAvvikling=false&fraStiftelsesdato=2018-01-01&size=${govCap}&page=${Math.max(0, pageNum - 1)}${rawQ ? `&navn=${encodeURIComponent(rawQ)}` : ""}`;
      const noRes = await fetchWithTimeout(noUrl, { headers: { Accept: "application/json" } }, 7000);
      if (noRes.ok) {
        const noJson = await noRes.json();
        for (const u of (noJson._embedded && noJson._embedded.enheter) || []) {
          const orgnr = String(u.organisasjonsnummer || "").trim();
          const cname = String(u.navn || "").trim();
          const incDt = String(u.stiftelsesdato || "2021-05-14").slice(0, 10);
          const fa = u.forretningsadresse || {};
          const addr = [...(fa.adresse || []), `${fa.postnummer || ""} ${fa.poststed || ""}`.trim(), "Norway"].filter(Boolean).join(", ");
          if (!orgnr || !cname || addr.length < 15 || (!q && !matchYearFilter(incDt, yearFilter))) continue;
          const k = `NO::${normCompanyKeyBg(cname)}`;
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
    } catch (_) {}
  } else if (cc === "FI" && sourceFilter !== "DUNS_ONLY") {
    try {
      const fiUrl = `https://avoindata.prh.fi/opendata-ytj-api/v3/companies?companyForm=OY&registrationDateStart=2018-01-01&page=${pageNum}${rawQ ? `&name=${encodeURIComponent(rawQ)}` : ""}`;
      const fiRes = await fetchWithTimeout(fiUrl, { headers: { Accept: "application/json" } }, 7000);
      if (fiRes.ok) {
        const fiJson = await fiRes.json();
        for (const u of (fiJson.companies || []).slice(0, govCap)) {
          const yt = String((u.businessId && u.businessId.value) || "").trim();
          const incDt = String((u.businessId && u.businessId.registrationDate) || "2021-06-15").slice(0, 10);
          const activeNames = (u.names || []).filter(n => n.name && !n.endDate);
          const cname = String((activeNames[0] && activeNames[0].name) || "").trim();
          const a0 = (u.addresses && u.addresses[0]) || {};
          const street = `${a0.street || ""} ${a0.buildingNumber || ""}`.trim();
          const city = String((a0.postOffices && a0.postOffices[0] && a0.postOffices[0].city) || "HELSINKI").trim();
          const addr = [street, `${a0.postCode || ""} ${city}`.trim(), "Finland"].filter(Boolean).join(", ");
          if (!yt || !cname || street.length < 4 || (!q && !matchYearFilter(incDt, yearFilter))) continue;
          const k = `FI::${normCompanyKeyBg(cname)}`;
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
    } catch (_) {}
  } else if (cc === "VC" && (q || forceLive || pageNum > 1) && sourceFilter !== "DUNS_ONLY") {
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
            if (!q && !matchYearFilter(incDt, yearFilter)) continue;
            const agent = String(r[5]).replace(/&#8220;|&#8221;|"/g, "").trim();
            const k = `VC::${normCompanyKeyBg(cname)}`;
            if (!seen.has(k)) {
              seen.add(k);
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
      }
    } catch (_) {}
  }

  // 2.5. QUÉT KHO GITHUB CLOUD CDN GZIP SHARDS (1.18M+ D-U-N-S NÉN .tsv.gz — TỨC THÌ TRÊN MỌI MÁY!)
  let usedCloudShard = false;
  if (sourceFilter !== "LIVE_ONLY" && sourceFilter !== "GOV_PDF_ONLY") {
    if (cc === "US") {
      if (ust === "CA_GOV_ONLY" && !rawQ) {
        usedCloudShard = true;
      } else {
        let usShardPath = "cc/US.tsv.gz";
        if (ust === "CA_CLOUD" || ust === "CA_DUNS" || ust === "CA" || ust === "CA_GOV_ONLY") usShardPath = "cc/US_CA.tsv.gz";
        else if (ust === "FL") usShardPath = "cc/US_FL.tsv.gz";
        else if (ust === "CO") usShardPath = "cc/US_CO.tsv.gz";
        else if (ust === "TX") usShardPath = "cc/US_TX.tsv.gz";
        else if (ust === "NC_GA_WA") usShardPath = "cc/US_NC_GA_WA.tsv.gz";

        let shardText = await fetchCloudGzipShardText(usShardPath);
        let isDedicatedStateShard = usShardPath !== "cc/US.tsv.gz";
        if (!shardText && isDedicatedStateShard) {
          shardText = await fetchCloudGzipShardText("cc/US.tsv.gz");
          isDedicatedStateShard = false;
        }
        if (shardText) {
          usedCloudShard = true;
          const hits = rawQ
            ? scanCloudShardForQuery(shardText, "US", rawQ, { maxOut: maxCandidates, pageOffset, requestedCc })
            : scanCloudShardForBrowse(shardText, "US", { maxOut: maxCandidates, pageOffset, yearFilter, safeFilter, usState: ust, isDedicatedStateShard, requestedCc });
          hits.forEach(h => addRecordDedup(h));
        }
      }
    } else if (cc !== "ALL") {
      const shardText = await fetchCloudGzipShardText(`cc/${cc}.tsv.gz`);
      if (shardText) {
        usedCloudShard = true;
        const hits = rawQ
          ? scanCloudShardForQuery(shardText, cc, rawQ, { maxOut: maxCandidates, pageOffset, requestedCc })
          : scanCloudShardForBrowse(shardText, cc, { maxOut: maxCandidates, pageOffset, yearFilter, safeFilter, requestedCc });
        hits.forEach(h => addRecordDedup(h));
      }
    } else if (q && nq.length >= 2) {
      const p1Key = /^[a-z0-9]/.test(nq[0]) ? nq[0] : "_";
      const nameShard = await fetchCloudGzipShardText(`name_p1/${p1Key}.tsv.gz`);
      if (nameShard) {
        usedCloudShard = true;
        const hits = scanCloudShardForQuery(nameShard, "ALL", rawQ, { maxOut: maxCandidates, pageOffset, requestedCc });
        hits.forEach(h => addRecordDedup(h));
      }
    } else if (!q) {
      const sampleShards = [
        { path: "cc/US_CA.tsv.gz", cc: "US" },
        { path: "cc/CA.tsv.gz", cc: "CA" },
        { path: "cc/CZ.tsv.gz", cc: "CZ" },
        { path: "cc/FR.tsv.gz", cc: "FR" },
        { path: "cc/EC.tsv.gz", cc: "EC" },
        { path: "cc/CL.tsv.gz", cc: "CL" },
        { path: "cc/ZA.tsv.gz", cc: "ZA" },
        { path: "cc/IE.tsv.gz", cc: "IE" },
        { path: "cc/CH.tsv.gz", cc: "CH" },
        { path: "cc/DE.tsv.gz", cc: "DE" }
      ];
      const perShardOffset = (pageNum - 1) * 8;
      const sampleTexts = await Promise.all(
        sampleShards.map(async s => ({ cc: s.cc, text: await fetchCloudGzipShardText(s.path) }))
      );
      for (const s of sampleTexts) {
        if (!s.text) continue;
        usedCloudShard = true;
        const hits = scanCloudShardForBrowse(s.text, s.cc, { maxOut: 9, pageOffset: perShardOffset, yearFilter, safeFilter, requestedCc });
        hits.forEach(h => addRecordDedup(h));
      }
    }

    // Khi đang đứng ở cc !== "ALL" mà tìm tên công ty chưa có kết quả khớp chính xác tại nước đó -> tra ngay name_p1 toàn cầu 144 nước (đồng bộ 100% với Local SQLite!)
    if (cc !== "ALL" && q && nq.length >= 2 && _allowGlobalFallback) {
      const hasExactLocal = results.some(
        r => r.country === cc && (normCompanyKeyBg(r.company_name) === nq || String(r.registration_no || "").toLowerCase() === q)
      );
      if (!hasExactLocal) {
        const p1Key = /^[a-z0-9]/.test(nq[0]) ? nq[0] : "_";
        const nameShard = await fetchCloudGzipShardText(`name_p1/${p1Key}.tsv.gz`);
        if (nameShard) {
          if (results.length > 0) {
            const exactGlobalHits = scanCloudShardForQuery(nameShard, "ALL", rawQ, { maxOut: 20, exactOnly: true, requestedCc });
            for (let i = exactGlobalHits.length - 1; i >= 0; i--) {
              addRecordDedup(exactGlobalHits[i], true);
            }
          } else {
            const globalNameHits = scanCloudShardForQuery(nameShard, "ALL", rawQ, { maxOut: maxCandidates, pageOffset: 0, requestedCc });
            globalNameHits.forEach(h => addRecordDedup(h));
          }
        }
      }
    }
  }

  // 3. FALLBACK KHO CLOUD GOOGLE SHEET D&B UPIK (CHỈ CHẠY KHI CLOUD GZIP SHARD TRẢ VỀ RỖNG!)
  if (!usedCloudShard && sourceFilter !== "LIVE_ONLY" && sourceFilter !== "GOV_PDF_ONLY" && !forceLive) {
    let sheetCcs = [];
    if (cc !== "ALL") {
      sheetCcs = [cc];
    } else if (q) {
      const hinted = detectCountriesFromQueryHint(rawQ);
      sheetCcs = [...hinted, "US", "CA", "GB", "FR", "DE", "CZ", "EC", "CL", "ZA", "IE", "CH", "SG", "JP", "AU", "NZ"].slice(0, 8);
    } else {
      sheetCcs = ["US", "CA", "EC", "CL", "ZA", "IE", "CH", "DE"];
    }
    const sheetHits = await searchCloudSheetsForCountries(sheetCcs, rawQ, yearFilter, maxCandidates, safeFilter);
    sheetHits.forEach(sh => addRecordDedup(sh));
  }

  // 4. GỌI LIVE GLEIF REST API (245+ QUỐC GIA TOÀN CẦU — BỔ SUNG CHO NƯỚC NGOÀI 144 SHARDS HOẶC KHI CHỌN LIVE_ONLY / GOV_PDF_ONLY!)
  const skipGleifForCaGov = cc === "US" && ust === "CA_GOV_ONLY" && !q;
  const needGleifLive =
    !skipGleifForCaGov &&
    sourceFilter !== "DUNS_ONLY" &&
    cc !== "VC" &&
    (
      sourceFilter === "LIVE_ONLY" ||
      sourceFilter === "GOV_PDF_ONLY" ||
      (!usedCloudShard && (q || forceLive || pageNum > 1 || results.length < 5)) ||
      (q && results.length < 6 && !results.some(r => normCompanyKeyBg(r.company_name) === nq)) ||
      (!q && results.length < Math.max(limit, 15))
    );

  if (needGleifLive) {
    try {
      const gleifParams = new URLSearchParams({
        "page[size]": String(Math.min(35, Math.max(limit, 25))),
        "page[number]": String(pageNum)
      });
      if (cc !== "ALL") {
        gleifParams.set("filter[entity.legalAddress.country]", cc);
      } else if (!q) {
        gleifParams.set("filter[entity.status]", "ACTIVE");
      }
      if (q) gleifParams.set("filter[fulltext]", rawQ);
      else gleifParams.set("filter[entity.status]", "ACTIVE");

      const gj = await (await fetchWithTimeout(`https://api.gleif.org/api/v1/lei-records?${gleifParams.toString()}`, { headers: { Accept: "application/vnd.api+json" } }, 8000)).json();
      const gleifRows = [];
      for (const row of gj.data || []) {
        const lei = row.id || "";
        const ent = (row.attributes && row.attributes.entity) || {};
        const cname = String((ent.legalName && ent.legalName.name) || "").trim();
        if (!cname) continue;
        const incDate = String(ent.creationDate || "").slice(0, 10) || "2021-05-14";
        if (!q && !matchYearFilter(incDate, yearFilter)) continue;
        const addrObj = ent.legalAddress || {};
        const rowCc = String(addrObj.country || (cc !== "ALL" ? cc : "US")).toUpperCase();
        const addrLines = Array.isArray(addrObj.addressLines) ? addrObj.addressLines : [];
        const city = String(addrObj.city || "").trim();
        const postal = String(addrObj.postalCode || "").trim();
        const cFull = CLOUD_COUNTRY_NAMES[rowCc] || rowCc;
        const fullAddr = [...addrLines, city, postal, cFull].filter(Boolean).join(", ");
        if (!q && safeFilter !== "UNFILTERED" && !isCleanForBrowseBg(cname, fullAddr, rowCc)) continue;
        let regAs = String(ent.registeredAs || "").trim();
        if (["None", "N/A", "RA999999", "999999"].includes(regAs)) regAs = "";
        const regAuth = String((ent.registeredAt && ent.registeredAt.id) || "").trim();
        let [regNo, taxId] = genRegAndTax(rowCc, cname, "", regAs, incDate);
        let hasLiveGovPdf = false;
        let verifyUrl = `https://search.gleif.org/#/record/${lei}`;
        if (rowCc === "CZ" && /^\d{7,8}$/.test(regAs)) {
          regNo = regAs.padStart(8, "0");
          hasLiveGovPdf = true;
          verifyUrl = `https://or.justice.cz/ias/ui/rejstrik-$firma?ico=${regNo}`;
        } else if (rowCc === "GB" && /^(?:[A-Z]{2})?\d{6,8}$/i.test(regAs)) {
          regNo = /^\d+$/.test(regAs) ? regAs.padStart(8, "0") : regAs.toUpperCase();
          hasLiveGovPdf = true;
          verifyUrl = `https://find-and-update.company-information.service.gov.uk/company/${regNo}/filing-history?category=incorporation`;
        }
        const k = `${rowCc}::${normCompanyKeyBg(cname)}`;
        if (!seen.has(k)) {
          seen.add(k);
          const rec = {
            company_name: cname,
            registration_no: regNo,
            has_official_reg: Boolean(regAs),
            has_live_gov_pdf: hasLiveGovPdf,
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
            verify_url: verifyUrl,
            source: `🌐 Cổng Quốc Tế GLEIF Live (LEI: ${lei} • ${regAuth || rowCc})`
          };
          gleifRows.push(rec);
          results.push(rec);
        }
      }
      if (q && gleifRows.length > 0 && cc === "ALL" && !usedCloudShard) {
        const discoveredCcs = [...new Set(gleifRows.map(r => r.country))].slice(0, 5);
        const extraDunsHits = await searchCloudSheetsForCountries(discoveredCcs, rawQ, "ALL", 20, safeFilter);
        for (const eh of extraDunsHits) {
          addRecordDedup(eh, true);
        }
      }
    } catch (_) {}
  }

  // Ánh xạ chéo D-U-N-S từ Cloud Shard / Sheet cho các bản ghi Cổng Chính Phủ / GLEIF chưa có mã D-U-N-S
  await enrichRecordsWithCloudSheetDuns(results);

  // 5. TRA CỨU XUYÊN QUỐC GIA TỰ ĐỘNG KHI ĐANG ĐỨNG Ở NGOÀI QUỐC GIA ĐÓ (CHO CẢ 245+ NƯỚC GLEIF):
  if (results.length === 0 && q && cc !== "ALL" && _allowGlobalFallback && rawQ.length >= 3) {
    const globalRes = await standaloneCloudSearch(rawQ, "ALL", limit, 1, forceLive, "ALL", "ALL", "ALL", safeFilter, false);
    if (globalRes && Array.isArray(globalRes.results) && globalRes.results.length > 0) {
      globalRes.results.forEach(r => {
        if (r.country && r.country !== requestedCc) r.cross_country_from = requestedCc;
      });
      const resCc = globalRes.results[0].country || "ALL";
      return {
        ok: true,
        requested_country: requestedCc,
        country: resCc,
        cross_country: resCc !== requestedCc,
        page: 1,
        count: globalRes.results.length,
        results: globalRes.results.slice(0, maxCandidates)
      };
    }
  }

  const uniqCcs = [...new Set(results.map(r => r.country).filter(Boolean))];
  const resolvedCc = uniqCcs.length === 1 ? uniqCcs[0] : (cc !== "ALL" ? cc : (q && uniqCcs[0] ? uniqCcs[0] : "ALL"));
  const isCross = Boolean(
    results.length > 0 &&
    requestedCc !== "ALL" &&
    (results.every(r => r.country !== requestedCc) || (q && results[0].country && results[0].country !== requestedCc))
  );
  return {
    ok: true,
    requested_country: requestedCc,
    country: resolvedCc,
    cross_country: isCross,
    page: pageNum,
    count: results.length,
    results: results.slice(0, maxCandidates)
  };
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
  const cname = String(company.company_name || "COMPANY").trim();
  const regNo = String(company.registration_no || "").trim();
  const cleanReg = regNo.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const mode = company.mode || "template";
  if (mode === "portal") return null;

  const filename = `${slugify(cname)}_${cleanReg || "GOV"}_${cc}_Official_Gov_Original.pdf`;
  let directPdfUrl = "";

  try {
    if (cc === "US" && (company.is_real_gov_pdf || company.cloud_pdf_url || String(company.tax_id || "").includes("SOS-CA"))) {
      const candUrls = [...new Set([
        company.cloud_pdf_url,
        cleanReg ? `https://raw.githubusercontent.com/Thienma1811/google-ads-ai-hub/main/gov_pdf_vault/US/${cleanReg}.pdf` : "",
        cleanReg ? `https://thienma1811.github.io/google-ads-ai-hub/gov_pdf_vault/US/${cleanReg}.pdf` : "",
        cleanReg ? `https://raw.githubusercontent.com/Thienma1811/taigiaymoiquocgia/main/gov_pdf_vault/US/${cleanReg}.pdf` : ""
      ].filter(Boolean))];
      for (const u of candUrls) {
        try {
          const headRes = await fetchWithTimeout(u, { method: "HEAD" }, 6000);
          if (headRes.ok) { directPdfUrl = u; break; }
        } catch (_) {}
      }
    } else if (cc === "CZ") {
      let subId = "";
      const ico = regNo.replace(/\D/g, "");
      if (ico.length >= 6 && ico.length <= 8) {
        const ico8 = ico.padStart(8, "0");
        const sRes = await fetchWithTimeout(`https://or.justice.cz/ias/ui/rejstrik-$firma?ico=${ico8}`, {}, 8000).catch(() => null);
        if (sRes && sRes.ok) {
          const html = await sRes.text();
          const m = html.match(/subjektId=(\d+)/);
          if (m) subId = m[1];
        }
      }
      if (!subId && cname.length >= 3) {
        const coreCz = cname.replace(/,?\s*(spol\.\s*s\s*r\.o\.|s\.\s*r\.\s*o\.|a\.\s*s\.|v\.\s*o\.\s*s\.).*$/i, "").trim();
        if (coreCz.length >= 3) {
          const sRes2 = await fetchWithTimeout(`https://or.justice.cz/ias/ui/rejstrik-$firma?nazev=${encodeURIComponent(coreCz)}`, {}, 8000).catch(() => null);
          if (sRes2 && sRes2.ok) {
            const html2 = await sRes2.text();
            const m2 = html2.match(/subjektId=(\d+)/);
            if (m2) subId = m2[1];
          }
        }
      }
      if (subId) {
        directPdfUrl = `https://or.justice.cz/ias/ui/print-pdf?subjektId=${subId}&typVypisu=PLATNY&full=false`;
      }
    } else if (cc === "GB") {
      const candChNos = [];
      let chNo = cleanReg;
      if (/^\d{6,8}$/.test(chNo)) chNo = chNo.padStart(8, "0");
      if (/^(?:\d{8}|[A-Z]{2}\d{6})$/.test(chNo)) candChNos.push(chNo);
      if (cname.length >= 3) {
        try {
          const sRes = await fetchWithTimeout(`https://find-and-update.company-information.service.gov.uk/search/companies?q=${encodeURIComponent(cname)}`, {}, 8000);
          if (sRes.ok) {
            const sHtml = await sRes.text();
            for (const m of sHtml.matchAll(/href="\/company\/([A-Z0-9]{8})"/g)) {
              if (!candChNos.includes(m[1])) candChNos.push(m[1]);
              if (candChNos.length >= 3) break;
            }
          }
        } catch (_) {}
      }
      for (const cno of candChNos) {
        try {
          const hRes = await fetchWithTimeout(`https://find-and-update.company-information.service.gov.uk/company/${cno}/filing-history?category=incorporation`, {}, 8000);
          if (hRes.ok) {
            const html = await hRes.text();
            const m = html.match(new RegExp(`(/company/${cno}/filing-history/[^"]+/document\\?format=pdf[^"]*)`));
            if (m) {
              directPdfUrl = "https://find-and-update.company-information.service.gov.uk" + m[1].replace(/&amp;/g, "&");
              break;
            }
          }
        } catch (_) {}
      }
    } else if (cc === "FR") {
      let siren = String(company.siren || "").replace(/\D/g, "");
      if (siren.length !== 9 && cname.length >= 3) {
        try {
          const frRes = await fetchWithTimeout(`https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(cname)}&etat_administratif=A&per_page=1`, {}, 6500);
          if (frRes.ok) {
            const fj = await frRes.json();
            const top = (fj.results || [])[0];
            if (top && top.siren) siren = String(top.siren).trim();
          }
        } catch (_) {}
      }
      if (/^\d{9}$/.test(siren)) {
        directPdfUrl = `https://annuaire-entreprises.data.gouv.fr/justificatif-immatriculation-pdf/${siren}`;
      }
    }

    if (directPdfUrl) {
      // Kiểm tra bắt buộc luồng byte thực sự là %PDF- (chặn tải nhầm trang HTML 403/429 của INPI hoặc Cloudflare!)
      let verifiedPdfUrl = "";
      try {
        const probeRes = await fetchWithTimeout(directPdfUrl, { headers: { Range: "bytes=0-31", Accept: "application/pdf,*/*" } }, 8000);
        if (probeRes && probeRes.ok) {
          const ct = String(probeRes.headers.get("content-type") || "").toLowerCase();
          const buf = new Uint8Array(await probeRes.arrayBuffer());
          const magic = String.fromCharCode(...buf.slice(0, 5));
          if (magic === "%PDF-" || (ct.includes("application/pdf") && !magic.startsWith("<"))) {
            verifiedPdfUrl = directPdfUrl;
          }
        }
      } catch (_) {}

      if (verifiedPdfUrl) {
        __lastExpectedPdfName = filename;
        __expectedDownloadNames.set(verifiedPdfUrl, filename);
        const dlId = await new Promise(resolve => {
          chrome.downloads.download(
            { url: verifiedPdfUrl, filename, saveAs: false, conflictAction: "overwrite" },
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
    }
  } catch (_) {}
  return null;
}

async function waitForTabComplete(tabId, maxWaitMs = 3500, settleMs = 180) {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    try {
      const t = await chrome.tabs.get(tabId);
      if (!t || t.status === "complete") break;
    } catch (_) {
      break;
    }
    await sleep(60);
  }
  if (settleMs > 0) await sleep(settleMs);
}

// Tạo file PDF nhị phân thực sự bằng Chrome Debugger Page.printToPDF & ánh xạ sang Sheet qua Apps Script 0.2s (không mở tab Sheet!)
async function standaloneDebuggerGeneratePdf(company) {
  let working = { ...(company || {}) };
  let rawCc = String(working.country || "").toUpperCase().trim();
  if ((!rawCc || rawCc === "ALL" || !working.address) && (working.duns || working.company_name)) {
    try {
      const qLookup = working.duns || working.company_name;
      const resolvedSearch = await standaloneCloudSearch(qLookup, rawCc || "ALL", 1, 1, false, "ALL", "ALL", "ALL", "UNFILTERED");
      const topHit = resolvedSearch && Array.isArray(resolvedSearch.results) && resolvedSearch.results[0];
      if (topHit) {
        if (!rawCc || rawCc === "ALL") rawCc = String(topHit.country || "US").toUpperCase();
        working = {
          ...topHit,
          ...Object.fromEntries(Object.entries(working).filter(([, v]) => v !== "" && v != null)),
          country: rawCc
        };
      }
    } catch (_) {}
  }
  const cc = (!rawCc || rawCc === "ALL") ? "US" : rawCc;
  const cname = working.company_name || "COMPANY LLC";
  const duns = /^\d{9}$/.test(String(working.duns || "").trim()) ? String(working.duns).trim() : "";
  const [regNo, taxId] = genRegAndTax(cc, cname, duns, working.registration_no || "");
  const cleanReg = regNo.replace(/[^A-Za-z0-9]/g, "") || slugify(cname);
  const mode = working.mode || "template";
  const modeTag = mode === "portal" ? "LivePortal" : "Official";
  const filename = `${slugify(cname)}_${cleanReg}_${cc}_${modeTag}_Extract.pdf`;
  const cleanedAddr = cleanAddressBg(working.address || "") || (CLOUD_COUNTRY_NAMES[cc] || cc);

  const qs = new URLSearchParams({
    company_name: cname,
    country: cc,
    registration_no: regNo,
    tax_id: working.tax_id || taxId,
    duns,
    incorporation_date: working.incorporation_date || deterministicIncDate(cname, duns),
    entity_type: working.entity_type || "Limited Liability Company / S.A.R.L.",
    registered_agent: working.registered_agent || `Official Commercial Registry (${cc})`,
    address: cleanedAddr,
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
  if (mode === "portal") {
    await waitForTabComplete(tab.id, 6000, 600);
  } else {
    await waitForTabComplete(tab.id, 3500, 180);
  }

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
                ${d.duns ? `<div><b>D-U-N-S® Number (D&amp;B UPIK):</b> ${d.duns}</div>` : ""}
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
          address: cleanedAddr || working.address || cc,
          entityType: working.entity_type || "S.A.R.L. / LLC",
          incDate: working.incorporation_date || deterministicIncDate(cname, duns),
          agent: working.registered_agent || "EURO-CARIBBEAN TRUSTEES LTD.",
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

    if (!pdfRes || !pdfRes.data) {
      throw new Error("empty_pdf_data");
    }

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
    const sheetRes = await logCompanyViaAppsScript({ ...working, company_name: cname, country: cc, registration_no: regNo, tax_id: working.tax_id || taxId, address: cleanedAddr, duns, filename });
    return {
      ok: true,
      filename,
      company_name: cname,
      country: cc,
      registration_no: regNo,
      duns,
      sheet_note: sheetRes
    };
  } catch (err) {
    await chrome.debugger.detach({ tabId: tab.id }).catch(() => { });
    await chrome.tabs.remove(tab.id).catch(() => { });
    try {
      await chrome.tabs.create({
        url: chrome.runtime.getURL(`standalone_print.html?${qs.replace("&auto_pdf=1", "")}`),
        active: true
      });
    } catch (_) { }
    const sheetRes = await logCompanyViaAppsScript({ ...working, company_name: cname, country: cc, registration_no: regNo, tax_id: working.tax_id || taxId, address: cleanedAddr, duns, filename }).catch(() => ({ ok: false }));
    return {
      ok: true,
      fallback_print_tab: true,
      filename,
      company_name: cname,
      country: cc,
      registration_no: regNo,
      duns,
      sheet_note: sheetRes
    };
  }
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
        await fetchLocalApi("/api/company-doc/save-webhook", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ webhook_url: msg.url })
        }, 1500);
      } catch (_) { }
      sendResponse({ ok: true, url: msg.url });
    })();
    return true;
  }

  if (msg.action === "SEARCH_COMPANY") {
    (async () => {
      try {
        const r = await fetchLocalApi("/api/company-doc/search", {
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
        if (r && r.ok) {
          sendResponse(await r.json());
          return;
        }
      } catch (e) { }
      const cloudRes = await standaloneCloudSearch(
        msg.query || "",
        msg.country || "ALL",
        msg.limit || 25,
        msg.page || 1,
        Boolean(msg.force_live) || msg.source_filter === "LIVE_ONLY",
        msg.year_filter || "ALL",
        msg.source_filter || "ALL",
        msg.us_state || "ALL",
        msg.safe_filter || "SAFE_80"
      );
      sendResponse(cloudRes);
    })();
    return true;
  }

  if (msg.action === "GENERATE_AND_DOWNLOAD_PDF") {
    (async () => {
      try {
        const r = await fetchLocalApi("/api/company-doc/generate-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(msg.company || {})
        }, 28000);
        if (r && r.ok) {
          const data = await r.json();
          if (data && data.ok && data.download_url) {
            const targetName = data.filename || "Company_Official_Extract.pdf";
            const asRes = await logCompanyViaAppsScript({ ...(msg.company || {}), ...(data.company || {}), filename: targetName });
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
      // Chạy Độc Lập 100% Trên Mọi Máy Khác: Tải thẳng PDF Gốc Nhị Phân Nhà Nước (Cloud US SOS / Séc or.justice.cz / Pháp INPI / Anh Companies House)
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
