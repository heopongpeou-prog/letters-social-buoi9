// Logo Độc Quyền "Dạ Diệp Ấn" (夜葉閣) — Trăng Lưỡi Liềm, Lá Ngọc Phát Sáng & Triện Đỏ Chu Sa

function BrandLogo({ size = 44, showSeal = true, className = "" }) {
  return (
    <span
      className={`dadiep-logo-wrap ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="dadiep-logo-svg"
      >
        <defs>
          <linearGradient id="ddBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0b132b" />
            <stop offset="52%" stopColor="#1d2d50" />
            <stop offset="100%" stopColor="#134e4a" />
          </linearGradient>
          <linearGradient id="ddGoldRim" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#34d399" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="ddLeaf" x1="18" y1="14" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="48%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <linearGradient id="ddMoon" x1="12" y1="12" x2="40" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
        </defs>

        {/* Nền ngọc huyền mặc bo góc Quốc Triều (Guochao Squircle) */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="17"
          fill="url(#ddBg)"
          stroke="url(#ddGoldRim)"
          strokeWidth="2.2"
        />

        {/* Vòng hào quang cổ phong mảnh bên trong */}
        <circle
          cx="31"
          cy="31"
          r="22"
          stroke="#fef3c7"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Trăng lưỡi liềm Dạ (夜) */}
        <path
          d="M35.5 12.5C23.8 13.2 15 22.8 15.6 34.5C16.2 45.4 25.1 53.8 36.2 53.5C28.4 50.4 23.2 42.6 23.6 33.6C24 23.9 29.2 16.4 35.5 12.5Z"
          fill="url(#ddMoon)"
          fillOpacity="0.92"
        />

        {/* Chiếc lá Diệp (葉) uốn lượn xuyên qua ánh trăng */}
        <path
          d="M49.5 15.5C36.5 16.2 26.8 23.8 24.5 36.8C23.9 40.2 24.4 43.2 25.4 45.5C36.8 44.2 46.5 35.6 49.5 15.5Z"
          fill="url(#ddLeaf)"
        />
        {/* Gân lá ánh kim */}
        <path
          d="M22.5 47.5C28.5 38.5 36.8 28.5 47.8 17.5"
          stroke="#fef3c7"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32.5 34.2L39.5 33.4M36.8 28.4L42.8 27.6"
          stroke="#fef3c7"
          strokeOpacity="0.82"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Đom đóm sao đêm */}
        <circle cx="44" cy="13" r="1.6" fill="#fde68a" />
        <circle cx="17" cy="19" r="1.2" fill="#6ee7b7" />

        {/* Con dấu Triện Đỏ Chu Sa [夜] (Ấn ký Dạ Diệp) */}
        {showSeal && (
          <g transform="translate(41, 41)">
            <rect
              x="0"
              y="0"
              width="17"
              height="17"
              rx="4.5"
              fill="#e11d48"
              stroke="#fde68a"
              strokeWidth="1.2"
            />
            <text
              x="8.5"
              y="12.3"
              textAnchor="middle"
              fill="#fffbeb"
              fontSize="10.5"
              fontWeight="900"
              fontFamily="'Noto Serif SC', 'SimSun', serif"
            >
              夜
            </text>
          </g>
        )}
      </svg>
    </span>
  );
}

export default BrandLogo;
