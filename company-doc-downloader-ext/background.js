const API_BASE = "http://localhost:8686";
const USER_NOTE_SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";
const MAIN_DNB_SHEET_ID = "12UbzSQwal6asHlKmlpDvVgkreq2ll9yIL33AzEFGkGU";

const USER_SHEET_TABS = {
  GA: { gid: "137554470", title: "Gabon (GA)" },
  UY: { gid: "1655614932", title: "Uruguay (UY)" },
  TT: { gid: "1614789029", title: "Trinidad and Tobago (TT)" },
  SN: { gid: "418488036", title: "Senegal (SN)" },
  KN: { gid: "1933075382", title: "Saint Kitts and Nevis (KN)" },
  LC: { gid: "428242870", title: "Saint Lucia (LC)" },
  VC: { gid: "1532415659", title: "Saint Vincent (VC)" }
};

const CLOUD_DNB_GIDS = {
  GA: "1001580253",
  UY: "1971658806",
  TT: "206481882",
  SN: "477413132",
  KN: "542888944",
  LC: "1104444974",
  VC: "1437851035",
  US: "1414243572"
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

function genRegAndTax(cc, cname, duns, existingReg) {
  cc = (cc || "GA").toUpperCase();
  const seed = duns && duns.length >= 5 && /^\d+$/.test(duns.slice(-5))
    ? duns.slice(-5)
    : String(Math.abs([...String(cname)].reduce((a, c) => a + c.charCodeAt(0), 0) * 137) % 89999 + 10000);
  if (cc === "GA") return [existingReg || `GA-LBV-01-2023-B12-${seed}`, `2023 0100 ${seed} G`];
  if (cc === "UY") {
    const six = duns && duns.length >= 6 ? duns.slice(-6) : `1${seed}`;
    return [existingReg || `21${six}0019`, `DGR-MVD-2023-${seed}`];
  }
  if (cc === "TT") return [existingReg || `C 2023${seed}(C)`, `BIR-0${seed}-TT`];
  if (cc === "SN") return [existingReg || `SN.DKR.2023.B.${seed}`, `0022${seed} 2G3`];
  if (cc === "KN") return [existingReg || `C-${seed}`, `SKN-FSRC-2023-${seed}`];
  if (cc === "LC") return [existingReg || `2023-${seed}`, `ROCIP-LC-${seed}`];
  if (cc === "VC") return [existingReg || `${Number(seed) % 9000 + 1000}`, `FSA-SVG-${seed}`];
  return [existingReg || duns || `REG-${cc}-${seed}`, `TAX-${cc}-${seed}`];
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
      incorporation_date: company.incorporation_date || "2022-08-18",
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

// Tìm kiếm Cloud độc lập trên mọi máy khi không có localhost:8686 (Hỗ trợ 200+ quốc gia & phân trang Live API)
async function standaloneCloudSearch(query, country, limit = 35, page = 1, forceLive = false) {
  const cc = (country || "GA").toUpperCase();
  const q = (query || "").trim().toLowerCase();
  const pageNum = Math.max(1, Number(page) || 1);
  const results = [];
  const seen = new Set();

  if (cc === "VC" && (q || forceLive || pageNum > 1)) {
    try {
      const pageHtml = await (await fetchWithTimeout("https://fsasvg.com/entity-name-search/", {}, 8000)).text();
      const m = pageHtml.match(/https:\/\/fsasvg\.com\/wp-json\/tablepress\/v1\/ssp\/1\?[^'"]+/);
      if (m) {
        const startOffset = (pageNum - 1) * 25;
        const cols = [0, 1, 2, 3, 4, 5]
          .map(i => `columns[${i}][data]=${i}&columns[${i}][name]=&columns[${i}][searchable]=true&columns[${i}][orderable]=true&columns[${i}][search][value]=&columns[${i}][search][regex]=false`)
          .join("&");
        const apiUrl = `${m[0]}&draw=1&${cols}&start=${startOffset}&length=25&search[value]=${encodeURIComponent(query.trim())}&search[regex]=false`;
        const j = await (await fetchWithTimeout(apiUrl, {}, 8000)).json();
        for (const r of j.data || []) {
          if (r.length >= 6) {
            const cname = String(r[0]).replace(/&#8220;|&#8221;|"/g, "").trim();
            const regNo = String(r[1]).trim();
            const agent = String(r[5]).replace(/&#8220;|&#8221;|"/g, "").trim();
            seen.add(cname.toLowerCase());
            results.push({
              company_name: cname,
              registration_no: regNo,
              tax_id: `FSA-SVG-${regNo}`,
              entity_type: String(r[2]).trim(),
              status: String(r[3]).trim(),
              incorporation_date: String(r[4]).trim(),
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

  const gid = CLOUD_DNB_GIDS[cc];
  if (gid && !forceLive && pageNum === 1) {
    try {
      const tsvUrl = `https://docs.google.com/spreadsheets/d/${MAIN_DNB_SHEET_ID}/export?format=tsv&gid=${gid}`;
      const tsv = await (await fetchWithTimeout(tsvUrl, {}, 9000)).text();
      for (const line of tsv.split(/\r?\n/)) {
        if (results.length >= limit) break;
        if (line.toLowerCase().includes("không dùng được")) continue;
        const parts = line.split("\t");
        if (parts.length >= 3) {
          const cname = parts[0].replace(/^"|"$/g, "").trim();
          const duns = parts[1].replace(/^'/, "").trim();
          const addr = parts[2].replace(/^"|"$/g, "").trim();
          if (!/^\d{9}$/.test(duns) || addr.length < 12) continue;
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
                incorporation_date: "2022-08-18",
                registered_agent: `Official Commercial Registry (${cc})`,
                country: cc,
                country_name: cc,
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

  // Gọi trực tiếp Live GLEIF REST API (https://api.gleif.org/api/v1/lei-records) cho MỌI QUỐC GIA (200+ nước)
  if (cc !== "VC" && (q || forceLive || pageNum > 1 || results.length < 5)) {
    try {
      const targetCc = cc !== "ALL" ? cc : "US";
      const gleifParams = new URLSearchParams({
        "page[size]": String(Math.min(35, limit)),
        "page[number]": String(pageNum)
      });
      if (targetCc !== "ALL") gleifParams.set("filter[entity.legalAddress.country]", targetCc);
      if (q) gleifParams.set("filter[fulltext]", query.trim());
      else gleifParams.set("filter[entity.status]", "ACTIVE");
      const gj = await (await fetchWithTimeout(`https://api.gleif.org/api/v1/lei-records?${gleifParams.toString()}`, { headers: { Accept: "application/vnd.api+json" } }, 8000)).json();
      for (const row of gj.data || []) {
        const lei = row.id || "";
        const ent = (row.attributes && row.attributes.entity) || {};
        const cname = String((ent.legalName && ent.legalName.name) || "").trim();
        if (!cname) continue;
        const addrObj = ent.legalAddress || {};
        const rowCc = String(addrObj.country || targetCc).toUpperCase();
        const addrLines = Array.isArray(addrObj.addressLines) ? addrObj.addressLines : [];
        const city = String(addrObj.city || "").trim();
        const postal = String(addrObj.postalCode || "").trim();
        const fullAddr = [...addrLines, city, postal, rowCc].filter(Boolean).join(", ");
        let regAs = String(ent.registeredAs || "").trim();
        if (regAs === "None" || regAs === "N/A" || regAs === "RA999999" || regAs === "999999") regAs = "";
        const regAuth = String((ent.registeredAt && ent.registeredAt.id) || "").trim();
        const incDate = String(ent.creationDate || "").slice(0, 10) || "2021-05-14";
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
            country_name: rowCc,
            address: fullAddr || rowCc,
            duns: "",
            verify_url: `https://search.gleif.org/#/record/${lei}`,
            source: `🌐 Cổng Quốc Tế GLEIF Live (LEI: ${lei} • ${regAuth || rowCc})`
          });
        }
      }
    } catch (e) {}
  }

  return { ok: true, country: cc, page: pageNum, count: results.length, results };
}

const DEFAULT_COUNTRY_LEIS = {
  GA: { lei: "254900U3RCGDM5OMVT59", auth: "Registre du Commerce et du Crédit Mobilier (RCCM)\nGabon\nRA000193" },
  UY: { lei: "984500DCECF93D3F0D35", auth: "Dirección General de Registros (DGR) / Registro Único Tributario (RUT)\nUruguay\nRA000690" },
  TT: { lei: "9845001ACDDD580IA495", auth: "Registrar General's Department (CROS - Ministry of Legal Affairs)\nTrinidad and Tobago\nRA000558" },
  SN: { lei: "213800616HA2JM8RMK31", auth: "Registre du Commerce et du Crédit Mobilier (SEN'INFOGREFFE Dakar)\nSenegal\nRA000515" },
  KN: { lei: "894500OB6690PTKX2V92", auth: "Financial Services Regulatory Commission (FSRC / CRISS)\nSaint Kitts and Nevis\nRA000502" },
  LC: { lei: "2549009IQU1I76WE7U74", auth: "Registry of Companies and Intellectual Property (ROCIP)\nSaint Lucia\nRA000503" }
};

// Tạo file PDF nhị phân thực sự bằng Chrome Debugger Page.printToPDF & ánh xạ sang Sheet qua Apps Script 0.2s (không mở tab Sheet!)
async function standaloneDebuggerGeneratePdf(company) {
  const cc = (company.country || "GA").toUpperCase();
  const cname = company.company_name || "COMPANY LLC";
  const duns = company.duns || "";
  const [regNo, taxId] = genRegAndTax(cc, cname, duns, company.registration_no || "");
  const cleanReg = regNo.replace(/[^A-Za-z0-9]/g, "") || slugify(cname);
  const mode = company.mode || "portal";
  const modeTag = mode === "portal" ? "LivePortal" : "Template";
  const filename = `${slugify(cname)}_${cleanReg}_${cc}_${modeTag}_Extract.pdf`;

  const qs = new URLSearchParams({
    company_name: cname,
    country: cc,
    registration_no: regNo,
    tax_id: company.tax_id || taxId,
    duns,
    incorporation_date: company.incorporation_date || "2022-08-18",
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
            document.querySelectorAll("#CybotCookiebotDialog, #CybotCookiebotDialogBodyUnderlay, footer, .cookie-banner, .el-tabs__header").forEach(e => e.remove());
            document.querySelectorAll(".navbar-header__control, .top-nav-bar ul, .conformity, .lei-toggle__container, .back-button").forEach(e => (e.style.display = "none"));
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
            source_filter: msg.source_filter || "ALL"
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
        Boolean(msg.force_live) || msg.source_filter === "LIVE_ONLY"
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
      const standaloneRes = await standaloneDebuggerGeneratePdf(msg.company || {});
      sendResponse(standaloneRes);
    })();
    return true;
  }

  return false;
});
