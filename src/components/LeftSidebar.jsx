import { useEffect, useState } from "react";
import { SEASON_META } from "../data/i18n";
import { STATUS_BUBBLES } from "../data/posts";

function getInitials(name) {
  if (name.includes("夜葉")) return "夜葉";
  const clean = name.replace(/\(.*\)/g, "").trim();
  const parts = clean.split(/\s+/);
  return (
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 2)
  ).toUpperCase();
}

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Trình duyệt chặn âm thanh tự phát
  }
}

// Cột trái tinh gọn: Hồ sơ • Điều hướng • Hẹn giờ tập trung • Mùa • Bảng xếp hạng
function LeftSidebar({
  currentUser,
  isAdmin = false,
  allUsers = [],
  userPostCount,
  totalLikes,
  bonusXp = 0,
  checkinCount,
  savedCount,
  activeTab,
  onSelectTab,
  onNotify,
  effectiveSeason,
  seasonSetting,
  onChangeSeason,
  lang,
  t,
}) {
  const [statusIdx, setStatusIdx] = useState(0);
  const [pomoMode, setPomoMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  const totalDuration = pomoMode === "focus" ? 25 * 60 : 5 * 60;

  useEffect(() => {
    if (!pomoRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          playSoftChime();
          onNotify?.(t.pomodoroDoneToast);
          return pomoMode === "focus" ? 5 * 60 : 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomoRunning, pomoMode, onNotify, t.pomodoroDoneToast]);

  const seasonInfo = SEASON_META[effectiveSeason] || SEASON_META.winter;
  const seasonText = seasonInfo[lang] || seasonInfo.vi;
  const bubble = STATUS_BUBBLES[statusIdx % STATUS_BUBBLES.length];

  const totalXp =
    (currentUser.xp || 300) +
    bonusXp +
    userPostCount * 65 +
    checkinCount * 45 +
    savedCount * 25 +
    totalLikes * 14;
  const level = Math.floor(totalXp / 250);
  const xpProgress = Math.round(((totalXp % 250) / 250) * 100);

  const pomoMin = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const pomoSec = String(secondsLeft % 60).padStart(2, "0");
  const pomoPercent = Math.round(((totalDuration - secondsLeft) / totalDuration) * 100);

  const topCreators = allUsers
    .map((u) => ({ ...u, score: u.id === currentUser.id ? totalXp : u.xp || 300 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const navItems = [
    { id: "feed", icon: "🏠", label: t.menuAllPosts },
    { id: "map", icon: "🗺️", label: t.menuMapExplorer },
    { id: "rooms", icon: "🎙️", label: t.menuLiveRooms, badge: "LIVE" },
    {
      id: "saved",
      icon: "🔖",
      label: t.menuSavedPosts,
      badge: savedCount > 0 ? String(savedCount) : "",
    },
    { id: "market", icon: "🛍️", label: t.menuBusinessHub },
  ];
  if (isAdmin) navItems.push({ id: "admin", icon: "🛡️", label: t.navAdmin });

  return (
    <aside className="sidebar-left" aria-label="Left sidebar">
      <div className="glass-card profile-mini-card stagger-item" style={{ "--stagger": 1 }}>
        <div className="profile-cover-strip">
          <button
            type="button"
            className="thought-bubble-btn"
            onClick={() => setStatusIdx((i) => i + 1)}
          >
            {bubble.icon} {bubble[lang] || bubble.vi}
          </button>
        </div>
        <div className="profile-mini-body">
          <div className={isAdmin ? "profile-avatar-lg nitro-ring" : "profile-avatar-lg"}>
            {getInitials(currentUser.name)}
          </div>
          <div className="profile-mini-info">
            <h3 className={isAdmin ? "nitro-text" : ""}>{currentUser.name}</h3>
            <span className={isAdmin ? "role-badge admin" : "role-badge"}>
              {isAdmin ? `🛡️ ${t.roleAdmin}` : t.roleMember}
            </span>
          </div>
        </div>
        <div className="xp-progress-zone">
          <div className="xp-label-row">
            <span>
              {t.xpLevel} <strong>{level}</strong>
            </span>
            <span>
              <strong>{totalXp}</strong> {t.xpPoints}
            </span>
          </div>
          <div className="xp-track">
            <div className="xp-fill" style={{ width: `${Math.max(8, xpProgress)}%` }} />
          </div>
        </div>
        <div className="profile-mini-metrics">
          <div>
            <strong>{userPostCount}</strong>
            <span>{t.postsStat}</span>
          </div>
          <div>
            <strong>{checkinCount}</strong>
            <span>{t.checkins}</span>
          </div>
          <div>
            <strong>{savedCount}</strong>
            <span>{t.savedCount}</span>
          </div>
        </div>
      </div>

      <nav className="glass-card nav-menu-card stagger-item" style={{ "--stagger": 2 }}>
        <h4 className="sidebar-heading">{t.menuTitle}</h4>
        <ul className="sidebar-menu-list">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={activeTab === item.id ? "side-nav-btn active" : "side-nav-btn"}
                onClick={() => onSelectTab(item.id)}
              >
                <span className="side-icon-tile">{item.icon}</span>
                <span className="side-nav-label">{item.label}</span>
                {item.badge && (
                  <span className={item.badge === "LIVE" ? "hot-pill live-pulse-pill" : "hot-pill"}>
                    {item.badge}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="glass-card pomodoro-card stagger-item" style={{ "--stagger": 3 }}>
        <div className="pomo-header">
          <h4 className="sidebar-heading" style={{ margin: 0 }}>
            {t.pomodoroTitle}
          </h4>
          <div className="pomo-mode-tabs">
            {[
              ["focus", "25m", 25],
              ["break", "5m", 5],
            ].map(([mode, label, mins]) => (
              <button
                key={mode}
                type="button"
                className={pomoMode === mode ? "pomo-tab active" : "pomo-tab"}
                onClick={() => {
                  setPomoRunning(false);
                  setPomoMode(mode);
                  setSecondsLeft(mins * 60);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="pomo-display-row">
          <div className="pomo-clock-digits">
            {pomoMin}:{pomoSec}
          </div>
          <div className="pomo-controls">
            <button
              type="button"
              className="btn-small"
              onClick={() => {
                if (!pomoRunning) playSoftChime();
                setPomoRunning((r) => !r);
              }}
            >
              {pomoRunning ? t.pomodoroPause : t.pomodoroStart}
            </button>
            <button
              type="button"
              className="btn-secondary btn-small"
              aria-label={t.pomodoroReset}
              onClick={() => {
                setPomoRunning(false);
                setSecondsLeft(totalDuration);
              }}
            >
              ↺
            </button>
          </div>
        </div>
        <div className="pomo-bar-track">
          <div className="pomo-bar-fill" style={{ width: `${pomoPercent}%` }} />
        </div>
      </div>

      <div className="glass-card season-showcase-card stagger-item" style={{ "--stagger": 4 }}>
        <div className="season-card-head">
          <span className="season-big-icon">{seasonInfo.icon}</span>
          <div>
            <h4>{seasonText.name}</h4>
            <small>{seasonText.weather}</small>
          </div>
        </div>
        <div className="season-sync-status">
          <span className="pulse-dot" />
          <span>{seasonSetting === "auto" ? t.autoSynced : t.manualPreview}</span>
          {seasonSetting !== "auto" && (
            <button type="button" className="btn-tiny-link" onClick={() => onChangeSeason("auto")}>
              {t.resetAuto}
            </button>
          )}
        </div>
        <div className="season-quick-grid">
          {["spring", "summer", "autumn", "winter"].map((sKey) => {
            const meta = SEASON_META[sKey];
            return (
              <button
                key={sKey}
                type="button"
                className={effectiveSeason === sKey ? "season-mini-btn active" : "season-mini-btn"}
                onClick={() => onChangeSeason(sKey)}
                title={(meta[lang] || meta.vi).name}
              >
                <span>{meta.icon}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass-card leaderboard-card stagger-item" style={{ "--stagger": 5 }}>
        <h4 className="sidebar-heading">{t.leaderboardTitle}</h4>
        <ul className="leader-list">
          {topCreators.map((u, idx) => (
            <li key={u.id} className="leader-row">
              <span className="leader-medal">{["🥇", "🥈", "🥉"][idx]}</span>
              <div className="leader-info">
                <strong className={u.access === "admin" ? "nitro-text" : ""}>{u.name}</strong>
              </div>
              <span className="leader-xp">{u.score}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default LeftSidebar;
