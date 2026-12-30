# 🍃 Dạ Diệp Các • 夜葉閣 (Letters Social 4.1 — Guochao & Mapbox Edition)

> **Tác giả / Founder**: **Dạ Diệp (夜葉)** • Trường Cao đẳng Công nghệ Thông tin TP.HCM (ITC)  
> **Phiên bản**: Buổi 9 — Tích hợp Mapbox GL JS, Geocoder, Mini-Map Chữ Nhật Footer & Hệ sinh thái Quốc Triều (`新国潮`) 4.1

## ✨ Điểm nhấn Độc quyền
- **Thương hiệu & Ấn ký Dạ Diệp (`夜葉之印`)**: Logo SVG Trăng & Lá Đêm chế tác riêng + Con dấu triện đỏ chu sa Quốc Triều.
- **Tinh hoa Super-App Trung Quốc (Tiểu Hồng Thư 小红书 × Weibo 微博 × Bilibili 哔哩哔哩)**:
  - **Mưa Bình Luận Bay Bilibili (`弹幕 Danmaku`)**: Bắn bình luận trực tiếp bay qua bầu trời đêm Dạ Diệp Các.
  - **Bảng Nhiệt Sưu Weibo (`热搜榜`)**: Top 1–5 xu hướng kèm huy hiệu `[爆]` `[热]` `[新]` `[荐]`.
  - **Đả Thưởng Hồng Bao (`🧧 打赏`)** & **Tam Ngữ (`🇻🇳 VI` • `🇨🇳 中文` • `🇬🇧 EN`)**.
  - **24 Tiết Khí 4 Mùa Real-time (`春分 • 夏至 • 秋分 • 冬至`)** & Tự động Sáng/Đêm theo giờ thực.
- **Đầy đủ Yêu cầu Thực hành Buổi 9**:
  - `MapView.jsx` quản lý bằng `useRef` + `useEffect` kèm `map.remove()` cleanup, Marker `#e63946` & `MapboxGeocoder`.
  - **Bản đồ Hình Chữ Nhật Nhỏ bắt buộc ngay trong Footer**, đồng bộ tọa độ 2 chiều với Radar chính và chức năng gắn vị trí vào bài đăng.
  - **Nút Tâm đắc TO (`167×48px`)** + **6 Cảm xúc nổi** → khi đã tương tác tự thu **NHỎ XÍU (`65×23px`)**.

## 🚀 Chạy dự án trên máy tính
```bash
npm install
npm run dev
```
*(Tùy chọn: Tạo file `.env.local` với `VITE_MAPBOX_TOKEN=pk.YOUR_PUBLIC_TOKEN` hoặc dán trực tiếp token ngay trên giao diện bản đồ).*
