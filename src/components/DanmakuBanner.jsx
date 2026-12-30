import { useState } from "react";

// Bình luận bay (弹幕) — gọn, chữ có viền tối nên đọc rõ trên mọi nền
function DanmakuBanner({ items = [], enabled = true, onSendDanmaku, t }) {
  const [draft, setDraft] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onSendDanmaku(clean);
    setDraft("");
  }

  if (!enabled) return null;

  return (
    <section className="dadiep-danmaku-hero stagger-item" style={{ "--stagger": 0 }}>
      <div className="danmaku-hero-head">
        <h2 className="danmaku-title">{t.danmakuTitle}</h2>
        <span className="guochao-tag">弹幕</span>
      </div>
      <div className="danmaku-stage" aria-hidden="true">
        {items.map((msg, idx) => (
          <span
            key={msg.id}
            className={msg.isMine ? "danmaku-bullet danmaku-mine" : "danmaku-bullet"}
            style={{
              "--dm-row": idx % 3,
              "--dm-duration": `${15 + (idx % 4) * 2.5}s`,
              "--dm-delay": `${(idx * 2.3) % 10}s`,
            }}
          >
            {msg.text}
          </span>
        ))}
      </div>
      <form className="danmaku-fire-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          maxLength={75}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.danmakuInputPlaceholder}
          aria-label={t.danmakuInputPlaceholder}
        />
        <button type="submit" disabled={!draft.trim()} className="btn-fire-danmaku">
          {t.danmakuSendBtn}
        </button>
      </form>
    </section>
  );
}

export default DanmakuBanner;
