import { useState } from "react";
import BrandLogo from "./BrandLogo";

// Dải Mưa Bình Luận Bay chuẩn Bilibili (弹幕 Danmaku) & Bức Hoành Phi Dạ Diệp Các (夜葉閣)
function DanmakuBanner({ items = [], enabled = true, onSendDanmaku, t }) {
  const [draft, setDraft] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onSendDanmaku(clean);
    setDraft("");
  }

  return (
    <section className="dadiep-danmaku-hero stagger-item" style={{ "--stagger": 0 }}>
      <div className="danmaku-hero-head">
        <div className="danmaku-brand-crest">
          <BrandLogo size={38} />
          <div>
            <div className="danmaku-title-row">
              <h2>
                {t.brandName} <span className="hanzi-gold">{t.brandHanzi}</span>
              </h2>
              <span className="vermilion-seal-mini">夜葉之印</span>
            </div>
            <small>{t.brandSub}</small>
          </div>
        </div>
        <span className="guochao-tag">新国潮 • Bilibili 弹幕 × 小红书</span>
      </div>

      {/* Bầu trời đêm Dạ Diệp với mưa Đạn Mạc bay ngang mượt 60fps */}
      {enabled && (
        <div className="danmaku-stage" aria-label="Mưa bình luận Đạn Mạc">
          {items.map((msg, idx) => (
            <span
              key={msg.id}
              className={
                msg.isMine
                  ? "danmaku-bullet danmaku-mine"
                  : "danmaku-bullet"
              }
              style={{
                "--dm-row": idx % 3,
                "--dm-duration": `${14 + (idx % 4) * 2.5}s`,
                "--dm-delay": `${(idx * 2.1) % 9}s`,
              }}
            >
              {msg.text}
            </span>
          ))}
        </div>
      )}

      {/* Khung bắn Đạn Mạc trực tiếp */}
      <form className="danmaku-fire-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          maxLength={75}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.danmakuInputPlaceholder}
        />
        <button type="submit" disabled={!draft.trim()} className="btn-fire-danmaku">
          🚀 {t.danmakuSendBtn}
        </button>
      </form>
    </section>
  );
}

export default DanmakuBanner;
