import { useState } from "react";
import { BUSINESS_OFFERS } from "../data/posts";

// Tab Cửa hàng: Thống kê kênh + Mô phỏng ngân sách quảng bá + Ưu đãi
function BusinessStudio({
  totalPosts,
  totalLikes,
  claimedOffers,
  onClaimOffer,
  onTriggerBoost,
  onClose,
  lang,
  t,
}) {
  const [adBudget, setAdBudget] = useState(150);
  const locale = lang === "zh" ? "zh-CN" : lang === "en" ? "en-US" : "vi-VN";

  const estReach = (totalPosts * 420 + totalLikes * 115).toLocaleString(locale);
  const engagementRate = Math.min(31.6, +(8.4 + totalLikes * 0.45).toFixed(1));
  const dailyLeads = 18 + claimedOffers.length * 4 + Math.floor(totalLikes / 3);
  const roiViews = (adBudget * 32).toLocaleString(locale);
  const roiPinClicks = Math.round(adBudget * 2.2);
  const formattedBudget =
    lang === "zh"
      ? `¥${Math.round(adBudget * 0.35)}`
      : lang === "en"
      ? `$${Math.max(5, Math.round(adBudget / 15))}`
      : `${adBudget}.000đ`;

  return (
    <section className="glass-card market-hero-panel morph-reveal">
      <div className="market-hero-head">
        <div>
          <h2>{t.businessHubTitle}</h2>
          <p>{t.kpiTitle}</p>
        </div>
        <button type="button" className="btn-secondary btn-small" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="studio-grid">
        <div className="studio-col">
          <div className="sparkline-box" aria-hidden="true">
            <svg viewBox="0 0 260 56" className="sparkline-svg">
              <defs>
                <linearGradient id="sparkFillStudio" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path
                d="M 4 46 C 38 42, 54 28, 86 31 C 118 34, 140 16, 176 19 C 206 21, 228 7, 256 5 L 256 54 L 4 54 Z"
                fill="url(#sparkFillStudio)"
              />
              <path
                d="M 4 46 C 38 42, 54 28, 86 31 C 118 34, 140 16, 176 19 C 206 21, 228 7, 256 5"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
            <span className="sparkline-delta">+38.6% ↗</span>
          </div>
          <div className="kpi-grid">
            <div className="kpi-box">
              <strong>{estReach}</strong>
              <span>{t.kpiReach}</span>
            </div>
            <div className="kpi-box">
              <strong>{engagementRate}%</strong>
              <span>{t.kpiEngagement}</span>
            </div>
            <div className="kpi-box">
              <strong>+{dailyLeads}</strong>
              <span>{t.kpiLeads}</span>
            </div>
          </div>
        </div>

        <div className="roi-calculator-box">
          <strong>{t.roiCalcTitle}</strong>
          <label className="roi-slider-label">
            <span>{t.roiBudgetLabel}</span>
            <strong>{formattedBudget}</strong>
          </label>
          <input
            type="range"
            min={50}
            max={500}
            step={25}
            value={adBudget}
            onChange={(e) => setAdBudget(Number(e.target.value))}
            className="roi-range-input"
            aria-label={t.roiBudgetLabel}
          />
          <div className="roi-estimates">
            <div>
              <small>{t.roiEstViews}</small>
              <strong>+{roiViews}</strong>
            </div>
            <div>
              <small>{t.roiEstClicks}</small>
              <strong>+{roiPinClicks} 📍</strong>
            </div>
          </div>
          <button type="button" className="btn-boost-gradient" onClick={onTriggerBoost}>
            {t.boostCtaBtn}
          </button>
        </div>
      </div>

      <h3 className="admin-section-title">{t.marketplaceTitle}</h3>
      <div className="market-hero-grid">
        {BUSINESS_OFFERS.map((offer) => {
          const copy = offer[lang] || offer.vi;
          const isClaimed = claimedOffers.includes(offer.id);
          return (
            <div key={offer.id} className="market-hero-card">
              <span className="market-hero-icon">{offer.icon}</span>
              <span className="offer-tag">{offer.tag}</span>
              <h3>{copy.title}</h3>
              <p>{copy.desc}</p>
              <div className="offer-footer">
                <div className="offer-price">
                  <strong>{copy.price}</strong>
                  <del>{copy.oldPrice}</del>
                </div>
                <button
                  type="button"
                  className={isClaimed ? "btn-offer claimed" : "btn-offer"}
                  onClick={() => onClaimOffer(offer.id)}
                >
                  {isClaimed ? t.claimed : t.buyNow}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BusinessStudio;
