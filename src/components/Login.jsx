import { useEffect, useState } from "react";
import { SEASON_META } from "../data/i18n";
import BrandLogo from "./BrandLogo";
import {
  generateCode,
  hashPassword,
  verifyLogin,
} from "../services/authService";
import {
  isEmailConfigured,
  sendVerificationEmail,
} from "../services/emailService";

const LANG_LABELS = { vi: "VI", zh: "中文", en: "EN" };
const CODE_TTL_MS = 5 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

function Login({
  allUsers,
  onLogin,
  onRegister,
  emailConfig,
  effectiveSeason = "winter",
  effectiveColorMode = "light",
  onCycleTheme,
  lang = "vi",
  onCycleLang,
  t,
}) {
  const [mode, setMode] = useState("login");

  // Đăng nhập
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);

  // Đăng ký
  const [step, setStep] = useState("form");
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(null); // { code, expiresAt, email }
  const [codeInput, setCodeInput] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [demoCode, setDemoCode] = useState("");
  const [regError, setRegError] = useState("");

  const seasonInfo = SEASON_META[effectiveSeason] || SEASON_META.winter;
  const seasonLabel = seasonInfo[lang] || seasonInfo.vi;
  const emailReady = isEmailConfigured(emailConfig);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function handleLogin(e) {
    e.preventDefault();
    setBusy(true);
    setLoginError("");
    try {
      const user = await verifyLogin(allUsers, identifier, password);
      if (!user) {
        setLoginError(t.loginError);
        return;
      }
      onLogin(user.id);
    } finally {
      setBusy(false);
    }
  }

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
  }

  function validate() {
    const next = {};
    const username = form.username.trim().toLowerCase();
    const email = form.email.trim().toLowerCase();
    if (form.name.trim().length < 2) next.name = t.errName;
    if (!USERNAME_RE.test(username)) next.username = t.errUsername;
    else if (allUsers.some((u) => u.username?.toLowerCase() === username))
      next.username = t.errUsernameTaken;
    if (!EMAIL_RE.test(email)) next.email = t.errEmail;
    else if (allUsers.some((u) => u.email?.toLowerCase() === email))
      next.email = t.errEmailTaken;
    if (form.password.length < 6) next.password = t.errPassword;
    if (form.confirm !== form.password) next.confirm = t.errConfirm;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function sendCode() {
    const email = form.email.trim().toLowerCase();
    const code = generateCode();
    setRegError("");
    setBusy(true);
    try {
      if (emailReady) {
        await sendVerificationEmail({
          config: emailConfig,
          toEmail: email,
          toName: form.name.trim(),
          code,
        });
        setDemoCode("");
      } else {
        setDemoCode(code);
      }
      setPending({ code, email, expiresAt: Date.now() + CODE_TTL_MS });
      setCodeInput("");
      setCooldown(60);
      setStep("verify");
    } catch (err) {
      setRegError(`${t.emailSendFail} ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleSendCode(e) {
    e.preventDefault();
    if (!validate()) return;
    await sendCode();
  }

  async function handleVerify(e) {
    e.preventDefault();
    if (!pending) return;
    if (Date.now() > pending.expiresAt) {
      setRegError(t.codeExpired);
      return;
    }
    if (codeInput.trim() !== pending.code) {
      setRegError(t.codeWrong);
      return;
    }
    setBusy(true);
    try {
      const passwordHash = await hashPassword(form.password);
      onRegister({
        id: `acc-${Date.now()}`,
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: pending.email,
        passwordHash,
        role: "Thành viên mới",
        access: "member",
        verified: true,
        online: true,
        xp: 300,
        createdAt: Date.now(),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-top-controls">
        <span className="control-pill">
          {seasonInfo.icon} {seasonLabel.name}
        </span>
        <button type="button" className="control-pill" onClick={onCycleTheme}>
          {effectiveColorMode === "light" ? "☀️" : "🌙"}
        </button>
        <button type="button" className="control-pill" onClick={onCycleLang}>
          🌐 {LANG_LABELS[lang]}
        </button>
      </div>

      <div className="login-card morph-reveal">
        <div className="login-crest-center">
          <BrandLogo size={64} />
        </div>
        <h1>
          <span className="nitro-text">Dạ Diệp Các</span>{" "}
          <span className="hanzi-accent">夜葉閣</span>
        </h1>
        <p className="login-sub">{t.loginSub}</p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={mode === "login" ? "auth-tab active" : "auth-tab"}
            onClick={() => setMode("login")}
          >
            {t.loginTab}
          </button>
          <button
            type="button"
            className={mode === "register" ? "auth-tab active" : "auth-tab"}
            onClick={() => setMode("register")}
          >
            {t.registerTab}
          </button>
        </div>

        {mode === "login" && (
          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label htmlFor="identifier">{t.identifierLabel}</label>
              <input
                id="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setLoginError("");
                }}
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">{t.passwordLabel}</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLoginError("");
                }}
              />
            </div>
            {loginError && (
              <p className="auth-error" role="alert">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              className="btn-auth-primary"
              disabled={busy || !identifier.trim() || !password}
            >
              {t.loginBtn}
            </button>

            <div className="demo-accounts-box">
              <small>{t.demoAccounts}</small>
              <div className="demo-chips">
                {allUsers
                  .filter((u) => u.seed)
                  .slice(0, 4)
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      className={
                        identifier === u.username
                          ? "demo-chip active"
                          : "demo-chip"
                      }
                      onClick={() => {
                        setIdentifier(u.username);
                        setPassword(u.password);
                        setLoginError("");
                      }}
                    >
                      {u.access === "admin" ? `🛡️ ${u.username}` : u.username}
                    </button>
                  ))}
              </div>
            </div>
          </form>
        )}

        {mode === "register" && step === "form" && (
          <form className="auth-form" onSubmit={handleSendCode} noValidate>
            {[
              ["name", t.nameLabel, "text", "name"],
              ["username", t.usernameLabel, "text", "username"],
              ["email", t.emailLabel, "email", "email"],
              ["password", t.passwordLabel, "password", "new-password"],
              ["confirm", t.confirmLabel, "password", "new-password"],
            ].map(([key, label, type, auto]) => (
              <div className="form-group" key={key}>
                <label htmlFor={`reg-${key}`}>{label}</label>
                <input
                  id={`reg-${key}`}
                  type={type}
                  autoComplete={auto}
                  value={form[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  aria-invalid={Boolean(errors[key])}
                />
                {errors[key] && (
                  <small className="error-text">{errors[key]}</small>
                )}
              </div>
            ))}
            {!emailReady && (
              <p className="auth-note">ℹ️ {t.demoModeDesc}</p>
            )}
            {regError && (
              <p className="auth-error" role="alert">
                {regError}
              </p>
            )}
            <button type="submit" className="btn-auth-primary" disabled={busy}>
              {busy ? "⏳ ..." : t.sendCodeBtn}
            </button>
          </form>
        )}

        {mode === "register" && step === "verify" && (
          <form className="auth-form" onSubmit={handleVerify} noValidate>
            <p className="auth-note">
              {t.codeSentTo} <strong>{pending?.email}</strong>
            </p>

            {demoCode && (
              <div className="demo-code-box" role="status">
                <strong>{t.demoModeTitle}</strong>
                <span>
                  {t.demoCodeLabel} <code>{demoCode}</code>
                </span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="reg-code">{t.codeLabel}</label>
              <input
                id="reg-code"
                className="code-input"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.replace(/\D/g, ""));
                  setRegError("");
                }}
              />
            </div>
            {regError && (
              <p className="auth-error" role="alert">
                {regError}
              </p>
            )}
            <button
              type="submit"
              className="btn-auth-primary"
              disabled={busy || codeInput.length !== 6}
            >
              {t.verifyBtn}
            </button>
            <div className="auth-row-actions">
              <button
                type="button"
                className="btn-secondary btn-small"
                onClick={() => {
                  setStep("form");
                  setRegError("");
                }}
              >
                {t.backBtn}
              </button>
              <button
                type="button"
                className="btn-secondary btn-small"
                disabled={cooldown > 0 || busy}
                onClick={sendCode}
              >
                {cooldown > 0 ? `${t.resendIn} ${cooldown}s` : t.resendBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
