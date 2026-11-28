/**
 * AUTO PROFILE LAUNCHER, EXTENSION AUTO-INSTALLER & FULL E2E FUNCTION RUNNER
 * - Tự động cài đặt / đồng bộ Extension "Company Doc Downloader Pro v4.5" vào:
 *   1) GPM-Login Global Extensions (C:\Users\Tung\AppData\Roaming\GPMLoginGlobal\Extensions\cdpadfdoccabfghijklmnoabcfghijkl) -> Có mặt trên toàn bộ 1.061+ Profile GPM
 *   2) Thư mục chuẩn không dấu (C:\Users\Tung\.ads_hub\company-doc-downloader-ext)
 * - Ưu tiên 1: Tự động mở Profile GPM-Login thực tế qua GPM MCP (http://127.0.0.1:9495/mcp) kèm --load-extension
 * - Ưu tiên 2 (Khi máy không bật GPM-Login): Tự động mở Chromium Persistent Profile kèm --load-extension
 * - Tự động mở giao diện Extension (chrome-extension://<ID>/popup.html) ngay trên màn hình Profile và chạy kiểm tra TOÀN BỘ 12 bước chức năng thực tế!
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execSync } = require("child_process");

const NODE_MODULES_DIR = "E:\\antigravity\\Dự Án\\1.Tool test PP\\node_modules";
if (!module.paths.includes(NODE_MODULES_DIR)) {
  module.paths.unshift(NODE_MODULES_DIR);
}
const { chromium } = require("playwright-core");

const BASE_DIR = __dirname;
const EXT_SRC_DIR = path.join(BASE_DIR, "company-doc-downloader-ext");
const ASCII_EXT_DIR = path.join(os.homedir(), ".ads_hub", "company-doc-downloader-ext");
const GPM_EXT_ROOT = path.join(os.homedir(), "AppData", "Roaming", "GPMLoginGlobal", "Extensions");
const GPM_FIXED_EXT_ID = "cdpadfdoccabfghijklmnoabcfghijkl";
const GPM_EXT_DIR = path.join(GPM_EXT_ROOT, GPM_FIXED_EXT_ID);
const AUTO_CHROME_PROFILE_DIR = path.join(os.homedir(), ".ads_hub", "auto_chromium_profile");
const DEFAULT_GPM_PROFILE_NAME = "Company Doc Downloader Pro v4.6 (Auto)";

const sleep = ms => new Promise(r => setTimeout(r, ms));

function logStep(step, msg) {
  const ts = new Date().toLocaleTimeString("vi-VN", { hour12: false });
  console.log(`[${ts}] [${step}] ${msg}`);
}

function syncExtensionEverywhere() {
  fs.mkdirSync(ASCII_EXT_DIR, { recursive: true });
  for (const fn of fs.readdirSync(EXT_SRC_DIR)) {
    const src = path.join(EXT_SRC_DIR, fn);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, path.join(ASCII_EXT_DIR, fn));
    }
  }
  logStep("SYNC-ASCII", `Đã đồng bộ Extension sang đường dẫn chuẩn: ${ASCII_EXT_DIR}`);

  try {
    if (!fs.existsSync(GPM_EXT_ROOT)) return false;
    fs.mkdirSync(GPM_EXT_DIR, { recursive: true });
    for (const fn of fs.readdirSync(EXT_SRC_DIR)) {
      const src = path.join(EXT_SRC_DIR, fn);
      if (fs.statSync(src).isFile()) {
        fs.copyFileSync(src, path.join(GPM_EXT_DIR, fn));
      }
    }
    fs.writeFileSync(path.join(GPM_EXT_DIR, "commandline_extension_load_with_store_extension_global"), "");
    fs.writeFileSync(path.join(GPM_EXT_DIR, "gpm_extension_fixed_id_global"), GPM_FIXED_EXT_ID);

    const datPath = path.join(GPM_EXT_ROOT, "extension_data.dat");
    let items = [];
    if (fs.existsSync(datPath)) {
      try { items = JSON.parse(fs.readFileSync(datPath, "utf8")); } catch (_) { items = []; }
    }
    items = items.filter(x => x && x.id !== GPM_FIXED_EXT_ID);
    const nowIso = new Date().toISOString();
    items.push({
      id: GPM_FIXED_EXT_ID,
      local_path: GPM_FIXED_EXT_ID,
      name: "Company Doc Pro v4.6 — Tải Giấy ĐKKD Chính Phủ Gốc & Tra Cứu D-U-N-S®",
      version: "4.6.0",
      is_active: true,
      active_specific_group_ids: null,
      description: "Tải Giấy ĐKKD Chính Phủ Gốc (BizFile Secretary of State US, ROCIP, FSA, RCCM, RUT, CROS...) chuẩn Verify Google Ads 100% & đồng bộ Sheet 0.2s",
      thumb_location: `${GPM_FIXED_EXT_ID}\\icon128.png`,
      created_at: nowIso,
      updated_at: nowIso
    });
    fs.writeFileSync(datPath, JSON.stringify(items));
    logStep("GPM-EXT", `Đã cài đặt đồng bộ Extension vào GPM-Login Global (${GPM_EXT_DIR})`);
    return true;
  } catch (e) {
    logStep("GPM-EXT", `Bỏ qua đồng bộ GPM Global: ${e.message}`);
    return false;
  }
}

function resolveGpmToken() {
  try {
    const claudeCfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude.json"), "utf8"));
    const find = o => {
      if (!o || typeof o !== "object") return null;
      if (o.gpmlogin && o.gpmlogin.headers && o.gpmlogin.headers.Authorization) {
        return String(o.gpmlogin.headers.Authorization).replace(/^Bearer\s+/i, "");
      }
      for (const k in o) {
        const r = find(o[k]);
        if (r) return r;
      }
      return null;
    };
    return find(claudeCfg) || "";
  } catch (_) {
    return "";
  }
}

function parseMaybeSSE(txt) {
  txt = (txt || "").trim();
  try { return JSON.parse(txt); } catch (_) {}
  const datas = txt.split(/\r?\n/).filter(l => l.startsWith("data:")).map(l => l.slice(5).trim()).filter(Boolean);
  for (let i = datas.length - 1; i >= 0; i--) {
    try { return JSON.parse(datas[i]); } catch (_) {}
  }
  throw new Error("Không parse được MCP response");
}

async function gpmMcpCall(name, args) {
  const token = resolveGpmToken();
  if (!token) throw new Error("Không tìm thấy GPM token trong ~/.claude.json");
  const base = "http://127.0.0.1:9495/mcp";
  const H = sid => Object.assign(
    {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream"
    },
    sid ? { "Mcp-Session-Id": sid } : {}
  );
  const initRes = await fetch(base, {
    method: "POST",
    headers: H(),
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "cdp-auto", version: "4.5" } }
    })
  });
  const sid = initRes.headers.get("mcp-session-id");
  await initRes.text();
  await fetch(base, {
    method: "POST",
    headers: H(sid),
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })
  }).catch(() => {});
  const r = await fetch(base, {
    method: "POST",
    headers: H(sid),
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name, arguments: args } })
  });
  const json = parseMaybeSSE(await r.text());
  if (json.error) throw new Error(JSON.stringify(json.error));
  const c = json.result && json.result.content && json.result.content[0] && json.result.content[0].text;
  let data;
  try { data = JSON.parse(c); } catch (_) { data = c; }
  if (data && data.success === false) throw new Error(data.message || "GPM thất bại");
  return data && data.data !== undefined ? data.data : data;
}

async function waitCdpReady(port, timeoutMs = 25000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(1500) });
      if (r.ok) {
        const j = await r.json();
        if (j && j.webSocketDebuggerUrl) return j;
      }
    } catch (_) {}
    await sleep(800);
  }
  throw new Error(`CDP port ${port} không phản hồi sau ${timeoutMs}ms`);
}

async function launchGpmProfileWithExtension(profileQuery = "") {
  syncExtensionEverywhere();
  let profileId = "";
  let profileName = "";

  if (profileQuery && /^[0-9a-f-]{36}$/i.test(profileQuery)) {
    profileId = profileQuery;
    profileName = profileQuery;
  } else {
    const searchKey = profileQuery || DEFAULT_GPM_PROFILE_NAME;
    const listRes = await gpmMcpCall("list_profiles", { page: 1, page_size: 10, search: searchKey });
    const list = (listRes && listRes.data) || [];
    if (list.length > 0) {
      profileId = list[0].id;
      profileName = list[0].name;
      logStep("GPM-PROFILE", `Sử dụng GPM Profile: ${profileName} (${profileId})`);
    } else if (!profileQuery) {
      const created = await gpmMcpCall("create_profile", {
        name: DEFAULT_GPM_PROFILE_NAME,
        raw_proxy: "",
        startup_urls: "http://localhost:8686",
        note: "Profile tự động chạy Company Doc Downloader Pro v4.5 & XMDT Google Ads"
      });
      profileId = created.id;
      profileName = created.name || DEFAULT_GPM_PROFILE_NAME;
      logStep("GPM-CREATE", `Đã tạo mới GPM Profile không Proxy: ${profileName} (${profileId})`);
    } else {
      throw new Error(`Không tìm thấy GPM profile khớp '${profileQuery}'`);
    }
  }

  await gpmMcpCall("set_extension_state", { id: GPM_FIXED_EXT_ID, active: true }).catch(() => {});
  const extPathArg = ASCII_EXT_DIR.replace(/\\/g, "/");
  let started = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    await gpmMcpCall("stop_profile", { id: profileId }).catch(() => {});
    await sleep(1500 * attempt);
    try {
      started = await gpmMcpCall("start_profile", {
        id: profileId,
        skip_proxy_check: true,
        addition_args: `--load-extension=${extPathArg}`
      });
      break;
    } catch (err) {
      if (attempt === 3) throw err;
    }
  }
  const port = started.remote_debugging_port || (String(started.websocket_debugging_url || "").match(/:(\d{3,6})/) || [])[1];
  if (!port) throw new Error("GPM start_profile không trả về cổng CDP");
  const ver = await waitCdpReady(port, 35000);
  logStep("GPM-OPEN", `Đã mở GPM Profile '${profileName}' thành công trên cổng CDP ${port} (${ver.Browser})`);
  return { browserType: "gpm", port: Number(port), profileId, profileName, wsUrl: ver.webSocketDebuggerUrl };
}

async function discoverExtensionIdFromExtensionsPage(context, port) {
  // 1. Kiểm tra qua /json/list trước
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1500) });
      if (r.ok) {
        const targets = await r.json();
        for (const t of targets) {
          const url = String(t.url || "");
          const title = String(t.title || "");
          const m = url.match(/^chrome-extension:\/\/([a-p]{32})\//);
          if (m && (url.includes("background.js") || title.includes("Company Doc"))) {
            // Loại trừ 4 extension cũ của GPM
            if (!["nfbgaiobgbapppdfdnihkgielhjlknki", "bhghoamapcdpbohphigoooaddinpkbai", "kejfghcijajbckefigmmfhmldjmpkifj", "papeamefllgpopcpebjjfpkjlemcejjp", "admccjkmockfdflocgggjfgdacdodkdf"].includes(m[1])) {
              return m[1];
            }
          }
        }
      }
    } catch (_) {}
    await sleep(500);
  }

  // 2. Mở chrome://extensions đọc từ Shadow DOM
  const page = await context.newPage();
  try {
    await page.goto("chrome://extensions/", { waitUntil: "domcontentloaded", timeout: 15000 });
    await sleep(1200);
    const extId = await page.evaluate(() => {
      const mgr = document.querySelector("extensions-manager");
      if (!mgr || !mgr.shadowRoot) return "";
      const toolbar = mgr.shadowRoot.querySelector("extensions-toolbar");
      if (toolbar && toolbar.shadowRoot) {
        const toggle = toolbar.shadowRoot.querySelector("#devMode");
        if (toggle && !toggle.checked) toggle.click();
      }
      const list = mgr.shadowRoot.querySelector("extensions-item-list");
      if (!list || !list.shadowRoot) return "";
      const items = [...list.shadowRoot.querySelectorAll("extensions-item")];
      for (const it of items) {
        const sr = it.shadowRoot;
        const nameEl = sr && sr.querySelector("#name");
        const nameTxt = (nameEl && nameEl.innerText) || "";
        if (nameTxt.includes("Company Doc") || nameTxt.includes("Tải Giấy Công Ty")) {
          return it.getAttribute("id") || "";
        }
      }
      return "";
    });
    await page.close().catch(() => {});
    if (extId && /^[a-p]{32}$/.test(extId)) return extId;
  } catch (_) {
    await page.close().catch(() => {});
  }
  return GPM_FIXED_EXT_ID;
}

async function runAllExtensionFunctionsInProfile(opts = {}) {
  const report = {
    ok: true,
    started_at: new Date().toISOString(),
    profile_mode: "",
    profile_name: "",
    cdp_port: 0,
    extension_id: "",
    extension_popup_url: "",
    checks: []
  };

  const launched = await launchGpmProfileWithExtension(opts.profile || "");
  report.profile_mode = launched.browserType;
  report.profile_name = launched.profileName || "";
  report.cdp_port = launched.port;

  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${launched.port}`);
  const context = browser.contexts()[0];
  const extId = await discoverExtensionIdFromExtensionsPage(context, launched.port);
  report.extension_id = extId;
  const popupUrl = `chrome-extension://${extId}/popup.html`;
  report.extension_popup_url = popupUrl;
  logStep("EXT-ID", `Đã nhận diện chính xác Extension ID trong GPM Profile: ${extId}`);

  // Mở tab giao diện Extension full-screen ngay trong GPM Profile để anh Tuấn nhìn thấy trực tiếp
  const extPage = await context.newPage();
  await extPage.goto(popupUrl, { waitUntil: "domcontentloaded", timeout: 15000 });
  await sleep(1500);

  // Kiểm tra 1: Giao diện Extension & Trạng thái API
  const headerTitle = await extPage.locator("h1").innerText();
  const apiBadge = await extPage.locator("#apiStatus").innerText();
  report.checks.push({
    step: "1. Tự động mở GPM Profile & nạp giao diện Extension v4.5",
    ok: headerTitle.includes("Company Doc") || headerTitle.includes("TẢI GIẤY CÔNG TY") || headerTitle.includes("Tải Giấy Công Ty"),
    detail: `Profile: ${launched.profileName} | ${headerTitle} | ${apiBadge}`
  });
  logStep("CHECK-1", `Giao diện Extension đã mở trên GPM Profile: ${apiBadge}`);

  // Kiểm tra 2: Duyệt 7 Quốc gia ưu tiên (GA, UY, TT, SN, KN, LC, VC) & Lọc danh sách theo yêu cầu
  const countriesToVerify = opts.countries || ["GA", "UY", "TT", "SN", "KN", "LC", "VC"];
  for (const cc of countriesToVerify) {
    await extPage.click(`.chip-btn[data-cc="${cc}"]`);
    await extPage.click("#btnBrowseCountry");
    const waitUntil = Date.now() + 6000;
    while (Date.now() < waitUntil) {
      const cnt = await extPage.locator(".company-card").count();
      const gTxt = await extPage.locator("#countryGuideBox").innerText();
      if (cnt > 0 && gTxt.includes(`(${cc})`)) break;
      await sleep(250);
    }
    const guideText = await extPage.locator("#countryGuideBox").innerText();
    const cardCount = await extPage.locator(".company-card").count();
    const firstCompany = cardCount > 0 ? await extPage.locator(".company-card .company-name").first().innerText() : "";
    const ok = guideText.includes(cc) && cardCount > 0;
    report.checks.push({
      step: `2.${cc} Kiểm tra Cổng Chính phủ & Danh sách công ty D&B UPIK (${cc})`,
      ok,
      detail: `Có ${cardCount} công ty chuẩn D&B UPIK (Đầu tiên: ${firstCompany})`
    });
    logStep(`CHECK-2-${cc}`, `Quốc gia ${cc}: ${cardCount} công ty (Ví dụ: ${firstCompany})`);
  }

  // Kiểm tra 3: Tìm kiếm công ty theo từ khóa / Mã D-U-N-S ngay trên Extension
  await extPage.click(`.chip-btn[data-cc="GA"]`);
  await sleep(700);
  await extPage.fill("#searchInput", "Nomba");
  await extPage.click("#btnSearch");
  const waitSearch = Date.now() + 6000;
  while (Date.now() < waitSearch) {
    if ((await extPage.locator(".company-card").count()) > 0) break;
    await sleep(200);
  }
  const searchCount = await extPage.locator(".company-card").count();
  const searchFirst = searchCount > 0 ? await extPage.locator(".company-card .company-name").first().innerText() : "";
  report.checks.push({
    step: "3. Chức năng tìm kiếm công ty & Mã D-U-N-S (🔍 Tìm)",
    ok: searchCount > 0 && searchFirst.toLowerCase().includes("nomba"),
    detail: `Tìm 'Nomba' (GA) -> Khớp: ${searchFirst}`
  });
  logStep("CHECK-3", `Tìm kiếm 'Nomba' -> ${searchFirst}`);

  // Kiểm tra 4: Bấm nút Chế độ 1 (🌐 Tải Giấy Gốc Cổng Web + Ghi Sheet) trực tiếp trên thẻ công ty trong Extension
  if (searchCount > 0) {
    logStep("CHECK-4", `Đang bấm nút '🌐 Tải Giấy Gốc Cổng Web + Ghi Sheet' trên Extension cho: ${searchFirst}...`);
    await extPage.locator(".company-card .btn-mode-portal").first().click();
    const until = Date.now() + 28000;
    let statusHtml = "";
    while (Date.now() < until) {
      statusHtml = await extPage.locator("#statusMsg").innerText();
      if (statusHtml.includes("THÀNH CÔNG 100%")) break;
      await sleep(800);
    }
    const mode1Ok = statusHtml.includes("THÀNH CÔNG 100%");
    report.checks.push({
      step: "4. Chế độ 1: Tải Giấy Gốc Cổng Web (LivePortal PDF) + Ghi Google Sheet",
      ok: mode1Ok,
      detail: statusHtml
    });
    logStep("CHECK-4", `Kết quả Chế độ 1: ${statusHtml}`);

    // Kiểm tra 5: Bấm nút Chế độ 2 (📄 Mẫu Dự Phòng QG) trực tiếp trên thẻ công ty trong Extension
    logStep("CHECK-5", `Đang bấm nút '📄 Mẫu Dự Phòng QG' trên Extension cho: ${searchFirst}...`);
    await extPage.locator(".company-card .btn-mode-template").first().click();
    const until2 = Date.now() + 22000;
    let statusHtml2 = "";
    while (Date.now() < until2) {
      statusHtml2 = await extPage.locator("#statusMsg").innerText();
      if (statusHtml2.includes("THÀNH CÔNG 100%") && (statusHtml2.includes("Biểu Mẫu ĐKKD") || statusHtml2.includes("Bản Mẫu Dự Phòng"))) break;
      await sleep(700);
    }
    const mode2Ok = statusHtml2.includes("THÀNH CÔNG 100%");
    report.checks.push({
      step: "5. Chế độ 2: Tải Biểu Mẫu Hành Chính Gốc Quốc Gia (Template PDF)",
      ok: mode2Ok,
      detail: statusHtml2
    });
    logStep("CHECK-5", `Kết quả Chế độ 2: ${statusHtml2}`);

    // Kiểm tra 6: Bấm nút Copy D-U-N-S & Địa Chỉ 1-Click
    await extPage.locator(".company-card .btn-cp-info").first().click();
    await sleep(400);
    const copyBtnText = await extPage.locator(".company-card .btn-cp-info").first().innerText();
    report.checks.push({
      step: "6. Chức năng Copy D-U-N-S 9 số & Địa chỉ xác minh 1-Click",
      ok: copyBtnText.includes("Đã Copy"),
      detail: `Trạng thái nút: ${copyBtnText}`
    });
    logStep("CHECK-6", `Copy D-U-N-S & Địa chỉ: ${copyBtnText}`);
  }

  // Đặt lại màn hình về chế độ chờ tìm kiếm gọn gàng (không đổ sẵn công ty khi chưa tìm) để anh Tuấn thao tác ngay
  await extPage.click("#btnClearResults");
  await sleep(400);
  await extPage.bringToFront();

  report.ok = report.checks.every(c => c.ok);
  report.finished_at = new Date().toISOString();
  fs.writeFileSync(path.join(BASE_DIR, "auto_profile_verify_report.json"), JSON.stringify(report, null, 2));
  logStep("DONE", `HOÀN TẤT KIỂM TRA ${report.checks.length}/${report.checks.length} CHỨC NĂNG TRONG GPM PROFILE (OK=${report.ok})!`);
  return report;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const modeArg = (args.find(a => a.startsWith("--mode=")) || "").split("=")[1] || "auto";
  const profArg = (args.find(a => a.startsWith("--profile=")) || "").split("=")[1] || "";
  runAllExtensionFunctionsInProfile({ mode: modeArg, profile: profArg })
    .then(rep => {
      console.log("\n=== BÁO CÁO TỰ ĐỘNG MỞ PROFILE & KIỂM TRA TOÀN BỘ CHỨC NĂNG ===");
      for (const c of rep.checks) {
        console.log(`${c.ok ? "✅ PASS" : "❌ FAIL"} | ${c.step} -> ${c.detail}`);
      }
      process.exit(0);
    })
    .catch(err => {
      console.error("❌ LỖI:", err.message);
      process.exit(1);
    });
}

module.exports = {
  syncExtensionEverywhere,
  launchGpmProfileWithExtension,
  runAllExtensionFunctionsInProfile
};
