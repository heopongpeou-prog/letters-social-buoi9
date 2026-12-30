import { useState } from "react";
import { SEASON_META } from "../data/i18n";
import { users } from "../data/posts";
import BrandLogo from "./BrandLogo";

const LANG_FLAGS = {
  vi: "🇻🇳 VI",
  zh: "🇨🇳 中文",
  en: "🇬🇧 EN",
};

function Login({
  onLogin,
  effectiveSeason = "winter",
  effectiveColorMode = "light",
  onCycleTheme,
  lang = "vi",
  onCycleLang,
}) {
  const [username, setUsername] = useState("dadiep");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");

  const seasonInfo = SEASON_META[effectiveSeason] || SEASON_META.winter;
  const seasonLabel = seasonInfo[lang] || seasonInfo.vi;

  function handleSubmit(e) {
    e.preventDefault();
    const user = users.find(
      (u) =>
        u.username === username.trim().toLowerCase() && u.password === password
    );
    if (!user) {
      setError(
        lang === "zh"
          ? "账号或口令有误，请重试。"
          : lang === "en"
          ? "Invalid username or password."
          : "Tên đăng nhập hoặc mật khẩu không đúng."
      );
      return;
    }
    onLogin(user.id);
  }

  return (
    <div className="login-page">
      <div className="login-top-controls">
        <span className="control-pill">
          {seasonInfo.icon} 【{seasonInfo.seal}】 {seasonLabel.name}
        </span>
        <button type="button" className="control-pill" onClick={onCycleTheme}>
          {effectiveColorMode === "light" ? "☀️ Light" : "🌙 Dark"}
        </button>
        <button type="button" className="control-pill" onClick={onCycleLang}>
          {LANG_FLAGS[lang] || "🇻🇳 VI"}
        </button>
      </div>

      <form
        className="login-card morph-reveal"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="login-crest-center">
          <BrandLogo size={64} />
        </div>
        <h1>
          Dạ Diệp Các <span className="hanzi-accent">夜葉閣</span>
        </h1>
        <p className="login-sub">
          {lang === "zh"
            ? "新国潮创作者社交 • Mapbox 实时地图 • 商业中心 4.1"
            : lang === "en"
            ? "Neo-Oriental Social Network • Mapbox Radar & Commerce 4.1"
            : "Mạng xã hội Quốc Triều • Mapbox Radar & Thương Các 4.1"}
        </p>

        <div className="form-group">
          <label htmlFor="username">
            {lang === "zh"
              ? "阁主名号 (账号)"
              : lang === "en"
              ? "Username"
              : "Danh hiệu đăng nhập"}
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            placeholder="vd: dadiep"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">
            {lang === "zh"
              ? "通行口令 (密码)"
              : lang === "en"
              ? "Password"
              : "Mật khẩu thông hành"}
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
          />
        </div>
        {error && <small className="error-text">{error}</small>}
        <button type="submit" disabled={!username.trim() || !password}>
          {lang === "zh"
            ? "🏮 步入夜葉閣"
            : lang === "en"
            ? "🏮 Enter Da Diep Cac"
            : "🏮 Bước vào Dạ Diệp Các"}
        </button>

        <div className="demo-accounts-box">
          <small>
            {lang === "zh"
              ? "一键体验账号（密码 123456）："
              : lang === "en"
              ? "Quick accounts (password 123456):"
              : "Chọn nhanh danh hiệu (mật khẩu 123456):"}
          </small>
          <div className="demo-chips">
            {users.slice(0, 5).map((u) => (
              <button
                key={u.id}
                type="button"
                className={
                  username === u.username ? "demo-chip active" : "demo-chip"
                }
                onClick={() => {
                  setUsername(u.username);
                  setPassword(u.password);
                  setError("");
                }}
              >
                {u.username === "dadiep" ? "🍃 dadiep" : u.username}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}

export default Login;
