"use strict";

(() => {
  const DEFAULT_TARGET_SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";
  const STATE_KEYS = [
    "gmc_sheet_setup_active",
    "gmc_sheet_setup_manual_code",
    "gmc_sheet_setup_spreadsheet_id",
    "gmc_sheet_setup_script_url",
    "gmc_sheet_setup_webapp_url",
    "cdp_apps_script_url",
    "gmc_sheet_setup_auth_clicked",
    "gmc_sheet_setup_auth_clicked_at",
    "gmc_sheet_setup_auth_completed_at",
    "gmc_sheet_setup_redeploy_after_auth",
    "gmc_sheet_setup_oauth_worker_id",
    "gmc_sheet_setup_oauth_worker_at"
  ];

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const norm = (s) => String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  function toast(msg, good) {
    let el = document.getElementById("tm-sheet-setup-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "tm-sheet-setup-toast";
      el.style.cssText = [
        "position:fixed",
        "z-index:2147483647",
        "left:50%",
        "top:18px",
        "transform:translateX(-50%)",
        "max-width:780px",
        "padding:12px 18px",
        "border-radius:8px",
        "box-shadow:0 8px 28px rgba(0,0,0,.28)",
        "font:600 14px Arial,sans-serif",
        "color:#fff",
        "background:#1a73e8"
      ].join(";");
      document.documentElement.appendChild(el);
    }
    el.style.background = good ? "#15803d" : "#1d4ed8";
    el.textContent = "📄 Company Doc Downloader Pro — " + msg;
  }

  function allClickable() {
    return Array.from(document.querySelectorAll("button, [role='button'], [role='menuitem'], a, div[aria-label], span[aria-label], div, span"))
      .filter(el => {
        if (!el || el.offsetParent === null) return false;
        const txt = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
        return txt && txt.length <= 140;
      });
  }

  function findByText(parts) {
    const wanted = parts.map(norm);
    return allClickable().find(el => {
      const txt = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
      return wanted.some(w => w && txt.includes(w));
    }) || null;
  }

  function findSmallestByText(parts, excludes, opts) {
    const wanted = (parts || []).map(norm).filter(Boolean);
    const bad = (excludes || []).map(norm).filter(Boolean);
    opts = opts || {};
    const minW = opts.minW || 6, minH = opts.minH || 6;
    const minTop = opts.minTop || 0, maxArea = opts.maxArea || Infinity;
    let best = null, bestArea = Infinity;
    allClickable().forEach(el => {
      const t = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
      if (!t) return;
      if (bad.some(b => t.includes(b))) return;
      if (!wanted.some(w => t.includes(w))) return;
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!r || r.width < minW || r.height < minH || r.top < minTop) return;
      const area = r.width * r.height;
      if (area > maxArea) return;
      if (area < bestArea) { best = el; bestArea = area; }
    });
    return best;
  }

  async function clickSmallestByText(parts, excludes, opts) {
    const until = Date.now() + ((opts && opts.waitMs) || 0);
    do {
      const el = findSmallestByText(parts, excludes, opts);
      if (el) { await hardClickElementDeep(el); return true; }
      if (Date.now() >= until) break;
      await sleep(300);
    } while (Date.now() < until);
    return false;
  }

  function clickableRoot(el) {
    let cur = el;
    for (let i = 0; cur && i < 6; i++, cur = cur.parentElement) {
      const role = cur.getAttribute && cur.getAttribute("role");
      const tag = cur.tagName;
      const r = cur.getBoundingClientRect ? cur.getBoundingClientRect() : null;
      if ((tag === "BUTTON" || role === "button" || role === "menuitem") && r && r.width > 20 && r.height > 16) return cur;
    }
    return el;
  }

  function visible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    if (!r || r.width < 3 || r.height < 3) return false;
    const st = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (st && (st.visibility === "hidden" || st.display === "none" || Number(st.opacity || 1) === 0)) return false;
    return r.bottom > 0 && r.right > 0 && r.left < window.innerWidth && r.top < window.innerHeight;
  }

  function isExtensionGoneError(err) {
    return /extension context invalidated|receiving end does not exist|message port closed/i.test(String((err && err.message) || err || ""));
  }

  async function sendRuntimeMessageSafe(msg, fallback) {
    try {
      return await chrome.runtime.sendMessage(msg);
    } catch (err) {
      if (isExtensionGoneError(err)) {
        try { toast("Extension vừa được nạp lại. Hãy reload tab Apps Script rồi thử lại.", false); } catch (_) {}
      }
      return fallback == null ? null : fallback;
    }
  }

  async function storageGetSafe(keys, fallback) {
    try {
      return await chrome.storage.local.get(keys);
    } catch (err) {
      return fallback || {};
    }
  }

  async function storageSetSafe(values) {
    try {
      await chrome.storage.local.set(values);
      return true;
    } catch (err) {
      return false;
    }
  }

  function pointerEvent(type, x, y) {
    const init = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, pointerId: 1, pointerType: "mouse", isPrimary: true };
    try {
      if (type.indexOf("pointer") === 0 && typeof PointerEvent !== "undefined") return new PointerEvent(type, init);
    } catch (_) {}
    return new MouseEvent(type, init);
  }

  function firePointerSequence(target, x, y) {
    if (!target) return;
    [
      "pointerover", "mouseover", "pointerenter", "mouseenter", "pointermove", "mousemove",
      "pointerdown", "mousedown", "pointerup", "mouseup", "click"
    ].forEach(type => {
      try { target.dispatchEvent(pointerEvent(type, x, y)); } catch (_) {}
    });
  }

  function realClickAt(el, xRatio, yRatio) {
    try { el.scrollIntoView({ block: "center", inline: "center" }); } catch (_) {}
    const r = el.getBoundingClientRect();
    const x = r.left + r.width * (xRatio == null ? 0.5 : xRatio);
    const y = r.top + r.height * (yRatio == null ? 0.5 : yRatio);
    const target = document.elementFromPoint(x, y) || el;
    firePointerSequence(target, x, y);
    try { target.click(); } catch (_) {}
  }

  function clickViewport(x, y) {
    const target = document.elementFromPoint(x, y) || document.body;
    firePointerSequence(target, x, y);
    try { target.click(); } catch (_) {}
  }

  function clickDomElementOnce(el, xRatio, yRatio) {
    if (!el || !el.getBoundingClientRect) return false;
    const root = clickableRoot(el) || el;
    try { root.scrollIntoView({ block: "center", inline: "center" }); } catch (_) {}
    const r = root.getBoundingClientRect ? root.getBoundingClientRect() : el.getBoundingClientRect();
    if (!r || r.width < 1 || r.height < 1) return false;
    const x = r.left + r.width * (xRatio == null ? 0.5 : xRatio);
    const y = r.top + r.height * (yRatio == null ? 0.5 : yRatio);
    const target = document.elementFromPoint(x, y) || root;
    try { root.focus && root.focus(); } catch (_) {}
    try { target.focus && target.focus(); } catch (_) {}
    firePointerSequence(target, x, y);
    if (target !== root) firePointerSequence(root, x, y);
    try { target.click && target.click(); } catch (_) {}
    if (target !== root) {
      try { root.click && root.click(); } catch (_) {}
    }
    return true;
  }

  async function clickOAuthAnchorOnce(el, opts) {
    if (!el || !visible(el)) return false;
    try { el.scrollIntoView({ block: "center", inline: "center" }); } catch (_) {}
    await sleep(180);
    const r = el.getBoundingClientRect();
    if (!r || r.width < 1 || r.height < 1) return false;
    try { el.focus && el.focus(); } catch (_) {}
    const usePointer = !!(opts && opts.pointer);
    let clicked = false;
    if (!usePointer) {
      try { if (typeof el.click === "function") { el.click(); clicked = true; } } catch (_) {}
    }
    if (!clicked) {
      firePointerSequence(el, r.left + r.width / 2, r.top + r.height / 2);
      clicked = true;
    }
    await sleep(500);
    return clicked;
  }

  async function hardClickViewport(x, y) {
    clickViewport(x, y);
    await sleep(80);
  }

  async function hardClickElement(el, xRatio, yRatio) {
    if (!el) return false;
    try { el.scrollIntoView({ block: "center", inline: "center" }); } catch (_) {}
    await sleep(120);
    const r = el.getBoundingClientRect();
    const x = r.left + r.width * (xRatio == null ? 0.5 : xRatio);
    const y = r.top + r.height * (yRatio == null ? 0.5 : yRatio);
    realClickAt(el, xRatio == null ? 0.5 : xRatio, yRatio == null ? 0.5 : yRatio);
    clickViewport(x, y);
    clickDomElementOnce(el, xRatio == null ? 0.5 : xRatio, yRatio == null ? 0.5 : yRatio);
    try { el.focus && el.focus(); } catch (_) {}
    await sleep(80);
    return true;
  }

  async function hardClickElementDeep(el, xRatio, yRatio) {
    if (!el) return false;
    const root = clickableRoot(el);
    await hardClickElement(el, xRatio, yRatio);
    if (root && root !== el) {
      try { root.focus && root.focus(); } catch (_) {}
      await hardClickElement(root, xRatio, yRatio);
      keyCombo(root, "Enter", "Enter");
      await sleep(120);
    } else {
      try { el.focus && el.focus(); } catch (_) {}
      keyCombo(el, "Enter", "Enter");
      await sleep(120);
    }
    return true;
  }

  function keyCombo(el, key, code, opts) {
    const target = el || document.activeElement || document.body;
    const init = { key, code: code || key, bubbles: true, cancelable: true, ...(opts || {}) };
    target.dispatchEvent(new KeyboardEvent("keydown", init));
    target.dispatchEvent(new KeyboardEvent("keyup", init));
  }

  function findDeployButton() {
    const raw = Array.from(document.querySelectorAll("button, [role='button'], div, span"));
    const candidates = raw.concat(allClickable()).map(clickableRoot).filter(Boolean);
    const seen = new Set();
    const badWords = ["tro giup", "help", "tai lieu", "dao tao", "tham quan", "feedback", "phan hoi", "dau hoi", "question"];
    let best = null, bestScore = -Infinity;
    for (const el of candidates) {
      if (seen.has(el)) continue;
      seen.add(el);
      const txt = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!r || r.width < 36 || r.height < 22 || el.offsetParent === null) continue;
      if (badWords.some(w => txt.includes(w))) continue;
      const isDeploy = txt === "trien khai" || txt === "deploy" ||
        txt.startsWith("trien khai ") || txt.startsWith("deploy ") ||
        txt.includes("trien khai du an") || txt.includes("deploy project");
      if (isDeploy && r.top < 110 && r.left > window.innerWidth * 0.45) {
        let score = 1000;
        score -= Math.abs((r.top + r.height / 2) - 40) * 2;
        score -= Math.abs((r.left + r.width / 2) - window.innerWidth * 0.84) / 4;
        if (r.width >= 70 && r.width <= 180) score += 80;
        if (r.right < window.innerWidth - 40) score += 40;
        if (score > bestScore) { best = el; bestScore = score; }
      }
    }
    return best;
  }

  function deployButtonFromPoint() {
    const badWords = ["tro giup", "help", "tai lieu", "dao tao", "tham quan", "feedback", "phan hoi", "dau hoi", "question"];
    const points = [
      [window.innerWidth * 0.845, 40],
      [window.innerWidth * 0.83, 40],
      [window.innerWidth * 0.86, 40],
      [window.innerWidth - 290, 40],
      [window.innerWidth - 250, 40]
    ];
    for (const p of points) {
      const el = document.elementFromPoint(Math.round(p[0]), Math.round(p[1]));
      const root = el ? clickableRoot(el) : null;
      if (!root || !root.getBoundingClientRect) continue;
      const txt = norm([root.textContent, root.getAttribute("aria-label"), root.getAttribute("title")].join(" "));
      const r = root.getBoundingClientRect();
      if (!r || r.top > 110 || r.width < 36 || r.height < 22) continue;
      if (badWords.some(w => txt.includes(w))) continue;
      if (txt.includes("trien khai") || txt.includes("deploy")) return root;
    }
    return null;
  }

  async function openDeployMenu() {
    const until = Date.now() + 24000;
    const opened = () => !!findByText(["tuy chon trien khai moi", "lan trien khai moi", "new deployment"]);
    while (Date.now() < until) {
      keyCombo(document.body, "Escape", "Escape");
      await sleep(250);
      const btn = findDeployButton() || deployButtonFromPoint();
      if (btn) {
        const r = btn.getBoundingClientRect();
        const ratios = r.width > 80 ? [0.5, 0.82, 0.9, 0.96, 0.72] : [0.5, 0.8];
        for (const ratio of ratios) {
          await hardClickElementDeep(btn, ratio, 0.5);
          await sleep(1400);
          if (opened()) return true;
          await hardClickViewport(r.left + r.width * ratio, r.top + r.height / 2);
          await sleep(1600);
          if (opened()) return true;
        }
        btn.focus && btn.focus();
        keyCombo(btn, " ", "Space");
        await sleep(1200);
        if (opened()) return true;
        keyCombo(btn, "ArrowDown", "ArrowDown");
        await sleep(1200);
        if (opened()) return true;
        keyCombo(btn, "Enter", "Enter");
        await sleep(1600);
        if (opened()) return true;
      }
      toast("Đang đợi thanh công cụ Apps Script sẵn sàng để bấm Triển khai (Deploy)...", false);
      await sleep(1200);
    }
    return false;
  }

  async function clickNewDeployment() {
    for (let i = 0; i < 6; i++) {
      if (findModal()) return true;
      if (await recoverFromManageDeployDialog()) return true;
      const menuOpen = await openDeployMenu();
      if (!menuOpen) {
        await sleep(700);
        continue;
      }
      const item = findNewDeploymentMenuItem();
      if (item) {
        await hardClickElementDeep(item);
        await sleep(1800);
        const until = Date.now() + 12000;
        while (Date.now() < until) {
          if (findModal()) return true;
          if (await recoverFromManageDeployDialog()) return true;
          await sleep(900);
        }
      }
      await sleep(1500);
    }
    return false;
  }

  function findNewDeploymentMenuItem() {
    const EXACT = ["tuy chon trien khai moi", "lan trien khai moi", "ban trien khai moi", "new deployment"];
    const BAD = ["quan ly", "manage", "kiem tra", "test", "xem", "view", "lich su", "history"];
    const scored = allClickable()
      .map(el => {
        const role = el.getAttribute && el.getAttribute("role");
        const txt = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
        const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        return { el, txt, r, role };
      })
      .filter(o => {
        if (!o.r || o.r.width < 120 || o.r.height < 20 || o.r.top < 48) return false;
        if (BAD.some(b => o.txt.includes(b))) return false;
        return EXACT.some(e => o.txt === e) ||
          o.txt.includes("tuy chon trien khai moi") ||
          o.txt.includes("lan trien khai moi") ||
          o.txt.includes("new deployment");
      })
      .map(o => {
        let score = 0;
        if (EXACT.some(e => o.txt === e)) score += 100;
        if (o.role === "menuitem") score += 40;
        if (o.txt.length <= 30) score += 20;
        score -= o.r.top / 50;
        return Object.assign(o, { score });
      })
      .sort((a, b) => b.score - a.score);
    return scored[0] ? scored[0].el : null;
  }

  async function recoverFromManageDeployDialog() {
    const txt = norm(document.body ? document.body.innerText : "");
    if (!(txt.includes("quan ly cac tuy chon trien khai") || txt.includes("manage deployments"))) return false;
    const create = findByText(["tao qua trinh trien khai", "create deployment", "new deployment"]);
    if (!create) return false;
    await hardClickElementDeep(create);
    const until = Date.now() + 12000;
    while (Date.now() < until) {
      if (findModal()) return true;
      await sleep(900);
    }
    return false;
  }

  function findModal() {
    const evaluate = (list) => list
      .map(el => ({ el, r: el.getBoundingClientRect ? el.getBoundingClientRect() : null, txt: norm(el.textContent) }))
      .filter(o => {
        if (!o.r || o.r.width < 380 || o.r.height < 240) return false;
        if (o.r.width > window.innerWidth * 0.98 || o.r.height > window.innerHeight * 0.98) return false;
        if (o.txt.includes("quan ly cac tuy chon trien khai") || o.txt.includes("manage deployments")) return false;
        const hasHeader = o.txt.includes("tuy chon trien khai moi") ||
          o.txt.includes("lan trien khai moi") ||
          o.txt.includes("new deployment");
        const hasConfig = o.txt.includes("cau hinh") ||
          o.txt.includes("configuration") ||
          o.txt.includes("chon loai") ||
          o.txt.includes("select type") ||
          o.txt.includes("loai hinh trien khai") ||
          o.txt.includes("deployment type") ||
          o.txt.includes("vui long chon mot loai hinh trien khai") ||
          o.txt.includes("please select a deployment type");
        return hasHeader && hasConfig;
      })
      .sort((a, b) => (a.r.width * a.r.height) - (b.r.width * b.r.height))[0]?.el || null;

    const strong = evaluate(Array.from(document.querySelectorAll("[role='dialog'], [aria-modal='true'], .modal-dialog")));
    if (strong) return strong;
    return evaluate(Array.from(document.querySelectorAll("div")));
  }

  function findGearNear(label) {
    if (!label || !label.getBoundingClientRect) return null;
    const lr = label.getBoundingClientRect();
    const lcy = lr.top + lr.height / 2;
    let best = null, bestDist = Infinity;
    Array.from(document.querySelectorAll("button, [role='button'], [aria-label], i, svg, span")).forEach(el => {
      if (!el || el.offsetParent === null) return;
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!r || r.width < 12 || r.width > 60 || r.height < 12 || r.height > 60) return;
      if (Math.abs((r.top + r.height / 2) - lcy) > 26) return;
      const d = r.left - lr.right;
      if (d < -6 || d > 140) return;
      if (d < bestDist) { bestDist = d; best = el; }
    });
    return best;
  }

  async function chooseWebAppDeploymentType() {
    const until = Date.now() + 18000;
    while (Date.now() < until) {
      if (findByText(["nguoi co quyen truy cap", "who has access", "thuc thi bang ten", "execute as"])) return true;
      const modal = findModal();
      if (modal) {
        const label = findSmallestByText(["chon loai", "select type"], [], { maxArea: 12000 });
        const gear = label ? findGearNear(label) : null;
        if (gear) {
          await hardClickElement(gear);
        } else if (label) {
          const r = label.getBoundingClientRect();
          await hardClickViewport(Math.round(r.right + 18), Math.round(r.top + r.height / 2));
        } else {
          const mr = modal.getBoundingClientRect();
          await hardClickViewport(Math.round(mr.left + 175), Math.round(mr.top + 88));
        }
        await sleep(700);
        await clickSmallestByText(["ung dung web", "web app"], ["api", "tien ich", "thu vien", "library", "add-on"], { waitMs: 4000 });
        await sleep(700);
        if (findByText(["nguoi co quyen truy cap", "who has access", "thuc thi bang ten", "execute as"])) return true;
      }
      await sleep(500);
    }
    return false;
  }

  function findAccessCombo() {
    const pick = (els) => {
      let best = null, bestArea = Infinity;
      els.forEach(el => {
        if (!el || el.offsetParent === null) return;
        const t = norm(el.textContent);
        const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        if (!r || r.width < 150 || r.width > 640 || r.height < 24 || r.height > 96) return;
        const isVal = t === "chi minh toi" || t === "only myself" ||
          t === "bat ky ai" || t === "anyone" ||
          t.includes("bat cu ai co tai khoan") || t.includes("anyone with");
        if (!isVal) return;
        const area = r.width * r.height;
        if (area < bestArea) { best = el; bestArea = area; }
      });
      return best;
    };
    return pick(Array.from(document.querySelectorAll("[role='combobox'], .goog-flat-menu-button, [aria-haspopup='listbox'], [aria-haspopup='true']")))
      || pick(Array.from(document.querySelectorAll("div, span")));
  }

  function isAnyoneSelected() {
    const combo = findAccessCombo();
    if (!combo) return false;
    const ct = norm(combo.textContent);
    return (ct.includes("bat ky ai") || ct === "anyone") && !ct.includes("google") && !ct.includes("tai khoan");
  }

  async function chooseAnyoneAccess() {
    const until = Date.now() + 8500;
    while (Date.now() < until) {
      if (isAnyoneSelected()) return true;
      const combo = findAccessCombo();
      if (combo) { await hardClickElement(combo); await sleep(700); }
      else {
        const lbl = findSmallestByText(["nguoi co quyen truy cap", "who has access"], [], { maxArea: 30000 });
        if (lbl) { const r = lbl.getBoundingClientRect(); await hardClickViewport(Math.round(r.left + 40), Math.round(r.bottom + 22)); await sleep(700); }
      }
      if (await clickSmallestByText(["bat ky ai", "anyone"], ["google", "tai khoan", "account"], { waitMs: 1200 })) {
        await sleep(350);
        if (isAnyoneSelected()) return true;
      }
      await sleep(250);
    }
    return false;
  }

  async function getState() {
    return chrome.storage.local.get(STATE_KEYS);
  }

  let sheetWaitTries = 0;
  async function handleSheet() {
    const st = await getState();
    if (!st.gmc_sheet_setup_active) return;
    const m = location.href.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!m) {
      if (sheetWaitTries++ > 60) return;
      setTimeout(handleSheet, 1200);
      return;
    }
    const spreadsheetId = m[1] || DEFAULT_TARGET_SHEET_ID;
    await chrome.storage.local.set({ gmc_sheet_setup_spreadsheet_id: spreadsheetId });
    toast("Đã nhận diện Google Sheet, đang mở trình biên tập Apps Script tự động...", false);
    await sleep(1000);
    const scriptUrl = "https://script.google.com/home/projects/create";
    await chrome.storage.local.set({ gmc_sheet_setup_script_url: scriptUrl });
    location.href = scriptUrl;
  }

  function setNativeValue(el, value) {
    const proto = Object.getPrototypeOf(el);
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) desc.set.call(el, value);
    else el.value = value;
    el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  async function pasteCodeIntoEditor(code) {
    const until = Date.now() + 45000;
    while (Date.now() < until) {
      const monacoOk = await setMonacoCode(code);
      if (monacoOk) {
        await sleep(600);
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", code: "KeyS", ctrlKey: true, bubbles: true }));
        toast("Đã dán code ánh xạ Google Sheet vào Apps Script. Đang tự động Lưu & Deploy Web App...", true);
        return true;
      }
      const textarea = document.querySelector("textarea.inputarea, textarea, [contenteditable='true']");
      if (textarea) {
        textarea.focus();
        textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "a", code: "KeyA", ctrlKey: true, bubbles: true }));
        document.execCommand("selectAll", false, null);
        await sleep(150);
        document.execCommand("insertText", false, code);
        if (textarea.tagName === "TEXTAREA" && !String(textarea.value || "").includes("function doPost")) {
          setNativeValue(textarea, code);
        }
        await sleep(600);
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", code: "KeyS", ctrlKey: true, bubbles: true }));
        toast("Đã dán code Apps Script. Đang tự động Lưu & Deploy Web App...", true);
        return true;
      }
      await sleep(500);
    }
    return false;
  }

  async function setMonacoCode(code) {
    try {
      const res = await chrome.runtime.sendMessage({ type: "tm_main_world_set_monaco", code });
      return !!(res && res.ok);
    } catch (_) {
      return false;
    }
  }

  function collectDeployText() {
    const chunks = [];
    const push = (v) => { if (v) chunks.push(String(v)); };
    push(document.body ? document.body.innerText : "");
    const walk = (root, depth) => {
      if (!root || depth > 12) return;
      let nodes;
      try { nodes = root.querySelectorAll ? root.querySelectorAll("*") : []; } catch (_) { return; }
      for (const el of nodes) {
        push(el.value);
        push(el.href);
        if (el.getAttribute) {
          push(el.getAttribute("href"));
          push(el.getAttribute("data-url"));
          push(el.getAttribute("data-clipboard-text"));
          push(el.getAttribute("data-text"));
          push(el.getAttribute("aria-label"));
          push(el.getAttribute("title"));
        }
        if (el.childNodes) {
          for (const n of el.childNodes) { if (n.nodeType === 3) push(n.nodeValue); }
        }
        if (el.shadowRoot) walk(el.shadowRoot, depth + 1);
      }
    };
    try { walk(document, 0); } catch (_) {}
    return chunks.join("\n");
  }

  function findExecUrlOnPage() {
    const text = collectDeployText();
    const full = text.match(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/);
    if (full) return full[0];
    const ids = (text.match(/AKfyc[A-Za-z0-9_-]{30,}/g) || []).sort((a, b) => b.length - a.length);
    if (!ids.length) return "";
    let chosen = ids[0];
    const partial = text.match(/macros\/s\/(AKfyc[A-Za-z0-9_-]+)/);
    if (partial && partial[1]) {
      const pref = partial[1];
      const match = ids.find(id => id.startsWith(pref));
      if (match) chosen = match;
    }
    return "https://script.google.com/macros/s/" + chosen + "/exec";
  }

  async function clickModalDeployButton(waitMs) {
    const until = Date.now() + (waitMs || 12000);
    while (Date.now() < until) {
      const modal = findModal();
      const scope = (modal && modal.querySelectorAll) ? modal : document;
      const btn = Array.from(scope.querySelectorAll("button, [role='button']"))
        .map(el => ({ el, txt: norm([el.textContent, el.getAttribute("aria-label")].join(" ")), r: el.getBoundingClientRect ? el.getBoundingClientRect() : null }))
        .filter(o => o.r && o.r.width > 40 && o.r.height > 20)
        .filter(o => o.txt.includes("trien khai") || o.txt.includes("deploy"))
        .filter(o => !o.txt.includes("tuy chon") && !o.txt.includes("new deployment") && !o.txt.includes("quan ly") && !o.txt.includes("manage") && !o.txt.includes("kiem tra") && !o.txt.includes("test"))
        .filter(o => o.r.top > 140)
        .sort((a, b) => (b.r.top - a.r.top) || (b.r.left - a.r.left))[0];
      if (btn) {
        await hardClickElement(btn.el);
        return true;
      }
      const any = findByText(["trien khai", "deploy"]);
      if (any) {
        const r = any.getBoundingClientRect ? any.getBoundingClientRect() : null;
        if (r && r.top > 140) { await hardClickElement(clickableRoot(any)); return true; }
      }
      await sleep(300);
    }
    return false;
  }

  function isDeploymentUpdating() {
    const modal = findModal() || document;
    const txt = norm(modal && modal.innerText ? modal.innerText : document.body ? document.body.innerText : "");
    return txt.includes("dang cap nhat hoat dong trien khai") ||
      txt.includes("updating deployment") ||
      txt.includes("creating deployment") ||
      txt.includes("deploying") ||
      txt.includes("vui long doi") ||
      txt.includes("please wait");
  }

  async function waitAfterFinalDeploy(waitMs) {
    const until = Date.now() + (waitMs || 90000);
    let sawUpdating = false;
    while (Date.now() < until) {
      const url = findExecUrlOnPage();
      if (url) return "exec";
      if (needsAuthorizeClick()) return "authorize";

      const updating = isDeploymentUpdating();
      if (updating) {
        sawUpdating = true;
        toast("Đang cập nhật triển khai Web App, vui lòng đợi...", false);
        await sleep(1800);
        continue;
      }

      if (sawUpdating) {
        await sleep(1800);
        if (findExecUrlOnPage()) return "exec";
        if (needsAuthorizeClick()) return "authorize";
        return "ready";
      }

      await sleep(900);
    }
    return "timeout";
  }

  async function clickAuthorizeAccess(waitMs) {
    const until = Date.now() + (waitMs || 20000);
    const WANT = ["uy quyen truy cap", "authorize access", "review permissions", "authorize"];
    const BAD = ["huy", "cancel", "back to safety"];
    try {
      const st0 = await storageGetSafe(["gmc_sheet_setup_auth_clicked_at"], {});
      const clickedAt = Number(st0.gmc_sheet_setup_auth_clicked_at || 0);
      if (clickedAt && Date.now() - clickedAt < 300000) {
        const hasOAuth = await sendRuntimeMessageSafe({ type: "tm_has_accounts_oauth_window" }, null);
        if (hasOAuth && hasOAuth.found) {
          toast("Đã mở cửa sổ cấp quyền Google OAuth, đang tự động duyệt...", false);
          return true;
        }
        if (needsAuthorizeClick()) {
          await storageSetSafe({
            gmc_sheet_setup_auth_clicked: false,
            gmc_sheet_setup_auth_clicked_at: 0
          });
        } else {
          return true;
        }
      }
    } catch (_) {}
    while (Date.now() < until) {
      const modal = findModal() || document;
      const scope = (modal && modal.querySelectorAll) ? modal : document;
      let btn = Array.from(scope.querySelectorAll("button, [role='button'], span, div"))
        .map(el => ({
          el,
          root: clickableRoot(el),
          txt: norm([el.textContent, el.getAttribute && el.getAttribute("aria-label"), el.getAttribute && el.getAttribute("title")].join(" ")),
          r: el.getBoundingClientRect ? el.getBoundingClientRect() : null
        }))
        .filter(o => o.r && o.r.width >= 40 && o.r.height >= 16)
        .filter(o => WANT.some(w => o.txt.includes(w)) && !BAD.some(b => o.txt.includes(b)))
        .sort((a, b) => (a.r.width * a.r.height) - (b.r.width * b.r.height))[0];
      if (!btn) {
        const small = findSmallestByText(WANT, BAD, { minW: 20, minH: 12, maxArea: 26000 });
        if (small) {
          btn = { el: small, root: clickableRoot(small), r: small.getBoundingClientRect() };
        }
      }
      if (btn) {
        await sleep(1500);
        let clicked = false;
        try {
          const mainClick = await sendRuntimeMessageSafe({ type: "tm_main_world_click_authorize_access" }, null);
          clicked = !!(mainClick && mainClick.ok);
        } catch (_) {}
        if (!clicked) {
          const target = btn.root || clickableRoot(btn.el) || btn.el;
          clicked = clickDomElementOnce(target || btn.el);
        }
        if (!clicked) {
          await sleep(900);
          continue;
        }
        await storageSetSafe({
          gmc_sheet_setup_auth_clicked: true,
          gmc_sheet_setup_auth_clicked_at: Date.now(),
          gmc_sheet_setup_redeploy_after_auth: true
        });
        await sleep(4500);
        const hasOAuth = await sendRuntimeMessageSafe({ type: "tm_has_accounts_oauth_window" }, null);
        if (hasOAuth && hasOAuth.found) {
          await sleep(2000);
          return true;
        }
        await storageSetSafe({
          gmc_sheet_setup_auth_clicked: false,
          gmc_sheet_setup_auth_clicked_at: 0
        });
        await sleep(1200);
        continue;
      }
      await sleep(900);
    }
    return false;
  }

  async function tryDeployAndCapture() {
    await sleep(2200);
    await saveProject();
    await sleep(2200);

    toast("Đang chọn Tuỳ chọn triển khai mới (New deployment)...", false);
    if (!(await clickNewDeployment())) {
      await sleep(2500);
      if (!(await clickNewDeployment())) return false;
    }
    await sleep(2500);

    toast("Đang chọn Ứng dụng web (Web app)...", false);
    if (!(await chooseWebAppDeploymentType())) return false;
    await sleep(1800);

    toast("Đang đặt quyền truy cập: Bất kỳ ai (Anyone)...", false);
    await chooseAnyoneAccess();
    await sleep(1800);

    toast("Đang bấm Triển khai (Deploy)...", false);
    if (!(await clickModalDeployButton(12000))) {
      await clickSmallestByText(["trien khai", "deploy"], ["tuy chon", "new deployment", "quan ly", "manage", "kiem tra", "test"], { waitMs: 4000, minTop: 140 });
    }
    await sleep(2500);

    await waitAfterFinalDeploy(90000);
    await clickAuthorizeAccess(45000);
    return await captureExecUrl(8 * 60 * 1000);
  }

  function needsAuthorizeClick() {
    return !!findByText(["uy quyen truy cap", "authorize access", "review permissions", "authorization required", "yeu cau uy quyen"]);
  }

  function onGoogleWarningPage() {
    const href = location.href;
    const body = norm(document.body ? document.body.innerText : "");
    return href.includes("/signin/oauth/warning") ||
      body.includes("verified this app") ||
      body.includes("chua xac minh") ||
      body.includes("unsafe") ||
      body.includes("khong an toan");
  }

  function isGoogleTwoFactorPage() {
    if (location.hostname !== "accounts.google.com") return false;
    const href = location.href;
    const body = norm(document.body ? document.body.innerText : "");
    return href.includes("/challenge/") ||
      href.includes("/totp") ||
      body.includes("xac minh danh tinh") ||
      body.includes("verify its you") ||
      body.includes("verify it is you") ||
      body.includes("google authenticator") ||
      body.includes("nhap ma") ||
      body.includes("enter code") ||
      body.includes("2-step") ||
      body.includes("2 buoc");
  }

  function findGoToUnsafeLink() {
    const direct = document.querySelector("#proceed-link, a[href*='unsafe'], a[id*='proceed']");
    if (visible(direct)) return direct;
    const matches = allClickable().filter(el => {
      const t = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
      return t.includes("unsafe") ||
        t.includes("khong an toan") ||
        t.includes("go to ") ||
        t.includes("di toi ") ||
        t.includes("di den ") ||
        t.includes("tiep tuc den ");
    });
    if (!matches.length) return null;
    matches.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.width * ra.height) - (rb.width * rb.height);
    });
    return matches[0];
  }

  function proceedHref(a) {
    if (!a) return "";
    const full = (a.href || (a.getAttribute && a.getAttribute("href")) || "").trim();
    if (!full || full === "#" || full.endsWith("#") || /^javascript:/i.test(full)) return "";
    return full;
  }

  function getProceedAnchor() {
    let a = document.querySelector("#proceed-link");
    if (a) return a.tagName === "A" ? a : (a.querySelector("a") || a);
    a = document.querySelector("a[id*='proceed'], a[href*='unsafe']");
    if (a) return a;
    const anchors = Array.from(document.querySelectorAll("a[href]"));
    return anchors.find(el => {
      const t = norm([el.textContent, el.getAttribute("aria-label"), el.getAttribute("title")].join(" "));
      return t.includes("unsafe") || t.includes("khong an toan") ||
        t.includes("go to ") || t.includes("di toi ") || t.includes("di den ") || t.includes("tiep tuc den ");
    }) || null;
  }

  async function clickUnsafeLink(el) {
    if (!el) return false;
    const a = (el.tagName === "A" ? el : (el.closest && el.closest("a"))) || el;
    const href = proceedHref(a);
    try { a.scrollIntoView({ block: "center", inline: "center" }); } catch (_) {}
    await sleep(150);
    try { a.focus && a.focus(); } catch (_) {}
    try { if (typeof a.click === "function") a.click(); } catch (_) {}
    await sleep(450);
    if (href && onGoogleWarningPage()) {
      try { window.location.assign(href); } catch (_) {
        try { window.location.href = href; } catch (__) {}
      }
    }
    return true;
  }

  function sessionGet(key) { try { return sessionStorage.getItem(key) || ""; } catch (_) { return ""; } }
  function sessionSet(key, val) { try { sessionStorage.setItem(key, val); } catch (_) {} }

  async function claimOAuthWorker() {
    if (location.hostname !== "accounts.google.com") return true;
    const myId = sessionGet("tm_oauth_worker_id");
    const cur = await storageGetSafe(["gmc_sheet_setup_oauth_worker_id", "gmc_sheet_setup_oauth_worker_at"], {});
    const heldId = cur.gmc_sheet_setup_oauth_worker_id || "";
    const at = Number(cur.gmc_sheet_setup_oauth_worker_at || 0);
    const fresh = heldId && at && (Date.now() - at < 180000);

    if (myId && heldId === myId) {
      await storageSetSafe({ gmc_sheet_setup_oauth_worker_at: Date.now() });
      return myId;
    }
    if (fresh) {
      try { window.close(); } catch (_) {}
      return false;
    }

    const id = "oauth_" + Date.now() + "_" + Math.random().toString(36).slice(2);
    sessionSet("tm_oauth_worker_id", id);
    await storageSetSafe({
      gmc_sheet_setup_oauth_worker_id: id,
      gmc_sheet_setup_oauth_worker_at: Date.now()
    });
    await sleep(700);
    const after = await storageGetSafe(["gmc_sheet_setup_oauth_worker_id"], {});
    if (after.gmc_sheet_setup_oauth_worker_id !== id) {
      try { window.close(); } catch (_) {}
      return false;
    }
    return id;
  }

  async function keepOAuthWorker(id) {
    if (!id) return true;
    const st = await storageGetSafe(["gmc_sheet_setup_oauth_worker_id"], {});
    if (st.gmc_sheet_setup_oauth_worker_id !== id) {
      try { window.close(); } catch (_) {}
      return false;
    }
    await storageSetSafe({ gmc_sheet_setup_oauth_worker_at: Date.now() });
    return true;
  }

  function findAdvancedButton() {
    const direct = document.querySelector("#advancedButton");
    if (visible(direct)) {
      const directText = norm([direct.textContent, direct.getAttribute && direct.getAttribute("aria-label"), direct.getAttribute && direct.getAttribute("title")].join(" "));
      if (!directText.includes("hide") && !directText.includes("an nang cao")) return direct;
    }
    return Array.from(document.querySelectorAll("a, button, div[role='button'], span"))
      .filter(visible)
      .map(el => ({
        el,
        txt: norm([el.textContent, el.getAttribute && el.getAttribute("aria-label"), el.getAttribute && el.getAttribute("title")].join(" ")),
        r: el.getBoundingClientRect()
      }))
      .filter(o => (o.txt === "advanced" || o.txt === "nang cao" || o.txt.includes("advanced") || o.txt.includes("nang cao")) && !o.txt.includes("hide") && !o.txt.includes("an nang cao"))
      .sort((a, b) => (a.r.width * a.r.height) - (b.r.width * b.r.height))[0]?.el || null;
  }

  function proceedReady(a) {
    return !!(a && (proceedHref(a) || visible(a)));
  }

  async function clickGoogleWarningAdvancedOrUnsafe() {
    let proceed = getProceedAnchor();
    if (proceedReady(proceed)) {
      await clickUnsafeLink(proceed);
      return "unsafe";
    }
    let adv = findAdvancedButton();
    if (!visible(adv)) {
      const direct = await sendRuntimeMessageSafe({ type: "tm_main_world_google_oauth_click" }, null);
      proceed = getProceedAnchor();
      if (proceedReady(proceed)) { await clickUnsafeLink(proceed); return "unsafe"; }
      if (direct && direct.action) return direct.action;
      return "";
    }
    for (let attempt = 0; attempt < 4; attempt++) {
      adv = findAdvancedButton();
      if (visible(adv)) {
        await clickOAuthAnchorOnce(adv, attempt === 0 ? null : { pointer: true });
      }
      const until = Date.now() + 1600;
      while (Date.now() < until) {
        proceed = getProceedAnchor();
        if (proceedReady(proceed)) {
          await clickUnsafeLink(proceed);
          return "unsafe";
        }
        await sleep(250);
      }
    }
    return "advanced";
  }

  async function clickConsentAllow() {
    try { window.scrollTo(0, document.body.scrollHeight); } catch (_) {}
    await sleep(1400);
    const EXACT = ["continue", "allow", "cho phep", "tiep tuc", "next", "tiep theo"];
    const BAD = ["back to safety", "quay lai", "cancel", "huy", "deny", "tu choi"];
    let best = null, bestArea = Infinity;
    allClickable().forEach(el => {
      const t = norm([el.textContent, el.getAttribute("aria-label")].join(" "));
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!r || r.width < 40 || r.height < 16) return;
      if (BAD.some(b => t.includes(b))) return;
      const hit = EXACT.some(e => t === e) || t.includes("allow") || t.includes("cho phep");
      if (!hit) return;
      const area = r.width * r.height;
      if (area < bestArea) { best = el; bestArea = area; }
    });
    if (best) { await hardClickElementDeep(best); await sleep(2200); return true; }
    return false;
  }

  async function autoAdvanceConsentInline() {
    if (onGoogleWarningPage()) {
      const goUnsafe = findGoToUnsafeLink();
      if (goUnsafe) { await sleep(1200); await clickUnsafeLink(goUnsafe); await sleep(2500); }
      else { const adv = findAdvancedButton(); if (adv) { await sleep(1200); await clickOAuthAnchorOnce(adv); await sleep(2200); } }
    }
    await clickConsentAllow();
  }

  async function captureExecUrl(timeoutMs) {
    const until = Date.now() + (timeoutMs || 120000);
    let warned = false;
    let redeployTried = false;
    while (Date.now() < until) {
      const url = findExecUrlOnPage();
      if (url) {
        await chrome.storage.local.set({
          cdp_apps_script_url: url,
          gmc_sheet_setup_webapp_url: url,
          gmc_sheet_setup_active: false
        });
        try { await chrome.runtime.sendMessage({ type: "tm_sheet_setup_done", url }); } catch (_) {}
        try { await navigator.clipboard.writeText(url); } catch (_) {}
        toast("🎉 ĐÃ CÀI XONG APPS SCRIPT & LƯU LINK /exec! Từ giờ tải giấy PDF sẽ ánh xạ thẳng vào Google Sheet trong 0.2s (không mở tab)!", true);
        return true;
      }
      await autoAdvanceConsentInline();
      if (needsAuthorizeClick()) {
        if (!warned) {
          warned = true;
          toast("Đang bấm 'Ủy quyền truy cập' (Authorize access)...", false);
        }
        await clickAuthorizeAccess(15000);
      }

      const st = await chrome.storage.local.get([
        "gmc_sheet_setup_redeploy_after_auth",
        "gmc_sheet_setup_auth_clicked_at",
        "gmc_sheet_setup_auth_completed_at"
      ]);
      if (!redeployTried && st.gmc_sheet_setup_redeploy_after_auth && !needsAuthorizeClick() && !isDeploymentUpdating()) {
        const authClickedAt = Number(st.gmc_sheet_setup_auth_clicked_at || 0);
        const authCompletedAt = Number(st.gmc_sheet_setup_auth_completed_at || 0);
        const oauthHadTime = authCompletedAt > 0 || !authClickedAt || Date.now() - authClickedAt > 90000;
        if (!oauthHadTime) {
          await sleep(2500);
          continue;
        }
        const modalText = norm(document.body ? document.body.innerText : "");
        const stillDeployModal = modalText.includes("tuy chon trien khai moi") ||
          modalText.includes("new deployment") ||
          modalText.includes("ung dung web") ||
          modalText.includes("web app");
        if (!stillDeployModal || findByText(["trien khai", "deploy"])) {
          redeployTried = true;
          await chrome.storage.local.set({ gmc_sheet_setup_redeploy_after_auth: false });
          toast("Đã cấp quyền xong. Đang hoàn tất Triển khai để lấy link /exec...", false);
          await sleep(2500);
          await tryDeployAndCapture();
          return true;
        }
      }
      await sleep(1200);
    }
    return false;
  }

  async function saveProject() {
    const btn = findSmallestByText(["luu du an", "save project"], [], { maxArea: 6000 })
      || findSmallestByText(["luu", "save"], ["luu ban sao", "save a copy", "dang luu", "da luu", "saved"], { maxArea: 2500 });
    if (btn) {
      await hardClickElement(btn);
      await sleep(2500);
      return true;
    }
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", code: "KeyS", ctrlKey: true, bubbles: true }));
    await sleep(1800);
    return false;
  }

  async function handleScript() {
    const st = await getState();
    if (!st.gmc_sheet_setup_active || !st.gmc_sheet_setup_manual_code) return;
    toast("Đang đợi Apps Script editor mở để tự động dán code ánh xạ Google Sheet...", false);
    const pasted = await pasteCodeIntoEditor(st.gmc_sheet_setup_manual_code);
    if (!pasted) {
      toast("Chưa tìm thấy khung soạn thảo Apps Script. Hãy đợi trang tải xong.", false);
      return;
    }
    await tryDeployAndCapture();
  }

  async function clickAccountTile() {
    const body = norm(document.body ? document.body.innerText : "");
    const isChooser = body.includes("chon tai khoan") || body.includes("choose an account") || body.includes("chon mot tai khoan");
    if (!isChooser) return false;
    const tile = Array.from(document.querySelectorAll("[data-identifier], [data-email], li, div[role='link'], div[role='button'], a"))
      .find(el => {
        if (!el || el.offsetParent === null) return false;
        const t = [el.getAttribute("data-email"), el.getAttribute("data-identifier"), el.textContent].join(" ");
        const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        return /@/.test(t) && r && r.height >= 32 && r.width >= 120;
      });
    if (tile) {
      await hardClickElement(clickableRoot(tile));
      await sleep(1200);
      return true;
    }
    return false;
  }

  async function handleGoogleConsent() {
    const st = await storageGetSafe(STATE_KEYS, {});
    if (!st.gmc_sheet_setup_active) return;
    const workerId = await claimOAuthWorker();
    if (!workerId) return;
    toast("Đang tự động duyệt quyền Google OAuth...", false);
    const until = Date.now() + 8 * 60 * 1000;
    while (Date.now() < until) {
      if (!(await keepOAuthWorker(workerId))) return;
      const url = findExecUrlOnPage();
      if (url) {
        await storageSetSafe({
          cdp_apps_script_url: url,
          gmc_sheet_setup_webapp_url: url,
          gmc_sheet_setup_active: false,
          gmc_sheet_setup_auth_completed_at: Date.now(),
          gmc_sheet_setup_redeploy_after_auth: false,
          gmc_sheet_setup_oauth_worker_id: "",
          gmc_sheet_setup_oauth_worker_at: 0
        });
        await sendRuntimeMessageSafe({ type: "tm_sheet_setup_done", url }, null);
        toast("🎉 ĐÃ LẤY ĐƯỢC WEB APP URL (/exec) VÀ KẾT NỐI GOOGLE SHEET!", true);
        return;
      }
      if (isGoogleTwoFactorPage()) {
        toast("Đang đợi xác minh 2FA...", false);
        await sleep(3000);
        continue;
      }
      await clickAccountTile();
      const proceedNow = getProceedAnchor();
      if (proceedReady(proceedNow)) {
        await sleep(400);
        await clickUnsafeLink(proceedNow);
        await sleep(2500);
      } else if (onGoogleWarningPage()) {
        const action = await clickGoogleWarningAdvancedOrUnsafe();
        if (action !== "unsafe") {
          await sleep(1500);
          await clickGoogleWarningAdvancedOrUnsafe();
        }
        await sleep(2000);
      }
      const allowed = await clickConsentAllow();
      if (allowed) {
        try {
          await chrome.storage.local.set({
            gmc_sheet_setup_auth_completed_at: Date.now(),
            gmc_sheet_setup_redeploy_after_auth: true
          });
        } catch (_) {}
      }
      await sleep(1800);
    }
  }

  if (location.hostname === "docs.google.com") {
    handleSheet();
  } else if (location.hostname === "script.google.com") {
    handleScript();
  } else if (location.hostname === "accounts.google.com") {
    handleGoogleConsent();
  }
})();
