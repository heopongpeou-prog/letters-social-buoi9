import { useState } from "react";
import { SEASON_META } from "../data/i18n";
import BrandLogo from "./BrandLogo";

const LANGS = [
  ["vi", "Tiếng Việt"],
  ["zh", "中文"],
  ["en", "English"],
];
const LANG_SHORT = { vi: "VI", zh: "中文", en: "EN" };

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

function Header({
  currentUser,
  isAdmin,
  onLogout,
  lang,
  onSetLang,
  onCycleLang,
  themeSetting,
  effectiveColorMode,
  onSetTheme,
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
  const [openPanel, setOpenPanel] = useState(null);
  const toggle = (p) => setOpenPanel((cur) => (cur === p ? null : p));

  const seasonInfo = SEASON_META[effectiveSeason] || SEASON_META.winter;
  const locale = lang === "zh" ? "zh-CN" : lang === "en" ? "en-US" : "vi-VN";
  const clock = nowTime.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  const tabs = [
    { id: "feed", icon: "🏠", label: t.navFeed },
    { id: "map", icon: "🗺️", label: t.navMap },
    { id: "rooms", icon: "🎙️", label: t.navRooms },
    { id: "market", icon: "🛍️", label: t.navMarket },
    { id: "saved", icon: "🔖", label: t.navSaved, badge: savedCount },
  ];
  if (isAdmin) tabs.push({ id: "admin", icon: "🛡️", label: t.navAdmin });

  return (
    <header className="header-sticky">
      {openPanel && (
        <div className="popover-scrim" onClick={() => setOpenPanel(null)} aria-hidden="true" />
      )}
      <div className="header-top-shell">
        <div className="header-brand-zone">
          <button type="button" className="brand-btn" onClick={() => onSelectTab("feed")}>
            <BrandLogo size={40} />
            <div className="brand-titles">
              <h1>
                <span className="nitro-text nitro-bright">{t.brandName}</span>
              </h1>
              <p>
                {t.brandHanzi} • {t.brandSub}
              </p>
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
              title="Ctrl + K"
            >
              ⌘K
            </button>
          </div>
        </div>

        <nav className="header-nav-tabs" aria-label="Main navigation">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "nav-tab active" : "nav-tab"}
              onClick={() => onSelectTab(tab.id)}
              title={tab.label}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-text">{tab.label}</span>
              {tab.badge > 0 && <span className="tab-badge">{tab.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="header-controls-zone">
          <button
            type="button"
            className="icon-circle-btn mobile-only"
            onClick={onOpenCommandPalette}
            aria-label={t.searchQuick}
          >
            🔍
          </button>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onCycleTheme}
            aria-label={t.themeLabel}
            title={`${t.themeLabel} • ${clock}`}
          >
            {effectiveColorMode === "light" ? "☀️" : "🌙"}
          </button>
          <button type="button" className="lang-pill" onClick={onCycleLang} title={t.langLabel}>
            {LANG_SHORT[lang]}
          </button>

          {/* Thông báo */}
          <div className="hdr-pop-wrap">
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => toggle("notif")}
              aria-label="Notifications"
            >
              🔔
              {notifications.length > 0 && <span className="notif-dot">{notifications.length}</span>}
            </button>
            {openPanel === "notif" && (
              <div className="notif-popover">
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

          {/* Tùy chỉnh giao diện */}
          <div className="hdr-pop-wrap">
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => toggle("settings")}
              aria-label={t.settingsTitle}
            >
              ⚙️
            </button>
            {openPanel === "settings" && (
              <div className="notif-popover settings-popover">
                <div className="settings-head">
                  <strong>{t.settingsTitle}</strong>
                  <small>
                    🕒 {clock} • {seasonInfo.icon} {(seasonInfo[lang] || seasonInfo.vi).name}
                  </small>
                </div>

                <label className="settings-label">{t.seasonLabel}</label>
                <div className="segmented">
                  {["auto", "spring", "summer", "autumn", "winter"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={seasonSetting === s ? "seg-btn active" : "seg-btn"}
                      onClick={() => onChangeSeason(s)}
                      title={s === "auto" ? t.themeOptAuto : (SEASON_META[s][lang] || SEASON_META[s].vi).name}
                    >
                      {s === "auto" ? "Auto" : SEASON_META[s].icon}
                    </button>
                  ))}
                </div>

                <label className="settings-label">{t.themeLabel}</label>
                <div className="segmented">
                  {[
                    ["auto", t.themeOptAuto],
                    ["light", t.themeOptLight],
                    ["dark", t.themeOptDark],
                  ].map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      className={themeSetting === v ? "seg-btn active" : "seg-btn"}
                      onClick={() => onSetTheme(v)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <label className="settings-label">{t.langLabel}</label>
                <div className="segmented">
                  {LANGS.map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      className={lang === v ? "seg-btn active" : "seg-btn"}
                      onClick={() => onSetLang(v)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <label className="switch-row">
                  <span>{t.danmakuLabel}</span>
                  <input type="checkbox" checked={danmakuEnabled} onChange={onToggleDanmaku} />
                </label>
                {isAdmin && (
                  <label className="switch-row">
                    <span>{t.liveLabel}</span>
                    <input type="checkbox" checked={liveSimEnabled} onChange={onToggleLiveSim} />
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Tài khoản */}
          <div className="hdr-pop-wrap">
            <button
              type="button"
              className={isAdmin ? "avatar-btn nitro-ring" : "avatar-btn"}
              onClick={() => toggle("user")}
              aria-label={currentUser.name}
            >
              {getInitials(currentUser.name)}
            </button>
            {openPanel === "user" && (
              <div className="notif-popover user-popover">
                <div className="user-pop-head">
                  <strong className={isAdmin ? "nitro-text" : ""}>{currentUser.name}</strong>
                  <small>@{currentUser.username}</small>
                  <span className={isAdmin ? "role-badge admin" : "role-badge"}>
                    {isAdmin ? `🛡️ ${t.roleAdmin}` : t.roleMember}
                  </span>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    className="user-pop-item"
                    onClick={() => {
                      setOpenPanel(null);
                      onSelectTab("admin");
                    }}
                  >
                    {t.adminPanelLink}
                  </button>
                )}
                <button
                  type="button"
                  className="user-pop-item danger"
                  onClick={() => {
                    setOpenPanel(null);
                    onLogout();
                  }}
                >
                  ↩ {t.logout}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
