export function toggleAnnotations() {
  const old = document.getElementById("__annotations");
  if (old) { old.remove(); return; }

  const items = [
    [".header-stats", "1. Thống kê"],
    [".user-box", "2. Tài khoản / Đăng xuất"],
    [".toolbar button", "3. Tạo bài / Ẩn hiện / Tải lại API"],
    [".post-form-card", "4. Form đăng bài (POST API)"],
    [".search-input", "5. Tìm kiếm"],
    [".chips", "6. Lọc chủ đề"],
    [".filter-row:last-child", "7. Đã thích + Sắp xếp"],
    [".feed-summary", "8. Bộ đếm X/Y + Bài API / Cục bộ"],
    [".post-card.is-liked", "9. Bài đã thích (nổi bật)"],
    [".post-card.is-unliked", "10. Bài chưa thích (mờ)"],
    [".btn-link", "11. Xem thêm / Thu gọn"],
    [".btn-delete", "12. Xóa (chỉ chủ bài)"],
    [".pagination", "13. Phân trang"],
    ["footer form", "14. Góp ý"],
  ];

  const layer = document.createElement("div");
  layer.id = "__annotations";
  layer.style.cssText =
    "position:absolute;left:0;top:0;width:100%;height:" +
    document.documentElement.scrollHeight +
    "px;pointer-events:none;z-index:99999";
  document.body.appendChild(layer);

  for (const [sel, label] of items) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const px = 14, py = 10;
    const x = r.left + scrollX - px, y = r.top + scrollY - py;
    const w = r.width + px * 2, h = r.height + py * 2;
    const ring = document.createElement("div");
    ring.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:4px solid #ef4444;border-radius:${Math.min(h / 2, 60)}px;box-shadow:0 0 0 2px #fff8;`;
    const tag = document.createElement("div");
    tag.textContent = label;
    tag.style.cssText = `position:absolute;left:${x}px;top:${Math.max(0, y - 26)}px;background:#ef4444;color:#fff;font:700 13px Segoe UI,Arial;padding:3px 10px;border-radius:999px;white-space:nowrap;`;
    layer.append(ring, tag);
  }
}
