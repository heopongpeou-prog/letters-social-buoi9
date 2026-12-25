import { useState } from "react";
import { users } from "../data/posts";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const user = users.find(
      (u) => u.username === username.trim().toLowerCase() && u.password === password
    );
    if (!user) {
      setError("Tên đăng nhập hoặc mật khẩu không đúng.");
      return;
    }
    onLogin(user.id);
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <div className="brand-logo login-logo">✉️</div>
        <h1>Letters Social Mini</h1>
        <p className="login-sub">Đăng nhập để tham gia bảng tin lớp</p>

        <div className="form-group">
          <label htmlFor="username">Tên đăng nhập</label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            placeholder="vd: minhanh"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(""); }}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
          />
        </div>
        {error && <small className="error-text">{error}</small>}
        <button type="submit" disabled={!username.trim() || !password}>Đăng nhập</button>

        <p className="login-hint">
          Tài khoản demo: <code>minhanh</code> / <code>123456</code>
        </p>
      </form>
    </div>
  );
}

export default Login;