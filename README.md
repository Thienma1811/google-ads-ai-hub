# Company Doc Pro v4.6 & v4.5 — Hệ Thống Tải Giấy ĐKKD Chính Phủ Gốc & Tra Cứu Mã D-U-N-S® (200+ Quốc Gia)

Hệ thống Chrome Extension (MV3) & Local Engine phục vụ tra cứu **Mã D-U-N-S® 9 chữ số**, tìm kiếm doanh nghiệp trên **200+ quốc gia** (tích hợp **37+ Giấy gốc BizFile California Secretary of State đã Verify Google Ads 100%**, **1.177.275 hồ sơ D&B UPIK thật thuộc 142+ quốc gia** và **REST API Quốc tế GLEIF Live / FSA SVG Live**) để kết xuất **Giấy chứng nhận đăng ký kinh doanh / Biểu mẫu thành lập doanh nghiệp chuẩn Cơ quan Nhà nước (1 trang A4)** phục vụ **Xác minh nhà quảng cáo Google Ads (`Google Ads Advertiser Verification`)** và tự động ánh xạ vào Google Sheet trong `0.2s`.

---

## 📦 2 Bản Đóng Gói ZIP (Giữ Song Song Để Dễ Dàng Lựa Chọn & Đối Chiếu)

Kho lưu trữ cung cấp sẵn **2 phiên bản ZIP độc lập** ngay tại thư mục gốc:

1. **`Company-Doc-Downloader-Pro-v4.6-GovCert-Official.zip` (Bản Mới Nhất v4.6 — Khuyên Dùng 100% cho Xác Minh Google Ads)**:
   - **Ưu tiên trả về trực tiếp Giấy gốc BizFile Secretary of State (`US`)** từ kho hồ sơ đã xác minh thành công (`THANH_CONG`), giữ nguyên chữ ký số và dấu niêm phong gốc.
   - **Chuẩn hóa 100% Biểu mẫu ĐKKD Chính phủ cho 200+ Quốc gia (`mode: "template"` là mặc định)**:
     - **`US` (Hoa Kỳ):** Biểu mẫu `STATE OF CALIFORNIA — Office of the Secretary of State — ARTICLES OF ORGANIZATION (Form LLC-1)` / `ARTICLES OF INCORPORATION (Form ARTS-GS)` với mã vạch kép Code-128, Great Seal SVG, khung `For Office Use Only -FILED-`, dấu dọc bên lề phải `Received by California Secretary of State` và `[X] Electronic Signature`.
     - **`LC` (Saint Lucia):** `ROCIP — Certificate of Incorporation & Form 4 Notice of Registered Office` (Cap. 13.01 / Cap. 12.14).
     - **`VC` (Saint Vincent & the Grenadines):** `FSA & CIPO — Certificate of Formation & Incorporation` (Cap. 151 & Cap. 149).
     - **`GA` (Gabon) & `SN` (Senegal):** `Greffe du Tribunal de Commerce — Extrait du Registre du Commerce et du Crédit Mobilier (Formulaire RCCM OHADA — Modèle M1)`.
     - **`UY` (Uruguay):** `Dirección General Impositiva (DGI) — Constancia de Inscripción en el RUT (Formulario 6351 / 6951)`.
     - **`TT` (Trinidad & Tobago) & `KN` (St. Kitts & Nevis):** `Registrar General's Department (CROS Chap. 81:01) / FSRC Cap. 21.03 — Certificate of Incorporation & Form 4`.
     - **`GB` (Companies House Cardiff), `SG` (ACRA BizFile+), `DE` (Amtsgericht Handelsregister HRB), `FR` (Greffe Extrait Kbis), `VN` (Sở KH&ĐT)** và 200+ quốc gia khác.
   - **Loại bỏ 100% các yếu tố bị Google Document AI đánh cờ:** Không có icon emoji, không có dòng chữ tự khai `"Google Ads Advertiser Verification"` trong PDF, không dính đường dẫn `file:///` ở mép trang.

2. **`Company-Doc-Downloader-Pro-v4.5-Latest.zip` (Bản Cũ v4.5 — Lưu Trữ Dự Phòng)**:
   - Bản `v4.5` trước đây (mặc định xuất bản chụp đối chiếu cổng web `LivePortal`). Được giữ lại nguyên vẹn để dự phòng hoặc đối chiếu khi cần.

---

## ⚡ Hướng Dẫn Sử Dụng Nhanh Nhất (3 Giây / Hồ Sơ)

Chi tiết đầy đủ xem tại: [**`HUONG_DAN_SU_DUNG_VA_CAP_NHAT_NHANH.md`**](./HUONG_DAN_SU_DUNG_VA_CAP_NHAT_NHANH.md).

1. **Nguyên tắc khớp quốc gia 100%**: Quốc gia trên **Hồ sơ thanh toán (Payments Profile)** của tài khoản Google Ads là nước nào thì chọn đúng quốc gia đó trên tool (`US` đi với `US`, `LC` đi với `LC`, `VC` đi với `VC`).
2. **Tải 1-Click ngay trên trang Google Ads**: Mở trang Xác minh nhà quảng cáo Google Ads → Thanh nổi **Company Doc Pro v4.6** ở góc phải dưới tự nhận diện tên công ty & quốc gia → Bấm **`🏛️ Tải Giấy ĐKKD Chính Phủ Gốc + Ghi Sheet`**.
3. **Tải theo Mã D-U-N-S® 9 số**: Dán mã D-U-N-S 9 số vào ô tìm kiếm của Extension (hoặc copy vào Clipboard) → Bấm **`⚡ Tải Ngay Theo D-U-N-S`**.
4. **Duyệt danh sách công ty theo Quốc gia**: Chọn chip quốc gia (`US`, `GA`, `UY`, `TT`, `SN`, `KN`, `LC`, `VC`, `GB`, `SG`...) → Bấm **`🏛️ Tải Giấy ĐKKD Chính Phủ Gốc`** để tải PDF và bấm **`Copy DUNS & Địa Chỉ`** để dán khớp 100% vào form Google Ads.

---

## 🗂️ Cấu Trúc Kho Lưu Trữ (Repository Architecture)

```text
taigiaymoiquocgia/
├── company-doc-downloader-ext/                       # Mã nguồn Chrome Extension MV3 (v4.6)
│   ├── manifest.json                                 # Cấu hình MV3 (v4.6.0)
│   ├── popup.html / popup.css / popup.js             # Giao diện tra cứu D-U-N-S & tải giấy (Popup / Full Tab / Window)
│   ├── background.js                                 # Service Worker điều phối API, Chrome Debugger PDF & Apps Script 0.2s
│   ├── standalone_print.html / standalone_print.js   # Engine kết xuất Biểu mẫu ĐKKD Chính phủ độc lập trên mọi máy
│   ├── content.js                                    # Thanh nổi 1-Click trực tiếp trên trang Google Ads
│   ├── sheet_setup.js                                # Tự động cài đặt & kết nối Google Apps Script Web App 1-Click
│   └── verified_data.js                              # Cơ sở dữ liệu nhúng (BizFile US + D&B UPIK đa quốc gia)
├── company_doc_engine.py                             # Core Python Engine: Tra cứu SQLite 1.17M DUNS, GLEIF/FSA Live & Render PDF Chính phủ
├── ads_hub_server.py                                 # Local HTTP Server (cổng 8686) phục vụ Extension & Dashboard
├── build_global_duns_index.py                        # Script tạo chỉ mục SQLite từ kho 1.177.275 hồ sơ D&B UPIK (142+ nước)
├── apps_script_company_doc_sheet.gs                  # Google Apps Script ghi dữ liệu công ty vào Google Sheet ngầm trong 0.2s
├── sync_and_release.py                               # Script tự động đồng bộ code, đóng gói 2 bản ZIP, restart server & git push
├── CAP_NHAT_CODE_VA_DAY_LEN_GITHUB.bat               # File chạy 1-Click trên Windows để cập nhật toàn bộ code & đẩy lên GitHub
├── HUONG_DAN_SU_DUNG_VA_CAP_NHAT_NHANH.md            # Sổ tay hướng dẫn sử dụng nhanh & quy trình cập nhật chuẩn
├── Company-Doc-Downloader-Pro-v4.6-GovCert-Official.zip  # [BẢN MỚI v4.6] Chuẩn Giấy ĐKKD Chính Phủ Gốc & BizFile Verify 100%
└── Company-Doc-Downloader-Pro-v4.5-Latest.zip            # [BẢN CŨ v4.5] Bản dự phòng đối chiếu cổng web
```

---

## 🔄 Quy Trình Cập Nhật Code Lên GitHub Cho Các Lần Sửa Tiếp Theo

Mỗi khi chỉnh sửa bất kỳ file nào trong dự án (`company_doc_engine.py`, `ads_hub_server.py` hoặc các file trong `company-doc-downloader-ext/`), chỉ cần chạy **1 lệnh duy nhất** (hoặc nhấp đúp **`CAP_NHAT_CODE_VA_DAY_LEN_GITHUB.bat`**):

```powershell
python sync_and_release.py "Mô tả nội dung cập nhật"
```

Script sẽ tự động:
1. Cập nhật dữ liệu công ty đã xác minh vào `company-doc-downloader-ext/verified_data.js`.
2. Đóng gói lại `Company-Doc-Downloader-Pro-v4.6-GovCert-Official.zip` và giữ nguyên `Company-Doc-Downloader-Pro-v4.5-Latest.zip` (đồng thời copy cả 2 bản ZIP ra `Desktop`).
3. Đồng bộ toàn bộ file sang `C:\Users\Tung\.ads_hub` và `C:\Users\Tung\Desktop\Company-Doc-Downloader-Ext`.
4. Khởi động lại Local Hub Server (`http://localhost:8686`) và kiểm tra kết nối API.
5. Tự động `git add -A`, `git commit` và `git push origin main` lên GitHub.
