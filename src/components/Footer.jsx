import { useRef, useState } from "react";
import { DEFAULT_DEVELOPER_INFO } from "../data/posts";
import BrandLogo from "./BrandLogo";
import MapView from "./MapView";

const DEV_STORAGE_KEY = "dadiep-dev-profile-v2";

function loadDevProfile() {
  try {
    const saved = localStorage.getItem(DEV_STORAGE_KEY);
    return saved
      ? { ...DEFAULT_DEVELOPER_INFO, ...JSON.parse(saved) }
      : DEFAULT_DEVELOPER_INFO;
  } catch {
    return DEFAULT_DEVELOPER_INFO;
  }
}

function Footer({
  t,
  onSelectTab,
  selectedLocation,
  onLocationChange,
  onUseLocationForPost,
  onExpandMainMap,
  onOpenCommandPalette,
}) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");
  const [devInfo, setDevInfo] = useState(loadDevProfile);
  const [editingDev, setEditingDev] = useState(false);
  const [draftDev, setDraftDev] = useState(devInfo);

  const displayCoords = selectedLocation || {
    lng: 106.7009,
    lat: 10.7769,
    label: "TP.HCM",
  };

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setNotice(t?.feedbackEmpty || "Vui lòng nhập lưu bút trước khi gửi.");
      return;
    }

    setNotice(`${t?.feedbackThanks || "Đã ghi nhận lưu bút:"} "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  function handleSaveDev(e) {
    e.preventDefault();
    const next = {
      ...devInfo,
      name: draftDev.name.trim() || DEFAULT_DEVELOPER_INFO.name,
      portfolioUrl:
        draftDev.portfolioUrl.trim() || DEFAULT_DEVELOPER_INFO.portfolioUrl,
      githubUrl: draftDev.githubUrl.trim() || DEFAULT_DEVELOPER_INFO.githubUrl,
      facebookUrl:
        draftDev.facebookUrl.trim() || DEFAULT_DEVELOPER_INFO.facebookUrl,
    };
    setDevInfo(next);
    localStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(next));
    setEditingDev(false);
  }

  return (
    <footer className="footer-pro">
      <div className="footer-grid-4">
        {/* Cột 1: Thương hiệu Dạ Diệp Các (夜葉閣) & Lưu bút góp ý useRef */}
        <div className="footer-col">
          <div className="footer-brand">
            <BrandLogo size={46} />
            <div>
              <h3>
                {t?.brandName || "Dạ Diệp Các"}{" "}
                <span className="hanzi-gold">{t?.brandHanzi || "夜葉閣"}</span>
              </h3>
              <p>{t?.footerTagline}</p>
            </div>
          </div>

          <div className="footer-feedback-box">
            <label className="footer-label">{t?.feedbackTitle}</label>
            <form
              onSubmit={handleFeedbackSubmit}
              className="footer-feedback-form"
            >
              <input
                ref={feedbackRef}
                type="text"
                placeholder={
                  t?.feedbackPlaceholder || "Gửi lưu bút góp ý cho Dạ Diệp..."
                }
              />
              <button type="submit">{t?.feedbackSubmit || "Gửi"}</button>
            </form>
            {notice && <p className="footer-notice">{notice}</p>}
          </div>
        </div>

        {/* Cột 2: BẢN ĐỒ HÌNH CHỮ NHẬT NHỎ BẮT BUỘC TRONG FOOTER (ĐÚNG LỜI THẦY DẶN) */}
        <div className="footer-col footer-rect-map-card">
          <div className="footer-map-head">
            <div>
              <span className="footer-map-title">{t?.footerMapTitle}</span>
              <small className="footer-map-sub">{t?.footerMapSub}</small>
            </div>
            <button
              type="button"
              className="btn-footer-mini"
              onClick={onExpandMainMap}
              title="Mở bản đồ lớn"
            >
              {t?.footerExpandMapBtn || "⤢ Mở rộng"}
            </button>
          </div>

          <div className="footer-rect-map-frame">
            <MapView
              compact={true}
              selectedLocation={selectedLocation}
              onLocationChange={onLocationChange}
              colorMode="dark"
              t={t}
            />
          </div>

          <div className="footer-map-bar">
            <span className="footer-coords-text">
              📍 {displayCoords.lat.toFixed(4)}, {displayCoords.lng.toFixed(4)}
              {displayCoords.label ? ` • ${displayCoords.label}` : ""}
            </span>
            <button
              type="button"
              className="btn-footer-attach"
              onClick={() => {
                if (!selectedLocation) {
                  onLocationChange?.({
                    lng: displayCoords.lng,
                    lat: displayCoords.lat,
                    label: displayCoords.label,
                    _ts: Date.now(),
                  });
                }
                onUseLocationForPost?.(displayCoords);
              }}
            >
              {t?.footerUseLocBtn || "📍 Gắn vào bài"}
            </button>
          </div>
        </div>

        {/* Cột 3: Ấn Ký Chính Chủ DẠ DIỆP (夜葉) • Web Developer */}
        <div className="footer-col footer-dev-card">
          <div className="dev-card-header">
            <span className="dev-badge">
              🍃 {t?.devSectionTitle || "Các Chủ Sáng Lập"}
            </span>
            <div className="dev-header-right">
              <span className="vermilion-seal-stamp">
                {devInfo.sealText || "夜葉之印"}
              </span>
              <button
                type="button"
                className="btn-edit-dev"
                onClick={() => {
                  setDraftDev(devInfo);
                  setEditingDev((v) => !v);
                }}
              >
                {t?.editDevBtn || "✎ Sửa Ấn Ký"}
              </button>
            </div>
          </div>

          <h4 className="dev-name">{devInfo.name}</h4>
          <p className="dev-role">{t?.devRole}</p>
          <p className="dev-school">🏛️ {devInfo.school}</p>

          <div className="dev-links-row">
            <a
              href={devInfo.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="dev-social-pill"
            >
              🏮 Portfolio
            </a>
            <a
              href={devInfo.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="dev-social-pill"
            >
              🐙 GitHub
            </a>
            <a
              href={devInfo.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="dev-social-pill"
            >
              📘 Facebook
            </a>
            <a href={`mailto:${devInfo.email}`} className="dev-social-pill">
              ✉️ Email
            </a>
          </div>

          {editingDev && (
            <form className="dev-edit-form" onSubmit={handleSaveDev}>
              <input
                type="text"
                value={draftDev.name}
                onChange={(e) =>
                  setDraftDev((d) => ({ ...d, name: e.target.value }))
                }
                placeholder="Tên Web Developer (Dạ Diệp)"
              />
              <input
                type="url"
                value={draftDev.portfolioUrl}
                onChange={(e) =>
                  setDraftDev((d) => ({ ...d, portfolioUrl: e.target.value }))
                }
                placeholder="Link GitHub / Portfolio (https://...)"
              />
              <input
                type="url"
                value={draftDev.facebookUrl}
                onChange={(e) =>
                  setDraftDev((d) => ({ ...d, facebookUrl: e.target.value }))
                }
                placeholder="Link Facebook / Tiểu Hồng Thư (https://...)"
              />
              <button type="submit" className="btn-small">
                ✓ {t?.saveDevBtn || "Lưu Ấn Ký"}
              </button>
            </form>
          )}
        </div>

        {/* Cột 4: La Bàn Điều Hướng & Linh Khí Công Nghệ */}
        <div className="footer-col">
          <h4 className="footer-col-title">{t?.quickLinksTitle}</h4>
          <div className="footer-quick-links">
            <button type="button" onClick={() => onSelectTab?.("feed")}>
              🏮 {t?.navFeed}
            </button>
            <button type="button" onClick={() => onSelectTab?.("map")}>
              🗺️ {t?.navMap}
            </button>
            <button type="button" onClick={() => onSelectTab?.("market")}>
              🧧 {t?.navMarket}
            </button>
            <button type="button" onClick={() => onOpenCommandPalette?.()}>
              ⌘K {t?.cmdBtnLabel}
            </button>
          </div>

          <h4 className="footer-col-title" style={{ marginTop: "14px" }}>
            {t?.techStackTitle}
          </h4>
          <div className="tech-pills">
            <span>夜葉 Guochao UI</span>
            <span>React 19</span>
            <span>Mapbox GL JS</span>
            <span>弹幕 Engine</span>
            <span>VI • 中文 • EN</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <p>
          © 2026 Dạ Diệp Các (夜葉閣 • Letters Social 4.1) • Crafted by{" "}
          <a href={devInfo.githubUrl} target="_blank" rel="noreferrer">
            {devInfo.name}
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
