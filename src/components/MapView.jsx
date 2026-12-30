import { useEffect, useRef, useState } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import { CLASSMATE_RADAR_BEACONS, HCM_LANDMARKS } from "../data/posts";

const HCM = [106.7009, 10.7769]; // [longitude, latitude] - Trung tâm TP.HCM
const RUNTIME_TOKEN_KEY = "letters-social-mapbox-token";

const BOUNDS = {
  minLng: 106.615,
  maxLng: 106.745,
  minLat: 10.742,
  maxLat: 10.812,
};

function isUsableToken(raw) {
  if (!raw || typeof raw !== "string") return false;
  const trimmed = raw.trim();
  return (
    trimmed.startsWith("pk.") &&
    trimmed !== "pk.DAN_TOKEN_PUBLIC_CUA_BAN" &&
    trimmed !== "pk.YOUR_PUBLIC_TOKEN" &&
    trimmed.length > 20
  );
}

function projectToPercent(lng, lat) {
  const x = ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100;
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100;
  return {
    x: Math.min(93, Math.max(7, x)),
    y: Math.min(90, Math.max(10, y)),
  };
}

function MapView({
  onLocationChange,
  selectedLocation = null,
  focusLocation = null,
  postsWithLocation = [],
  compact = false,
  t,
  colorMode = "light",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialLocRef = useRef(selectedLocation);

  const envToken = import.meta.env.VITE_MAPBOX_TOKEN;
  const [runtimeToken, setRuntimeToken] = useState(
    () => localStorage.getItem(RUNTIME_TOKEN_KEY) || ""
  );
  const [tokenDraft, setTokenDraft] = useState("");
  const [mapboxError, setMapboxError] = useState("");

  const [demoMarker, setDemoMarker] = useState({
    lng: HCM[0],
    lat: HCM[1],
    label: "Trung tâm TP.HCM",
    _ts: 0,
  });
  const [demoQuery, setDemoQuery] = useState("");
  const [demoZoom, setDemoZoom] = useState(1);

  const activeToken = isUsableToken(envToken)
    ? envToken.trim()
    : isUsableToken(runtimeToken)
    ? runtimeToken.trim()
    : "";

  const useRealMapbox = Boolean(activeToken) && !mapboxError;

  useEffect(() => {
    callbackRef.current = onLocationChange;
    initialLocRef.current = selectedLocation;
  }, [onLocationChange, selectedLocation]);

  // Khởi tạo và dọn dẹp Mapbox GL JS + Marker (+ MapboxGeocoder ở bản đầy đủ) đúng chuẩn Buổi 9
  useEffect(() => {
    if (!useRealMapbox || !containerRef.current) return;

    const initLoc = initialLocRef.current;
    const initialCenter = initLoc
      ? [initLoc.lng, initLoc.lat]
      : HCM;

    const map = new mapboxgl.Map({
      accessToken: activeToken,
      container: containerRef.current,
      style:
        compact || colorMode === "dark"
          ? "mapbox://styles/mapbox/navigation-night-v1"
          : "mapbox://styles/mapbox/streets-v12",
      center: initialCenter,
      zoom: compact ? 11.2 : 12,
      attributionControl: !compact,
    });
    mapRef.current = map;

    if (!compact) {
      map.addControl(new mapboxgl.NavigationControl(), "top-right");
    }

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(initialCenter)
      .addTo(map);
    markerRef.current = marker;

    if (!compact) {
      // Bài 4 Buổi 9: Đặt MapboxGeocoder SAU khi biến marker đã được tạo
      const geocoder = new MapboxGeocoder({
        accessToken: activeToken,
        mapboxgl,
        marker: false,
        placeholder: t?.searchPlacePlaceholder || "Tìm địa điểm...",
      });
      map.addControl(geocoder, "top-left");

      geocoder.on("result", (event) => {
        const [lng, lat] = event.result.center;
        const placeName = event.result.text || event.result.place_name || "";
        marker.setLngLat([lng, lat]);
        callbackRef.current?.({ lng, lat, label: placeName, _ts: Date.now() });
      });
    }

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, label: "", _ts: Date.now() });
    }

    function handleMapError(err) {
      if (err?.error?.status === 401 || err?.error?.status === 403) {
        setMapboxError("Token Mapbox không hợp lệ hoặc đã hết hạn (401).");
      }
    }

    map.on("click", selectPoint);
    map.on("error", handleMapError);

    return () => {
      map.off("click", selectPoint);
      map.off("error", handleMapError);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [activeToken, useRealMapbox, colorMode, compact, t?.searchPlacePlaceholder]);

  // Đồng bộ Mapbox instance khi tọa độ thay đổi từ bản đồ còn lại hoặc nút "Xem trên bản đồ"
  const externalSyncTarget = focusLocation || selectedLocation;
  useEffect(() => {
    if (!externalSyncTarget) return;
    const { lng, lat } = externalSyncTarget;
    if (typeof lng !== "number" || typeof lat !== "number") return;

    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat([lng, lat]);
      mapRef.current.flyTo({
        center: [lng, lat],
        zoom: compact ? 12.2 : 14,
        essential: true,
      });
    }
  }, [externalSyncTarget, compact]);

  // Tính toán vị trí Marker hiển thị đồng bộ 2 chiều mà không cần setState trong useEffect
  const candidates = [demoMarker, selectedLocation, focusLocation].filter(
    (item) => item && typeof item.lng === "number" && typeof item.lat === "number"
  );
  const effectiveDemoMarker = candidates.reduce((best, cur) =>
    (cur._ts || 1) >= (best._ts || 0) ? cur : best
  , demoMarker);

  function handleSelectLandmark(item) {
    const loc = {
      lng: item.lng,
      lat: item.lat,
      label: item.name,
      _ts: Date.now(),
    };
    setDemoMarker(loc);
    callbackRef.current?.(loc);

    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat([item.lng, item.lat]);
      mapRef.current.flyTo({
        center: [item.lng, item.lat],
        zoom: compact ? 12.8 : 14.5,
        essential: true,
      });
    }
  }

  function handleResetCenter() {
    const centerLoc = {
      lng: HCM[0],
      lat: HCM[1],
      label: "Trung tâm TP.HCM",
      _ts: Date.now(),
    };
    setDemoMarker(centerLoc);
    setDemoZoom(1);
    callbackRef.current?.(centerLoc);

    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat(HCM);
      mapRef.current.flyTo({
        center: HCM,
        zoom: compact ? 11.2 : 12,
        essential: true,
      });
    }
  }

  function handleDemoCanvasClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    const lng = BOUNDS.minLng + relX * (BOUNDS.maxLng - BOUNDS.minLng);
    const lat = BOUNDS.maxLat - relY * (BOUNDS.maxLat - BOUNDS.minLat);

    const nearby = HCM_LANDMARKS.find(
      (lm) => Math.hypot(lm.lng - lng, lm.lat - lat) < 0.007
    );
    const nextLoc = {
      lng,
      lat,
      label: nearby ? nearby.name : "",
      _ts: Date.now(),
    };
    setDemoMarker(nextLoc);
    callbackRef.current?.(nextLoc);
  }

  function handleApplyToken(e) {
    e.preventDefault();
    const clean = tokenDraft.trim();
    if (!isUsableToken(clean)) {
      setMapboxError("Vui lòng nhập Public Token hợp lệ bắt đầu bằng pk.");
      return;
    }
    setMapboxError("");
    localStorage.setItem(RUNTIME_TOKEN_KEY, clean);
    setRuntimeToken(clean);
    setTokenDraft("");
  }

  function handleClearRuntimeToken() {
    localStorage.removeItem(RUNTIME_TOKEN_KEY);
    setRuntimeToken("");
    setMapboxError("");
  }

  const matchedLandmarks = demoQuery.trim()
    ? HCM_LANDMARKS.filter(
        (lm) =>
          lm.name.toLowerCase().includes(demoQuery.trim().toLowerCase()) ||
          lm.district.toLowerCase().includes(demoQuery.trim().toLowerCase())
      )
    : [];

  const markerPos = projectToPercent(
    effectiveDemoMarker.lng,
    effectiveDemoMarker.lat
  );

  /* ========================================================================
     CHẾ ĐỘ HÌNH CHỮ NHẬT NHỎ GỌN TRONG FOOTER (YÊU CẦU BẮT BUỘC CỦA THẦY)
     ======================================================================== */
  if (compact) {
    return (
      <div className="footer-rect-map-viewport" aria-label="Bản đồ mini hình chữ nhật ở Footer">
        {useRealMapbox ? (
          <div ref={containerRef} className="footer-rect-mapbox-canvas" />
        ) : (
          <div
            className="footer-rect-vector-canvas"
            onClick={handleDemoCanvasClick}
            title="Click vào bản đồ hình chữ nhật để chọn tọa độ"
          >
            <svg
              viewBox="0 0 320 165"
              className="footer-rect-svg"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="footerMapGrid"
                  width="28"
                  height="28"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 28 0 L 0 0 0 28"
                    fill="none"
                    stroke="#94a3b8"
                    strokeOpacity="0.14"
                    strokeWidth="0.8"
                  />
                </pattern>
              </defs>
              <rect width="320" height="165" fill="url(#footerMapGrid)" />
              <ellipse cx="195" cy="86" rx="26" ry="15" fill="rgba(16, 185, 129, 0.16)" />
              <ellipse cx="66" cy="76" rx="22" ry="13" fill="rgba(16, 185, 129, 0.15)" />
              {/* Sông Sài Gòn */}
              <path
                d="M 244 -6 C 258 28, 276 46, 258 76 C 242 102, 224 114, 236 144 C 242 158, 255 164, 268 170"
                fill="none"
                stroke="rgba(56, 189, 248, 0.45)"
                strokeWidth="11"
                strokeLinecap="round"
              />
              {/* Đại lộ chính */}
              <path d="M 12 94 L 306 74" stroke="rgba(245, 158, 11, 0.48)" strokeWidth="2.5" />
              <path d="M 52 16 L 236 152" stroke="rgba(245, 158, 11, 0.4)" strokeWidth="2.2" />
              <path d="M 132 8 L 196 158" stroke="rgba(148, 163, 184, 0.36)" strokeWidth="1.6" />
              <path d="M 38 134 L 222 42" stroke="rgba(148, 163, 184, 0.34)" strokeWidth="1.5" />
            </svg>

            {/* Điểm ITC & Bến Thành mini */}
            {HCM_LANDMARKS.slice(0, 3).map((lm) => {
              const pos = projectToPercent(lm.lng, lm.lat);
              return (
                <button
                  key={lm.id}
                  type="button"
                  className="footer-mini-poi"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectLandmark(lm);
                  }}
                  title={lm.name}
                />
              );
            })}

            {/* Marker đỏ #e63946 chuẩn Mapbox */}
            <div
              className="mapbox-red-marker compact-marker"
              style={{ left: `${markerPos.x}%`, top: `${markerPos.y}%` }}
            >
              <div className="marker-pulse" />
              <svg width="20" height="27" viewBox="0 0 30 40" fill="none">
                <path
                  d="M15 0C6.716 0 0 6.716 0 15c0 10.65 13.35 23.75 13.92 24.3a1.55 1.55 0 0 0 2.16 0C16.65 38.75 30 25.65 30 15c0-8.284-6.716-15-15-15Z"
                  fill="#e63946"
                />
                <circle cx="15" cy="14.5" r="5.5" fill="#ffffff" />
              </svg>
            </div>

            <span className="footer-map-live-tag">TP.HCM • LIVE</span>
          </div>
        )}
      </div>
    );
  }

  /* ========================================================================
     CHẾ ĐỘ BẢN ĐỒ CỘNG ĐỒNG & RADAR ĐẦY ĐỦ Ở BẢNG TIN CHÍNH
     ======================================================================== */
  return (
    <div className="mapview-shell">
      {/* Thanh địa danh gợi ý + Radar bạn học đang trực tuyến */}
      <div className="map-landmarks-bar">
        <span className="landmarks-label">
          {t?.quickLandmarks || "Địa điểm gợi ý:"}
        </span>
        <div className="landmarks-scroll">
          {HCM_LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              type="button"
              className="landmark-chip"
              onClick={() => handleSelectLandmark(lm)}
            >
              {lm.tag.split(" ")[0]} {lm.name}
            </button>
          ))}
          <button
            type="button"
            className="landmark-chip landmark-reset"
            onClick={handleResetCenter}
          >
            🎯 {t?.flyToCenter || "Trung tâm TP.HCM"}
          </button>
        </div>
      </div>

      {/* Thanh Radar Bạn học trực tuyến quanh TP.HCM */}
      <div className="map-radar-strip">
        <span className="radar-strip-title">
          {t?.radarActiveLabel || "🟢 Radar bạn học:"}
        </span>
        {CLASSMATE_RADAR_BEACONS.map((rb) => (
          <button
            key={rb.id}
            type="button"
            className="radar-friend-pill"
            onClick={() =>
              handleSelectLandmark({
                lng: rb.lng,
                lat: rb.lat,
                name: `${rb.name} (${rb.status})`,
              })
            }
          >
            <span className="radar-dot" style={{ background: rb.color }} />
            <strong>{rb.name}</strong>
            <small>{rb.status}</small>
          </button>
        ))}
      </div>

      {useRealMapbox ? (
        <div className="mapbox-live-wrap">
          <div
            ref={containerRef}
            className="map-container"
            aria-label="Bản đồ chọn vị trí"
          />
          {runtimeToken && !isUsableToken(envToken) && (
            <div className="token-active-bar">
              <span>✅ Mapbox GL JS WebGL đang chạy bằng Public Token</span>
              <button
                type="button"
                className="btn-tiny-ghost"
                onClick={handleClearRuntimeToken}
              >
                {t?.clearTokenBtn || "Xóa token"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Thông báo rõ ràng có role="alert" đúng chuẩn Bảng tự kiểm tra Mục 8 Buổi 9 */}
          <div className="mapbox-token-alert" role="alert">
            <div className="token-alert-header">
              <strong>
                ⚠️{" "}
                {mapboxError ||
                  t?.missingTokenAlert ||
                  "Chưa cấu hình VITE_MAPBOX_TOKEN."}
              </strong>
              <span className="token-badge-mode">
                HCMC Radar Vector Mode
              </span>
            </div>
            <p className="token-alert-desc">{t?.missingTokenDesc}</p>
            <form className="token-quick-form" onSubmit={handleApplyToken}>
              <input
                type="text"
                value={tokenDraft}
                onChange={(e) => setTokenDraft(e.target.value)}
                placeholder={t?.tokenInputPlaceholder || "pk.eyJ1..."}
                aria-label="Mapbox Public Access Token"
              />
              <button type="submit" className="btn-small">
                {t?.applyTokenBtn || "Kích hoạt Mapbox"}
              </button>
            </form>
          </div>

          <div
            className="interactive-fallback-map"
            aria-label="Bản đồ chọn vị trí"
          >
            <div
              className="fallback-geocoder"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="fallback-geocoder-input">
                <span>🔍</span>
                <input
                  type="search"
                  value={demoQuery}
                  onChange={(e) => setDemoQuery(e.target.value)}
                  placeholder={
                    t?.searchPlacePlaceholder || "Tìm địa điểm..."
                  }
                />
              </div>
              {matchedLandmarks.length > 0 && (
                <ul className="fallback-geocoder-results">
                  {matchedLandmarks.map((lm) => (
                    <li key={lm.id}>
                      <button
                        type="button"
                        onClick={() => {
                          handleSelectLandmark(lm);
                          setDemoQuery(lm.name);
                        }}
                      >
                        <strong>{lm.name}</strong>
                        <small>
                          {lm.district} • [{lm.lng.toFixed(4)},{" "}
                          {lm.lat.toFixed(4)}]
                        </small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              className="fallback-nav-controls"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                title="Zoom in"
                onClick={() =>
                  setDemoZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))
                }
              >
                +
              </button>
              <button
                type="button"
                title="Zoom out"
                onClick={() =>
                  setDemoZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))
                }
              >
                −
              </button>
              <button type="button" title="Reset" onClick={handleResetCenter}>
                🧭
              </button>
            </div>

            <div
              className="fallback-canvas"
              onClick={handleDemoCanvasClick}
              style={{ transform: `scale(${demoZoom})` }}
            >
              <svg
                viewBox="0 0 800 420"
                className="fallback-svg-roads"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="mapGrid"
                    width="60"
                    height="60"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 60 0 L 0 0 0 60"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.09"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="420" fill="url(#mapGrid)" />

                <ellipse cx="495" cy="215" rx="55" ry="34" className="svg-park" />
                <ellipse cx="165" cy="195" rx="48" ry="30" className="svg-park" />
                <ellipse cx="645" cy="135" rx="42" ry="28" className="svg-park" />

                <path
                  d="M 610 -10 C 640 70, 695 110, 650 185 C 610 250, 560 280, 585 355 C 600 395, 640 415, 670 430"
                  fill="none"
                  className="svg-river"
                  strokeWidth="26"
                  strokeLinecap="round"
                />
                <path
                  d="M 210 120 Q 380 145, 490 190 T 625 215"
                  fill="none"
                  className="svg-canal"
                  strokeWidth="9"
                />
                <path
                  d="M 120 330 Q 340 315, 575 295"
                  fill="none"
                  className="svg-canal"
                  strokeWidth="10"
                />

                <path d="M 40 230 L 760 190" className="svg-highway" strokeWidth="6" />
                <path d="M 140 50 L 580 380" className="svg-highway" strokeWidth="5" />
                <path d="M 330 20 L 490 400" className="svg-road" strokeWidth="3.5" />
                <path d="M 90 145 L 690 275" className="svg-road" strokeWidth="3.5" />
                <path d="M 450 40 L 660 290" className="svg-road" strokeWidth="3" />
                <path d="M 160 370 L 540 110" className="svg-road" strokeWidth="3" />
              </svg>

              <span className="map-district-tag" style={{ left: "14%", top: "45%" }}>
                QUẬN TÂN PHÚ
              </span>
              <span className="map-district-tag" style={{ left: "42%", top: "30%" }}>
                QUẬN 3
              </span>
              <span className="map-district-tag" style={{ left: "60%", top: "54%" }}>
                QUẬN 1 • TRUNG TÂM
              </span>
              <span className="map-district-tag" style={{ left: "78%", top: "24%" }}>
                BÌNH THẠNH
              </span>
              <span className="map-district-tag" style={{ left: "83%", top: "64%" }}>
                THỦ THIÊM
              </span>

              {HCM_LANDMARKS.map((lm) => {
                const pos = projectToPercent(lm.lng, lm.lat);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    className="map-poi-pin"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectLandmark(lm);
                    }}
                    title={`${lm.name} (${lm.district})`}
                  >
                    <span className="poi-dot" />
                    <span className="poi-name">{lm.name}</span>
                  </button>
                );
              })}

              {/* Radar Beacon của bạn học trực tuyến trên bản đồ */}
              {CLASSMATE_RADAR_BEACONS.map((rb) => {
                const pos = projectToPercent(rb.lng, rb.lat);
                return (
                  <button
                    key={rb.id}
                    type="button"
                    className="map-radar-beacon"
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      "--beacon-color": rb.color,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectLandmark({
                        lng: rb.lng,
                        lat: rb.lat,
                        name: `${rb.name} • ${rb.status}`,
                      });
                    }}
                    title={`${rb.name}: ${rb.status}`}
                  >
                    <span className="beacon-ring" />
                    <span className="beacon-avatar">
                      {rb.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")}
                    </span>
                  </button>
                );
              })}

              {postsWithLocation.slice(0, 6).map((p) => {
                const pos = projectToPercent(p.location.lng, p.location.lat);
                return (
                  <div
                    key={p.id}
                    className="map-post-bubble"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    title={`${p.author}: ${p.location.label || "Check-in"}`}
                  >
                    💬
                  </div>
                );
              })}

              <div
                className="mapbox-red-marker"
                style={{ left: `${markerPos.x}%`, top: `${markerPos.y}%` }}
              >
                <div className="marker-pulse" />
                <svg width="30" height="40" viewBox="0 0 30 40" fill="none">
                  <path
                    d="M15 0C6.716 0 0 6.716 0 15c0 10.65 13.35 23.75 13.92 24.3a1.55 1.55 0 0 0 2.16 0C16.65 38.75 30 25.65 30 15c0-8.284-6.716-15-15-15Z"
                    fill="#e63946"
                  />
                  <circle cx="15" cy="14.5" r="5.5" fill="#ffffff" />
                </svg>
                {effectiveDemoMarker.label && (
                  <span className="marker-tooltip">
                    {effectiveDemoMarker.label}
                  </span>
                )}
              </div>
            </div>

            <div className="fallback-map-attrib">
              <span>
                TP. Hồ Chí Minh • [lng: {effectiveDemoMarker.lng.toFixed(4)},
                lat: {effectiveDemoMarker.lat.toFixed(4)}]
              </span>
              <span>Mapbox GL JS + Radar Ready • Marker #e63946</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default MapView;
