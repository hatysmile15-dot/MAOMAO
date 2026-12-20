# BandNav cho Amazfit Active 3 Premium (Zepp OS)

Dự án tái hiện trải nghiệm dẫn đường Google Maps từng bước của **BandNav** (ban đầu viết cho Xiaomi Smart Band 10) sang nền tảng **Zepp OS** dành riêng cho **Amazfit Active 3 Premium** (màn hình tròn 466×466 AMOLED, Zepp OS 5.0 / API 4.2 — đồng thời tương thích sẵn với **Amazfit Active 2 Round/Premium**).

Khác với Xiaomi Band 10 (phải tắt Mi Fitness, lấy auth key và gỡ `mi_connect_service`), trên Amazfit bạn **không cần root, không cần Shizuku và giữ nguyên Zepp App chính chủ**.

## Kiến trúc hệ thống

1. **`android-companion/` (Android Kotlin Bridge):**
   - Dùng `NotificationListenerService` đọc thông báo dẫn đường trực tiếp từ **Google Maps** (hỗ trợ cả tiếng Việt và tiếng Anh).
   - Chạy một HTTP server cục bộ siêu nhẹ tại `http://127.0.0.1:8765/nav` (chỉ nội bộ trên điện thoại, không gửi dữ liệu ra ngoài).
2. **`zepp-app/` (Zepp OS Mini Program):**
   - **Side Service (`app-side/index.js`):** Chạy trong Zepp App trên điện thoại, lấy dữ liệu từ `http://127.0.0.1:8765/nav` mỗi giây và truyền qua Bluetooth (ZML) lên đồng hồ.
   - **Device App (`page/index.js`):** Màn hình dẫn đường cố định tối ưu cho AMOLED tròn 466×466 (nền đen tiết kiệm pin), 14 biểu tượng mũi tên rõ nét, giữ màn hình luôn sáng, rung cảnh báo trước 200 m / 100 m / 50 m, kèm nút **Chạy thử** ngay trên đồng hồ.
   - **Settings App (`setting/index.js`):** Tùy chỉnh màu nhấn, cỡ chữ tên đường, bật/tắt ETA, bật/tắt giữ sáng, chọn mốc rung và nút gửi thử ngay trong Zepp App.

---

## Phần 1: Cài app lên Amazfit Active 3 Premium

### Yêu cầu
- Máy tính cài **Node.js 18+**
- Điện thoại đã ghép đôi đồng hồ với ứng dụng **Zepp**

### Các bước thực hiện
1. Bật **Chế độ nhà phát triển (Developer Mode)** trong Zepp App:
   - Mở **Zepp App → Hồ sơ (Profile) → Cài đặt (Settings) → Giới thiệu (About)** → chạm liên tiếp 7 lần vào logo Zepp để mở Developer Mode.
2. Cài đặt Zeus CLI và build app trên máy tính:
   ```bash
   npm install -g @zeppos/zeus-cli
   cd zepp-app
   npm install
   zeus login
   zeus preview
   ```
3. Quét mã QR hiện ra bằng **Zepp App → Hồ sơ → Amazfit Active 3 Premium → Chế độ nhà phát triển → Mini Program → Quét mã**.
   - Nếu muốn đóng gói file `.zab` để tự cài hoặc gửi lên Zepp Store, chạy `zeus build`.
   - Bạn có thể bấm nút **Chạy thử** ngay trên đồng hồ để xem trước giao diện mũi tên và rung mà chưa cần cài app Android.

---

## Phần 2: Build & cài Android Companion Bridge

1. Mở thư mục `android-companion/` bằng **Android Studio** (hoặc chạy `./gradlew assembleDebug` nếu đã cấu hình Android SDK).
2. Cài APK lên điện thoại Android (Android 8.0 trở lên).
3. Mở **BandNav Amazfit Bridge**:
   - Bấm **Cấp quyền đọc thông báo** và bật cho *BandNav Amazfit Listener*.
   - Khuyến nghị đặt **Không giới hạn pin** cho cả *BandNav Amazfit Bridge* và *Zepp* để chạy nền ổn định.
4. Mở **Google Maps** (đặt tiếng Anh `English (US)` hoặc tiếng Việt đều nhận dạng được) → bắt đầu dẫn đường → mở app **Chỉ đường (BandNav)** trên Amazfit Active 3 Premium.

---

## Cách đóng gói nhanh file `.apk` bằng GitHub Actions (không cần cài Android Studio)
1. Tải toàn bộ thư mục này lên một kho GitHub mới.
2. Tạo/kiểm tra file `.github/workflows/build-apk.yml` trong repo.
3. Mở tab **Actions → Build BandNav Android APK → Run workflow**.
4. Chờ 1–2 phút, tải **`BandNav-Amazfit-APK`** trong mục **Artifacts**, giải nén lấy file `BandNav-Amazfit-Android.apk` và chép vào Sony Xperia 1 III để cài trực tiếp.
