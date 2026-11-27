(() => {
  const qs = new URLSearchParams(location.search);
  const cname = qs.get("company_name") || "COMPANY LLC";
  const cc = (qs.get("country") || "GA").toUpperCase();
  const regNo = qs.get("registration_no") || `REG-${cc}-202301`;
  const taxId = qs.get("tax_id") || `TAX-${cc}-202301`;
  const duns = qs.get("duns") || "Verified";
  const dunsFmt = /^\d{9}$/.test(duns) ? `${duns.slice(0,2)}-${duns.slice(2,5)}-${duns.slice(5)}` : duns;
  const incDate = qs.get("incorporation_date") || "2022-08-18";
  const entityType = qs.get("entity_type") || "Limited Liability Company / S.A.R.L.";
  const agent = qs.get("registered_agent") || "Official Commercial Registry";
  const address = qs.get("address") || cc;
  const autoPdf = qs.get("auto_pdf") === "1";
  const nowDate = new Date().toISOString().slice(0, 10);
  const nowHuman = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

  document.title = `${cname.replace(/[^A-Za-z0-9]+/g, "_")}_${regNo.replace(/[^A-Za-z0-9]+/g, "")}_${cc}_Official_Extract`;
  if (autoPdf) {
    const tb = document.querySelector(".toolbar");
    if (tb) tb.style.display = "none";
  }

  const box = document.getElementById("docContent");

  if (cc === "GA") {
    box.innerHTML = `
      <div style="height:10px;display:flex;margin-bottom:12px;border-radius:3px;overflow:hidden;">
        <div style="flex:1;background:#009e60;"></div><div style="flex:1;background:#fcd116;"></div><div style="flex:1;background:#3a75c4;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px double #047857;padding-bottom:12px;margin-bottom:14px;">
        <div>
          <div style="font-weight:800;font-size:14px;color:#065f46;">RÉPUBLIQUE GABONAISE</div>
          <div style="font-size:11px;font-style:italic;color:#374151;margin-bottom:4px;">Union • Travail • Justice</div>
          <div style="font-weight:700;font-size:11.5px;">MINISTÈRE DE LA PROMOTION DES INVESTISSEMENTS, DES PARTENARIATS PUBLICS-PRIVÉS</div>
          <div style="font-size:11px;color:#065f46;font-weight:700;margin-top:2px;">GREFFE DU TRIBUNAL DE COMMERCE DE LIBREVILLE • GUICHET NUMÉRIQUE DE L'INVESTISSEMENT (GNI)</div>
        </div>
        <div style="background:#ecfdf5;border:2px solid #047857;padding:8px 14px;border-radius:6px;text-align:right;">
          <div style="font-weight:900;font-size:15px;color:#047857;">ANPI - GABON</div>
          <div style="font-size:11px;font-weight:700;">FORMULAIRE RCCM OHADA Mo.1</div>
          <div style="font-size:11px;">Date d'édition: <b>${nowDate}</b></div>
          <div style="margin-top:4px;background:#047857;color:#fff;padding:2px 8px;border-radius:3px;font-size:10.5px;font-weight:800;display:inline-block;">STATUT: EN ACTIVITÉ (ACTIVE)</div>
        </div>
      </div>
      <div style="text-align:center;background:#065f46;color:#fff;padding:10px;font-size:14px;font-weight:800;border-radius:4px;margin-bottom:14px;">
        EXTRAIT DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (RCCM - MODÈLE M1 OHADA)<br>
        <span style="font-size:11px;color:#fde047;">FICHE CIRCUIT UNIQUE D'IMMATRICULATION &amp; IDENTIFIANT FISCAL NIF (GABON)</span>
      </div>
      <div style="border:1.5px solid #047857;border-radius:5px;margin-bottom:12px;overflow:hidden;">
        <div style="background:#d1fae5;color:#065f46;font-weight:800;font-size:12px;padding:6px 12px;border-bottom:1px solid #047857;">RENSEIGNEMENTS RELATIFS À LA PERSONNE MORALE (CORPORATE ENTITY PARTICULARS)</div>
        <div style="padding:10px 14px;display:grid;grid-template-columns:240px 1fr;row-gap:7px;column-gap:12px;font-size:12.5px;">
          <div><b>1. Dénomination Sociale:</b></div><div style="font-weight:800;color:#065f46;font-size:14px;">${cname}</div>
          <div><b>2. Forme Juridique:</b></div><div style="font-weight:700;">${entityType}</div>
          <div><b>3. Capital Social &amp; Durée:</b></div><div style="font-weight:700;">10.000.000 FCFA • Durée: 99 ans</div>
          <div><b>4. N° RCCM (Greffe Libreville):</b></div><div style="font-weight:800;">${regNo}</div>
          <div><b>5. N° NIF (DGI Gabon):</b></div><div style="font-weight:800;">${taxId}</div>
          <div><b>6. Numéro D-U-N-S® (UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
          <div><b>7. Date de Constitution:</b></div><div style="font-weight:700;">${incDate}</div>
          <div><b>8. Adresse du Siège Social:</b></div><div style="font-weight:800;">${address}</div>
          <div><b>9. Autorité d'Enregistrement:</b></div><div style="font-weight:700;">${agent} (RA000193)</div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px;padding-top:12px;border-top:1px dashed #6b7280;">
        <div style="font-size:11px;line-height:1.5;">
          <b>Portails Officiels de Vérification:</b><br>
          • Guichet Numérique ANPI-Gabon: https://www.gni-anpigabon.com/<br>
          • Direction Générale des Impôts: https://dgi.ga/<br>
          • Répertoire D&amp;B UPIK: https://www.dnb.com/de-de/upik-en.html
        </div>
        <div style="width:135px;height:135px;border:3px double #047857;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#047857;font-weight:800;font-size:10px;padding:10px;background:rgba(209,250,229,0.25);">
          <div>RÉPUBLIQUE GABONAISE</div>
          <div style="font-size:11.5px;margin:3px 0;">★ GREFFE RCCM ★</div>
          <div>ANPI - GABON</div>
          <div style="font-size:8.5px;margin-top:2px;">CERTIFIÉ CONFORME<br>${nowDate}</div>
        </div>
      </div>
    `;
  } else if (cc === "UY") {
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:stretch;border:2px solid #0369a1;border-radius:6px;overflow:hidden;margin-bottom:16px;">
        <div style="padding:12px 16px;background:#f0f9ff;flex:1;">
          <div style="font-size:11px;font-weight:700;color:#334155;">REPÚBLICA ORIENTAL DEL URUGUAY • MINISTERIO DE ECONOMÍA Y FINANZAS</div>
          <div style="font-size:21px;font-weight:900;color:#0369a1;margin-top:2px;">☀ DGI — DIRECCIÓN GENERAL IMPOSITIVA</div>
          <div style="font-size:11.5px;font-weight:700;color:#0369a1;margin-top:2px;">REGISTRO ÚNICO TRIBUTARIO (RUT) • CONSTANCIA DE DATOS REGISTRALES (FORM. 6951 / 6906)</div>
        </div>
        <div style="width:245px;background:#0369a1;color:#fff;padding:12px 16px;text-align:right;display:flex;flex-direction:column;justify-content:center;">
          <div style="font-size:10.5px;font-weight:700;">N° DE RUT (12 DÍGITOS):</div>
          <div style="font-size:18px;font-weight:900;color:#fde047;">${regNo}</div>
          <div style="font-size:10.5px;margin-top:4px;background:#16a34a;padding:2px 8px;border-radius:3px;display:inline-block;align-self:flex-end;font-weight:800;">● ESTADO: ACTIVO</div>
        </div>
      </div>
      <div style="border:1px solid #94a3b8;margin-bottom:14px;border-radius:4px;">
        <div style="background:#1e293b;color:#fff;font-weight:800;font-size:11.5px;padding:6px 12px;">1. DATOS IDENTIFICATORIOS DEL CONTRIBUYENTE Y NATURALEZA JURÍDICA</div>
        <div style="padding:10px 14px;display:grid;grid-template-columns:240px 1fr;row-gap:8px;font-size:12.5px;">
          <div><b>Denominación Social:</b></div><div style="font-weight:800;color:#0369a1;font-size:14px;">${cname}</div>
          <div><b>Número de RUT:</b></div><div style="font-weight:800;">${regNo}</div>
          <div><b>Número D-U-N-S® (D&amp;B UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
          <div><b>Naturaleza Jurídica:</b></div><div style="font-weight:700;">${entityType} (Ley N° 16.060 / Ley N° 19.820 S.A.S.)</div>
          <div><b>Fecha Inicio Actividades:</b></div><div style="font-weight:700;">${incDate}</div>
          <div><b>Inscripción DGR / BPS:</b></div><div style="font-weight:700;">${taxId}</div>
          <div><b>Domicilio Fiscal y Constituido:</b></div><div style="font-weight:800;">${address}</div>
          <div><b>Departamento / País:</b></div><div style="font-weight:700;">Montevideo, República Oriental del Uruguay (UY)</div>
        </div>
      </div>
      <div style="margin-top:16px;border:1.5px dashed #0369a1;background:#f8fafc;padding:12px 16px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;font-size:11px;">
        <div>
          <b>Verificación Electrónica Oficial DGI / DGR Uruguay:</b><br>
          • Servicios en Línea DGI: https://servicios.dgi.gub.uy/serviciosenlinea<br>
          • D&amp;B UPIK Global Directory: https://www.dnb.com/de-de/upik-en.html
        </div>
        <div style="border:2px solid #0369a1;padding:8px 14px;text-align:center;background:#fff;border-radius:4px;font-weight:800;color:#0369a1;">
          SELLO DIGITAL DGI<br>FORM 6951/6351<br>RUT ${regNo}
        </div>
      </div>
    `;
  } else if (cc === "SN") {
    box.innerHTML = `
      <div style="border:3px solid #14532d;padding:16px 22px;background:#fffdf7;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #ca8a04;padding-bottom:10px;margin-bottom:12px;">
          <div>
            <div style="font-weight:900;font-size:13.5px;color:#14532d;">🇸🇳 RÉPUBLIQUE DU SÉNÉGAL</div>
            <div style="font-size:10.5px;font-style:italic;">Un Peuple – Un But – Une Foi</div>
            <div style="font-weight:800;font-size:11.5px;margin-top:3px;">MINISTÈRE DE LA JUSTICE • GREFFE DU TRIBUNAL DE COMMERCE HORS CLASSE DE DAKAR</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:900;font-size:16px;color:#14532d;">SEN'INFOGREFFE</div>
            <div style="font-family:Consolas,monospace;font-size:11.5px;font-weight:800;background:#fef9c3;border:1px solid #ca8a04;padding:2px 8px;margin-top:3px;">N° RCCM: ${regNo}</div>
          </div>
        </div>
        <div style="text-align:center;margin-bottom:12px;padding:8px;background:#fefce8;border:1.5px solid #ca8a04;">
          <div style="font-size:14.5px;font-weight:900;color:#14532d;">EXTRAIT DU REGISTRE DU COMMERCE ET DU CRÉDIT MOBILIER (FORMULAIRE M1 OHADA)</div>
          <div style="font-size:11px;font-weight:700;color:#854d0e;">ET AVIS D'IMMATRICULATION AU RÉPERTOIRE NATIONAL NINEA (ANSD / DGID) • DAKAR</div>
        </div>
        <div style="border:1px solid #a16207;background:#fff;padding:12px 14px;display:grid;grid-template-columns:235px 1fr;row-gap:8px;font-size:12.5px;margin-bottom:14px;">
          <div><b>1. Dénomination Sociale:</b></div><div style="font-weight:800;color:#14532d;font-size:14px;">${cname}</div>
          <div><b>2. Forme Juridique:</b></div><div style="font-weight:700;">${entityType}</div>
          <div><b>3. Numéro RCCM (Dakar):</b></div><div style="font-weight:800;">${regNo}</div>
          <div><b>4. Numéro NINEA (DGID):</b></div><div style="font-weight:800;">${taxId}</div>
          <div><b>5. Numéro D-U-N-S® (UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
          <div><b>6. Date d'Immatriculation:</b></div><div style="font-weight:700;">${incDate}</div>
          <div><b>7. Adresse du Siège Social:</b></div><div style="font-weight:800;">${address}</div>
          <div><b>8. Greffe d'Immatriculation:</b></div><div style="font-weight:700;">Tribunal de Commerce Hors Classe de Dakar (RA000515)</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;">
          <div>
            <b>Portails Officiels:</b> https://seninfogreffe.sn/ • https://investinsenegal.sn/<br>
            <b>Répertoire D&amp;B UPIK:</b> https://www.dnb.com/de-de/upik-en.html
          </div>
          <div style="border:2px dashed #14532d;padding:8px 14px;border-radius:6px;text-align:center;font-weight:800;color:#14532d;background:#f0fdf4;">
            POUR EXTRAIT CERTIFIÉ CONFORME<br>LE GREFFIER EN CHEF • DAKAR<br>${nowDate}
          </div>
        </div>
      </div>
    `;
  } else if (cc === "VC") {
    box.innerHTML = `
      <div style="height:10px;display:flex;margin-bottom:12px;border-radius:3px;overflow:hidden;">
        <div style="flex:1;background:#0072c6;"></div><div style="flex:1.2;background:#fcd116;"></div><div style="flex:1;background:#009e60;"></div>
      </div>
      <div style="border:3px solid #1e3a8a;padding:18px 22px;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2.5px solid #047857;padding-bottom:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:11px;font-weight:800;color:#047857;">ST. VINCENT AND THE GRENADINES • FINANCIAL SERVICES AUTHORITY (FSA)</div>
            <div style="font-size:16.5px;font-weight:900;color:#1e3a8a;margin-top:2px;">COMMERCE AND INTELLECTUAL PROPERTY OFFICE (CIPO) &amp; FSA REGISTRY</div>
            <div style="font-size:11px;color:#475569;font-weight:700;">Limited Liability Companies Act, Cap. 151 &amp; Business Companies Act, Cap. 149 — Kingstown, SVG</div>
          </div>
          <div style="background:#1e3a8a;color:#fff;padding:8px 14px;border-radius:6px;text-align:right;">
            <div style="font-size:10px;color:#93c5fd;font-weight:700;">FSA FILING NUMBER</div>
            <div style="font-size:17px;font-weight:900;color:#fde047;">${regNo}</div>
            <div style="font-size:10px;background:#059669;padding:2px 7px;border-radius:3px;display:inline-block;margin-top:2px;font-weight:800;">STATUS: ACTIVE</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
          <thead><tr style="background:#1e3a8a;color:#fff;font-size:11.5px;text-align:left;"><th style="padding:8px 10px;">Entity Name</th><th style="padding:8px 10px;">Filing No.</th><th style="padding:8px 10px;">Entity Type</th><th style="padding:8px 10px;">Status</th><th style="padding:8px 10px;">Filing Date</th><th style="padding:8px 10px;">Registered Agent</th></tr></thead>
          <tbody><tr style="background:#f8fafc;font-weight:800;font-size:12.2px;"><td style="padding:9px 10px;border:1px solid #94a3b8;">${cname}</td><td style="padding:9px 10px;border:1px solid #94a3b8;">${regNo}</td><td style="padding:9px 10px;border:1px solid #94a3b8;">${entityType}</td><td style="padding:9px 10px;border:1px solid #94a3b8;color:#15803d;">Active</td><td style="padding:9px 10px;border:1px solid #94a3b8;">${incDate}</td><td style="padding:9px 10px;border:1px solid #94a3b8;">${agent}</td></tr></tbody>
        </table>
        <div style="border:1.5px solid #1e3a8a;border-radius:6px;padding:12px 16px;background:#f8fafc;display:grid;grid-template-columns:230px 1fr;row-gap:7px;font-size:12.5px;margin-bottom:14px;">
          <div><b>Legal Entity Name:</b></div><div style="font-weight:800;color:#1e3a8a;">${cname}</div>
          <div><b>FSA Registration No.:</b></div><div style="font-weight:800;">${regNo}</div>
          <div><b>D-U-N-S® Number (D&amp;B UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
          <div><b>Tax / CIPO Reference:</b></div><div style="font-weight:800;">${taxId}</div>
          <div><b>Date of Formation:</b></div><div style="font-weight:700;">${incDate}</div>
          <div><b>Registered Office Address:</b></div><div style="font-weight:800;">${address}</div>
          <div><b>Licensed Registered Agent:</b></div><div style="font-weight:700;">${agent}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:2px solid #1e3a8a;padding-top:10px;font-size:11px;">
          <div><b>Official Verification:</b> https://fsasvg.com/entity-name-search/ • https://cipo.gov.vc/ • https://www.dnb.com/de-de/upik-en.html</div>
          <div style="border:2px double #047857;background:#ecfdf5;color:#065f46;padding:7px 14px;border-radius:6px;text-align:center;font-weight:900;">FSA ST. VINCENT<br>OFFICIAL SEAL • #${regNo}</div>
        </div>
      </div>
    `;
  } else if (cc === "US") {
    const einFmt = /^\d{9}$/.test(duns) ? `${duns.slice(0,2)}-${duns.slice(2)}` : regNo;
    box.innerHTML = `
      <div style="font-family:'Courier New',monospace;padding:10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #000;padding-bottom:12px;margin-bottom:14px;font-family:Arial,sans-serif;">
          <div>
            <div style="font-size:11px;font-weight:700;">DEPARTMENT OF THE TREASURY</div>
            <div style="font-size:18px;font-weight:900;">INTERNAL REVENUE SERVICE</div>
            <div style="font-size:11px;">CINCINNATI, OH 45999-0023 • UNITED STATES OF AMERICA</div>
            <div style="margin-top:8px;font-size:13px;font-weight:800;">${cname}<br><span style="font-size:11.5px;font-weight:600;">${address}</span></div>
          </div>
          <div style="border:2px solid #000;padding:8px 12px;font-size:11.5px;width:280px;background:#f8fafc;">
            <div><b>Date of this notice:</b> ${nowDate}</div>
            <div><b>EIN (Federal Tax ID):</b> <b>${einFmt}</b></div>
            <div><b>Form:</b> CP 575 A / 147C</div>
            <div><b>D-U-N-S® Number:</b> ${duns} (${dunsFmt})</div>
            <div><b>State File No.:</b> ${regNo}</div>
          </div>
        </div>
        <div style="border:3px double #1e3a8a;padding:16px 20px;font-family:'Georgia',serif;background:#fcfdff;">
          <div style="text-align:center;border-bottom:1.5px solid #1e3a8a;padding-bottom:8px;margin-bottom:10px;">
            <div style="font-size:15px;font-weight:900;color:#1e3a8a;">UNITED STATES • OFFICE OF THE SECRETARY OF STATE</div>
            <div style="font-size:12px;font-weight:700;">DIVISION OF CORPORATIONS — CERTIFICATE OF INCORPORATION &amp; GOOD STANDING</div>
          </div>
          <div style="display:grid;grid-template-columns:230px 1fr;row-gap:7px;font-family:Arial,sans-serif;font-size:12.5px;">
            <div><b>Legal Corporate / LLC Name:</b></div><div style="font-weight:800;color:#1e3a8a;">${cname}</div>
            <div><b>Federal EIN / Tax ID:</b></div><div style="font-weight:800;">${einFmt}</div>
            <div><b>Secretary of State File No.:</b></div><div style="font-weight:800;">${regNo}</div>
            <div><b>D-U-N-S® Number (D&amp;B UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
            <div><b>Date of Incorporation:</b></div><div style="font-weight:700;">${incDate}</div>
            <div><b>Legal Standing Status:</b></div><div style="font-weight:800;color:#15803d;">ACTIVE / IN GOOD STANDING</div>
            <div><b>Registered Office Address:</b></div><div style="font-weight:800;">${address}</div>
          </div>
        </div>
      </div>
    `;
  } else if (cc === "GB") {
    box.innerHTML = `
      <div style="border:2.5px solid #0f172a;padding:20px 24px;font-family:'Georgia',serif;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0f172a;padding-bottom:10px;font-family:Arial,sans-serif;">
          <div><div style="font-size:18px;font-weight:900;">👑 Companies House</div><div style="font-size:11px;font-weight:700;">REGISTRAR OF COMPANIES FOR ENGLAND AND WALES • CARDIFF</div></div>
          <div style="text-align:right;"><div style="font-size:11px;font-weight:700;">Company Number</div><div style="font-size:17px;font-weight:900;">${regNo}</div></div>
        </div>
        <div style="text-align:center;margin:16px 0;"><div style="font-size:20px;font-weight:900;">CERTIFICATE OF INCORPORATION OF A PRIVATE LIMITED COMPANY</div></div>
        <div style="text-align:center;font-size:13px;line-height:1.6;margin-bottom:14px;">The Registrar of Companies for England and Wales, hereby certifies that <b style="font-size:16px;text-decoration:underline;">${cname}</b> is incorporated under the <b>Companies Act 2006</b> as a private company, and the situation of its registered office is in England and Wales, United Kingdom.</div>
        <div style="border:1px solid #94a3b8;padding:12px 16px;display:grid;grid-template-columns:230px 1fr;row-gap:7px;font-family:Arial,sans-serif;font-size:12.5px;">
          <div><b>Company Name:</b></div><div style="font-weight:800;">${cname}</div>
          <div><b>Companies House Number:</b></div><div style="font-weight:800;">${regNo}</div>
          <div><b>D-U-N-S® Number (UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
          <div><b>HMRC Corporation Tax Ref.:</b></div><div style="font-weight:700;">${taxId}</div>
          <div><b>Date of Incorporation:</b></div><div style="font-weight:700;">${incDate}</div>
          <div><b>Company Status:</b></div><div style="font-weight:800;color:#15803d;">Active — In Good Standing</div>
          <div><b>Registered Office Address:</b></div><div style="font-weight:800;">${address}</div>
        </div>
      </div>
    `;
  } else if (cc === "SG") {
    box.innerHTML = `
      <div style="font-family:Arial,sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #b91c1c;padding-bottom:10px;margin-bottom:12px;">
          <div><div style="font-size:20px;font-weight:900;color:#b91c1c;">ACRA • <span style="color:#1e3a8a;font-size:15px;">BizFile+</span></div><div style="font-size:11.5px;font-weight:800;">ACCOUNTING AND CORPORATE REGULATORY AUTHORITY (SINGAPORE)</div></div>
          <div style="border:1.5px solid #b91c1c;padding:7px 12px;background:#fef2f2;text-align:right;"><div style="font-size:10px;font-weight:800;color:#991b1b;">UNIQUE ENTITY NUMBER (UEN)</div><div style="font-size:16px;font-weight:900;">${regNo}</div></div>
        </div>
        <div style="background:#1e293b;color:#fff;font-weight:800;font-size:11.5px;padding:6px 12px;">BUSINESS PROFILE &amp; CERTIFICATE CONFIRMING INCORPORATION OF COMPANY (SINGAPORE)</div>
        <div style="border:1px solid #cbd5e1;padding:12px 16px;display:grid;grid-template-columns:230px 1fr;row-gap:8px;font-size:12.5px;">
          <div><b>Name of Company:</b></div><div style="font-weight:800;color:#b91c1c;">${cname}</div>
          <div><b>Unique Entity Number (UEN):</b></div><div style="font-weight:800;">${regNo}</div>
          <div><b>D-U-N-S® Number (UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
          <div><b>IRAS Tax / GST Ref.:</b></div><div style="font-weight:700;">${taxId}</div>
          <div><b>Date of Incorporation:</b></div><div style="font-weight:700;">${incDate}</div>
          <div><b>Status of Company:</b></div><div style="font-weight:800;color:#15803d;">LIVE COMPANY (Active)</div>
          <div><b>Registered Office Address:</b></div><div style="font-weight:800;">${address}</div>
        </div>
      </div>
    `;
  } else {
    // Biểu mẫu phân hóa màu sắc & cơ quan đăng ký riêng cho từng quốc gia trên thế giới
    const palettes = ["#1e3a8a", "#065f46", "#7c2d12", "#581c87", "#881337", "#0f766e", "#3730a3", "#b45309"];
    const borderCol = cc === "TT" ? "#991b1b" : (cc === "KN" ? "#b45309" : palettes[([...cc].reduce((a, c) => a + c.charCodeAt(0), 0)) % palettes.length]);
    const actName = cc === "TT"
      ? "COMPANIES ACT, CHAPTER 81:01 OF THE LAWS OF TRINIDAD AND TOBAGO (FORM 1 & FORM 4)"
      : (cc === "KN"
        ? "COMPANIES ACT, CAP. 21.03 & NEVIS BUSINESS CORPORATION ORDINANCE (FSRC / CRISS)"
        : (cc === "LC"
          ? "COMPANIES ACT OF SAINT LUCIA, CAP. 13.01 & IBC ACT, CAP. 12.14 (ROCIP FORM 2 & FORM 4)"
          : `COMPANIES & COMMERCIAL REGISTRATION STATUTE OF ${cc} (OFFICIAL NATIONAL EXTRACT)`));
    box.innerHTML = `
      <div style="border:4px double ${borderCol};padding:20px 24px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid ${borderCol};padding-bottom:10px;margin-bottom:14px;">
          <div style="font-size:11px;font-weight:800;color:${borderCol};">FORM 1 &amp; FORM 4<br>OFFICIAL EXTRACT</div>
          <div style="text-align:center;flex:1;">
            <div style="font-size:15px;font-weight:900;text-transform:uppercase;">GOVERNMENT OF ${cc} • REGISTRAR OF COMPANIES</div>
            <div style="font-size:11px;font-weight:700;color:${borderCol};margin-top:2px;">${actName}</div>
          </div>
          <div style="font-size:11px;font-weight:800;text-align:right;">Company No.<br><span style="font-size:13.5px;color:${borderCol};">${regNo}</span></div>
        </div>
        <div style="text-align:center;margin-bottom:14px;">
          <div style="font-size:20px;font-weight:900;color:${borderCol};letter-spacing:0.8px;">CERTIFICATE OF INCORPORATION</div>
          <div style="font-size:12.5px;margin-top:6px;line-height:1.6;">
            <b>I HEREBY CERTIFY</b> that <b style="font-size:15px;text-decoration:underline;">${cname}</b> is duly incorporated under the Laws of <b>${cc}</b> as a Limited Liability Company / Corporation, as shown on the Official Register of Companies.
          </div>
        </div>
        <div style="border:1.5px solid ${borderCol};border-radius:6px;padding:12px 16px;margin-bottom:14px;">
          <div style="font-size:12px;font-weight:900;color:${borderCol};border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:8px;">
            FORM 4 — CERTIFIED NOTICE OF REGISTERED OFFICE &amp; D-U-N-S® PARTICULARS
          </div>
          <div style="display:grid;grid-template-columns:230px 1fr;row-gap:7px;font-size:12.5px;">
            <div><b>Name of Company:</b></div><div style="font-weight:800;">${cname}</div>
            <div><b>Company Registration No.:</b></div><div style="font-weight:800;">${regNo}</div>
            <div><b>D-U-N-S® Number (D&amp;B UPIK):</b></div><div style="font-weight:800;">${duns} (${dunsFmt})</div>
            <div><b>Tax / Registry Filing Ref.:</b></div><div style="font-weight:700;">${taxId}</div>
            <div><b>Entity Legal Type:</b></div><div style="font-weight:700;">${entityType}</div>
            <div><b>Date of Incorporation:</b></div><div style="font-weight:700;">${incDate}</div>
            <div><b>Current Legal Status:</b></div><div style="font-weight:800;color:#15803d;">Active (In Good Standing)</div>
            <div><b>Registered Office Address:</b></div><div style="font-weight:800;">${address}</div>
            <div><b>Registered Agent / Authority:</b></div><div style="font-weight:700;">${agent}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;border-top:1px solid ${borderCol};padding-top:10px;">
          <div>
            <b>Given under the Official Seal of the Registrar of Companies</b> on <b>${nowHuman}</b>.<br>
            D&amp;B UPIK Verification Portal: https://www.dnb.com/de-de/upik-en.html
          </div>
          <div style="border:2px solid ${borderCol};color:${borderCol};padding:7px 14px;border-radius:6px;font-weight:900;text-align:center;">
            REGISTRAR OF COMPANIES<br>OFFICIAL SEAL • ${cc}<br>#${regNo}
          </div>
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
