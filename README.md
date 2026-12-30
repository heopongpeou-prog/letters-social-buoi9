# 🍃 Dạ Diệp Các • 夜葉閣 (Letters Social 4.2 — Buổi 9)

> **Tác giả / Founder**: **Dạ Diệp (夜葉)** • Trường Cao đẳng Công nghệ Thông tin TP.HCM (ITC)  
> **Phiên bản**: Buổi 9 (v4.2) — Mapbox GL JS, Geocoder, Bản đồ Mini chữ nhật Footer & Hệ sinh thái Quốc Triều (`新国潮`) tinh gọn

## ✨ Tính năng chính
- **Bản sắc riêng Dạ Diệp (`夜葉之印`)**: Logo SVG Trăng & Lá Đêm + con dấu đỏ, bảng màu thống nhất Ngọc bích – Đỏ son – Vàng kim, chữ chuyển màu động cho tên Admin kiểu Discord.
- **Tinh gọn & dễ đọc trên cả máy tính lẫn điện thoại**: Header 1 hàng, thanh cài đặt `⚙️` (4 mùa tự đổi theo ngày thật, Sáng/Tối/Tự động, Tam ngữ `VI / 中文 / EN`, bật/tắt Bình luận bay), thanh điều hướng đáy + menu ngăn kéo cho điện thoại.
- **Khám phá chủ đề ngẫu nhiên**: Nút `🎲 Chủ đề ngẫu nhiên` tải bài mới từ DummyJSON (kèm kho dự phòng khi mất mạng) và thanh chủ đề cuộn ngang kiểu YouTube.
- **Tinh hoa mạng xã hội Trung Quốc**: Bình luận bay Bilibili (`弹幕`), Bảng thịnh hành kiểu Weibo (`爆 / 热 / 新 / 荐`), gửi lì xì (`🧧`), Phòng Live audio.
- **Đăng ký thật & phân quyền**: Đăng nhập bằng username/email, đăng ký gửi mã xác minh 6 số qua Gmail (**EmailJS**), băm mật khẩu SHA-256, phân quyền **Admin / Thành viên** (mục Hoạt động trực tiếp & Trang quản trị chỉ Admin mới thấy).
- **Đầy đủ yêu cầu Buổi 9**:
  - `MapView.jsx` dùng `useRef` + `useEffect` + cleanup `map.remove()`, Marker `#e63946` & `MapboxGeocoder`.
  - **Bản đồ hình chữ nhật nhỏ ở Footer** đồng bộ tọa độ 2 chiều với bản đồ chính và nút gắn vị trí vào bài viết.
  - **Nút Thích TO** + 6 cảm xúc nổi → khi đã thích thu **NHỎ XÍU** lại.

## 🚀 Chạy dự án trên máy tính
```bash
npm install
npm run dev
```

## 🔑 Cấu hình tùy chọn (`.env.local`)
Sao chép `.env.example` thành `.env.local` và điền:
- `VITE_MAPBOX_TOKEN` (`pk.*`): bật bản đồ vệ tinh Mapbox GL JS.
- `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`: gửi mã xác minh thật về Gmail khi đăng ký (có thể nhập trực tiếp trong **Trang quản trị** của Admin).

> Lưu ý: Tài khoản demo mẫu có sẵn mật khẩu `123456` (Admin sáng lập: `dadiep`, thành viên: `minhanh`, `quocbao`, `hoainam`...). Khi chưa cấu hình backend, dữ liệu tài khoản được lưu trong `localStorage` của trình duyệt.

## 🌐 Deploy GitHub Pages
Dự án có sẵn `.github/workflows/deploy.yml` và `vite.config.js` tự nhận diện tên Repository. Sau khi push lên nhánh `main`, vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
