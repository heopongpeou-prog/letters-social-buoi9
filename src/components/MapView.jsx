import { useEffect, useRef, useState } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import { HCM_LANDMARKS } from "../data/posts";

const HCM = [106.7009, 10.7769]; // [longitude, latitude] - Quận 1, TP.HCM
const RUNTIME_TOKEN_KEY = "letters-social-mapbox-token";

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

function buildGoogleMapEmbedUrl(marker, zoom = 15) {
  // Ưu tiên tọa độ chính xác để tránh Google Maps hiểu nhầm chữ "Trung tâm TP.HCM" sang khu "Trung Tâm" ở Bình Tân
  const q =
    marker?.searchAddress?.trim() ||
    `${marker.lat},${marker.lng}`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
}

function MapView({
  onLocationChange,
  selectedLocation = null,
  focusLocation = null,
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
  const [showTokenBox, setShowTokenBox] = useState(false);
  const [mapboxError, setMapboxError] = useState("");

  const [demoMarker, setDemoMarker] = useState({
    lng: HCM[0],
    lat: HCM[1],
    label: "Quận 1, TP.HCM",
    searchAddress: "",
    _ts: 0,
  });
  const [searchText, setSearchText] = useState("");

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

  // Khởi tạo và dọn dẹp Mapbox GL JS + Marker (+ MapboxGeocoder ở bản đầy đủ)
  useEffect(() => {
    if (!useRealMapbox || !containerRef.current) return;

    const initLoc = initialLocRef.current;
    const initialCenter = initLoc ? [initLoc.lng, initLoc.lat] : HCM;

    const map = new mapboxgl.Map({
      accessToken: activeToken,
      container: containerRef.current,
      style:
        compact || colorMode === "dark"
          ? "mapbox://styles/mapbox/navigation-night-v1"
          : "mapbox://styles/mapbox/streets-v12",
      center: initialCenter,
      zoom: compact ? 13 : 14,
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

  // Đồng bộ Mapbox instance khi tọa độ thay đổi
  const externalSyncTarget = focusLocation || selectedLocation;
  useEffect(() => {
    if (!externalSyncTarget) return;
    const { lng, lat } = externalSyncTarget;
    if (typeof lng !== "number" || typeof lat !== "number") return;

    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat([lng, lat]);
      mapRef.current.flyTo({
        center: [lng, lat],
        zoom: compact ? 13.5 : 15,
        essential: true,
      });
    }
  }, [externalSyncTarget, compact]);

  // Đồng bộ 2 chiều giữa Footer map và Main map
  const candidates = [demoMarker, selectedLocation, focusLocation].filter(
    (item) => item && typeof item.lng === "number" && typeof item.lat === "number"
  );
  const effectiveMarker = candidates.reduce(
    (best, cur) => ((cur._ts || 1) >= (best._ts || 0) ? cur : best),
    demoMarker
  );

  function handleSelectLandmark(item) {
    const loc = {
      lng: item.lng,
      lat: item.lat,
      label: item.name,
      searchAddress: "",
      _ts: Date.now(),
    };
    setDemoMarker(loc);
    callbackRef.current?.(loc);

    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat([item.lng, item.lat]);
      mapRef.current.flyTo({
        center: [item.lng, item.lat],
        zoom: compact ? 13.5 : 15.5,
        essential: true,
      });
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) return;

    const match = HCM_LANDMARKS.find((lm) =>
      lm.name.toLowerCase().includes(q.toLowerCase())
    );
    if (match) {
      handleSelectLandmark(match);
      return;
    }

    const nextLoc = {
      lng: effectiveMarker.lng,
      lat: effectiveMarker.lat,
      label: q,
      searchAddress: q,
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
    setShowTokenBox(false);
  }

  function handleClearRuntimeToken() {
    localStorage.removeItem(RUNTIME_TOKEN_KEY);
    setRuntimeToken("");
    setMapboxError("");
  }

  /* ========================================================================
     MAP COMPACT (FOOTER) — Google Maps thật
     ======================================================================== */
  if (compact) {
    return (
      <div className="footer-rect-map-viewport" aria-label="Map">
        {useRealMapbox ? (
          <div ref={containerRef} className="footer-rect-mapbox-canvas" />
        ) : (
          <iframe
            title="Map"
            src={buildGoogleMapEmbedUrl(effectiveMarker, 15)}
            className="footer-google-map-iframe"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
      </div>
    );
  }

  /* ========================================================================
     MAP CHÍNH (EXPANDED) — Mapbox GL JS nếu có token, ngược lại dùng Google Maps thật
     ======================================================================== */
  return (
    <div className="mapview-shell">
      <div className="map-landmarks-bar">
        <div className="landmarks-scroll">
          {HCM_LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              type="button"
              className="landmark-chip"
              onClick={() => handleSelectLandmark(lm)}
            >
              {lm.name}
            </button>
          ))}
        </div>
      </div>

      {useRealMapbox ? (
        <div className="mapbox-live-wrap">
          <div
            ref={containerRef}
            className="map-container"
            aria-label="Map"
          />
          {runtimeToken && !isUsableToken(envToken) && (
            <div className="token-active-bar">
              <span>Mapbox GL JS</span>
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
          <form className="gmap-search-bar" onSubmit={handleSearchSubmit}>
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm địa chỉ trên Google Maps (vd: 12 Trịnh Đình Thảo, Chợ Bến Thành...)"
              aria-label="Tìm địa chỉ trên Google Maps"
            />
            <button type="submit" className="btn-small">
              Tìm
            </button>
            <button
              type="button"
              className="btn-secondary btn-small"
              onClick={() => setShowTokenBox((v) => !v)}
              title="Dùng Mapbox Token"
            >
              Mapbox
            </button>
          </form>

          {showTokenBox && (
            <form className="token-quick-form" onSubmit={handleApplyToken}>
              <input
                type="text"
                value={tokenDraft}
                onChange={(e) => setTokenDraft(e.target.value)}
                placeholder="Dán Mapbox Public Token (pk.eyJ1...)"
                aria-label="Mapbox Public Access Token"
              />
              <button type="submit" className="btn-small">
                Áp dụng
              </button>
            </form>
          )}

          {mapboxError && (
            <p className="auth-error" role="alert">
              {mapboxError}
            </p>
          )}

          <div className="gmap-main-frame">
            <iframe
              title="Google Map"
              src={buildGoogleMapEmbedUrl(effectiveMarker, 16)}
              className="footer-google-map-iframe"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </>
      )}
    </div>
  );
}

export default MapView;
