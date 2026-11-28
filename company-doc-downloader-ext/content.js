(() => {
  if (window.__companyDocProInjected) return;
  window.__companyDocProInjected = true;

  function detectAdvertiserOnPage() {
    const text = document.body ? document.body.innerText : "";
    if (!text) return null;
    const mAdv =
      text.match(/ADVERTISER\s*\n+\s*([^\n\r]+)/i) ||
      text.match(/Advertiser name\s*[:\n]+\s*([^\n\r]+)/i) ||
      text.match(/Organization name\s*[:\n]+\s*([^\n\r]+)/i);
    if (!mAdv) return null;
    const companyName = mAdv[1].trim();
    if (!companyName || companyName.length < 3 || companyName.length > 90) return null;
    const mLoc = text.match(/LOCATION\s*\n+\s*([A-Z]{2})\b/i);
    const country = mLoc ? mLoc[1].trim().toUpperCase() : "GA";
    return { companyName, country };
  }

  function ensureFloatingBar() {
    const info = detectAdvertiserOnPage();
    let bar = document.getElementById("cdp-floating-bar");
    if (!info) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "cdp-floating-bar";
      bar.style.cssText = [
        "position:fixed",
        "bottom:18px",
        "right:18px",
        "z-index:2147483647",
        "background:linear-gradient(135deg,#0f172a,#1e293b)",
        "color:#f8fafc",
        "border:2px solid #10b981",
        "border-radius:12px",
        "padding:10px 14px",
        "box-shadow:0 10px 28px rgba(0,0,0,0.45)",
        "font-family:'Segoe UI',Arial,sans-serif",
        "font-size:12.5px",
        "display:flex",
        "align-items:center",
        "gap:8px"
      ].join(";");
      document.body.appendChild(bar);
    }

    if (bar.dataset.company === info.companyName && bar.dataset.country === info.country) {
      return;
    }
    bar.dataset.company = info.companyName;
    bar.dataset.country = info.country;

    bar.innerHTML = `
      <div>
        <div style="font-size:10.5px;color:#6ee7b7;font-weight:700;">PHÁT HIỆN CÔNG TY CẦN XÁC MINH (${info.country}) • v4.6</div>
        <div style="font-size:13.5px;font-weight:800;color:#fde047;">${info.companyName}</div>
      </div>
      <button id="cdp-btn-template" style="cursor:pointer;background:#10b981;color:#042f2e;border:none;border-radius:8px;padding:8px 11px;font-weight:800;font-size:11.5px;" title="Tải Giấy Chứng Nhận Đăng Ký Kinh Doanh / Articles of Organization / Certificate of Incorporation chuẩn Cơ quan Nhà nước (Verify Google Ads 100%)">
        🏛️ Tải Giấy ĐKKD Chính Phủ Gốc + Ghi Sheet
      </button>
      <button id="cdp-btn-portal" style="cursor:pointer;background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:8px;padding:8px 10px;font-weight:700;font-size:11.5px;" title="Tải bản đối chiếu trực tiếp từ cổng web (fsasvg.com / search.gleif.org)">
        🌐 Bản Cổng Web
      </button>
    `;

    const bindDownloadBtn = (btn, mode, defaultLabel, defaultBg) => {
      btn.addEventListener("click", () => {
        btn.disabled = true;
        btn.textContent = "⏳ Đang tải & ghi Sheet...";
        chrome.runtime.sendMessage(
          {
            action: "GENERATE_AND_DOWNLOAD_PDF",
            company: {
              company_name: info.companyName,
              country: info.country,
              mode
            }
          },
          resp => {
            btn.disabled = false;
            if (resp && resp.ok) {
              btn.textContent = "✅ Đã tải PDF & ghi Sheet!";
              btn.style.background = "#38bdf8";
              btn.style.color = "#0f172a";
            } else {
              btn.textContent = "⚠️ Mở trang in dự phòng";
              btn.style.background = "#fbbf24";
            }
            setTimeout(() => {
              btn.textContent = defaultLabel;
              btn.style.background = defaultBg;
              btn.style.color = mode === "template" ? "#042f2e" : "#e2e8f0";
            }, 3000);
          }
        );
      });
    };

    bindDownloadBtn(bar.querySelector("#cdp-btn-template"), "template", "🏛️ Tải Giấy ĐKKD Chính Phủ Gốc + Ghi Sheet", "#10b981");
    bindDownloadBtn(bar.querySelector("#cdp-btn-portal"), "portal", "🌐 Bản Cổng Web", "#1e293b");
  }

  setInterval(ensureFloatingBar, 2500);
})();
