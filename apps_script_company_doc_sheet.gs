/**
 * ============================================================================
 * COMPANY DOC DOWNLOADER PRO v4.2 — GOOGLE APPS SCRIPT ÁNH XẠ TRỰC TIẾP VỀ SHEET
 * ============================================================================
 *
 * Đã cấu hình sẵn ID Google Sheet của Anh:
 *   https://docs.google.com/spreadsheets/d/1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc/edit
 *
 * TÍNH NĂNG TỰ ĐỘNG 100% (KHÔNG BAO GIỜ MỞ TAB GOOGLE SHEET KHI TẢI GIẤY):
 *   1) Khi bấm tải PDF ở bất kỳ máy tính nào, Extension bắn 1 gói HTTP POST ngầm
 *      tới Web App URL (/exec) của Script này (chỉ mất ~0.2 giây, không mở tab!).
 *   2) Tự động tìm hoặc tạo Trang tính (Tab) riêng cho từng Quốc gia:
 *      - "Gabon (GA)"
 *      - "Uruguay (UY)"
 *      - "Trinidad and Tobago (TT)"
 *      - "Senegal (SN)"
 *      - "Saint Kitts and Nevis (KN)"
 *      - "Saint Lucia (LC)"
 *      - "Saint Vincent (VC)"
 *      - "United States (US)", "United Kingdom (GB)", "Singapore (SG)"...
 *   3) Tự động tạo dòng Tiêu đề 12 cột chuẩn xác minh Google Ads (nền xanh đậm,
 *      chữ trắng in đậm, cố định dòng 1 - Freeze Row 1).
 *   4) Tự động chống trùng lặp (Upsert thông minh theo Mã D-U-N-S 9 số hoặc Tên công ty):
 *      - Nếu công ty chưa có trong tab quốc gia đó -> nối xuống dòng cuối cùng.
 *      - Nếu đã có -> cập nhật dòng hiện tại, tuyệt đối không tạo dòng trùng!
 *   5) Đồng thời ghi vào cả tab tổng hợp "TONG_HOP_DA_TAI" (nếu có) để dễ theo dõi.
 *
 * HƯỚNG DẪN CÀI ĐẶT 1 LẦN DUY NHẤT (CHỈ MẤT 45 GIÂY):
 *   Bước 1: Mở file Google Sheet:
 *           https://docs.google.com/spreadsheets/d/1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc/edit
 *   Bước 2: Trên thanh menu chọn: "Tiện ích mở rộng" (Extensions) -> "Apps Script".
 *   Bước 3: Xóa đoạn code mặc định, DÁN TOÀN BỘ nội dung file này vào rồi bấm Ctrl+S (Lưu).
 *   Bước 4: Bấm nút "Triển khai" (Deploy) ở góc trên bên phải -> "Bản triển khai mới" (New deployment):
 *           - Chọn loại (Select type - biểu tượng bánh răng): "Ứng dụng web" (Web app)
 *           - Thực thi dưới dạng (Execute as): "Tôi" (Me)
 *           - Ai có quyền truy cập (Who has access): "Bất kỳ ai" (Anyone)
 *           -> Bấm "Triển khai" (Deploy) -> Cấp quyền (Authorize access -> Advanced -> Go to project -> Allow).
 *   Bước 5: Copy "URL ứng dụng web" (có dạng https://script.google.com/macros/s/.../exec)
 *           -> Dán vào ô "🔗 Link Apps Script Web App (/exec)" trong Popup của Extension (hoặc Web Hub).
 *           Từ giây phút đó, MỌI MÁY TÍNH khi bấm tải giấy PDF sẽ tự động bắn thẳng dữ liệu
 *           vào Google Sheet trong 0.2 giây mà KHÔNG BAO GIỜ mở tab Google Sheet nữa!
 */

var SHEET_ID = "1xOZIBRQEUF2-nI01oPzbcFLeIcdFWDnBucX-HomFgSc";

var COUNTRY_TAB_NAMES = {
  "GA": "Gabon (GA)",
  "UY": "Uruguay (UY)",
  "TT": "Trinidad and Tobago (TT)",
  "SN": "Senegal (SN)",
  "KN": "Saint Kitts and Nevis (KN)",
  "LC": "Saint Lucia (LC)",
  "VC": "Saint Vincent (VC)",
  "US": "United States (US)",
  "GB": "United Kingdom (GB)",
  "SG": "Singapore (SG)",
  "CA": "Canada (CA)",
  "AU": "Australia (AU)",
  "HK": "Hong Kong (HK)",
  "VN": "Vietnam (VN)"
};

function doGet(e) {
  return json_({
    ok: true,
    service: "Company Doc Downloader Pro v4.2 — Apps Script Sheet Mapper",
    sheetId: SHEET_ID,
    sheetUrl: "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/edit"
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var payload = parsePayload_(e);
    var items = Array.isArray(payload.rows) ? payload.rows : [payload.company || payload];
    var ss = getSpreadsheet_();
    var results = [];

    items.forEach(function(item) {
      if (!item || (!item.company_name && !item.name)) return;
      var cc = String(item.country || "VC").trim().toUpperCase();
      var tabTitle = item.tab_title || COUNTRY_TAB_NAMES[cc] || (safe_(item.country_name || cc) + " (" + cc + ")");
      var sheet = getOrCreateTab_(ss, tabTitle);
      ensureHeader_(sheet);
      var res = upsertCompanyRow_(sheet, item, cc);
      results.push({
        tabTitle: tabTitle,
        gid: sheet.getSheetId(),
        action: res.action,
        row: res.row,
        company_name: safe_(item.company_name || item.name),
        duns: safe_(item.duns)
      });
    });

    return json_({
      ok: true,
      count: results.length,
      results: results,
      sheetUrl: "https://docs.google.com/spreadsheets/d/" + SHEET_ID + "/edit"
    });
  } catch (err) {
    return json_({
      ok: false,
      error: String(err && err.message ? err.message : err)
    });
  } finally {
    lock.releaseLock();
  }
}

function getSpreadsheet_() {
  if (SHEET_ID && SHEET_ID.length > 15) {
    return SpreadsheetApp.openById(SHEET_ID);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) throw new Error("Không tìm thấy Google Sheet. Hãy kiểm tra lại SHEET_ID.");
  return active;
}

function getOrCreateTab_(ss, tabTitle) {
  var sheet = ss.getSheetByName(tabTitle);
  if (sheet) return sheet;
  var allSheets = ss.getSheets();
  for (var i = 0; i < allSheets.length; i++) {
    if (allSheets[i].getName().trim().toLowerCase() === tabTitle.trim().toLowerCase()) {
      return allSheets[i];
    }
  }
  return ss.insertSheet(tabTitle);
}

function header_() {
  return [
    "Tên Công Ty (Company Name)",                 // 1
    "Mã D-U-N-S (Chuẩn D&B UPIK)",                // 2
    "Địa Chỉ Đầy Đủ (Full Address Xác Minh Ads)", // 3
    "Thành Phố / Bang (City)",                    // 4
    "Quốc Gia (Country)",                         // 5
    "Mã ĐKKD Trên Giấy PDF (Reg No)",             // 6
    "Mã Số Thuế (Tax ID / NIF / NINEA / RUT)",    // 7
    "Ngày Thành Lập",                             // 8
    "Đại Lý / Cơ Quan Đăng Ký",                   // 9
    "Tên File Giấy PDF Đã Tải",                   // 10
    "Nguồn Kiểm Chứng D&B UPIK",                  // 11
    "Ghi Chú Trạng Thái XMDT"                     // 12
  ];
}

function ensureHeader_(sheet) {
  var h = header_();
  if (sheet.getLastRow() === 0) {
    var range = sheet.getRange(1, 1, 1, h.length);
    range.setValues([h]);
    styleHeader_(sheet, range);
    return;
  }
  var firstCell = String(sheet.getRange(1, 1).getDisplayValue() || "").trim();
  if (!firstCell) {
    var range2 = sheet.getRange(1, 1, 1, h.length);
    range2.setValues([h]);
    styleHeader_(sheet, range2);
  }
}

function styleHeader_(sheet, range) {
  try {
    range.setFontWeight("bold")
         .setBackground("#1e3a8a")
         .setFontColor("#ffffff");
    sheet.setFrozenRows(1);
  } catch (e) {}
}

function upsertCompanyRow_(sheet, item, cc) {
  var cname = safe_(item.company_name || item.name).trim();
  var duns = safe_(item.duns).replace(/^'/, "").trim();
  var regNo = safe_(item.registration_no || item.reg_no).replace(/^'/, "").trim();
  var address = safe_(item.address).trim();
  var city = safe_(item.city || item.country_name || cc).trim();
  var countryLabel = safe_(item.country_name || cc) + " (" + cc + ")";
  var taxId = safe_(item.tax_id).trim();
  var incDate = safe_(item.incorporation_date || "2022-08-18").trim();
  var agent = safe_(item.registered_agent).trim();
  var filename = safe_(item.filename).trim();
  var upikUrl = safe_(item.upik_url || "https://www.dnb.com/de-de/upik-en.html").trim();
  var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "Asia/Ho_Chi_Minh", "yyyy-MM-dd HH:mm:ss");
  var modeLabel = (item.mode === "template") ? "Mẫu Gốc QG" : "Cổng Web Gốc";
  var note = "Đã tải PDF [" + modeLabel + "] (" + nowStr + ") - Sẵn sàng XMDT Google Ads";

  var rowValues = [
    cname,
    duns ? ("'" + duns) : "",
    address,
    city,
    countryLabel,
    regNo ? ("'" + regNo) : "",
    taxId,
    incDate,
    agent,
    filename,
    upikUrl,
    note
  ];

  var lastRow = sheet.getLastRow();
  var matchedRow = 0;

  if (lastRow >= 2) {
    var data = sheet.getRange(2, 1, lastRow - 1, 2).getDisplayValues();
    for (var i = 0; i < data.length; i++) {
      var rowName = String(data[i][0] || "").trim().toLowerCase();
      var rowDuns = String(data[i][1] || "").replace(/^'/, "").trim();
      if ((duns && rowDuns === duns) || (cname && rowName === cname.toLowerCase())) {
        matchedRow = i + 2;
        break;
      }
    }
  }

  if (matchedRow > 0) {
    sheet.getRange(matchedRow, 1, 1, rowValues.length).setValues([rowValues]);
    return { action: "updated_existing", row: matchedRow };
  }

  var targetRow = Math.max(2, lastRow + 1);
  sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
  return { action: "appended_new", row: targetRow };
}

function parsePayload_(e) {
  if (!e || !e.postData || !e.postData.contents) return {};
  return JSON.parse(e.postData.contents);
}

function safe_(v) {
  return v == null ? "" : String(v);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
