export function toggleAnnotations() {
  const old = document.getElementById("__annotations");
  if (old) {
    old.remove();
    return;
  }

  const items = [
    [".header-sticky", "1. Header ghim (Ctrl+K • Sáng/Tối • VI/EN • 4 Mùa Real-time)"],
    [".sidebar-left", "2. Left Navigator (XP Creator • Pomodoro • Top Creators)"],
    [".stories-section", "3. Stories 24h & Kỷ niệm"],
    [".post-poll-card", "4. Bình chọn Live Poll trực tiếp"],
    [".btn-like-big", "5. Nút Thích TO + Rê chuột mở 6 Cảm xúc nổi"],
    [".btn-like-tiny", "6. Nút Đã thích thu NHỎ gọn"],
    [".sidebar-right", "7. Right Navigator (Live Pulse • ROI Sparkline • Audio Rooms)"],
    [".footer-rect-map-card", "8. Bắt buộc: Bản đồ Hình Chữ Nhật nhỏ ở Footer"],
    [".footer-dev-card", "9. Thông tin & Link Web Developer"],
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
    const px = 10,
      py = 8;
    const x = r.left + scrollX - px,
      y = r.top + scrollY - py;
    const w = r.width + px * 2,
      h = r.height + py * 2;
    const ring = document.createElement("div");
    ring.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:3px solid #ef4444;border-radius:18px;box-shadow:0 0 0 2px #fff8;`;
    const tag = document.createElement("div");
    tag.textContent = label;
    tag.style.cssText = `position:absolute;left:${x}px;top:${Math.max(
      0,
      y - 26
    )}px;background:#ef4444;color:#fff;font:700 12px Segoe UI,Arial;padding:3px 10px;border-radius:999px;white-space:nowrap;`;
    layer.append(ring, tag);
  }
}
