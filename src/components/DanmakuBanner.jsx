import { useEffect, useState } from "react";

// Bình luận nổi bật — hiển thị 1 câu rõ ràng, tự chuyển mỗi 3 giây (không bị chồng chữ)
function DanmakuBanner({ items = [], enabled = true, onSendDanmaku, t }) {
  const [draft, setDraft] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (!enabled || items.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % items.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [enabled, items.length]);

  function handleSubmit(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onSendDanmaku(clean);
    setActiveIdx(0);
    setDraft("");
  }

  if (!enabled) return null;

  const safeIdx = items.length ? activeIdx % items.length : 0;
  const current = items[safeIdx];

  return (
    <section className="dadiep-danmaku-hero stagger-item" style={{ "--stagger": 0 }}>
      <div className="danmaku-hero-head">
        <h2 className="danmaku-title">{t.danmakuTitle}</h2>
        {items.length > 0 && (
          <span className="guochao-tag">
            {safeIdx + 1} / {items.length}
          </span>
        )}
      </div>

      <div className="danmaku-ticker" aria-live="polite">
        {current && (
          <div
            key={current.id}
            className={
              current.isMine
                ? "danmaku-ticker-item danmaku-mine"
                : "danmaku-ticker-item"
            }
          >
            <span className="danmaku-ticker-dot" aria-hidden="true" />
            <span className="danmaku-ticker-text">{current.text}</span>
          </div>
        )}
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
