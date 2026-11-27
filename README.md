# Company Doc Pro v4.5 — Hệ Thống Tra Cứu Mã D-U-N-S® & Tải Giấy Công Ty Gốc (200+ Quốc Gia)

Hệ thống Extension & Local Engine phục vụ tra cứu **Mã D-U-N-S® 9 chữ số**, tìm kiếm doanh nghiệp theo từ khóa / bộ lọc thời gian thành lập trên **200+ quốc gia** (tích hợp **1.177.275 hồ sơ D&B UPIK thật thuộc 142+ quốc gia** và **REST API Quốc tế GLEIF Live / FSA SVG Live**) để kết xuất **Giấy chứng nhận đăng ký kinh doanh / Trích lục thương mại bản gốc 1 trang A4** phục vụ **Xác minh nhà quảng cáo Google Ads (Google Ads Advertiser Verification)** và tự động ánh xạ vào Google Sheet trong 0.2s.

---

## Tính năng cốt lõi

1. **Chỉ cần nhập Mã D-U-N-S® 9 số là tải được giấy ở mọi quốc gia (`⚡ Tải Ngay Theo D-U-N-S`)**:
   - Hỗ trợ nhập mọi định dạng mã D-U-N-S (`558018203`, `55-801-8203`, `989940941`, `696000018`, `815548511` hoặc mã D-U-N-S kèm tên công ty).
   - Tự động nhận diện quốc gia trên toàn bộ **1.177.275 công ty D&B UPIK (142+ nước)** và **Cổng Quốc Tế GLEIF Live (`api.gleif.org`, 200+ nước)** mà không cần chọn trước quốc gia.
   - Bấm 1 nút **`⚡ Tải Ngay Theo D-U-N-S`** để vừa định vị hồ sơ pháp lý, vừa tải ngay file PDF bản gốc 1 trang A4 và ghi ngầm vào Google Sheet.

2. **Đảm bảo 4 tiêu chí hợp lệ 100% để Xác minh Nhà quảng cáo Google Ads**:
   - **Khớp Mã D-U-N-S® 9 chữ số (`D&B UPIK`)**: Hiển thị đồng bộ trên cả Header chứng từ và dòng `D-U-N-S® Number (D&B UPIK)` trong bảng thực thể.
   - **Đầy đủ Mã ĐKKD & Cơ quan cấp phép Chính phủ (`Registered As` / `Registered At`)**: `RCCM` (Gabon, Senegal), `RUT 12 số DGI` (Uruguay), `CROS Chap. 81:01` (Trinidad & Tobago), `FSRC / CRISS` (St. Kitts & Nevis), `ROCIP` (Saint Lucia), `FSA SVG` (Saint Vincent), `ACRA UEN` (Singapore), `Companies House` (UK), `SEC / EIN` (US), `Handelsregister` (Đức), `INPI RCS` (Pháp)...
   - **Đầy đủ Địa chỉ Pháp lý & Trụ sở chính (`Legal & Headquarters Address`)**: Đủ 3 dòng địa chỉ đường phố, thành phố/mã bưu chính, quốc gia.
   - **Trạng thái `ACTIVE` gói gọn chuẩn 1 trang A4**: Không bị tràn trang hay cắt bảng dữ liệu.

3. **Giao diện Chuyên nghiệp, Tương phản cao (`#000000` / `#0f172a`) & Đa chế độ hiển thị**:
   - **`⛶ Mở Tab Toàn Màn Hình`** (`?view=tab`) và **`❐ Cửa Sổ Riêng`** (`?view=window`) tự động phóng đại bố cục chuẩn màn hình lớn.
   - Không đổ sẵn danh sách gây rối mắt khi mới mở; hỗ trợ tìm theo **Từ khóa ngành nghề** (`Bank`, `Trading`, `Group`, `Holdings`...), **Thời gian thành lập** (`2023–Nay`, `2020–2022`, `2015–2019`, `Trước 2015`) và **Nguồn hồ sơ**.

---

## Cấu trúc thư mục

- `company-doc-downloader-ext/`: Mã nguồn Chrome Extension MV3 (`popup.html`, `popup.css`, `popup.js`, `background.js`, `manifest.json`).
- `company_doc_engine.py`: Engine xử lý tra cứu D-U-N-S đa quốc gia, kết nối Live GLEIF API / FSA SVG API, kết xuất PDF 1 trang A4 qua Headless Chromium và đồng bộ Google Sheet.
- `ads_hub_server.py`: Local API Server (`http://127.0.0.1:8686`) phục vụ Extension và Dashboard.
- `build_global_duns_index.py`: Script xây dựng chỉ mục SQLite tốc độ cao (`global_duns_index.db` — 1.177.275 hồ sơ D-U-N-S thuộc 142 quốc gia).
- `apps_script_company_doc_sheet.gs`: Mã Google Apps Script Web App để đồng bộ ngầm vào Google Sheet trong 0.2s.
- `Company-Doc-Downloader-Pro-v4.5-Latest.zip`: Bản đóng gói Extension sẵn sàng giải nén và nạp vào trình duyệt / GPM-Login.
