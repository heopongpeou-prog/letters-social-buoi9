import { useState } from "react";
import { SEASON_META } from "../data/i18n";
import BrandLogo from "./BrandLogo";

const LANG_FLAGS = {
  vi: "🇻🇳 VI",
  zh: "🇨🇳 中文",
  en: "🇬🇧 EN",
};

function Header({
  totalPosts,
  totalLikes,
  currentUser,
  onLogout,
  lang,
  onCycleLang,
  themeSetting,
  effectiveColorMode,
  onCycleTheme,
  seasonSetting,
  effectiveSeason,
  onChangeSeason,
  danmakuEnabled,
  onToggleDanmaku,
  liveSimEnabled,
  onToggleLiveSim,
  onOpenCommandPalette,
  nowTime,
  activeTab,
  onSelectTab,
  keyword,
  onSearchChange,
  savedCount,
  notifications = [],
  t,
}) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showPinBar, setShowPinBar] = useState(true);

  const seasonInfo = SEASON_META[effectiveSeason] || SEASON_META.winter;
  const seasonLabel = seasonInfo[lang] || seasonInfo.vi;

  const localeCode =
    lang === "zh" ? "zh-CN" : lang === "en" ? "en-US" : "vi-VN";
  const formattedClock = nowTime.toLocaleTimeString(localeCode, {
    hour: "2-digit",
    minute: "2-digit",
  });
  const formattedDate = nowTime.toLocaleDateString(localeCode, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const themeBadgeText =
    themeSetting === "auto"
      ? effectiveColorMode === "light"
        ? t.themeAutoDay
        : t.themeAutoNight
      : effectiveColorMode === "light"
      ? t.themeLight
      : t.themeDark;

  return (
    <header className="header-sticky">
      <div className="header-top-shell">
        {/* Cột trái: Logo Dạ Diệp Ấn + Tên Dạ Diệp Các (夜葉閣) + Tìm kiếm Ctrl+K */}
        <div className="header-brand-zone">
          <button
            type="button"
            className="brand-btn"
            onClick={() => onSelectTab("feed")}
          >
            <BrandLogo size={42} />
            <div className="brand-titles">
              <h1>
                {t.brandName}{" "}
                <span className="version-pill">{t.brandHanzi}</span>
              </h1>
              <p>{t.brandSub}</p>
            </div>
          </button>

          <div className="header-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="search"
              value={keyword}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchQuick}
              aria-label={t.searchQuick}
            />
            <button
              type="button"
              className="cmd-trigger-pill"
              onClick={onOpenCommandPalette}
              title="Command Palette (Ctrl + K)"
            >
              ⌘K
            </button>
          </div>
        </div>

        {/* Cột giữa: Thanh Tab điều hướng Quốc Triều × Facebook */}
        <nav className="header-nav-tabs" aria-label="Main navigation">
          <button
            type="button"
            className={activeTab === "feed" ? "nav-tab active" : "nav-tab"}
            onClick={() => onSelectTab("feed")}
          >
            <span className="tab-icon">🏮</span>
            <span className="tab-text">{t.navFeed}</span>
          </button>
          <button
            type="button"
            className={activeTab === "map" ? "nav-tab active" : "nav-tab"}
            onClick={() => onSelectTab("map")}
          >
            <span className="tab-icon">🗺️</span>
            <span className="tab-text">{t.navMap}</span>
          </button>
          <button
            type="button"
            className={activeTab === "rooms" ? "nav-tab active" : "nav-tab"}
            onClick={() => onSelectTab("rooms")}
          >
            <span className="tab-icon">🍵</span>
            <span className="tab-text">{t.navRooms}</span>
          </button>
          <button
            type="button"
            className={activeTab === "market" ? "nav-tab active" : "nav-tab"}
            onClick={() => onSelectTab("market")}
          >
            <span className="tab-icon">🧧</span>
            <span className="tab-text">{t.navMarket}</span>
          </button>
          <button
            type="button"
            className={activeTab === "saved" ? "nav-tab active" : "nav-tab"}
            onClick={() => onSelectTab("saved")}
          >
            <span className="tab-icon">📜</span>
            <span className="tab-text">{t.navSaved}</span>
            {savedCount > 0 && <span className="tab-badge">{savedCount}</span>}
          </button>
        </nav>

        {/* Cột phải: Đạn mạc Bilibili + 24 Tiết khí 4 Mùa + Sáng/Tối + Tam ngữ VI/中文/EN + User */}
        <div className="header-controls-zone">
          {/* Công tắc Mưa Đạn Mạc Bilibili (弹幕) */}
          <button
            type="button"
            className={
              danmakuEnabled
                ? "control-pill live-sim-btn active"
                : "control-pill live-sim-btn"
            }
            onClick={onToggleDanmaku}
            title="Bật/tắt mưa bình luận bay Bilibili (弹幕)"
          >
            {danmakuEnabled ? t.danmakuOn : t.danmakuOff}
          </button>

          {/* Công tắc Live Pulse */}
          <button
            type="button"
            className={
              liveSimEnabled
                ? "control-pill live-sim-btn active"
                : "control-pill live-sim-btn"
            }
            onClick={onToggleLiveSim}
          >
            {liveSimEnabled ? t.liveSimOn : t.liveSimOff}
          </button>

          {/* Bộ chọn 4 Mùa / 24 Tiết khí tự động Real-time */}
          <div
            className="control-pill season-control"
            title={`${formattedDate} • ${seasonLabel.months}`}
          >
            <span className="season-live-dot" />
            <span className="season-emoji">{seasonInfo.icon}</span>
            <select
              aria-label="Chế độ mùa giao diện"
              value={seasonSetting}
              onChange={(e) => onChangeSeason(e.target.value)}
            >
              <option value="auto">
                🔄 Auto ({seasonInfo.seal} • {seasonLabel.name})
              </option>
              <option value="spring">
                🌸 {(SEASON_META.spring[lang] || SEASON_META.spring.vi).name}
              </option>
              <option value="summer">
                ☀️ {(SEASON_META.summer[lang] || SEASON_META.summer.vi).name}
              </option>
              <option value="autumn">
                🍂 {(SEASON_META.autumn[lang] || SEASON_META.autumn.vi).name}
              </option>
              <option value="winter">
                ❄️ {(SEASON_META.winter[lang] || SEASON_META.winter.vi).name}
              </option>
            </select>
          </div>

          {/* Chế độ Sáng / Tối / Auto theo giờ thực */}
          <button
            type="button"
            className="control-pill theme-toggle-btn"
            onClick={onCycleTheme}
            title={`${formattedClock} • Click để chuyển Auto / Sáng / Đêm`}
          >
            <span>{effectiveColorMode === "light" ? "☀️" : "🌙"}</span>
            <span className="control-label">{themeBadgeText}</span>
            <span className="live-clock-chip">{formattedClock}</span>
          </button>

          {/* Nút đổi Tam Ngữ VI / 中文 / EN */}
          <button
            type="button"
            className="control-pill lang-toggle-btn"
            onClick={onCycleLang}
            title="Chuyển ngôn ngữ: Tiếng Việt • 中文 • English"
          >
            {LANG_FLAGS[lang] || "🇻🇳 VI"}
          </button>

          <div className="header-stats-compact">
            <div className="stat-mini">
              <strong>{totalPosts}</strong>
              <span>{t.postsStat}</span>
            </div>
            <div className="stat-mini">
              <strong>{totalLikes}</strong>
              <span>{t.likesStat}</span>
            </div>
          </div>

          {/* Chuông thông báo */}
          <div className="notif-wrapper">
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => setShowNotifs((v) => !v)}
              aria-label="Notifications"
            >
              🔔
              {notifications.length > 0 && (
                <span className="notif-dot">{notifications.length}</span>
              )}
            </button>
            {showNotifs && (
              <div className="notif-popover">
                <div className="notif-popover-head">
                  <strong>
                    🔔{" "}
                    {lang === "zh"
                      ? "夜葉飞鸽传书"
                      : lang === "en"
                      ? "Notifications"
                      : "Mật thư thông báo"}
                  </strong>
                  <button
                    type="button"
                    className="btn-tiny-ghost"
                    onClick={() => setShowNotifs(false)}
                  >
                    ✕
                  </button>
                </div>
                <ul className="notif-list">
                  {notifications.map((n) => (
                    <li key={n.id}>
                      <span className="notif-icon">{n.icon}</span>
                      <div>
                        <p>{n.text}</p>
                        <small>{n.time}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Hồ sơ người dùng & Đăng xuất */}
          <div className="user-chip-box">
            <div className="user-chip-info">
              <span className="user-greeting">{t.hello},</span>
              <strong>{currentUser.name}</strong>
            </div>
            <button
              type="button"
              className="btn-logout-pill"
              onClick={onLogout}
            >
              {t.logout}
            </button>
          </div>
        </div>
      </div>

      {/* Thanh Ghim thông báo nổi bật dưới Header */}
      {showPinBar && (
        <div className="header-pinned-ribbon">
          <div className="pinned-ribbon-inner">
            <span className="pinned-text">{t.pinnedNotice}</span>
            <div className="pinned-meta">
              <span className="realtime-pill">
                🕒 {formattedDate} • 【{seasonInfo.seal}】 {seasonLabel.weather}
              </span>
              <button
                type="button"
                className="pinned-close"
                onClick={() => setShowPinBar(false)}
              >
                {t.dismissPin} ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
