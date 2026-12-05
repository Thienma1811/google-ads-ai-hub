# SỔ TAY QUY LUẬT "ĐIỂM CHUNG" CỦA GOOGLE ADS 2026: LÊN CAMP 0 BẮT CỌC & 0 BỊ LIVE XÁC MINH (XMDT)

> Tài liệu đúc kết từ đối chiếu thực nghiệm **63 hồ sơ vượt xác minh thực tế (`THANH_CONG`)**, kho `1.177.275` thực thể D&B UPIK / GLEIF / BizFile Secretary of State, và kiến trúc **Dual-Gate Risk Engine** của Google Ads 2026 — đã được tích hợp trực tiếp thành **Bộ Lọc Tự Động 100 Điểm (`Ads-Safe Filter`)** trong `Company Doc Pro v4.6`.

---

## PHẦN 1: BẢN CHẤT THUẬT TOÁN — VÌ SAO CÓ TÀI KHOẢN LÊN CAMP MƯỢT 0Đ, CÓ TÀI KHOẢN BỊ BẮT CỌC 26/65 SGD & KHÓA LIVE XMDT?

Khi Anh bấm xuất bản chiến dịch đầu tiên (hoặc gắn thẻ vào Hồ sơ thanh toán), Google Ads **không duyệt ngẫu nhiên** mà chạy song song **2 cổng chấm điểm độc lập (Dual-Gate Risk Engine)** trong `< 800ms`:

1. **Cổng 1 — `Payments Pre-Auth & Credit Risk Engine` (Quyết định Bắt Cọc Trước `26 SGD` / `65 SGD` hay Cho Nợ `Automatic Payments 0đ`):**
   - Kiểm tra **Chế độ Thanh toán Quốc gia (`Billing Country Matrix`)** + **Hạng BIN Thẻ (`Prepaid/Debit VN` vs `Commercial Credit Tier-1`)** + **Độ khớp Địa chỉ (`AVS / Street Cluster`)**.
   - Nếu quốc gia thuộc nhóm **Dual-Mode** (`SGD`, `VN`, `SN`, `GA`, `LC`, `VC`, `TT`) VÀ thẻ là Debit/Prepaid nội địa VN hoặc địa chỉ công ty trùng ổ đại lý ảo → Hệ thống tự động hạ hạn mức tín dụng xuống `0` và ép **Prepay Security Deposit (`26 SGD` -> bồi tiếp `65 SGD`)**.
2. **Cổng 2 — `Advertiser Identity & Vertical Transparency Engine` (Quyết định Ân hạn 30+30 ngày hay Khóa `Live XMDT 0 ngày`):**
   - Quét NLP trên **Tên pháp nhân (`Legal Name`)**, **Ngành nghề ngầm định**, **Tuổi pháp nhân**, **Cụm địa chỉ đại lý (`Registered Agent Cluster`)**, và **Mã băm tài liệu (`Document Hash / Cross-MCC Graph`)**.
   - Chỉ cần dính **1 từ khóa nhạy cảm** (như `Bank`, `FX`, `Finance`, `Capital`, `Invest`, `Holding`, `Medical`, `Hospital`, `Gov`) hoặc **dùng lại pháp nhân đã từng nộp ở tài khoản khác**, tài khoản mất ngay quyền ân hạn 30 ngày và bị đẩy thẳng vào **`0-Day Immediate Pause` (Live XMDT / BOV / G2RS Financial Services)**.

---

## PHẦN 2: 6 QUY LUẬT "ĐIỂM CHUNG" BẤT BIẾN CỦA NHÓM TÀI KHOẢN LÊN CAMP MƯỢT 100%

Đối chiếu toàn bộ **63/63 công ty trong thư mục `THANH_CONG`** với nhóm công ty bị bắt cọc/từ chối cho thấy **6 điểm chung tuyệt đối**:

| STT | Quy luật Điểm chung | Nhóm Sống Khỏe (0 Cọc, 0 Live XMDT) | Nhóm Bị Bắt Cọc 26/65 SGD & Khóa Live XMDT |
| :--- | :--- | :--- | :--- |
| **1** | **Quốc gia Postpay-Native & Đồng nhất Bang** | **US, CA** (nằm trong danh sách *Countries where prepay isn't available* của Google → 100% Automatic Payments) + Pháp **FR**, Anh **GB**, Úc **AU**, Uruguay **UY**. Với giấy Mỹ California SOS: **100% địa chỉ nằm tại `California` (`CA == CA`)**. | Quốc gia Dual-Mode/Offshore (`GA`, `SN`, `LC`, `VC`) hoặc giấy California SOS nhưng địa chỉ trụ sở lệch sang bang khác (`AZ`, `WY`, `MA`, `NY` — kiểu Foreign LLC). |
| **2** | **Ngành Vật Lý Đời Thường (0% Từ Khóa Nhạy Cảm)** | **100%** là ngành dịch vụ/hàng hóa vật lý trung tính: *Logistics, Hauling, Packaging, Auto Parts, Apparel, Homes, Food Store, Bakery, Childcare, Printing, Properties*. | Chứa bất kỳ từ nào trong **85+ từ khóa cấm**: `Bank, Banque, FX, Forex, Finance, Capital, Invest, Holding, Insurance, Trust, Crypto, Medical, Hospital, Clinic, Gov, Airport, Military` → Kích hoạt khóa **G2RS Tài chính** tại 42 quốc gia. |
| **3** | **Địa Chỉ Đường Phố Thương Mại Độc Lập** | Có số nhà + tên đường thương mại/dân cư riêng biệt + Thành phố + Mã ZIP 5 số (`1006 E. Freeland St., Long Beach, CA 90807`). Không có `C/O` hay `P.O. Box`. | Trùng ổ đại lý nhận thư hộ cho hàng vạn công ty ma: `30 N Gould St Sheridan WY`, `2108 N St Ste N Sacramento CA`, `1401 21st St Sacramento CA`, `Sotheby Building Rodney Bay LC`, `C/O ...`. |
| **4** | **Độ Tuổi Pháp Nhân "Khoảng Vàng SME" (1.5 – 8 năm)** | Thành lập giai đoạn **2018 – 2024** (`LLC`, `Inc.`, `Corp.`, `SAS`, `S.A.`), trạng thái `Active`. Đủ lịch sử tín dụng nhưng vẫn là doanh nghiệp vừa và nhỏ (SME). | Mới mở `< 60 ngày` (dính diện tân lập) hoặc cổ thụ `< 1995` (dễ trùng tập đoàn lớn đa quốc gia như *Scotiabank, Unilever, Banque Mondiale* → bị nghi mạo danh thương hiệu). |
| **5** | **Giấy Tờ Gốc Nhị Phân Nhà Nước & Quy Tắc `1 Cty = 1 TK`** | File PDF xuất trực tiếp từ cổng chính phủ (BizFile California SOS `B202...`, Pháp INPI `Extrait RNE` `$0`, UK Companies House `$0`) và **mỗi công ty chỉ dùng đúng 1 lần duy nhất**. | Giấy sai loại cơ quan cấp (VD: nộp bản khai thay vì `RCCM + NINEA` ở Senegal) hoặc **tái sử dụng 1 công ty/1 hộ chiếu cho 2+ tài khoản** → Chết dây chuyền *Circumventing Systems*. |
| **6** | **Đồng Nhất 4 Đỉnh & Khởi Động Mềm (`PAUSED` Camp)** | `Quốc gia Cty == Quốc gia Billing == Quốc gia Thẻ Commercial Credit == Proxy Tĩnh ISP` + Lên camp Search Manual CPC ở trạng thái **`PAUSED`**, ngân sách nhỏ `$1–$2/ngày` chờ duyệt `Eligible` rồi mới bật. | Thẻ Debit/Prepaid VN gán vào Billing US/SGD + bật thẳng Maximize Clicks ngân sách cao ngay phút đầu khi số dư `0.00` → Kích hoạt Pre-Auth bắt nạp trước ngay lập tức. |

---

## PHẦN 3: HỆ THỐNG CHẤM ĐIỂM 100 ĐIỂM & 5 CỔNG VETO TỰ ĐỘNG TRONG COMPANY DOC PRO

Bộ lọc mới (`evaluate_ads_camp_safety` ở cả Python Server `8686` và Extension `popup.js`) tự động thực thi **2 tầng bảo vệ**:

### Tầng 1: 5 Cổng VETO Tự Động Loại Bỏ Ngay Lập Tức (`Điểm = 0 — Khoá Đỏ`)
1. **VETO #1 (Tên Rác / Ký Tự Lạ):** Loại sạch tên dưới 3 chữ cái thực hoặc chứa `@`, `#`, `=`, `\`, bắt đầu bằng số vô nghĩa (`#ZM LLC`, `@NC LLC`, `0 LLC`, `AB\Consultancy`).
2. **VETO #2 (85+ Từ Khóa Ngành Cấm G2RS/Y Tế/Nhà Nước/Holding):** Chặn đứng `Bank, Banque, FX, Forex, Broker, Finance, Finances, Capital, Invest, Investissement, Holding, Holdings, Insurance, Assurance, Trust, Crypto, Hospital, Medical, Clinic, Pharma, Gov, Ministry, Airport, Military, Petroleum...`.
3. **VETO #3 (Lệch Bang Đăng Ký Mỹ):** Chặn các công ty có giấy `SOS-CA` nhưng địa chỉ đặt tại bang khác (`Arizona`, `Wyoming`, `Massachusetts`, `New York`...).
4. **VETO #4 (Ổ Địa Chỉ Đại Lý Ảo Dùng Chung):** Chặn `30 N Gould`, `2108 N St`, `1401 21st St`, `Sotheby Building`, `Rodney Court`, `Euro-Caribbean Trustees`, `C/O`, `P.O. Box`, `PMB`.
5. **VETO #5 (Tập Đoàn Cổ `< 1995` hoặc Địa Chỉ Cụt `< 16 ký tự`):** Ngăn rủi ro mạo danh tập đoàn lớn và lỗi trượt đối chiếu địa chỉ Billing.

### Tầng 2: Thang Điểm Định Lượng 100 Điểm (`Hạng S / A / B`)
- **Quốc gia & Chế độ Postpay (`25 điểm`):** `US, CA` (`25đ` — Postpay-Native 0 cọc) · `FR, GB, AU, NZ, DE, NL, CH...` (`22đ`) · `UY, SG, VN, JP...` (`18đ`) · Offshore (`6đ`).
- **Độ chuẩn Giấy gốc Nhà nước (`25 điểm`):** PDF BizFile US gốc có sẵn (`25đ`) · Pháp INPI RNE Live có SIREN tải PDF gốc `$0` (`24đ`) · Xác thực kép `D-U-N-S + LEI` (`21đ`).
- **Ngành nghề Vật lý Sạch Whitelist (`20 điểm`):** Khớp ngành vật lý đời thường (`20đ`) · Pháp nhân chuẩn `LLC / Inc. / S.A.` trung tính (`16đ`).
- **Cấu trúc Địa chỉ Độc lập (`18 điểm`):** Đủ Số nhà + Tên đường + Thành phố + Mã ZIP (`18đ`).
- **Độ tuổi Khoảng vàng SME `2018–2024` (`12 điểm`):** Đạt chuẩn SME đang hoạt động ổn định (`12đ`).

---

## PHẦN 4: HƯỚNG DẪN THAO TÁC 3 BƯỚC TRÊN GIAO DIỆN MỚI ĐỂ ĐẠT TỶ LỆ MƯỢT TỐI ĐA

1. **Bước 1 — Giữ nguyên Chế độ Lọc Mặc định `🛡️ Chuẩn Lên Camp 0 Cọc (≥80đ • Đã khóa VETO)`** (hoặc chọn `💎 Siêu Sạch Hạng S (≥88đ)` khi chạy camp quan trọng):
   - Mặc định khi mở Extension, hệ thống đã chuyển thẳng về **`US ★`** (hoặc **`FR ★`**, **`UY ★`**) và hiển thị ngay danh sách công ty đạt **`94–100/100 điểm (Hạng S)`**.
2. **Bước 2 — Bấm nút xanh ngọc `🎲 Bốc 1 Cty Sạch Chưa Dùng`:**
   - Hệ thống tự động chọn công ty **Hạng S điểm cao nhất mà máy Anh CHƯA TỪNG TẢI**, cuộn tới thẻ công ty và viền sáng xanh.
   - Mọi công ty Anh đã bấm tải PDF đều được lưu dấu vĩnh viễn vào bộ nhớ chống trùng (`⚠️ ĐÃ TẢI (1x)`) và tự động đẩy xuống cuối danh sách để không bao giờ nộp trùng 1 công ty cho 2 tài khoản!
3. **Bước 3 — Tải Giấy Gốc Chính Phủ & Điền Khớp 100% Vào Billing:**
   - Với **Mỹ (`US`)**: Bấm `🏛️ Tải Giấy Gốc` để lấy ngay file PDF BizFile California SOS gốc.
   - Với **Pháp (`FR`)**: Bấm `Cổng Gốc ↗` trên thẻ công ty để tải trực tiếp file PDF **`Extrait RNE` chính chủ từ Viện INPI Chính phủ Pháp (miễn phí `$0`, có QR & con dấu nhà nước)**.
   - Điền **Tên công ty + Địa chỉ đường phố + Thành phố + Mã ZIP** khớp 100% từng ký tự vào Hồ sơ thanh toán Google Ads → Lên camp Search Manual CPC ở trạng thái **`PAUSED`** (`$1–$2/ngày`), đợi duyệt `Eligible` rồi mới bật `ENABLED`.
