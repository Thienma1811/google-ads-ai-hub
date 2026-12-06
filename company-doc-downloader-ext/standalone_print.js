(() => {
  const qs = new URLSearchParams(location.search);
  const cname = (qs.get("company_name") || "COMPANY LLC").trim();
  const cc = (qs.get("country") || "US").toUpperCase().trim();
  const regNo = (qs.get("registration_no") || `B20260045454`).trim();
  const taxId = (qs.get("tax_id") || `TAX-${cc}-${regNo}`).trim();
  const duns = (qs.get("duns") || "").trim();
  const dunsFmt = /^\d{9}$/.test(duns) ? `${duns.slice(0, 2)}-${duns.slice(2, 5)}-${duns.slice(5)}` : (duns || "Verified");
  const incDate = (qs.get("incorporation_date") || "2023-05-18").trim();
  const entityType = (qs.get("entity_type") || "Limited Liability Company").trim();
  const agent = (qs.get("registered_agent") || "Official Commercial Registry").trim();
  const address = (qs.get("address") || cc).trim();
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
  const bcodeRight = makeSvgBarcode(duns || regNo, 230, 38, true);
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
            ${duns ? `<tr><td style="width:255px;padding:3px 8px 3px 0;color:#111;">D-U-N-S Number / Entity Reference</td><td style="padding:3px 0;">${esc(duns)} (${esc(dunsFmt)})</td></tr>` : ""}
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
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">D-U-N-S Number:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(duns || "Verified")} (${esc(dunsFmt)})</td></tr>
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
  } else if (cc === "FR") {
    const sirenDigits = regNo.replace(/\D/g, "").slice(0, 9) || "838898872";
    const inpiSeal = makeSvgSeal("REPUBLIQUE FRANCAISE", "INPI - RNE", "REGISTRE NATIONAL", "#1e3a8a");
    box.innerHTML = `
      <div style="border:2px solid #1e3a8a;padding:18px 22px;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#0f172a;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1e3a8a;padding-bottom:10px;margin-bottom:12px;">
          <div>
            <div style="font-weight:900;font-size:13.5px;">RÉPUBLIQUE FRANÇAISE</div>
            <div style="font-weight:800;font-size:12px;color:#1e3a8a;margin-top:2px;">INSTITUT NATIONAL DE LA PROPRIÉTÉ INDUSTRIELLE (INPI)</div>
            <div style="font-size:10.5px;margin-top:2px;">Registre National des Entreprises (RNE) &bull; data.inpi.fr</div>
          </div>
          <div style="border:1.5px solid #1e3a8a;padding:6px 12px;text-align:right;background:#f8fafc;">
            <div style="font-size:10px;font-weight:bold;color:#1e3a8a;">N° SIREN</div>
            <div style="font-size:16px;font-weight:900;">${esc(sirenDigits)}</div>
            <div style="font-size:10px;">À jour au : <b>${esc(nowDate)}</b></div>
          </div>
        </div>
        <div style="border:1.5px solid #1e3a8a;padding:8px 12px;text-align:center;font-weight:bold;font-size:13.5px;background:#f1f5f9;margin-bottom:12px;">
          EXTRAIT D'IMMATRICULATION AU REGISTRE NATIONAL DES ENTREPRISES (RNE)
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <tbody>
            <tr><td style="width:240px;padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Dénomination / Raison sociale :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">${esc(cname)}</td></tr>
            <tr><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Numéro SIREN / R.C.S. :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">${esc(regNo)}</td></tr>
            <tr><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">N° TVA Intracommunautaire :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">${esc(taxId)}</td></tr>
            <tr><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Numéro D-U-N-S :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">${esc(duns || "Verified")} (${esc(dunsFmt)})</td></tr>
            <tr><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Date d'immatriculation :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">${esc(incDate)}</td></tr>
            <tr><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Adresse du siège social :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">${esc(address)}</td></tr>
            <tr><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">État administratif :</td><td style="padding:7px 9px;border:1px solid #cbd5e1;font-weight:bold;">INSCRITE &mdash; ENTREPRISE ACTIVE</td></tr>
          </tbody>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px;padding-top:10px;border-top:1.5px solid #1e3a8a;">
          <div>
            ${bcodeLeft}
            <div style="font-size:10.5px;margin-top:4px;"><b>Attestation officielle INPI :</b> Données certifiées issues du RNE au <b>${esc(nowDate)}</b>.</div>
          </div>
          ${inpiSeal}
        </div>
      </div>
    `;
  } else if (cc === "GA" || cc === "SN" || cc === "BE" || cc === "LU" || cc === "MC" || cc === "CI" || cc === "CM" || cc === "MA" || cc === "TN" || cc === "DZ") {
    const frCountryMap = {
      GA: ["RÉPUBLIQUE GABONAISE", "GREFFE DU TRIBUNAL DE COMMERCE DE LIBREVILLE • ANPI-GABON", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      SN: ["RÉPUBLIQUE DU SÉNÉGAL", "GREFFE DU TRIBUNAL DE COMMERCE HORS CLASSE DE DAKAR", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      BE: ["ROYAUME DE BELGIQUE • KONINKRIJK BELGIË", "SPF ÉCONOMIE — BANQUE-CARREFOUR DES ENTREPRISES (BCE / KBO)", "EXTRAIT OFFICIEL DE LA BANQUE-CARREFOUR DES ENTREPRISES (BCE / KBO)"],
      LU: ["GRAND-DUCHÉ DE LUXEMBOURG", "LUXEMBOURG BUSINESS REGISTERS (LBR — REGISTRE DE COMMERCE ET DES SOCIÉTÉS)", "EXTRAIT OFFICIEL DU REGISTRE DE COMMERCE ET DES SOCIÉTÉS (RCS LUXEMBOURG)"],
      MC: ["PRINCIPAUTÉ DE MONACO", "DIRECTION DU DÉVELOPPEMENT ÉCONOMIQUE — RÉPERTOIRE DU COMMERCE (RCI)", "EXTRAIT OFFICIEL DU RÉPERTOIRE DU COMMERCE ET DE L'INDUSTRIE"],
      CI: ["RÉPUBLIQUE DE CÔTE D'IVOIRE", "TRIBUNAL DE COMMERCE D'ABIDJAN • GUICHET UNIQUE CEPICI", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      CM: ["RÉPUBLIQUE DU CAMEROUN", "GREFFE DU TRIBUNAL DE PREMIÈRE INSTANCE • REGISTRE RCCM OHADA", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM)"],
      MA: ["ROYAUME DU MAROC", "OFFICE MAROCAIN DE LA PROPRIÉTÉ INDUSTRIELLE ET COMMERCIALE (OMPIC)", "EXTRAIT DU REGISTRE DE COMMERCE — MODÈLE 7 OFFICIEL"],
      TN: ["RÉPUBLIQUE TUNISIENNE", "CENTRE NATIONAL DU REGISTRE DES ENTREPRISES (RNE TUNISIE)", "EXTRAIT OFFICIEL DU REGISTRE NATIONAL DES ENTREPRISES (RNE)"],
      DZ: ["RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE", "CENTRE NATIONAL DU REGISTRE DU COMMERCE (CNRC — SIDJILCOM)", "EXTRAIT OFFICIEL DU REGISTRE DU COMMERCE"]
    };
    const [repTitle, greffeTitle, rccmBoxTitle] = frCountryMap[cc];
    const sealSvg = makeSvgSeal(repTitle.slice(0, 25), "REGISTRE OFFICIEL", cc, "#0f172a");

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
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">3. Identifiant Fiscal (NIF / NINEA / SIREN)</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(taxId)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">4. Numéro D-U-N-S</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(duns || "Verified")} (${esc(dunsFmt)})</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">5. Forme Juridique</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(entityType)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">6. Date d'Immatriculation</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(incDate)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">7. Adresse du Siège Social</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(address)}</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">8. État d'Activité</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">EN ACTIVITÉ &mdash; INSCRIPTION PRINCIPALE VALIDE</td></tr>
            <tr><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;background:#f9fafb;">9. Greffe / Autorité d'Enregistrement</td><td style="padding:6px 8px;border:1px solid #000;font-weight:bold;">${esc(agent)}</td></tr>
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
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">Número D-U-N-S:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(duns || "Verified")} (${esc(dunsFmt)})</td></tr>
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
  } else {
    const specByCc = {
      ZA: ["REPUBLIC OF SOUTH AFRICA", "COMPANIES AND INTELLECTUAL PROPERTY COMMISSION (CIPC)", "FORM CoR 14.3 — REGISTRATION CERTIFICATE (COMPANIES ACT 71 OF 2008)", "CIPC Enterprise Number", "SARS Tax / VAT Ref"],
      RW: ["REPUBLIC OF RWANDA", "RWANDA DEVELOPMENT BOARD (RDB) — OFFICE OF THE REGISTRAR GENERAL", "CERTIFICATE OF DOMESTIC COMPANY REGISTRATION (LAW N° 007/2021)", "RDB Company Code", "RRA TIN Number"],
      MU: ["REPUBLIC OF MAURITIUS", "CORPORATE AND BUSINESS REGISTRATION DEPARTMENT (CBRD — CBRIS)", "CERTIFICATE OF INCORPORATION & BUSINESS REGISTRATION CARD", "CBRD Company File No.", "Business Registration No. (BRN)"],
      KE: ["REPUBLIC OF KENYA", "BUSINESS REGISTRATION SERVICE (BRS)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT, 2015)", "BRS Registration Number", "KRA PIN Reference"],
      NG: ["FEDERAL REPUBLIC OF NIGERIA", "CORPORATE AFFAIRS COMMISSION (CAC)", "CERTIFICATE OF INCORPORATION & STATUS EXTRACT (CAMA 2020)", "CAC RC Number", "FIRS Tax Identification No."],
      GH: ["REPUBLIC OF GHANA", "OFFICE OF THE REGISTRAR OF COMPANIES (ORC)", "CERTIFICATE OF INCORPORATION (COMPANIES ACT 2019, ACT 992)", "ORC Registration No.", "GRA TIN Reference"],
      CA: ["GOVERNMENT OF CANADA", "CORPORATIONS CANADA — INNOVATION, SCIENCE AND ECONOMIC DEVELOPMENT", "CERTIFICATE OF INCORPORATION & CORPORATE PROFILE", "Corporation Number", "CRA Business Number (BN)"],
      GB: ["UNITED KINGDOM", "COMPANIES HOUSE — REGISTRAR OF COMPANIES FOR ENGLAND AND WALES", "CERTIFICATE OF INCORPORATION OF A PRIVATE LIMITED COMPANY", "Company Number", "HMRC Tax Reference"],
      NZ: ["NEW ZEALAND GOVERNMENT", "NEW ZEALAND COMPANIES OFFICE (MBIE)", "CERTIFICATE OF INCORPORATION & COMPANY EXTRACT", "Company Number", "New Zealand Business Number (NZBN)"],
      AU: ["COMMONWEALTH OF AUSTRALIA", "AUSTRALIAN SECURITIES AND INVESTMENTS COMMISSION (ASIC)", "CERTIFICATE OF REGISTRATION OF A COMPANY", "ACN Number", "ABN Reference"],
      DE: ["BUNDESREPUBLIK DEUTSCHLAND", "HANDELSREGISTER B (HRB) — AMTSGERICHT", "AMTLICHER HANDELSREGISTERAUSZUG (HRB)", "Handelsregisternummer", "USt-IdNr. / Steuer-Nr."],
      CH: ["SCHWEIZERISCHE EIDGENOSSENSCHAFT", "ZEFIX — CENTRAL BUSINESS NAME INDEX & HANDELSREGISTER", "OFFICIAL COMMERCIAL REGISTER EXTRACT (HANDELSREGISTERAUSZUG)", "UID / Company No.", "MWST / Tax Reference"],
      PL: ["RZECZPOSPOLITA POLSKA", "MINISTERSTWO SPRAWIEDLIWOŚCI — KRAJOWY REJESTR SĄDOWY (eKRS)", "ODPIS AKTUALNY Z REJESTRU PRZEDSIĘBIORCÓW (KRS)", "Numer KRS", "NIP / REGON"],
      CL: ["REPÚBLICA DE CHILE", "MINISTERIO DE ECONOMÍA — REGISTRO DE EMPRESAS Y SOCIEDADES (SII)", "CERTIFICADO DE VIGENCIA Y ESTATUTO ACTUALIZADO (CVE)", "RUT / Rol Único Tributario", "Inscripción SII"],
      EC: ["REPÚBLICA DEL ECUADOR", "SUPERINTENDENCIA DE COMPAÑÍAS, VALORES Y SEGUROS (SRI)", "CERTIFICADO DE EXISTENCIA LEGAL Y RUC", "Expediente Mercantil", "Número de RUC (13 dígitos)"],
      CR: ["REPÚBLICA DE COSTA RICA", "REGISTRO NACIONAL — REGISTRO DE PERSONAS JURÍDICAS", "CERTIFICACIÓN DE PERSONERÍA JURÍDICA DIGITAL", "Cédula Jurídica", "NITE / Referencia Tributaria"],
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
      AT: ["REPUBLIK ÖSTERREICH", "BUNDESMINISTERIUM FÜR JUSTIZ — FIRMENBUCH", "AMTLICHER FIRMENBUCHAUSZUG (FN)", "Firmenbuchnummer (FN)", "UID-Nummer (ATU)"],
      NO: ["KINGDOM OF NORWAY", "THE BRØNNØYSUND REGISTER CENTRE (BRØNNØYSUNDREGISTRENE)", "CERTIFICATE OF REGISTRATION (FIRMAATTEST)", "Organisation Number (Org.nr)", "MVA Tax Reference"],
      SE: ["KINGDOM OF SWEDEN", "SWEDISH COMPANIES REGISTRATION OFFICE (BOLAGSVERKET)", "CERTIFICATE OF REGISTRATION (REGISTRERINGSBEVIS)", "Organisationsnummer", "SE VAT Reference"],
      NL: ["KINGDOM OF THE NETHERLANDS", "NETHERLANDS CHAMBER OF COMMERCE — KAMER VAN KOOPHANDEL (KVK)", "BUSINESS REGISTER EXTRACT (UITTREKSEL HANDELSREGISTER)", "KVK Number", "BTW / RSIN Number"],
      AL: ["REPUBLIC OF ALBANIA", "NATIONAL BUSINESS CENTER — QENDRA KOMBËTARE E BIZNESIT (QKB)", "REGISTRATION CERTIFICATE & HISTORICAL EXTRACT", "NUIS / NIPT Code", "Tax Administration NIPT"],
      GT: ["REPÚBLICA DE GUATEMALA", "REGISTRO MERCANTIL GENERAL DE LA REPÚBLICA", "PATENTE DE COMERCIO DE SOCIEDAD", "Registro Mercantil Expediente", "SAT Número de NIT"],
      PY: ["REPÚBLICA DEL PARAGUAY", "DIRECCIÓN NACIONAL DE INGRESOS TRIBUTARIOS (DNIT / DGRP)", "CONSTANCIA DE INSCRIPCIÓN EN EL RUC Y PERSONERÍA JURÍDICA", "Identificador RUC", "Registro Público Ref"],
      PE: ["REPÚBLICA DEL PERÚ", "SUPERINTENDENCIA NACIONAL DE LOS REGISTROS PÚBLICOS (SUNARP / SUNAT)", "CERTIFICADO DE VIGENCIA DE PERSONA JURÍDICA & FICHA RUC", "Número de RUC / Partida", "SUNAT Tributario"],
      AR: ["REPÚBLICA ARGENTINA", "INSPECCIÓN GENERAL DE JUSTICIA (IGJ) & ARCA", "CONSTANCIA DE INSCRIPCIÓN SOCIETARIA Y CUIT", "Clave Única (CUIT)", "Inscripción IGJ"],
      CO: ["REPÚBLICA DE COLOMBIA", "CÁMARA DE COMERCIO — REGISTRO ÚNICO EMPRESARIAL Y SOCIAL (RUES)", "CERTIFICADO DE EXISTENCIA Y REPRESENTACIÓN LEGAL", "Matrícula / NIT", "DIAN NIT"],
      MX: ["ESTADOS UNIDOS MEXICANOS", "SECRETARÍA DE ECONOMÍA — REGISTRO PÚBLICO DE COMERCIO (SIGER)", "BOLETA DE INSCRIPCIÓN MERCANTIL Y CONSTANCIA RFC", "Folio Mercantil Electrónico", "SAT RFC"],
      BR: ["REPÚBLICA FEDERATIVA DO BRASIL", "RECEITA FEDERAL DO BRASIL & JUNTA COMERCIAL", "COMPROVANTE DE INSCRIÇÃO E DE SITUAÇÃO CADASTRAL (CNPJ)", "Número de CNPJ", "Inscrição Estadual / NIRE"],
      ES: ["REINO DE ESPAÑA", "REGISTRO MERCANTIL CENTRAL & AGENCIA TRIBUTARIA", "CERTIFICACIÓN DEL REGISTRO MERCANTIL Y NIF", "Código de Identificación (CIF)", "NIF / IVA"],
      PT: ["REPÚBLICA PORTUGUESA", "INSTITUTO DOS REGISTOS E DO NOTARIADO — REGISTO COMERCIAL", "CERTIDÃO PERMANENTE DE REGISTO COMERCIAL", "Número de Matrícula / NIPC", "NIF / IVA"],
      IT: ["REPUBBLICA ITALIANA", "CAMERE DI COMMERCIO D'ITALIA — REGISTRO DELLE IMPRESE", "VISURA CAMERALE ORDINARIA & CERTIFICATO DI ISCRIZIONE", "Numero REA / Codice Fiscale", "Partita IVA"],
      HU: ["HUNGARY • MAGYARORSZÁG", "MINISTRY OF JUSTICE — COMPANY INFORMATION SERVICE (e-CÉGJEGYZÉK)", "OFFICIAL ELECTRONIC COMPANY EXTRACT (CÉGKIVONAT)", "Cégjegyzékszám", "Adószám / HU VAT"],
      GR: ["HELLENIC REPUBLIC", "GENERAL COMMERCIAL REGISTRY (G.E.MI.)", "CERTIFICATE OF REGISTRATION & COMMERCIAL EXTRACT", "G.E.MI. Number", "AFM / EL VAT"],
      LT: ["REPUBLIC OF LITHUANIA", "STATE ENTERPRISE CENTRE OF REGISTERS (JAR)", "BASIC EXTRACT OF LEGAL ENTITY", "Legal Entity Code", "PVM Tax ID"],
      IS: ["ICELAND", "ICELAND REVENUE AND CUSTOMS — SKATTURINN (ENTERPRISE REGISTER)", "CERTIFICATE OF REGISTRATION", "Kennitala", "VSK Tax Number"],
      RO: ["ROMANIA", "NATIONAL TRADE REGISTER OFFICE (ONRC)", "CERTIFICAT DE ÎNREGISTRARE & CERTIFICAT CONSTATATOR", "Nr. Ordine Reg. Comerțului", "Cod Unic (CUI / RO)"],
      BG: ["REPUBLIC OF BULGARIA", "REGISTRY AGENCY — COMMERCIAL REGISTER", "OFFICIAL CURRENT STATUS CERTIFICATE", "Unified ID Code (UIC / ЕИК)", "BG VAT Number"],
      SK: ["SLOVAK REPUBLIC", "MINISTRY OF JUSTICE — COMMERCIAL REGISTER (ORSR)", "VÝPIS Z OBCHODNÉHO REGISTRA", "Identification No. (IČO)", "DIČ / IČ DPH"],
      JP: ["JAPAN • MINISTRY OF JUSTICE", "LEGAL AFFAIRS BUREAU & NATIONAL TAX AGENCY", "CERTIFICATE OF CORPORATE REGISTRATION & CORPORATE NUMBER", "Corporate Number (13 digits)", "Invoice Issuer No."],
      SG: ["REPUBLIC OF SINGAPORE", "ACCOUNTING AND CORPORATE REGULATORY AUTHORITY (ACRA)", "BUSINESS PROFILE & CERTIFICATE CONFIRMING INCORPORATION", "Unique Entity Number (UEN)", "IRAS GST / Tax Ref"],
      VN: ["SOCIALIST REPUBLIC OF VIETNAM", "DEPARTMENT OF PLANNING AND INVESTMENT — BUSINESS REGISTRATION OFFICE", "ENTERPRISE REGISTRATION CERTIFICATE", "Enterprise Code (MSDN)", "Tax Identification No."],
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
            <tr><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;background:#f8fafc;">D-U-N-S Number:</td><td style="padding:6px 10px;border:1px solid #000;font-weight:bold;">${esc(duns || "Verified")} (${esc(dunsFmt)})</td></tr>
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
