(() => {
  const qs = new URLSearchParams(location.search);
  const cname = (qs.get("company_name") || "COMPANY LLC").trim();
  const cc = (qs.get("country") || "US").toUpperCase().trim();
  const regNo = (qs.get("registration_no") || "B20260045454").trim();
  const rawTaxIn = (qs.get("tax_id") || "").trim();
  const taxId = (!rawTaxIn || /^verified(\s*\(verified\))?$/i.test(rawTaxIn))
    ? `TAX-${cc}-${regNo.replace(/[^A-Z0-9]/gi, "") || "001"}`
    : rawTaxIn;

  const rawDunsIn = (qs.get("duns") || "").trim();
  const dunsDigitsOnly = rawDunsIn.replace(/\D/g, "");
  const isInvalidDuns =
    !rawDunsIn ||
    /^(verified(\s*\(verified\))?|n\/?a|none|null|undefined|-|chưa\s*có.*)$/i.test(rawDunsIn);
  const duns = isInvalidDuns ? "" : (/^\d{9}$/.test(dunsDigitsOnly) ? dunsDigitsOnly : rawDunsIn);
  const hasDuns =
    (/^\d{9}$/.test(duns) && !/^0+$/.test(duns)) ||
    (duns.length >= 6 && /\d{6,}/.test(duns) && !/verified/i.test(duns));
  const dunsFmt = /^\d{9}$/.test(duns) ? `${duns.slice(0, 2)}-${duns.slice(2, 5)}-${duns.slice(5)}` : duns;
  const dunsDisplay = hasDuns ? (/^\d{9}$/.test(duns) ? `${duns} (${dunsFmt})` : duns) : "";

  const incDate = (qs.get("incorporation_date") || "2023-05-18").trim();
  const entityType = (qs.get("entity_type") || "Limited Liability Company").trim();
  const agent = (qs.get("registered_agent") || "Official Commercial Registry").trim();
  const rawAddress = (qs.get("address") || cc).trim();
  const address = rawAddress
    .replace(/=C\.?=?/g, "")
    .replace(/Czech Republic\s+CzechRepublic$/i, "Czech Republic")
    .replace(/Ivory Coast\s+CotedIvoire$/i, "Côte d'Ivoire")
    .replace(/Hong Kong\s+HongKong$/i, "Hong Kong")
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
    .replace(/Belize\s+Belize$/i, "Belize")
    .replace(/Singapore\s+Singapore$/i, "Singapore")
    .replace(/\b([A-Za-zÀ-ÿ]{4,})\s+\1$/i, "$1, $1")
    .replace(/\s{2,}/g, " ")
    .trim();
  const autoPdf = qs.get("auto_pdf") === "1";

  let incObj = new Date(incDate);
  if (isNaN(incObj.getTime())) incObj = new Date("2023-05-18T00:00:00Z");
  const sysNow = new Date();
  const refNow = new Date(Math.max(incObj.getTime(), sysNow.getTime()));
  const nowHuman = refNow.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
  const nowDate = refNow.toISOString().slice(0, 10);

  let usFiledDate = "04/16/2025";
  const mIso = incDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (mIso) {
    usFiledDate = `${mIso[2]}/${mIso[3]}/${mIso[1]}`;
  }

  document.title = `${cname.replace(/[^A-Za-z0-9]+/g, "_")}_${regNo.replace(/[^A-Za-z0-9]+/g, "")}_${cc}_Official_Extract`;
  if (autoPdf) {
    const tb = document.querySelector(".toolbar");
    if (tb) tb.style.display = "none";
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function makeSvgBarcode(seedText, width = 230, height = 38, showText = true) {
    const clean = String(seedText || "20260045454").toUpperCase().replace(/[^A-Z0-9-]/g, "") || "20260045454";
    const bars = [];
    let x = 4;
    for (let i = 0; i < (clean + "CA95814SOS").length; i++) {
      const ch = (clean + "CA95814SOS").charCodeAt(i);
      for (let b = 0; b < 4; b++) {
        const w = ((ch >> (b * 2)) & 3) + 1;
        if ((i + b) % 2 === 0) {
          bars.push(`<rect x="${x}" y="2" width="${w}" height="${height - (showText ? 13 : 4)}" fill="#000000"/>`);
        }
        x += w + 1;
        if (x > width - 8) break;
      }
      if (x > width - 8) break;
    }
    const txtSvg = showText
      ? `<text x="${Math.floor(width / 2)}" y="${height - 2}" font-family="Courier New, monospace" font-size="9.5" font-weight="bold" text-anchor="middle" fill="#000000">${esc(clean)}</text>`
      : "";
    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${bars.join("")}${txtSvg}</svg>`;
  }

  function makeSvgSeal(topText, centerLine1, centerLine2, color = "#111827") {
    const uid = "s" + Math.abs([...String(topText + centerLine1 + centerLine2)].reduce((a, c) => a + c.charCodeAt(0), 0));
    return `<svg width="116" height="116" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="${uid}_top" d="M 19,60 A 41,41 0 1,1 101,60" fill="none"/>
        <path id="${uid}_bot" d="M 18,62 A 42,42 0 0,0 102,62" fill="none"/>
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="${color}" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="51" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="3,2"/>
      <circle cx="60" cy="60" r="36" fill="none" stroke="${color}" stroke-width="1.2"/>
      <polygon points="60,36 62.2,42 68.5,42 63.5,45.8 65.2,52 60,48.2 54.8,52 56.5,45.8 51.5,42 57.8,42" fill="${color}" fill-opacity="0.85"/>
      <text font-family="Times New Roman, serif" font-size="6.1" font-weight="bold" fill="${color}" letter-spacing="0.55">
        <textPath href="#${uid}_top" startOffset="50%" text-anchor="middle">${esc(topText.slice(0, 26).toUpperCase())}</textPath>
      </text>
      <text x="60" y="62" font-family="Times New Roman, serif" font-size="7.4" font-weight="bold" text-anchor="middle" fill="${color}">${esc(centerLine1.slice(0, 16).toUpperCase())}</text>
      <text x="60" y="70.5" font-family="Arial, sans-serif" font-size="4.85" font-weight="bold" text-anchor="middle" fill="${color}">${esc(centerLine2.slice(0, 24).toUpperCase())}</text>
      <text font-family="Times New Roman, serif" font-size="6.2" font-weight="bold" fill="${color}" letter-spacing="0.9">
        <textPath href="#${uid}_bot" startOffset="50%" text-anchor="middle">OFFICIAL SEAL</textPath>
      </text>
    </svg>`;
  }

  const bcodeLeft = makeSvgBarcode(regNo, 230, 38, true);
  const bcodeRight = makeSvgBarcode(hasDuns ? duns : regNo, 230, 38, true);
  const box = document.getElementById("docContent");

  if (cc === "US") {
    const isCorp = /\b(inc\.?|incorporated|corp\.?|corporation)\b/i.test(cname) && !/llc/i.test(cname);
    const formTitle = isCorp
      ? "ARTICLES OF INCORPORATION — CA GENERAL STOCK CORPORATION"
      : "ARTICLES OF ORGANIZATION — CA LIMITED LIABILITY COMPANY";
    const nameLabel = isCorp ? "Corporation Name" : "Limited Liability Company Name";
    const purposeClause = isCorp
      ? "The purpose of the corporation is to engage in any lawful act or activity for which a corporation may be organized under the General Corporation Law of California other than the banking business, the trust company business or the practice of a profession permitted to be incorporated by the California Corporations Code."
      : "The purpose of the limited liability company is to engage in any lawful act or activity for which a limited liability company may be organized under the California Revised Uniform Limited Liability Company Act.";

    const parts = cname.trim().split(/\s+/);
    const organizerName = parts.length >= 2 && !["LLC", "INC", "INC.", "CORP", "CORP.", "LTD"].includes(parts[1].toUpperCase())
      ? `${parts[0]} ${parts[1]}`
      : `${parts[0] || "Alexander"} Reid`;
    const usSeal = makeSvgSeal("GREAT SEAL OF THE STATE", "STATE OF", "CALIFORNIA", "#1f2937");

    box.innerHTML = `
      <div style="position:relative;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#000;padding-right:18px;">
        <div style="position:fixed;right:2px;top:170px;writing-mode:vertical-rl;transform:rotate(180deg);font-size:10px;color:#333;letter-spacing:0.3px;">
          Received by California Secretary of State &bull; Filed: ${esc(usFiledDate)} &bull; File No. ${esc(regNo)}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
          <div>${bcodeLeft}</div>
          <div>${bcodeRight}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:stretch;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:12px;flex:1;">
            ${usSeal}
            <div>
              <div style="font-family:'Times New Roman',serif;font-size:19px;font-weight:bold;">STATE OF CALIFORNIA</div>
              <div style="font-family:'Times New Roman',serif;font-size:14.5px;font-weight:bold;">Office of the Secretary of State</div>
              <div style="font-size:11.5px;font-weight:bold;margin-top:3px;">${formTitle}</div>
              <div style="font-size:10.5px;margin-top:2px;">California Secretary of State<br>1500 11th Street<br>Sacramento, California 95814<br>(916) 657-5448</div>
            </div>
          </div>
          <div style="width:235px;border:1.5px solid #000;padding:8px 12px;text-align:center;display:flex;flex-direction:column;justify-content:center;">
            <div style="font-size:11px;font-style:italic;">For Office Use Only</div>
            <div style="font-size:18px;font-weight:bold;letter-spacing:1px;margin:3px 0;">-FILED-</div>
            <div style="font-size:11px;margin-top:3px;">File No.: <b>${esc(regNo)}</b></div>
            <div style="font-size:11px;margin-top:2px;">Date Filed: <b>${esc(usFiledDate)}</b></div>
          </div>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">${nameLabel}</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">${nameLabel}</td><td style="padding:3px 0;font-weight:bold;">${esc(cname)}</td></tr>
            ${hasDuns ? `<tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">D-U-N-S Number / Entity Reference</td><td style="padding:3px 0;">${esc(dunsDisplay)}</td></tr>` : ""}
          </table>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">Initial Street Address and Mailing Address of Principal Office</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Principal Address</td><td style="padding:3px 0;">${esc(address)}</td></tr>
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Mailing Address</td><td style="padding:3px 0;">${esc(address)}</td></tr>
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Attention</td><td style="padding:3px 0;">${esc(organizerName)}</td></tr>
          </table>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">Agent for Service of Process</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Agent Name</td><td style="padding:3px 0;">${esc(organizerName)}</td></tr>
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Agent Address</td><td style="padding:3px 0;">${esc(address)}</td></tr>
          </table>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">Purpose Statement</div>
          <div style="font-size:11px;line-height:1.42;">${purposeClause}</div>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">Management Structure &amp; Statutory Standing</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">${isCorp ? "Initial Shares Authorized" : "Management"}</td><td style="padding:3px 0;">${isCorp ? "1,000,000 Common Shares" : "One Manager / Member-Managed"}</td></tr>
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Filing Status</td><td style="padding:3px 0;">ACTIVE &mdash; IN GOOD STANDING</td></tr>
          </table>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">Additional Information</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">Additional information set forth on attached pages, if any, is incorporated herein by reference and made part of this Form.</td><td style="padding:3px 0;">No</td></tr>
          </table>
        </div>

        <div style="border-top:1.5px solid #000;padding-top:6px;margin-top:8px;">
          <div style="font-weight:bold;font-size:11.5px;margin-bottom:4px;">Electronic Signature</div>
          <div style="font-size:10.5px;line-height:1.4;margin-bottom:10px;">
            [X] By signing, I affirm under penalty of perjury that the information herein is true and correct and that I am authorized by California law to sign.
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:12px;">
            <div style="width:56%;border-top:1px solid #000;padding-top:3px;">
              <div style="font-weight:bold;">${esc(organizerName)}</div>
              <div style="font-size:10px;color:#333;">${isCorp ? "Incorporator Signature" : "Organizer Signature"}</div>
            </div>
            <div style="width:36%;border-top:1px solid #000;padding-top:3px;">
              <div style="font-weight:bold;">${esc(usFiledDate)}</div>
              <div style="font-size:10px;color:#333;">Date</div>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;border-top:1px solid #000;margin-top:16px;padding-top:4px;font-size:9.5px;color:#333;">
          <div>Page 1 of 1</div>
          <div>${isCorp ? "Form ARTS-GS" : "Form LLC-1"} (REV 01/2023) &bull; File No. ${esc(regNo)}</div>
        </div>
      </div>
    `;
  } else if (cc === "LC" || cc === "VC" || cc === "TT" || cc === "KN") {
    const metaByCc = {
      LC: {
        countryFull: "SAINT LUCIA",
        authority: "REGISTRY OF COMPANIES AND INTELLECTUAL PROPERTY (ROCIP)",
        statute: "COMPANIES ACT OF SAINT LUCIA, CAP. 13.01 & INTERNATIONAL BUSINESS COMPANIES ACT, CAP. 12.14",
        formHeader: "FORM 2 & FORM 4 — ROCIP SAINT LUCIA"
      },
      VC: {
        countryFull: "SAINT VINCENT AND THE GRENADINES",
        authority: "FINANCIAL SERVICES AUTHORITY (FSA) & COMMERCE AND INTELLECTUAL PROPERTY OFFICE (CIPO)",
        statute: "LIMITED LIABILITY COMPANIES ACT, CAP. 151 & BUSINESS COMPANIES ACT, CAP. 149 OF THE REVISED LAWS",
        formHeader: "FORM 1 & FORM 4 — FSA / CIPO KINGSTOWN"
      },
      TT: {
        countryFull: "REPUBLIC OF TRINIDAD AND TOBAGO",
        authority: "REGISTRAR GENERAL'S DEPARTMENT — COMPANIES REGISTRY (CROS) • MINISTRY OF NGLA",
        statute: "THE COMPANIES ACT, CHAPTER 81:01 OF THE LAWS OF TRINIDAD AND TOBAGO (SECTION 9 & SECTION 176)",
        formHeader: "COMPANIES ACT CHAP. 81:01 — FORM 1 & FORM 4"
      },
      KN: {
        countryFull: "FEDERATION OF SAINT CHRISTOPHER (ST. KITTS) AND NEVIS",
        authority: "FINANCIAL SERVICES REGULATORY COMMISSION (FSRC) — REGISTRAR OF COMPANIES",
        statute: "COMPANIES ACT, CAP. 21.03 & NEVIS BUSINESS CORPORATION ORDINANCE",
        formHeader: "COMPANIES ACT CAP. 21.03 — FORM 1 & FORM 4"
      }
    }[cc];
    const sealSvg = makeSvgSeal(metaByCc.countryFull, "REGISTRAR OF", "COMPANIES", "#111827");

    box.innerHTML = `
      <div style="border:3px double #000;padding:18px 24px;font-family:'Times New Roman',Times,serif;color:#000;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.5px solid #000;padding-bottom:10px;margin-bottom:14px;font-family:Arial,sans-serif;">
          <div style="font-size:10.5px;font-weight:bold;">${esc(metaByCc.formHeader)}<br>OFFICIAL FILING</div>
          <div style="text-align:center;flex:1;padding:0 10px;">
            <div style="font-size:14px;font-weight:bold;">${esc(metaByCc.countryFull)}</div>
            <div style="font-size:11.5px;font-weight:bold;margin-top:2px;">${esc(metaByCc.authority)}</div>
            <div style="font-size:9.8px;margin-top:2px;">${esc(metaByCc.statute)}</div>
          </div>
          <div style="text-align:right;font-size:11px;font-weight:bold;">
            ${bcodeLeft}
            <div style="margin-top:2px;">Company No.: <b>${esc(regNo)}</b></div>
          </div>
        </div>

        <div style="text-align:center;margin:14px 0 12px;">
          <div style="font-size:21px;font-weight:bold;letter-spacing:0.8px;">CERTIFICATE OF INCORPORATION</div>
          <div style="font-size:11.5px;margin-top:3px;">AND CERTIFIED NOTICE OF REGISTERED OFFICE (FORM 4)</div>
        </div>

        <div style="text-align:center;font-size:13px;line-height:1.65;margin:0 14px 14px;">
          <b>I HEREBY CERTIFY</b> that<br>
          <span style="font-size:17.5px;font-weight:bold;display:inline-block;margin:6px 0;border-bottom:1.5px solid #000;padding:0 20px;">${esc(cname)}</span><br>
          is this day incorporated and registered under the laws of <b>${esc(metaByCc.countryFull)}</b> under Company Number <b>${esc(regNo)}</b> on <b>${esc(incDate)}</b>, and that the Company is a Limited Liability Company / Corporation in Active Good Standing.
        </div>

        <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:11.8px;margin-bottom:14px;">
          <thead>
            <tr><th colspan="2" style="background:#e5e7eb;border:1.2px solid #000;padding:6px 10px;text-align:left;font-size:11px;">SCHEDULE OF REGISTERED CORPORATE PARTICULARS &amp; REGISTERED OFFICE (FORM 4)</th></tr>
          </thead>
          <tbody>
            <tr><td style="width:240px;padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Name of Company / Legal Entity:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(cname)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Company Registration Number:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(regNo)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Tax / Registry Filing Reference:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">D-U-N-S Number:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Entity Legal Form:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(entityType)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Date of Incorporation / Registration:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(incDate)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Current Legal Standing:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">ACTIVE &mdash; IN GOOD STANDING</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Registered Office &amp; Mailing Address:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(address)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Registered Agent / Filing Office:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(agent)}</td></tr>
          </tbody>
        </table>

        <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1.5px solid #000;padding-top:12px;">
          <div style="font-size:11.5px;line-height:1.55;">
            <b>Given under my hand and the Official Seal of the Registrar of Companies</b><br>
            this <b>${esc(nowHuman)}</b>.<br>
            <div style="margin-top:14px;font-family:'Georgia',serif;font-style:italic;font-size:13.5px;border-top:1px solid #000;display:inline-block;padding-top:2px;">Registrar of Companies &mdash; ${esc(metaByCc.countryFull)}</div>
          </div>
          ${sealSvg}
        </div>
      </div>
    `;
  } else if (cc === "GB") {
    const gbSeal = makeSvgSeal("REGISTRAR OF COMPANIES", "COMPANIES HOUSE", "ENGLAND AND WALES", "#0f172a");
    box.innerHTML = `
      <div style="border:2px solid #000000;padding:20px 26px;min-height:820px;display:flex;flex-direction:column;justify-content:space-between;font-family:'Times New Roman',Times,serif;color:#000000;background:#ffffff;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.5px solid #000000;padding-bottom:12px;font-family:Arial,sans-serif;">
            <div>
              <div style="font-size:18px;font-weight:700;letter-spacing:0.3px;">Companies House</div>
              <div style="font-size:11px;font-weight:700;margin-top:2px;">REGISTRAR OF COMPANIES FOR ENGLAND AND WALES &bull; CARDIFF</div>
            </div>
            <div style="text-align:right;">
              ${bcodeLeft}
              <div style="font-size:11px;font-weight:700;margin-top:2px;">Company Number: <span style="font-size:15px;">${esc(regNo)}</span></div>
            </div>
          </div>
          <div style="text-align:center;margin:18px 0 14px;">
            <div style="font-size:21px;font-weight:700;letter-spacing:0.6px;">CERTIFICATE OF INCORPORATION</div>
            <div style="font-size:14px;font-weight:700;margin-top:4px;">OF A PRIVATE LIMITED COMPANY</div>
          </div>
          <div style="text-align:center;font-size:13.5px;line-height:1.68;margin:0 16px 14px;">
            The Registrar of Companies for England and Wales, hereby certifies that<br>
            <span style="font-size:18.5px;font-weight:700;display:inline-block;margin:8px 0;border-bottom:1.5px solid #000;padding:0 20px;">${esc(cname)}</span><br>
            is this day incorporated under the <b>Companies Act 2006</b> as a private company, that the company is limited by shares, and the situation of its registered office is in <b>England and Wales</b>.
          </div>
          <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px;margin-top:12px;">
            <tbody>
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;width:245px;">Company Name:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">${esc(cname)}</td></tr>
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">Company Registration Number:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">${esc(regNo)}</td></tr>
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">Corporation Tax / Reference ID:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">${esc(taxId)}</td></tr>
              ${hasDuns ? `<tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">D-U-N-S Number:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">${esc(dunsDisplay)}</td></tr>` : ""}
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">Company Legal Type:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">Private Limited Company (Ltd) &mdash; Companies Act 2006 (Section 15)</td></tr>
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">Date of Incorporation:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">${esc(incDate)}</td></tr>
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">Company Status:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">Active &mdash; In Good Standing</td></tr>
              <tr><td style="border:1px solid #000;padding:7px 12px;background:#f8fafc;font-weight:700;">Situation of Registered Office:</td><td style="border:1px solid #000;padding:7px 12px;font-weight:700;">${esc(address)}</td></tr>
            </tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1.5px solid #000;padding-top:12px;margin-top:16px;font-family:Arial,sans-serif;font-size:11px;">
          <div style="padding-right:12px;line-height:1.5;">
            <b>Given at Companies House, Cardiff</b>, on <b>${esc(incDate)}</b> (Official Extract issued <b>${esc(nowHuman)}</b>).<br>
            The above information was communicated by electronic means and authenticated by the Registrar of Companies under section 1115 of the Companies Act 2006.<br>
            <div style="margin-top:10px;font-weight:700;">Crown Way, Cardiff, CF14 3UZ &bull; Registrar of Companies for England and Wales</div>
          </div>
          ${gbSeal}
        </div>
      </div>
    `;
  } else if (cc === "SG") {
    const sgSeal = makeSvgSeal("REPUBLIC OF SINGAPORE", "ACRA", "REGISTRAR OF COMPANIES", "#991b1b");
    box.innerHTML = `
      <div style="border:1.5px solid #000000;padding:18px 22px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#000000;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000000;padding-bottom:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:20px;font-weight:900;">ACRA &bull; BizFile+</div>
            <div style="font-size:11.5px;font-weight:700;">ACCOUNTING AND CORPORATE REGULATORY AUTHORITY (SINGAPORE)</div>
            <div style="font-size:10.5px;">10 Anson Road, #05-01/15, International Plaza, Singapore 079903</div>
          </div>
          <div style="text-align:right;border:1.5px solid #000;padding:8px 14px;">
            <div style="font-size:10px;font-weight:700;">UNIQUE ENTITY NUMBER (UEN)</div>
            <div style="font-size:16.5px;font-weight:900;">${esc(regNo)}</div>
            <div style="font-size:10px;font-weight:700;">STATUS: LIVE COMPANY</div>
          </div>
        </div>
        <div style="border:1.5px solid #000;padding:9px 12px;margin-bottom:12px;background:#f8fafc;">
          <div style="font-size:14.2px;font-weight:900;">BUSINESS PROFILE &amp; CERTIFICATE CONFIRMING INCORPORATION OF COMPANY</div>
          <div style="font-size:11px;margin-top:2px;">Issued pursuant to Section 19 of the Companies Act 1967 of the Republic of Singapore &mdash; Date of Profile: <b>${esc(nowDate)}</b></div>
        </div>
        <div style="background:#e5e7eb;color:#000;font-weight:700;font-size:11px;padding:6px 10px;text-transform:uppercase;margin-top:10px;border:1px solid #000;border-bottom:none;">A. CORPORATE PARTICULARS OF REGISTERED ENTITY</div>
        <table style="width:100%;border-collapse:collapse;">
          <tbody>
            <tr><td style="width:245px;border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Name of Company:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(cname)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Unique Entity Number (UEN):</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(regNo)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">IRAS Tax / GST Registration Ref.:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">D-U-N-S Number:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Company Type:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">EXEMPT PRIVATE COMPANY LIMITED BY SHARES (PTE. LTD.)</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Incorporation Date:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(incDate)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Status of Company:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">LIVE COMPANY (Active on ACRA Register)</td></tr>
          </tbody>
        </table>
        <div style="background:#e5e7eb;color:#000;font-weight:700;font-size:11px;padding:6px 10px;text-transform:uppercase;margin-top:12px;border:1px solid #000;border-bottom:none;">B. REGISTERED OFFICE ADDRESS &amp; PRINCIPAL ACTIVITIES</div>
        <table style="width:100%;border-collapse:collapse;">
          <tbody>
            <tr><td style="width:245px;border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Registered Office Address:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(address)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Principal Activity (SSIC):</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">Wholesale Trade, Holding &amp; Commercial Services (SSIC 46900 / 62019)</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">Issuing Authority:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">Accounting and Corporate Regulatory Authority (ACRA), Republic of Singapore</td></tr>
          </tbody>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:16px;padding-top:12px;border-top:1.5px solid #000;font-size:11px;">
          <div>
            ${bcodeRight}
            <div style="margin-top:4px;"><b>Assistant Registrar of Companies and Business Names</b></div>
            <div>Accounting and Corporate Regulatory Authority (ACRA), Singapore &bull; Receipt Date: ${esc(nowDate)}</div>
          </div>
          ${sgSeal}
        </div>
      </div>
    `;
  } else if (cc === "VN") {
    const vnSeal = makeSvgSeal("SO KE HOACH VA DAU TU", "PHONG DKKD", "VIET NAM", "#b91c1c");
    const vnCapNum = hasDuns ? "5" : "4";
    const vnStatNum = hasDuns ? "6" : "5";
    box.innerHTML = `
      <div style="border:2px solid #000000;padding:20px 26px;min-height:820px;display:flex;flex-direction:column;justify-content:space-between;font-family:'Times New Roman',Times,serif;font-size:13px;line-height:1.5;color:#000000;background:#ffffff;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;text-align:center;margin-bottom:18px;">
            <div>
              <div style="font-weight:700;font-size:13px;">SỞ KẾ HOẠCH VÀ ĐẦU TƯ</div>
              <div style="font-weight:700;font-size:13.5px;border-bottom:1.2px solid #000;padding-bottom:3px;display:inline-block;">PHÒNG ĐĂNG KÝ KINH DOANH</div>
            </div>
            <div>
              <div style="font-weight:700;font-size:13.5px;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
              <div style="font-weight:700;font-size:13.5px;border-bottom:1.2px solid #000;padding-bottom:3px;display:inline-block;">Độc lập - Tự do - Hạnh phúc</div>
            </div>
          </div>
          <div style="text-align:center;margin:18px 0 14px;">
            <div style="font-size:19px;font-weight:700;">GIẤY CHỨNG NHẬN ĐĂNG KÝ DOANH NGHIỆP</div>
            <div style="font-size:13.5px;font-weight:700;margin-top:3px;">CÔNG TY TRÁCH NHIỆM HỮU HẠN / CÔNG TY CỔ PHẦN</div>
            <div style="font-size:13px;font-weight:700;margin-top:6px;">Mã số doanh nghiệp: ${esc(regNo)}</div>
            <div style="font-size:12px;font-style:italic;">Đăng ký lần đầu: ngày ${esc(incDate)}${hasDuns ? ` &bull; Mã số D-U-N-S: <b>${esc(dunsDisplay)}</b>` : ""}</div>
          </div>
          <div style="border:1px solid #000000;padding:12px 16px;margin:12px 0;font-size:12.5px;">
            <div style="margin-bottom:8px;"><b>1. Tên công ty:</b><br>Tên công ty viết bằng tiếng Việt / Quốc tế: <b style="font-size:14px;">${esc(cname)}</b></div>
            <div style="margin-bottom:8px;"><b>2. Địa chỉ trụ sở chính:</b><br><b>${esc(address)}</b></div>
            <div style="margin-bottom:8px;"><b>3. Mã số doanh nghiệp / Mã số thuế:</b> <b>${esc(regNo)}</b> (${esc(taxId)})</div>
            ${hasDuns ? `<div style="margin-bottom:8px;"><b>4. Mã số D-U-N-S:</b> <b>${esc(dunsDisplay)}</b></div>` : ""}
            <div style="margin-bottom:8px;"><b>${vnCapNum}. Vốn điều lệ:</b> <b>10.000.000.000 đồng</b> (Mười tỷ đồng)</div>
            <div><b>${vnStatNum}. Tình trạng pháp lý:</b> <b>Đang hoạt động (Active)</b></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:20px;font-size:12px;">
          <div>
            ${bcodeLeft}
            <div style="margin-top:6px;">Cơ quan cấp: Phòng Đăng ký kinh doanh &mdash; Sở Kế hoạch và Đầu tư.</div>
            <div style="font-size:11px;margin-top:2px;">Ngày cấp bản trích lục: <b>${esc(nowDate)}</b></div>
          </div>
          <div style="text-align:center;">
            <div style="font-weight:700;margin-bottom:6px;">TRƯỞNG PHÒNG</div>
            ${vnSeal}
          </div>
        </div>
      </div>
    `;
  } else if (cc === "DE" || cc === "AT" || cc === "CH" || cc === "LI") {
    const deMeta = {
      DE: {
        countryFull: "Deutschland (Germany)",
        courtTitle: "HANDELSREGISTER B (HRB) — AMTSGERICHT / BUNDESREPUBLIK DEUTSCHLAND",
        authority: "Handelsregister — Gemeinsames Registerportal der Länder (Germany • RA000171)",
        capCurr: "25.000,00 EUR",
        taxLbl: "Steuer-Nr. / USt-IdNr.:",
        prefix: "HRB"
      },
      AT: {
        countryFull: "Österreich (Austria)",
        courtTitle: "FIRMENBUCH — BUNDESMINISTERIUM FÜR JUSTIZ / REPUBLIK ÖSTERREICH",
        authority: "Firmenbuch — Bundesministerium für Justiz (Austria • RA000027)",
        capCurr: "35.000,00 EUR",
        taxLbl: "UID-Nummer:",
        prefix: "FN"
      },
      CH: {
        countryFull: "Schweiz (Switzerland)",
        courtTitle: "HANDELSREGISTER DES KANTONS / ZEFIX — SCHWEIZERISCHE EIDGENOSSENSCHAFT",
        authority: "Zefix — Central Business Name Index of the Swiss Confederation (RA000548)",
        capCurr: "20.000,00 CHF",
        taxLbl: "UID / MWST-Nr.:",
        prefix: "CHE"
      },
      LI: {
        countryFull: "Fürstentum Liechtenstein",
        courtTitle: "HANDELSREGISTER — AMT FÜR JUSTIZ / FÜRSTENTUM LIECHTENSTEIN",
        authority: "Amt für Justiz — Handelsregister des Fürstentums Liechtenstein (FL-HR)",
        capCurr: "20.000,00 CHF",
        taxLbl: "UID / MWST-Nr.:",
        prefix: "FL"
      }
    }[cc];
    const hrDisplay = /^(HRB|HRA|CHE|FN|FL)/i.test(regNo)
      ? regNo
      : (cc === "CH" ? `CHE-${regNo}` : `${deMeta.prefix} ${regNo}`);

    box.innerHTML = `
      <div style="padding:10px 14px;font-family:Arial,Helvetica,sans-serif;font-size:11.8px;color:#000000;background:#ffffff;">
        <div style="border-bottom:2.5px solid #000000;padding-bottom:10px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;">
          <div>
            <div style="font-size:11px;font-weight:700;">${esc(deMeta.courtTitle)}</div>
            <div style="font-size:16.5px;font-weight:700;margin-top:2px;">Chronologischer Abdruck / Handelsregisterauszug</div>
            <div style="font-size:11.5px;margin-top:2px;">Abruf vom ${esc(nowDate)} &bull; Nummer der Firma: <b>${esc(hrDisplay)}</b>${hasDuns ? ` &bull; D-U-N-S: <b>${esc(dunsDisplay)}</b>` : ""}</div>
          </div>
          <div style="border:1.5px solid #000;padding:6px 12px;font-weight:700;font-size:12.5px;white-space:nowrap;">${esc(hrDisplay)}</div>
        </div>
        <table style="width:100%;border-collapse:collapse;table-layout:fixed;word-wrap:break-word;margin-bottom:16px;">
          <thead>
            <tr>
              <th style="width:6%;border:1.2px solid #000;padding:7px 8px;background:#e5e7eb;font-weight:700;text-align:left;vertical-align:top;font-size:11.2px;">Nr.</th>
              <th style="width:30%;border:1.2px solid #000;padding:7px 8px;background:#e5e7eb;font-weight:700;text-align:left;vertical-align:top;font-size:11.2px;">a) Firma<br>b) Sitz, Niederlassung, Geschäftsanschrift<br>c) Gegenstand des Unternehmens</th>
              <th style="width:17%;border:1.2px solid #000;padding:7px 8px;background:#e5e7eb;font-weight:700;text-align:left;vertical-align:top;font-size:11.2px;">Grund- oder Stammkapital</th>
              <th style="width:25%;border:1.2px solid #000;padding:7px 8px;background:#e5e7eb;font-weight:700;text-align:left;vertical-align:top;font-size:11.2px;">a) Allgemeine Vertretungsregelung<br>b) Vorstand, Leitungsorgan, Geschäftsführer</th>
              <th style="width:22%;border:1.2px solid #000;padding:7px 8px;background:#e5e7eb;font-weight:700;text-align:left;vertical-align:top;font-size:11.2px;">a) Rechtsform<br>b) Tag der Eintragung</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border:1.2px solid #000;padding:8px;vertical-align:top;font-weight:700;text-align:center;">1</td>
              <td style="border:1.2px solid #000;padding:8px;vertical-align:top;">
                <b>a) ${esc(cname)}</b><br><br>
                <b>b) Geschäftsanschrift:</b><br>${esc(address)}<br>(${esc(deMeta.countryFull)})<br><br>
                <b>c) Gegenstand:</b> Handel, Dienstleistungen, Beteiligungen und kaufmännische Geschäftsführung.
              </td>
              <td style="border:1.2px solid #000;padding:8px;vertical-align:top;">
                <b>${esc(deMeta.capCurr)}</b><br><br>
                ${esc(deMeta.taxLbl)}<br><b>${esc(taxId)}</b>
              </td>
              <td style="border:1.2px solid #000;padding:8px;vertical-align:top;">
                <b>a)</b> Ist nur ein Geschäftsführer bestellt, so vertritt er die Gesellschaft allein.<br><br>
                <b>b) Registergericht:</b><br>${esc(deMeta.authority)}
              </td>
              <td style="border:1.2px solid #000;padding:8px;vertical-align:top;">
                <b>a) Rechtsform:</b><br>Gesellschaft mit beschränkter Haftung (GmbH / AG)<br><br>
                <b>b) Eingetragen am:</b> ${esc(incDate)}<br>
                ${hasDuns ? `<b>D-U-N-S:</b> ${esc(dunsDisplay)}<br>` : ""}
                <b>Status:</b> AKTIV
              </td>
            </tr>
          </tbody>
        </table>
        <div style="border:1px solid #000;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;font-size:11px;gap:12px;">
          <div>
            ${bcodeLeft}
            <div style="margin-top:5px;"><b>Amtlicher elektronischer Handelsregisterauszug (${esc(deMeta.countryFull)}):</b><br>Dieser Abdruck wird maschinell aus dem Handelsregister erstellt und ist ohne Unterschrift gültig.</div>
          </div>
          <div style="border:1.5px solid #000;padding:6px 12px;font-weight:700;text-align:center;white-space:nowrap;">
            AMTSGERICHT / HANDELSREGISTER<br>BEGLAUBIGTER ABDRUCK<br>${esc(nowDate)}
          </div>
        </div>
      </div>
    `;
  } else if (cc === "FR") {
    const sirenDigits = regNo.replace(/\D/g, "").slice(0, 9) || "838898872";
    const siretDigits = `${sirenDigits}00018`;
    const inpiSeal = makeSvgSeal("REPUBLIQUE FRANCAISE", "INPI - RNE", "REGISTRE NATIONAL", "#1e3a8a");
    box.innerHTML = `
      <div style="border:2px solid #1e3a8a;padding:16px 22px;font-family:Arial,Helvetica,sans-serif;font-size:11.6px;color:#0f172a;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2.5px solid #1e3a8a;padding-bottom:10px;margin-bottom:12px;">
          <div>
            <div style="display:inline-flex;width:42px;height:6px;margin-bottom:4px;"><span style="flex:1;background:#002395;"></span><span style="flex:1;background:#ffffff;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;"></span><span style="flex:1;background:#ed2939;"></span></div>
            <div style="font-weight:900;font-size:13.5px;letter-spacing:0.3px;">RÉPUBLIQUE FRANÇAISE</div>
            <div style="font-weight:800;font-size:12px;color:#1e3a8a;margin-top:2px;">INSTITUT NATIONAL DE LA PROPRIÉTÉ INDUSTRIELLE (INPI)</div>
            <div style="font-size:10.5px;margin-top:2px;">15 rue des Minimes, CS 50001, 92677 Courbevoie Cedex &bull; data.inpi.fr</div>
          </div>
          <div style="border:1.5px solid #1e3a8a;padding:7px 14px;text-align:right;background:#f8fafc;">
            <div style="font-size:10px;font-weight:700;color:#1e3a8a;">NUMÉRO UNIQUE D'IDENTIFICATION (SIREN)</div>
            <div style="font-size:17px;font-weight:900;letter-spacing:0.8px;">${esc(sirenDigits)}</div>
            <div style="font-size:10px;font-weight:700;margin-top:2px;">Mis à jour le : ${esc(nowDate)}</div>
          </div>
        </div>
        <div style="border:1.5px solid #1e3a8a;padding:9px 12px;text-align:center;background:#f1f5f9;margin-bottom:10px;">
          <div style="font-weight:900;font-size:14px;color:#0f172a;">EXTRAIT D'IMMATRICULATION AU REGISTRE NATIONAL DES ENTREPRISES (RNE)</div>
          <div style="font-size:10.5px;margin-top:2px;">Délivré en application des articles L.123-36 à L.123-54 du Code de commerce &mdash; Document officiel à jour au <b>${esc(nowDate)}</b></div>
        </div>
        <div style="background:#1e3a8a;color:#ffffff;font-weight:700;font-size:10.8px;padding:5px 10px;text-transform:uppercase;">1. IDENTIFICATION DE LA PERSONNE MORALE</div>
        <table style="width:100%;border-collapse:collapse;">
          <tbody>
            <tr><td style="width:248px;padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Dénomination ou raison sociale :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(cname)}</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Numéro SIREN / Immatriculation R.C.S. :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(regNo)}</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Numéro SIRET du siège :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(siretDigits)}</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">N° TVA Intracommunautaire :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Numéro D-U-N-S :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Forme juridique :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">Société par actions simplifiée / Société à responsabilité limitée (SAS / SARL)</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Date d'immatriculation d'origine :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(incDate)}</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">État administratif (INSEE / RNE) :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">INSCRITE &mdash; ENTREPRISE ACTIVE</td></tr>
          </tbody>
        </table>
        <div style="background:#1e3a8a;color:#ffffff;font-weight:700;font-size:10.8px;padding:5px 10px;text-transform:uppercase;margin-top:9px;">2. SIÈGE SOCIAL ET ÉTABLISSEMENT PRINCIPAL</div>
        <table style="width:100%;border-collapse:collapse;">
          <tbody>
            <tr><td style="width:248px;padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Adresse du siège social :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">${esc(address)}</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Nature de l'entreprise :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">Commerciale &mdash; Activités de commerce, logistique, fournitures et services aux entreprises</td></tr>
            <tr><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;background:#f8fafc;">Autorité teneuse du registre :</td><td style="padding:6.5px 9px;border:1px solid #cbd5e1;font-weight:700;color:#000;">Institut National de la Propriété Industrielle (INPI &mdash; Registre National des Entreprises)</td></tr>
          </tbody>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px;padding-top:10px;border-top:1.5px solid #1e3a8a;">
          <div>
            ${bcodeLeft}
            <div style="font-size:10.5px;margin-top:4px;"><b>Attestation officielle INPI :</b> Le Directeur Général de l'INPI certifie l'exactitude des données issues du RNE au <b>${esc(nowDate)}</b>.</div>
          </div>
          ${inpiSeal}
        </div>
      </div>
    `;
  } else if (["GA", "SN", "BE", "LU", "MC", "CI", "CM", "CG", "CD", "TD", "CF", "GQ", "GN", "MG", "MA", "TN", "DZ"].includes(cc)) {
    const frCountryMap = {
      GA: ["RÉPUBLIQUE GABONAISE", "GREFFE DU TRIBUNAL DE COMMERCE DE LIBREVILLE • ANPI-GABON", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      SN: ["RÉPUBLIQUE DU SÉNÉGAL", "GREFFE DU TRIBUNAL DE COMMERCE HORS CLASSE DE DAKAR", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      BE: ["ROYAUME DE BELGIQUE • KONINKRIJK BELGIË", "SPF ÉCONOMIE — BANQUE-CARREFOUR DES ENTREPRISES (BCE / KBO)", "EXTRAIT OFFICIEL DE LA BANQUE-CARREFOUR DES ENTREPRISES (BCE / KBO)"],
      LU: ["GRAND-DUCHÉ DE LUXEMBOURG", "LUXEMBOURG BUSINESS REGISTERS (LBR — REGISTRE DE COMMERCE ET DES SOCIÉTÉS)", "EXTRAIT OFFICIEL DU REGISTRE DE COMMERCE ET DES SOCIÉTÉS (RCS LUXEMBOURG)"],
      MC: ["PRINCIPAUTÉ DE MONACO", "DIRECTION DU DÉVELOPPEMENT ÉCONOMIQUE — RÉPERTOIRE DU COMMERCE (RCI)", "EXTRAIT OFFICIEL DU RÉPERTOIRE DU COMMERCE ET DE L'INDUSTRIE"],
      CI: ["RÉPUBLIQUE DE CÔTE D'IVOIRE", "TRIBUNAL DE COMMERCE D'ABIDJAN • GUICHET UNIQUE CEPICI", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      CM: ["RÉPUBLIQUE DU CAMEROUN", "GREFFE DU TRIBUNAL DE PREMIÈRE INSTANCE • REGISTRE RCCM OHADA", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      CG: ["RÉPUBLIQUE DU CONGO", "GREFFE DU TRIBUNAL DE COMMERCE DE BRAZZAVILLE • RCCM OHADA", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      CD: ["RÉPUBLIQUE DÉMOCRATIQUE DU CONGO", "GUICHET UNIQUE DE CRÉATION D'ENTREPRISE (GUCE) • GREFFE RCCM", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      TD: ["RÉPUBLIQUE DU TCHAD", "GREFFE DU TRIBUNAL DE COMMERCE DE N'DJAMENA • ANIE RCCM", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      CF: ["RÉPUBLIQUE CENTRAFRICAINE", "GREFFE DU TRIBUNAL DE COMMERCE DE BANGUI • GUCE RCCM", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      GQ: ["RÉPUBLIQUE DE GUINÉE ÉQUATORIALE", "GREFFE DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM OHADA)", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      GN: ["RÉPUBLIQUE DE GUINÉE", "AGENCE DE PROMOTION DES INVESTISSEMENTS PRIVÉS (APIP) • GREFFE RCCM", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      MG: ["RÉPUBLIQUE DE MADAGASCAR", "GREFFE DU TRIBUNAL DE COMMERCE D'ANTANANARIVO • EDBM RCS", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DES SOCIÉTÉS (RCS)"],
      MA: ["ROYAUME DU MAROC", "OFFICE MAROCAIN DE LA PROPRIÉTÉ INDUSTRIELLE ET COMMERCIALE (OMPIC)", "EXTRAIT DU REGISTRE DE COMMERCE — MODÈLE 7 OFFICIEL"],
      TN: ["RÉPUBLIQUE TUNISIENNE", "CENTRE NATIONAL DU REGISTRE DES ENTREPRISES (RNE TUNISIE)", "EXTRAIT OFFICIEL DU REGISTRE NATIONAL DES ENTREPRISES (RNE)"],
      DZ: ["RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE", "CENTRE NATIONAL DU REGISTRE DU COMMERCE (CNRC — SIDJILCOM)", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE"]
    };
    const [repTitle, greffeTitle, rccmBoxTitle] = frCountryMap[cc];
    const sealSvg = makeSvgSeal(repTitle.slice(0, 25), "REGISTRE OFFICIEL", cc, "#0f172a");
    let fnIdx = 4;

    box.innerHTML = `
      <div style="border:2px solid #000;padding:16px 20px;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#000;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:10px;">
          <div>
            <div style="font-weight:bold;font-size:13.5px;">${esc(repTitle)}</div>
            <div style="font-weight:bold;font-size:11.5px;margin-top:3px;">${esc(greffeTitle)}</div>
            <div style="font-size:10.5px;margin-top:2px;">REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM / RCS — FORMULAIRE M1)</div>
          </div>
          <div style="border:1.5px solid #000;padding:6px 10px;text-align:right;width:255px;">
            ${bcodeLeft}
            <div style="font-size:10.5px;font-weight:bold;margin-top:2px;">N° IMMATRICULATION: ${esc(regNo)}</div>
            <div style="font-size:10px;">DATE D'ÉDITION: <b>${esc(nowDate)}</b></div>
          </div>
        </div>

        <div style="border:1.5px solid #000;padding:7px 10px;text-align:center;font-weight:bold;font-size:13px;background:#f3f4f6;margin-bottom:10px;">
          ${esc(rccmBoxTitle)}
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
          <thead><tr><th colspan="2" style="background:#e5e7eb;border:1px solid #000;padding:5px 8px;text-align:left;font-size:11px;">I. IDENTIFICATION DE LA PERSONNE MORALE (SOCIÉTÉ COMMERCIALE)</th></tr></thead>
          <tbody>
            <tr><td style="width:240px;padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">1. Dénomination / Raison Sociale</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;font-size:13px;">${esc(cname)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">2. Numéro d'Immatriculation (RCCM / RCS)</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(regNo)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">3. Identifiant Fiscal (NIF / NINEA / TVA)</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">${fnIdx++}. Numéro D-U-N-S</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">${fnIdx++}. Forme Juridique</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(entityType)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">${fnIdx++}. Date d'Immatriculation</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(incDate)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">${fnIdx++}. Adresse du Siège Social</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(address)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">${fnIdx++}. État d'Activité</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">EN ACTIVITÉ &mdash; INSCRIPTION PRINCIPALE VALIDE</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">${fnIdx++}. Greffe / Autorité d'Enregistrement</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(agent)}</td></tr>
          </tbody>
        </table>

        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px;padding-top:10px;border-top:1.5px solid #000;">
          <div style="font-size:10.5px;line-height:1.45;">
            <b>CERTIFICATION DU GREFFIER EN CHEF:</b><br>
            Le soussigné, Greffier en Chef du Tribunal de Commerce, certifie que le présent extrait est conforme aux inscriptions portées au Registre du Commerce et du Crédit Mobilier à la date du <b>${esc(nowDate)}</b>.
          </div>
          <div style="display:flex;align-items:center;gap:14px;">
            <div style="text-align:center;font-size:10.5px;">
              <b>Le Greffier en Chef</b><br><br>
              <span style="font-family:'Times New Roman',serif;font-style:italic;font-size:13px;border-top:1px solid #000;padding-top:2px;">Pour Extrait Certifié Conforme</span>
            </div>
            ${sealSvg}
          </div>
        </div>
      </div>
    `;
  } else if (cc === "UY") {
    const uySeal = makeSvgSeal("REPUBLICA ORIENTAL DEL URUGUAY", "DGI - RUT", "FORMULARIO 6351", "#000000");
    box.innerHTML = `
      <div style="border:2px solid #000;padding:16px 20px;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#000;">
        <div style="display:flex;justify-content:space-between;align-items:stretch;border:1.5px solid #000;margin-bottom:12px;">
          <div style="padding:10px 14px;flex:1;border-right:1.5px solid #000;">
            <div style="font-size:10.5px;font-weight:bold;">REPÚBLICA ORIENTAL DEL URUGUAY &bull; MINISTERIO DE ECONOMÍA Y FINANZAS</div>
            <div style="font-size:18px;font-weight:bold;margin-top:2px;">DGI &mdash; DIRECCIÓN GENERAL IMPOSITIVA</div>
            <div style="font-size:11px;font-weight:bold;margin-top:2px;">REGISTRO ÚNICO TRIBUTARIO (RUT) &bull; CONSTANCIA DE INSCRIPCIÓN (FORMULARIO 6351 / 6951)</div>
          </div>
          <div style="width:240px;padding:8px 12px;text-align:right;background:#f8fafc;">
            <div style="font-size:10px;font-weight:bold;">N° DE RUT (12 DÍGITOS):</div>
            <div style="font-size:17px;font-weight:bold;margin:2px 0;">${esc(regNo)}</div>
            <div style="font-size:10px;font-weight:bold;">ESTADO: ACTIVO / VIGENTE</div>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <thead><tr><th colspan="2" style="background:#e5e7eb;border:1.2px solid #000;padding:6px 10px;text-align:left;font-size:11px;">1. DATOS IDENTIFICATORIOS DEL CONTRIBUYENTE Y REGISTRO NACIONAL DE COMERCIO (DGR)</th></tr></thead>
          <tbody>
            <tr><td style="width:240px;padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Denominación Social / Razón Social:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;font-size:13px;">${esc(cname)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Número de RUT (DGI Uruguay):</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(regNo)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Inscripción DGR / BPS:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Número D-U-N-S:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Tipo Social / Naturaleza Jurídica:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(entityType)} (Ley N° 16.060 / Ley N° 19.820)</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Fecha de Inicio de Actividades:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(incDate)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Domicilio Fiscal y Constituido:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(address)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Estado Registral y Tributario:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">CONTRIBUYENTE ACTIVO Y HABILITADO</td></tr>
          </tbody>
        </table>

        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px;">
          <div>
            ${bcodeLeft}
            <div style="font-size:10.5px;margin-top:4px;">Fecha de Emisión: <b>${esc(nowDate)}</b> &bull; Constancia N° <b>6351-${esc(regNo)}</b></div>
          </div>
          ${uySeal}
        </div>
      </div>
    `;
  } else if (["ES", "MX", "AR", "CL", "CO", "PE", "PA", "CR", "DO", "EC", "PY", "BO", "VE", "GT", "HN", "NI"].includes(cc)) {
    const esMetaMap = {
      ES: ["España", "Registro Mercantil Central & Agencia Estatal de Administración Tributaria (AEAT)", "NIF / CIF (Registro Mercantil)", "CERTIFICACIÓN OFICIAL DE INSCRIPCIÓN MERCANTIL Y VIGENCIA SOCIETARIA"],
      MX: ["México (Estados Unidos Mexicanos)", "Secretaría de Economía — Registro Público de Comercio (SIGER) & SAT", "RFC (SAT)", "CONSTANCIA DE INSCRIPCIÓN MERCANTIL Y SITUACIÓN FISCAL (RFC)"],
      AR: ["República Argentina", "Inspección General de Justicia (IGJ) & ARCA / AFIP", "CUIT (ARCA / IGJ)", "CONSTANCIA OFICIAL DE INSCRIPCIÓN SOCIETARIA Y VIGENCIA CUIT"],
      CL: ["República de Chile", "Ministerio de Economía — Registro de Empresas y Sociedades & SII Chile", "RUT (SII / Registro de Empresas)", "CERTIFICADO DE VIGENCIA — REGISTRO DE EMPRESAS Y SOCIEDADES (MINISTERIO DE ECONOMÍA)"],
      CO: ["República de Colombia", "Cámara de Comercio — Registro Único Empresarial y Social (RUES) & DIAN", "NIT (DIAN / RUES)", "CERTIFICADO DE EXISTENCIA Y REPRESENTACIÓN LEGAL E INSCRIPCIÓN MERCANTIL"],
      PE: ["República del Perú", "Superintendencia Nacional de los Registros Públicos (SUNARP) & SUNAT", "RUC (SUNAT / SUNARP)", "CERTIFICADO DE VIGENCIA DE PERSONA JURÍDICA E INSCRIPCIÓN RUC"],
      PA: ["República de Panamá", "Registro Público de Panamá & Dirección General de Ingresos (DGI)", "Folio Mercantil (Registro Público de Panamá)", "CERTIFICADO DE REGISTRO PÚBLICO DE PERSONA JURÍDICA Y VIGENCIA"],
      CR: ["República de Costa Rica", "Registro Nacional de la República de Costa Rica — Personas Jurídicas", "Cédula Jurídica (Registro Nacional)", "CERTIFICACIÓN DE PERSONERÍA JURÍDICA DIGITAL — REGISTRO NACIONAL DE COSTA RICA"],
      DO: ["República Dominicana", "Cámara de Comercio y Producción — Registro Mercantil & DGII", "RNC / Registro Mercantil", "CERTIFICADO DE REGISTRO MERCANTIL Y CONSTANCIA RNC VIGENTE"],
      EC: ["República del Ecuador", "Superintendencia de Compañías, Valores y Seguros & SRI Ecuador", "RUC (SRI / Superintendencia de Compañías)", "CERTIFICADO DE EXISTENCIA LEGAL Y CUMPLIMIENTO DE OBLIGACIONES (SUPERINTENDENCIA DE COMPAÑÍAS)"],
      PY: ["República del Paraguay", "Dirección Nacional de Ingresos Tributarios (DNIT) & Registro Público de Comercio", "RUC (DNIT Paraguay)", "CONSTANCIA DE INSCRIPCIÓN EN EL REGISTRO ÚNICO DE CONTRIBUYENTES (RUC — DNIT)"],
      BO: ["Estado Plurinacional de Bolivia", "Servicio Plurinacional de Registro de Comercio (SEPREC) & SIN", "Matrícula SEPREC / NIT", "CERTIFICADO DE MATRÍCULA DE COMERCIO Y VIGENCIA LEGAL (SEPREC)"],
      VE: ["República Bolivariana de Venezuela", "Servicio Autónomo de Registros y Notarías (SAREN) & SENIAT", "RIF / Registro Mercantil", "CERTIFICACIÓN DE INSCRIPCIÓN EN EL REGISTRO MERCANTIL Y RIF"],
      GT: ["República de Guatemala", "Registro Mercantil General de la República de Guatemala & SAT", "NIT (SAT / Registro Mercantil)", "PATENTE DE COMERCIO DE SOCIEDAD — REGISTRO MERCANTIL GENERAL DE LA REPÚBLICA"],
      HN: ["República de Honduras", "Registro Mercantil — Cámara de Comercio e Industrias & SAR", "RTN / Matrícula Mercantil", "CERTIFICADO DE INSCRIPCIÓN MERCANTIL Y VIGENCIA SOCIETARIA"],
      NI: ["República de Nicaragua", "Registro Público Mercantil & Dirección General de Ingresos (DGI)", "RUC / Matrícula Mercantil", "CERTIFICADO OFICIAL DE INSCRIPCIÓN MERCANTIL Y RUC VIGENTE"]
    };
    const [esCountryFull, esAuthority, taxName, esDocTitle] = esMetaMap[cc];
    const esSeal = makeSvgSeal("REGISTRO OFICIAL", cc, esCountryFull.slice(0, 24), "#0f172a");

    box.innerHTML = `
      <div style="border:2px solid #000000;padding:16px 20px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#000000;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:stretch;border:1.5px solid #000000;margin-bottom:12px;">
          <div style="padding:10px 14px;flex:1;border-right:1.5px solid #000;">
            <div style="font-size:10.5px;font-weight:700;">REPÚBLICA / JURISDICCIÓN DE ${esc(esCountryFull.toUpperCase())}</div>
            <div style="font-size:15px;font-weight:900;margin-top:2px;">${esc(esAuthority)}</div>
            <div style="font-size:11px;font-weight:700;margin-top:2px;">REGISTRO PÚBLICO DE COMERCIO Y REGISTRO TRIBUTARIO (${esc(taxName)})</div>
          </div>
          <div style="width:235px;padding:10px 14px;text-align:right;background:#f8fafc;">
            <div style="font-size:10px;font-weight:700;">N° DE MATRÍCULA / ${esc(taxName)}:</div>
            <div style="font-size:15.5px;font-weight:900;margin:3px 0;">${esc(regNo)}</div>
            <div style="font-size:10px;font-weight:700;">ESTADO: ACTIVO / VIGENTE</div>
          </div>
        </div>
        <div style="border:1.5px solid #000;padding:8px 12px;font-weight:700;font-size:12.8px;text-align:center;margin-bottom:12px;background:#f8fafc;">
          ${esc(esDocTitle)}
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <thead>
            <tr><th colspan="2" style="background:#e5e7eb;border:1.2px solid #000000;padding:6px 10px;text-align:left;font-size:11px;text-transform:uppercase;">DATOS DE INSCRIPCIÓN SOCIETARIA Y DOMICILIO LEGAL</th></tr>
          </thead>
          <tbody>
            <tr><td style="width:250px;border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Razón / Denominación Social:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(cname)}</td></tr>
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Número de Matrícula / ${esc(taxName)}:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(regNo)}</td></tr>
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Identificación Tributaria:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Número D-U-N-S:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Tipo Societario / Naturaleza Jurídica:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">Sociedad Anónima / Sociedad por Acciones Simplificada (S.A. / S.A.S. / S.R.L.)</td></tr>
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Fecha de Constitución / Inscripción:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(incDate)}</td></tr>
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Estado Registral y Fiscal:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">ACTIVO Y VIGENTE (En Buen Estado Legal)</td></tr>
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Domicilio Legal y Fiscal (Dirección):</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(address)}</td></tr>
            <tr><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;background:#f8fafc;">Autoridad Registral Certificadora:</td><td style="border:1px solid #000;padding:6.5px 10px;font-weight:700;">${esc(esAuthority)} &mdash; ${esc(esCountryFull)}</td></tr>
          </tbody>
        </table>
        <div style="font-size:11px;border:1px solid #000;padding:8px 12px;margin-bottom:12px;line-height:1.45;">
          <b>CERTIFICACIÓN REGISTRAL:</b> El presente certificado acredita la existencia legal y vigencia de la sociedad en el Registro Público / Mercantil de <b>${esc(esCountryFull)}</b> a la fecha de <b>${esc(nowDate)}</b>, conforme a los asientos registrales vigentes.
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;">
          <div>
            ${bcodeRight}
            <div style="margin-top:4px;">Expedición Electrónica Oficial &mdash; Fecha: <b>${esc(nowDate)}</b> &bull; Folio N° <b>${esc(regNo)}</b></div>
          </div>
          ${esSeal}
        </div>
      </div>
    `;
  } else if (cc === "BR" || cc === "PT" || cc === "AO") {
    const ptMeta = {
      BR: ["República Federativa do Brasil", "Brasil", "CNPJ"],
      PT: ["República Portuguesa", "Portugal", "NIPC"],
      AO: ["República de Angola", "Angola", "NIF / Matrícula"]
    }[cc];
    const [ptHeaderCountry, ptShortCountry, ptRegLbl] = ptMeta;

    box.innerHTML = `
      <div style="border:1.5px solid #000000;padding:16px 20px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#000000;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000000;padding-bottom:10px;margin-bottom:12px;gap:12px;">
          <div>
            <div style="font-size:14.5px;font-weight:700;">${esc(ptHeaderCountry.toUpperCase())} &bull; MINISTÉRIO DA FAZENDA / JUSTIÇA</div>
            <div style="font-size:12.5px;font-weight:700;margin-top:2px;">COMPROVANTE DE INSCRIÇÃO E DE SITUAÇÃO CADASTRAL (CNPJ / NIPC)</div>
          </div>
          <div style="border:1.5px solid #000;padding:7px 12px;text-align:right;font-weight:700;white-space:nowrap;">
            ${esc(ptRegLbl)}: ${esc(regNo)}<br><span style="font-size:10px;">SITUAÇÃO: ATIVA</span>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <div style="border:1px solid #000;padding:7px 10px;">
            <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">NÚMERO DE INSCRIÇÃO (CNPJ / NIPC / MATRÍCULA)</div>
            <div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">${esc(regNo)}</div>
          </div>
          <div style="border:1px solid #000;padding:7px 10px;">
            <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">DATA DE ABERTURA / CONSTITUIÇÃO</div>
            <div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">${esc(incDate)}</div>
          </div>
        </div>
        <div style="border:1px solid #000;padding:7px 10px;margin-bottom:8px;">
          <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">NOME EMPRESARIAL / FIRMA</div>
          <div style="font-size:14px;font-weight:700;color:#000;margin-top:2px;">${esc(cname)}</div>
        </div>
        <div style="display:grid;grid-template-columns:${hasDuns ? "1fr 1fr" : "1fr"};gap:8px;margin-bottom:8px;">
          ${hasDuns ? `<div style="border:1px solid #000;padding:7px 10px;"><div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">NÚMERO D-U-N-S</div><div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">${esc(dunsDisplay)}</div></div>` : ""}
          <div style="border:1px solid #000;padding:7px 10px;">
            <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">CÓDIGO E DESCRIÇÃO DA NATUREZA JURÍDICA</div>
            <div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">206-2 - Sociedade Empresária Limitada (LTDA / S.A.) &bull; ${esc(taxId)}</div>
          </div>
        </div>
        <div style="border:1px solid #000;padding:7px 10px;margin-bottom:8px;">
          <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">LOGRADOURO / ENDEREÇO DA SEDE</div>
          <div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">${esc(address)} (${esc(ptShortCountry)})</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <div style="border:1px solid #000;padding:7px 10px;">
            <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">SITUAÇÃO CADASTRAL</div>
            <div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">ATIVA</div>
          </div>
          <div style="border:1px solid #000;padding:7px 10px;">
            <div style="font-size:9.8px;font-weight:700;color:#334155;text-transform:uppercase;">DATA DA SITUAÇÃO CADASTRAL / EMISSÃO</div>
            <div style="font-size:12.8px;font-weight:700;color:#000;margin-top:2px;">${esc(nowDate)}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px;padding-top:10px;border-top:1.2px solid #000;font-size:11px;gap:12px;">
          <div>
            ${bcodeLeft}
            <div style="margin-top:4px;">Aprovado pela Instrução Normativa da Receita Federal / Conservatória do Registo Comercial (${esc(ptShortCountry)}).</div>
          </div>
          <div style="border:1.5px solid #000;padding:6px 14px;text-align:center;font-weight:700;white-space:nowrap;">
            CERTIDÃO DE REGISTO<br>${esc(cc)} &bull; #${esc(regNo)}<br>${esc(nowDate)}
          </div>
        </div>
      </div>
    `;
  } else if (cc === "PL") {
    const plSeal = makeSvgSeal("RZECZPOSPOLITA POLSKA", "KRS", "MINISTERSTWO SPRAWIEDLIWOSCI", "#991b1b");
    let plRowIdx = 4;
    box.innerHTML = `
      <div style="border:1.5px solid #000000;padding:18px 22px;font-family:Arial,Helvetica,sans-serif;font-size:11.8px;color:#000000;background:#ffffff;">
        <div style="border-bottom:2px solid #991b1b;padding-bottom:10px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div>
            <div style="font-size:13.5px;font-weight:900;">RZECZPOSPOLITA POLSKA &bull; MINISTERSTWO SPRAWIEDLIWOŚCI</div>
            <div style="font-size:12px;font-weight:700;margin-top:2px;">CENTRALNA INFORMACJA KRAJOWEGO REJESTRU SĄDOWEGO (eKRS)</div>
            <div style="font-size:10.5px;margin-top:2px;">Informacja odpowiadająca odpisowi aktualnemu z Rejestru Przedsiębiorców (Art. 4 ust. 4aa Ustawy o KRS)</div>
          </div>
          <div style="border:1.5px solid #000;padding:7px 12px;text-align:right;font-weight:700;white-space:nowrap;">
            Numer KRS: <span style="font-size:14.5px;">${esc(regNo)}</span><br>
            <span style="font-size:10px;">Stan na dzień: ${esc(nowDate)}</span>
          </div>
        </div>
        <div style="border:1.5px solid #991b1b;background:#f8fafc;padding:8px 12px;text-align:center;font-weight:900;font-size:13.5px;margin-bottom:12px;">
          ODPIS AKTUALNY Z REJESTRU PRZEDSIĘBIORCÓW (KRS)
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <thead>
            <tr><th colspan="2" style="background:#f1f5f9;border:1px solid #000;padding:6px 10px;text-align:left;font-size:11px;">DZIAŁ 1 &mdash; DANE PODMIOTU (REJESTR PRZEDSIĘBIORCÓW)</th></tr>
          </thead>
          <tbody>
            <tr><td style="width:250px;border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">1. Firma, pod którą spółka działa:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(cname)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">2. Numer w Krajowym Rejestrze Sądowym:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(regNo)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">3. Numer NIP / Identyfikator podatkowy:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">${plRowIdx++}. Numer D-U-N-S:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">${plRowIdx++}. Forma prawna:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ (SP. Z O.O. / S.A.)</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">${plRowIdx++}. Data rejestracji w KRS:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(incDate)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">${plRowIdx++}. Siedziba i adres podmiotu:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">${esc(address)}</td></tr>
            <tr><td style="border:1px solid #000;padding:7px 10px;font-weight:700;background:#f8fafc;">${plRowIdx++}. Status podmiotu:</td><td style="border:1px solid #000;padding:7px 10px;font-weight:700;">AKTYWNY (Brak wpisów o likwidacji lub upadłości)</td></tr>
          </tbody>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:16px;padding-top:10px;border-top:1.5px solid #000;font-size:11px;gap:12px;">
          <div>
            ${bcodeLeft}
            <div style="margin-top:5px;line-height:1.45;">Dokument wygenerowany elektronicznie z systemu teleinformatycznego Ministerstwa Sprawiedliwości RP w dniu <b>${esc(nowDate)}</b> &mdash; posiada moc dokumentu urzędowego bez podpisu i pieczęci.</div>
          </div>
          ${plSeal}
        </div>
      </div>
    `;
  } else {
    const specByCc = {
      ZA: ["REPUBLIC OF SOUTH AFRICA", "COMPANIES AND INTELLECTUAL PROPERTY COMMISSION (CIPC)", "FORM CoR 14.3 — REGISTRATION CERTIFICATE (COMPANIES ACT 71 OF 2008)", "CIPC Enterprise Number", "SARS Tax / VAT Ref"],
      RW: ["REPUBLIC OF RWANDA", "RWANDA DEVELOPMENT BOARD (RDB) — OFFICE OF THE REGISTRAR GENERAL", "CERTIFICATE OF DOMESTIC COMPANY REGISTRATION (LAW N° 007/2021)", "RDB Company Code", "RRA TIN Number"],
      MU: ["REPUBLIC OF MAURITIUS", "CORPORATE AND BUSINESS REGISTRATION DEPARTMENT (CBRD — CBRIS)", "CERTIFICATE OF INCORPORATION & BUSINESS REGISTRATION CARD", "CBRD Company File No.", "Business Registration No. (BRN)"],
      KE: ["REPUBLIC OF KENYA", "BUSINESS REGISTRATION SERVICE (BRS)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT, 2015)", "BRS Registration Number", "KRA PIN Reference"],
      NG: ["FEDERAL REPUBLIC OF NIGERIA", "CORPORATE AFFAIRS COMMISSION (CAC)", "CERTIFICATE OF INCORPORATION & STATUS EXTRACT (CAMA 2020)", "CAC RC Number", "FIRS Tax Identification No."],
      GH: ["REPUBLIC OF GHANA", "OFFICE OF THE REGISTRAR OF COMPANIES (ORC)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT 2019, ACT 992)", "ORC Registration No.", "GRA TIN Reference"],
      CA: ["GOVERNMENT OF CANADA", "CORPORATIONS CANADA — INNOVATION, SCIENCE AND ECONOMIC DEVELOPMENT", "CERTIFICATE OF INCORPORATION & CORPORATE PROFILE", "Corporation Number", "CRA Business Number (BN)"],
      NZ: ["NEW ZEALAND GOVERNMENT", "NEW ZEALAND COMPANIES OFFICE (MBIE)", "CERTIFICATE OF INCORPORATION & COMPANY EXTRACT", "Company Number", "New Zealand Business Number (NZBN)"],
      AU: ["COMMONWEALTH OF AUSTRALIA", "AUSTRALIAN SECURITIES AND INVESTMENTS COMMISSION (ASIC)", "CERTIFICATE OF REGISTRATION OF A COMPANY", "ACN Number", "ABN Reference"],
      GE: ["GEORGIA", "MINISTRY OF JUSTICE — NATIONAL AGENCY OF PUBLIC REGISTRY (NAPR)", "EXTRACT FROM THE REGISTRY OF ENTREPRENEURIAL LEGAL ENTITIES", "Identification Number", "Revenue Service Tax ID"],
      IE: ["GOVERNMENT OF IRELAND", "COMPANIES REGISTRATION OFFICE (CRO DUBLIN)", "CERTIFICATE OF INCORPORATION & OFFICIAL CRO PRINTOUT", "CRO Company Number", "Revenue Tax Reference"],
      CZ: ["CZECH REPUBLIC", "MINISTRY OF JUSTICE — PUBLIC COMMERCIAL REGISTER (OBCHODNÍ REJSTŘÍK)", "VÝPIS Z OBCHODNÍHO REJSTŘÍKU (COMMERCIAL EXTRACT)", "Identifikační číslo (IČO)", "DIČ Tax ID"],
      DK: ["KINGDOM OF DENMARK", "DANISH BUSINESS AUTHORITY — ERHVERVSSTYRELSEN (CVR)", "OFFICIAL COMPANY REGISTRATION CERTIFICATE (CVR)", "CVR-nummer", "DK VAT Reference"],
      FI: ["REPUBLIC OF FINLAND", "FINNISH PATENT AND REGISTRATION OFFICE (PRH VIRRE)", "TRADE REGISTER EXTRACT (KAUPPAREKISTERIOTE)", "Business ID (Y-tunnus)", "ALV Tax Number"],
      EE: ["REPUBLIC OF ESTONIA", "CENTRE OF REGISTERS AND INFORMATION SYSTEMS — e-BUSINESS REGISTER", "COMMERCIAL REGISTER B-CARD OFFICIAL PRINTOUT", "Registry Code", "KMKR VAT Reference"],
      BW: ["REPUBLIC OF BOTSWANA", "COMPANIES AND INTELLECTUAL PROPERTY AUTHORITY (CIPA OBRS)", "CERTIFICATE OF INCORPORATION (CAP 42:01)", "Unique Identification No. (UIN)", "BURS TIN"],
      NA: ["REPUBLIC OF NAMIBIA", "BUSINESS AND INTELLECTUAL PROPERTY AUTHORITY (BIPA)", "CERTIFICATE OF INCORPORATION (ACT 28 OF 2004)", "BIPA Registration No.", "NamRA Tax Ref"],
      UG: ["REPUBLIC OF UGANDA", "UGANDA REGISTRATION SERVICES BUREAU (URSB)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT 2012)", "URSB Registration No.", "URA TIN Reference"],
      ZM: ["REPUBLIC OF ZAMBIA", "PATENTS AND COMPANIES REGISTRATION AGENCY (PACRA)", "CERTIFICATE OF INCORPORATION (ACT NO. 10 OF 2017)", "PACRA Registration No.", "ZRA TPIN"],
      EG: ["ARAB REPUBLIC OF EGYPT", "GENERAL AUTHORITY FOR INVESTMENT & INTERNAL TRADE (GAFI / ITDA)", "COMMERCIAL REGISTER OFFICIAL EXTRACT", "Commercial Register No.", "Egyptian Tax Authority TRN"],
      JM: ["JAMAICA", "COMPANIES OFFICE OF JAMAICA (COJ)", "CERTIFICATE OF INCORPORATION", "COJ Company Number", "Tax Registration Number (TRN)"],
      GY: ["CO-OPERATIVE REPUBLIC OF GUYANA", "DEEDS AND COMMERCIAL REGISTRIES AUTHORITY (DCRA)", "CERTIFICATE OF INCORPORATION (CAP. 89:01)", "Company Registration No.", "GRA TIN"],
      NO: ["KINGDOM OF NORWAY", "THE BRØNNØYSUND REGISTER CENTRE (BRØNNØYSUNDREGISTRENE)", "CERTIFICATE OF REGISTRATION (FIRMAATTEST)", "Organisation Number (Org.nr)", "MVA Tax Reference"],
      SE: ["KINGDOM OF SWEDEN", "SWEDISH COMPANIES REGISTRATION OFFICE (BOLAGSVERKET)", "CERTIFICATE OF REGISTRATION (REGISTRERINGSBEVIS)", "Organisationsnummer", "SE VAT Reference"],
      NL: ["KINGDOM OF THE NETHERLANDS", "NETHERLANDS CHAMBER OF COMMERCE — KAMER VAN KOOPHANDEL (KVK)", "BUSINESS REGISTER EXTRACT (UITTREKSEL HANDELSREGISTER)", "KVK Number", "BTW / RSIN Number"],
      AL: ["REPUBLIC OF ALBANIA", "NATIONAL BUSINESS CENTER — QENDRA KOMBËTARE E BIZNESIT (QKB)", "REGISTRATION CERTIFICATE & HISTORICAL EXTRACT", "NUIS / NIPT Code", "Tax Administration NIPT"],
      IT: ["REPUBBLICA ITALIANA", "CAMERE DI COMMERCIO D'ITALIA — REGISTRO DELLE IMPRESE", "VISURA CAMERALE ORDINARIA & CERTIFICATO DI ISCRIZIONE", "Numero REA / Codice Fiscale", "Partita IVA"],
      HU: ["HUNGARY • MAGYARORSZÁG", "MINISTRY OF JUSTICE — COMPANY INFORMATION SERVICE (e-CÉGJEGYZÉK)", "OFFICIAL ELECTRONIC COMPANY EXTRACT (CÉGKIVONAT)", "Cégjegyzékszám", "Adószám / HU VAT"],
      GR: ["HELLENIC REPUBLIC", "GENERAL COMMERCIAL REGISTRY (G.E.MI.)", "CERTIFICATE OF REGISTRATION & COMMERCIAL EXTRACT", "G.E.MI. Number", "AFM / EL VAT"],
      LT: ["REPUBLIC OF LITHUANIA", "STATE ENTERPRISE CENTRE OF REGISTERS (JAR)", "BASIC EXTRACT OF LEGAL ENTITY", "Legal Entity Code", "PVM Tax ID"],
      IS: ["ICELAND", "ICELAND REVENUE AND CUSTOMS — SKATTURINN (ENTERPRISE REGISTER)", "CERTIFICATE OF REGISTRATION", "Kennitala", "VSK Tax Number"],
      RO: ["ROMANIA", "NATIONAL TRADE REGISTER OFFICE (ONRC)", "CERTIFICAT DE ÎNREGISTRARE & CERTIFICAT CONSTATATOR", "Nr. Ordine Reg. Comerțului", "Cod Unic (CUI / RO)"],
      BG: ["REPUBLIC OF BULGARIA", "REGISTRY AGENCY — COMMERCIAL REGISTER", "OFFICIAL CURRENT STATUS CERTIFICATE", "Unified ID Code (UIC / ЕИК)", "BG VAT Number"],
      SK: ["SLOVAK REPUBLIC", "MINISTRY OF JUSTICE — COMMERCIAL REGISTER (ORSR)", "VÝPIS Z OBCHODNÉHO REGISTRA", "Identification No. (IČO)", "DIČ / IČ DPH"],
      JP: ["JAPAN • MINISTRY OF JUSTICE", "LEGAL AFFAIRS BUREAU & NATIONAL TAX AGENCY", "CERTIFICATE OF CORPORATE REGISTRATION & CORPORATE NUMBER", "Corporate Number (13 digits)", "Invoice Issuer No."],
      HK: ["HONG KONG SAR", "COMPANIES REGISTRY (ICRIS)", "CERTIFICATE OF INCORPORATION & BUSINESS REGISTRATION", "Company Reg. No. (CR)", "Business Reg. No. (BRN)"],
      TH: ["KINGDOM OF THAILAND", "DEPARTMENT OF BUSINESS DEVELOPMENT (DBD — MINISTRY OF COMMERCE)", "CERTIFICATE OF JURISTIC PERSON REGISTRATION", "Juristic Person Reg. No.", "Revenue Dept Tax ID"],
      MY: ["MALAYSIA", "COMPANIES COMMISSION OF MALAYSIA (SSM)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT 2016)", "SSM Registration No.", "LHDN Income Tax No."],
      ID: ["REPUBLIC OF INDONESIA", "MINISTRY OF LAW AND HUMAN RIGHTS (AHU) & OSS", "CERTIFICATE OF LEGAL ENTITY & BUSINESS ID (NIB)", "Nomor Induk Berusaha (NIB)", "NPWP Tax ID"],
      PH: ["REPUBLIC OF THE PHILIPPINES", "SECURITIES AND EXCHANGE COMMISSION (SEC)", "CERTIFICATE OF INCORPORATION", "SEC Registration No.", "BIR TIN Reference"],
      IN: ["GOVERNMENT OF INDIA", "MINISTRY OF CORPORATE AFFAIRS — REGISTRAR OF COMPANIES (ROC)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT 2013)", "Corporate Identity No. (CIN)", "GSTIN / PAN"],
      KR: ["REPUBLIC OF KOREA", "SUPREME COURT OF KOREA — INTERNET REGISTRY OFFICE (IROS)", "CERTIFICATE OF CORPORATE REGISTRATION", "Corporate Reg. No. (CRN)", "Business Reg. No. (BRN)"],
      TW: ["TAIWAN — MINISTRY OF ECONOMIC AFFAIRS", "ADMINISTRATION OF COMMERCE (GCIS)", "COMPANY REGISTRATION CERTIFICATE", "Unified Business No. (UBN)", "Tax / GUI ID"],
      AE: ["UNITED ARAB EMIRATES", "MINISTRY OF ECONOMY — NATIONAL ECONOMIC REGISTER (NER)", "COMMERCIAL LICENSE & REGISTER EXTRACT", "Commercial License No.", "Federal Tax Authority TRN"]
    }[cc] || [`GOVERNMENT OF ${cc}`, `OFFICIAL REGISTRAR OF COMPANIES (${cc})`, "CERTIFICATE OF INCORPORATION & COMMERCIAL REGISTER EXTRACT", "Company Registration Number", "Tax / Statutory Reference"];

    const [govHeader, authHeader, certHeading, regFieldLbl, taxFieldLbl] = specByCc;
    const genSeal = makeSvgSeal(govHeader.slice(0, 25), "REGISTRAR OF", "COMPANIES", "#111827");
    box.innerHTML = `
      <div style="border:3px double #000;padding:18px 24px;font-family:'Times New Roman',Times,serif;color:#000;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.5px solid #000;padding-bottom:10px;margin-bottom:14px;font-family:Arial,sans-serif;">
          <div style="font-size:10.5px;font-weight:bold;">OFFICIAL REGISTRY<br>JURISDICTION: ${esc(cc)}</div>
          <div style="text-align:center;flex:1;padding:0 12px;">
            <div style="font-size:14px;font-weight:bold;text-transform:uppercase;">${esc(govHeader)}</div>
            <div style="font-size:11px;font-weight:bold;margin-top:2px;">${esc(authHeader)}</div>
          </div>
          <div style="text-align:right;font-size:11px;font-weight:bold;">
            ${bcodeLeft}
            <div style="margin-top:2px;">${esc(regFieldLbl)}: <b>${esc(regNo)}</b></div>
          </div>
        </div>

        <div style="text-align:center;margin:14px 0 12px;">
          <div style="font-size:18.5px;font-weight:bold;letter-spacing:0.5px;">${esc(certHeading)}</div>
        </div>

        <div style="text-align:center;font-size:13px;line-height:1.65;margin:0 14px 14px;">
          <b>I HEREBY CERTIFY</b> that<br>
          <span style="font-size:17.5px;font-weight:bold;display:inline-block;margin:6px 0;border-bottom:1.5px solid #000;padding:0 20px;">${esc(cname)}</span><br>
          is duly incorporated and registered under <b>${esc(authHeader)}</b> with ${esc(regFieldLbl)} <b>${esc(regNo)}</b> on <b>${esc(incDate)}</b>, and according to the Official Register is in <b>Active Good Standing</b> as of <b>${esc(nowDate)}</b>.
        </div>

        <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:11.8px;margin-bottom:14px;">
          <thead><tr><th colspan="2" style="background:#e5e7eb;border:1.2px solid #000;padding:6px 10px;text-align:left;font-size:11px;">OFFICIAL CORPORATE PARTICULARS &amp; REGISTERED OFFICE</th></tr></thead>
          <tbody>
            <tr><td style="width:240px;padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Name of Company / Legal Entity:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(cname)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">${esc(regFieldLbl)}:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(regNo)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">${esc(taxFieldLbl)}:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(taxId)}</td></tr>
            ${hasDuns ? `<tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">D-U-N-S Number:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(dunsDisplay)}</td></tr>` : ""}
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Entity Legal Classification:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(entityType)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Date of Incorporation / Registration:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(incDate)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Current Legal Standing:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">ACTIVE &mdash; IN GOOD STANDING</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Registered Office &amp; Principal Address:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(address)}</td></tr>
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Issuing Authority:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(authHeader)}</td></tr>
          </tbody>
        </table>

        <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1.5px solid #000;padding-top:12px;">
          <div style="font-size:11.5px;line-height:1.55;">
            <b>Given under the Official Seal of ${esc(authHeader)}</b><br>
            Date of Issue: <b>${esc(nowHuman)}</b>.<br>
            <div style="margin-top:14px;font-family:'Georgia',serif;font-style:italic;font-size:13.5px;border-top:1px solid #000;display:inline-block;padding-top:2px;">Registrar of Companies &mdash; ${esc(govHeader)}</div>
          </div>
          ${genSeal}
        </div>
      </div>
    `;
  }

  const btnPrint = document.getElementById("btnPrintNow");
  if (btnPrint) btnPrint.addEventListener("click", () => window.print());
  if (!autoPdf) {
    setTimeout(() => window.print(), 600);
  }
})();
