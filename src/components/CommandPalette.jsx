import { useEffect, useState } from "react";
import { SEASON_META } from "../data/i18n";
import { HCM_LANDMARKS } from "../data/posts";

function CommandPalette({
  isOpen,
  onClose,
  onNewPost,
  onFlyToLandmark,
  onChangeSeason,
  onCycleTheme,
  onCycleLang,
  onSelectTab,
  lang,
  t,
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const actions = [
    {
      id: "act-post",
      icon: "✎",
      label:
        lang === "zh"
          ? "打开夜葉创作工坊 (AI 妙笔)"
          : lang === "en"
          ? "Compose Note (Da Diep AI Brush)"
          : "Mở Thư Phòng Sáng Tác (AI Dạ Diệp)",
      hint: "N",
      run: () => {
        onNewPost();
        onClose();
      },
    },
    {
      id: "act-map",
      icon: "🗺️",
      label:
        lang === "zh"
          ? "展开胡志明市实时雷达地图"
          : lang === "en"
          ? "Open HCMC Live Radar Map"
          : "Mở Bản đồ Radar TP.HCM",
      hint: "M",
      run: () => {
        onSelectTab("map");
        onClose();
      },
    },
    {
      id: "act-rooms",
      icon: "🍵",
      label:
        lang === "zh"
          ? "进入深夜语音茶室"
          : lang === "en"
          ? "Enter Live Audio Tea Rooms"
          : "Vào Trà Thất Live Audio",
      hint: "R",
      run: () => {
        onSelectTab("rooms");
        onClose();
      },
    },
    {
      id: "act-theme",
      icon: "🌓",
      label:
        lang === "zh"
          ? "切换昼夜模式 (自动 / 昼 / 夜)"
          : lang === "en"
          ? "Cycle Day / Night / Auto Mode"
          : "Chuyển chế độ Sáng / Đêm / Auto",
      hint: "T",
      run: () => {
        onCycleTheme();
        onClose();
      },
    },
    {
      id: "act-lang",
      icon: "🌐",
      label:
        lang === "vi"
          ? "Chuyển ngôn ngữ sang Tiếng Trung (🇨🇳 中文)"
          : lang === "zh"
          ? "Switch Language to English (🇬🇧 EN)"
          : "Đổi ngôn ngữ về Tiếng Việt (🇻🇳 VI)",
      hint: "L",
      run: () => {
        onCycleLang();
        onClose();
      },
    },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const places = HCM_LANDMARKS.filter(
    (lm) =>
      !q ||
      lm.name.toLowerCase().includes(q) ||
      lm.district.toLowerCase().includes(q)
  );

  const seasons = ["auto", "spring", "summer", "autumn", "winter"]
    .map((sKey) => {
      if (sKey === "auto") {
        return { id: "auto", icon: "🔄", label: t.seasonAuto };
      }
      const sCopy = SEASON_META[sKey][lang] || SEASON_META[sKey].vi;
      return {
        id: sKey,
        icon: SEASON_META[sKey].icon,
        label: `【${SEASON_META[sKey].seal}】 ${sCopy.name}`,
      };
    })
    .filter((s) => !q || s.label.toLowerCase().includes(q));

  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <div
        className="cmd-modal morph-reveal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={t.cmdTitle}
      >
        <div className="cmd-search-bar">
          <span className="cmd-search-icon">⌘</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.cmdSearchPlaceholder}
            autoFocus
          />
          <kbd className="cmd-esc" onClick={onClose}>
            ESC
          </kbd>
        </div>

        <div className="cmd-body">
          {actions.length > 0 && (
            <div className="cmd-group">
              <h5>{t.cmdGroupActions}</h5>
              {actions.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className="cmd-item"
                  onClick={a.run}
                >
                  <span className="cmd-item-icon">{a.icon}</span>
                  <span>{a.label}</span>
                  <kbd>{a.hint}</kbd>
                </button>
              ))}
            </div>
          )}

          {places.length > 0 && (
            <div className="cmd-group">
              <h5>{t.cmdGroupPlaces}</h5>
              {places.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  className="cmd-item"
                  onClick={() => {
                    onFlyToLandmark(lm);
                    onClose();
                  }}
                >
                  <span className="cmd-item-icon">📍</span>
                  <span>
                    {lm.name} <small>({lm.district})</small>
                  </span>
                  <kbd>
                    {lm.lat.toFixed(3)}, {lm.lng.toFixed(3)}
                  </kbd>
                </button>
              ))}
            </div>
          )}

          {seasons.length > 0 && (
            <div className="cmd-group">
              <h5>{t.cmdGroupThemes}</h5>
              <div className="cmd-season-pills">
                {seasons.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="cmd-season-btn"
                    onClick={() => {
                      onChangeSeason(s.id);
                      onClose();
                    }}
                  >
                    <span>{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
