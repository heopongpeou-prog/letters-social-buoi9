import { useState } from "react";
import {
  BUSINESS_OFFERS,
  LIVE_AUDIO_ROOMS,
  WEIBO_HOT_SEARCH,
} from "../data/posts";

function getInitials(name) {
  if (name.includes("夜葉")) return "夜";
  const clean = name.replace(/\(.*\)/g, "").trim();
  const parts = clean.split(/\s+/);
  return (
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 2)
  ).toUpperCase();
}

function getRoomTitle(room, lang) {
  if (lang === "zh") return room.titleZh || room.titleVi;
  if (lang === "en") return room.titleEn || room.titleVi;
  return room.titleVi;
}

function RightSidebar({
  totalPosts,
  totalLikes,
  liveEvents = [],
  joinedRoomId,
  onToggleJoinRoom,
  claimedOffers,
  onClaimOffer,
  onTriggerBoost,
  onSelectTopic,
  users,
  currentUser,
  onOpenChat,
  onPokeUser,
  lang,
  t,
}) {
  const [adBudget, setAdBudget] = useState(150);

  const localeCode =
    lang === "zh" ? "zh-CN" : lang === "en" ? "en-US" : "vi-VN";
  const estReach = (totalPosts * 420 + totalLikes * 115).toLocaleString(
    localeCode
  );
  const engagementRate = Math.min(
    31.6,
    +(8.4 + totalLikes * 0.45).toFixed(1)
  );
  const dailyLeads = 18 + claimedOffers.length * 4 + Math.floor(totalLikes / 3);

  const roiViews = (adBudget * 32).toLocaleString(localeCode);
  const roiPinClicks = Math.round(adBudget * 2.2);
  const formattedBudget =
    lang === "zh"
      ? `¥${Math.round(adBudget * 0.35)}`
      : lang === "en"
      ? `$${Math.max(5, Math.round(adBudget / 15))}`
      : `${adBudget}.000đ`;

  const classmates = users.filter((u) => u.id !== currentUser.id);

  return (
    <aside className="sidebar-right" aria-label="Right Business Navigator">
      {/* 1. BẢNG NHIỆT SƯU CHUẨN WEIBO (夜葉热搜榜: 爆 / 热 / 新 / 荐) */}
      <div
        className="glass-card weibo-hot-card stagger-item"
        style={{ "--stagger": 1 }}
      >
        <div className="card-title-row" style={{ marginBottom: "8px" }}>
          <h4>{t.hotSearchTitle}</h4>
          <span className="weibo-top-pill">实时热搜</span>
        </div>
        <div className="weibo-hot-list">
          {WEIBO_HOT_SEARCH.map((item) => (
            <button
              key={item.id}
              type="button"
              className="weibo-hot-row"
              onClick={() => onSelectTopic(item.topic)}
            >
              <span
                className={
                  item.rank <= 3
                    ? `weibo-rank rank-${item.rank}`
                    : "weibo-rank"
                }
              >
                {item.rank}
              </span>
              <div className="weibo-topic-col">
                <strong>
                  {lang === "zh" ? item.zhTag : item.tag}
                </strong>
                <small>{item.heat}</small>
              </div>
              <span className={`weibo-badge badge-${item.badgeType}`}>
                {item.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Động Thái Thời Gian Thực (Live Pulse) */}
      <div
        className="glass-card live-pulse-card stagger-item"
        style={{ "--stagger": 2 }}
      >
        <div className="card-title-row">
          <h4>{t.livePulseTitle}</h4>
          <span className="live-dot-badge">LIVE</span>
        </div>
        <ul className="live-pulse-list">
          {liveEvents.slice(0, 3).map((ev) => (
            <li key={ev.id} className="live-pulse-item">
              <span className="pulse-ev-icon">{ev.icon}</span>
              <span className="pulse-ev-text">{ev[lang] || ev.vi}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 3. Thương Các Tiểu Hồng Thư (薯条加热): Biểu đồ Sparkline + ROI Simulator */}
      <div
        className="glass-card business-kpi-card stagger-item"
        style={{ "--stagger": 3 }}
      >
        <div className="card-title-row">
          <h4>{t.businessHubTitle}</h4>
          <span className="pro-badge">小红书 PRO</span>
        </div>
        <p className="kpi-sub">{t.kpiTitle}</p>

        <div className="sparkline-box" aria-hidden="true">
          <svg viewBox="0 0 260 56" className="sparkline-svg">
            <defs>
              <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.34" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            <path
              d="M 4 46 C 38 42, 54 28, 86 31 C 118 34, 140 16, 176 19 C 206 21, 228 7, 256 5 L 256 54 L 4 54 Z"
              fill="url(#sparkFill)"
            />
            <path
              d="M 4 46 C 38 42, 54 28, 86 31 C 118 34, 140 16, 176 19 C 206 21, 228 7, 256 5"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="256" cy="5" r="4" fill="var(--primary)" />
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

        <div className="roi-calculator-box">
          <div className="roi-head">
            <strong>{t.roiCalcTitle}</strong>
          </div>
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
          <button
            type="button"
            className="btn-boost-gradient"
            onClick={onTriggerBoost}
          >
            {t.boostCtaBtn}
          </button>
        </div>
      </div>

      {/* 4. Trà Thất Live Audio */}
      <div
        className="glass-card live-rooms-card stagger-item"
        style={{ "--stagger": 4 }}
      >
        <h4 className="sidebar-heading">{t.liveRoomsTitle}</h4>
        <div className="rooms-stack">
          {LIVE_AUDIO_ROOMS.map((room) => {
            const isJoined = joinedRoomId === room.id;
            const count = room.listeners + (isJoined ? 1 : 0);
            return (
              <div
                key={room.id}
                className={isJoined ? "room-item active" : "room-item"}
              >
                <div className="room-top">
                  <span className="room-tag">{room.liveTag}</span>
                  {isJoined && (
                    <span className="audio-equalizer" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
                <h5>{getRoomTitle(room, lang)}</h5>
                <div className="room-bottom">
                  <div className="room-avatars">
                    {room.avatars.map((av) => (
                      <span key={av} className="room-mini-av">
                        {av}
                      </span>
                    ))}
                    <small>
                      {count} {t.listeningCount}
                    </small>
                  </div>
                  <button
                    type="button"
                    className={
                      isJoined ? "btn-room-join joined" : "btn-room-join"
                    }
                    onClick={() => onToggleJoinRoom(room.id)}
                  >
                    {isJoined ? t.leaveRoom : t.joinRoom}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Tinh Tuyển Các Flash-Deal & Đạo Hữu Trực Tuyến */}
      <div
        className="glass-card marketplace-card stagger-item"
        style={{ "--stagger": 5 }}
      >
        <div className="card-title-row" style={{ marginBottom: "10px" }}>
          <h4 className="sidebar-heading" style={{ margin: 0 }}>
            {t.marketplaceTitle}
          </h4>
          <span className="flash-timer-pill">⚡ 02:45:10</span>
        </div>
        <div className="offers-stack">
          {BUSINESS_OFFERS.map((offer) => {
            const copy = offer[lang] || offer.vi;
            const isClaimed = claimedOffers.includes(offer.id);
            return (
              <div key={offer.id} className="offer-item">
                <div className="offer-top">
                  <span className="offer-icon">{offer.icon}</span>
                  <div className="offer-info">
                    <span className="offer-tag">{offer.tag}</span>
                    <h5>{copy.title}</h5>
                  </div>
                </div>
                <p className="offer-desc">{copy.desc}</p>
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

        <h4 className="sidebar-heading" style={{ marginTop: "14px" }}>
          {t.contactsTitle}
        </h4>
        <ul className="contacts-list">
          {classmates.map((person) => (
            <li key={person.id} className="contact-row-shell">
              <button
                type="button"
                className="contact-btn"
                onClick={() => onOpenChat(person)}
              >
                <span className="contact-avatar-wrap">
                  <span className="contact-avatar">
                    {getInitials(person.name)}
                  </span>
                  <span
                    className={
                      person.online ? "presence-dot online" : "presence-dot"
                    }
                  />
                </span>
                <div className="contact-meta">
                  <strong>{person.name}</strong>
                  <small>{person.role}</small>
                </div>
              </button>
              <div className="contact-quick-btns">
                <button
                  type="button"
                  className="btn-poke"
                  onClick={() => onPokeUser(person)}
                  title={t.pokeBtn}
                >
                  👋
                </button>
                <button
                  type="button"
                  className="btn-poke"
                  onClick={() => onOpenChat(person)}
                  title="Messenger"
                >
                  💬
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default RightSidebar;
