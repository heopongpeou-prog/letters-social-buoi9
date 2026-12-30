import { useEffect, useState } from "react";
import { SEASON_META } from "../data/i18n";
import { COMMUNITY_GROUPS, STATUS_BUBBLES, users } from "../data/posts";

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
    // Ignore autoplay restriction
  }
}

function LeftSidebar({
  currentUser,
  userPostCount,
  totalLikes,
  bonusXp = 0,
  checkinCount,
  savedCount,
  activeTab,
  onSelectTab,
  onSelectTopic,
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
  const currentBubble = STATUS_BUBBLES[statusIdx % STATUS_BUBBLES.length];

  const totalXp =
    (currentUser.xp || 1100) +
    bonusXp +
    userPostCount * 65 +
    checkinCount * 45 +
    savedCount * 25 +
    totalLikes * 14;
  const level = Math.floor(totalXp / 250);
  const xpProgress = Math.round(((totalXp % 250) / 250) * 100);

  const pomoMin = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const pomoSec = String(secondsLeft % 60).padStart(2, "0");
  const pomoPercent = Math.round(
    ((totalDuration - secondsLeft) / totalDuration) * 100
  );

  const topCreators = users
    .map((u) => ({
      ...u,
      score: u.id === currentUser.id ? totalXp : u.xp,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const navItems = [
    { id: "feed", icon: "🏮", label: t.menuAllPosts, keyHint: "1" },
    {
      id: "map",
      icon: "🗺️",
      label: t.menuMapExplorer,
      badge: "4.1",
      keyHint: "2",
    },
    {
      id: "rooms",
      icon: "🍵",
      label: t.menuLiveRooms,
      badge: "LIVE",
      isLive: true,
      keyHint: "3",
    },
    {
      id: "saved",
      icon: "📜",
      label: t.menuSavedPosts,
      badge: savedCount > 0 ? String(savedCount) : "",
      keyHint: "4",
    },
    { id: "market", icon: "🧧", label: t.menuBusinessHub, keyHint: "5" },
  ];

  return (
    <aside className="sidebar-left" aria-label="Left Navigator">
      {/* 1. Danh thiếp Dạ Diệp 3D + Ấn Triện Đỏ [夜葉] + Thanh Linh Diệp XP */}
      <div
        className="glass-card profile-mini-card stagger-item"
        style={{ "--stagger": 1 }}
      >
        <div className="profile-cover-strip">
          <span className="guochao-cover-seal">夜葉印</span>
          <button
            type="button"
            className="thought-bubble-btn"
            onClick={() => setStatusIdx((i) => i + 1)}
            title="Click để đổi tâm cảnh"
          >
            <span>{currentBubble.icon}</span>
            <span>{currentBubble[lang] || currentBubble.vi}</span>
          </button>
        </div>

        <div className="profile-mini-body">
          <div className="profile-avatar-lg">
            {getInitials(currentUser.name)}
          </div>
          <div className="profile-mini-info">
            <h3>{currentUser.name}</h3>
            <span className="creator-role-pill">
              🍃 {currentUser.role || t.proCreator}
            </span>
          </div>
        </div>

        <div className="xp-progress-zone">
          <div className="xp-label-row">
            <span>
              ⚡ {t.xpLevel} <strong>{level}</strong>
            </span>
            <span>
              <strong>{totalXp}</strong> {t.xpPoints} ({xpProgress}%)
            </span>
          </div>
          <div className="xp-track">
            <div
              className="xp-fill"
              style={{ width: `${Math.max(8, xpProgress)}%` }}
            />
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

      {/* 2. La Bàn Điều Hướng Quốc Triều */}
      <nav
        className="glass-card nav-menu-card stagger-item"
        style={{ "--stagger": 2 }}
      >
        <h4 className="sidebar-heading">{t.menuTitle}</h4>
        <ul className="sidebar-menu-list">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={
                  activeTab === item.id
                    ? "side-nav-btn active"
                    : "side-nav-btn"
                }
                onClick={() => onSelectTab(item.id)}
              >
                <span className="side-icon-tile">{item.icon}</span>
                <span className="side-nav-label">{item.label}</span>
                {item.badge && (
                  <span
                    className={
                      item.isLive ? "hot-pill live-pulse-pill" : "hot-pill"
                    }
                  >
                    {item.badge}
                  </span>
                )}
                <kbd className="nav-kbd">{item.keyHint}</kbd>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* 3. Tĩnh Tâm Tu Luyện (Pomodoro Timer) */}
      <div
        className="glass-card pomodoro-card stagger-item"
        style={{ "--stagger": 3 }}
      >
        <div className="pomo-header">
          <h4 className="sidebar-heading" style={{ margin: 0 }}>
            {t.pomodoroTitle}
          </h4>
          <div className="pomo-mode-tabs">
            <button
              type="button"
              className={pomoMode === "focus" ? "pomo-tab active" : "pomo-tab"}
              onClick={() => {
                setPomoRunning(false);
                setPomoMode("focus");
                setSecondsLeft(25 * 60);
              }}
            >
              25m
            </button>
            <button
              type="button"
              className={pomoMode === "break" ? "pomo-tab active" : "pomo-tab"}
              onClick={() => {
                setPomoRunning(false);
                setPomoMode("break");
                setSecondsLeft(5 * 60);
              }}
            >
              5m
            </button>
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
              onClick={() => {
                setPomoRunning(false);
                setSecondsLeft(totalDuration);
              }}
              title={t.pomodoroReset}
            >
              ↺
            </button>
          </div>
        </div>
        <div className="pomo-bar-track">
          <div
            className="pomo-bar-fill"
            style={{ width: `${pomoPercent}%` }}
          />
        </div>
      </div>

      {/* 4. Không gian 24 Tiết Khí 4 Mùa Real-time */}
      <div
        className="glass-card season-showcase-card stagger-item"
        style={{ "--stagger": 4 }}
      >
        <div className="season-card-head">
          <span className="season-big-icon">{seasonInfo.icon}</span>
          <div>
            <h4>
              {seasonText.name}{" "}
              <span className="solar-term-seal">{seasonInfo.seal}</span>
            </h4>
            <small>{seasonText.weather}</small>
          </div>
        </div>
        <div className="season-sync-status">
          <span className="pulse-dot" />
          <span>
            {seasonSetting === "auto" ? t.autoSynced : t.manualPreview}
          </span>
          {seasonSetting !== "auto" && (
            <button
              type="button"
              className="btn-tiny-link"
              onClick={() => onChangeSeason("auto")}
            >
              {t.resetAuto}
            </button>
          )}
        </div>
        <div className="season-quick-grid">
          {["spring", "summer", "autumn", "winter"].map((sKey) => {
            const meta = SEASON_META[sKey];
            const isCurrent = effectiveSeason === sKey;
            return (
              <button
                key={sKey}
                type="button"
                className={
                  isCurrent ? "season-mini-btn active" : "season-mini-btn"
                }
                onClick={() => onChangeSeason(sKey)}
              >
                <span>{meta.icon}</span>
                <small>{meta.seal}</small>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Phong Thần Bảng (Top Creators) & Bang Hội */}
      <div
        className="glass-card leaderboard-card stagger-item"
        style={{ "--stagger": 5 }}
      >
        <h4 className="sidebar-heading">{t.leaderboardTitle}</h4>
        <ul className="leader-list">
          {topCreators.map((u, idx) => (
            <li key={u.id} className="leader-row">
              <span className="leader-medal">
                {idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}
              </span>
              <div className="leader-info">
                <strong>{u.name}</strong>
                <small>{u.role}</small>
              </div>
              <span className="leader-xp">{u.score} 🍃</span>
            </li>
          ))}
        </ul>

        <h4 className="sidebar-heading" style={{ marginTop: "14px" }}>
          {t.groupsTitle}
        </h4>
        <ul className="groups-list">
          {COMMUNITY_GROUPS.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                className="group-item-btn"
                onClick={() => {
                  onSelectTab("feed");
                  onSelectTopic(g.topic);
                }}
              >
                <span className="group-icon">{g.icon}</span>
                <div className="group-meta">
                  <strong>{g.name}</strong>
                  <small>
                    {g.members} {t.members}
                  </small>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default LeftSidebar;
