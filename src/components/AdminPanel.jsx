import { useState } from "react";
import { FOUNDER_ID } from "../services/authService";
import {
  isEmailConfigured,
  sendVerificationEmail,
} from "../services/emailService";

function AdminPanel({
  allUsers,
  currentUser,
  liveEvents = [],
  liveSimEnabled,
  onChangeAccess,
  onDeleteAccount,
  emailConfig,
  onSaveEmailConfig,
  onNotify,
  onClose,
  lang,
  t,
}) {
  const [cfg, setCfg] = useState({
    serviceId: emailConfig.serviceId || "",
    templateId: emailConfig.templateId || "",
    publicKey: emailConfig.publicKey || "",
  });
  const [testTo, setTestTo] = useState(currentUser.email || "");
  const [sending, setSending] = useState(false);

  const configured = isEmailConfigured(emailConfig);
  const adminCount = allUsers.filter((u) => u.access === "admin").length;
  const registeredCount = allUsers.filter((u) => !u.seed).length;

  async function handleTest(e) {
    e.preventDefault();
    if (!testTo.trim()) return;
    setSending(true);
    try {
      await sendVerificationEmail({
        config: emailConfig,
        toEmail: testTo.trim(),
        toName: currentUser.name,
        code: "123456",
      });
      onNotify(t.testSent);
    } catch (err) {
      onNotify(`${t.emailSendFail} ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="glass-card admin-panel morph-reveal">
      <div className="market-hero-head">
        <div>
          <h2>{t.adminTitle}</h2>
          <p>{t.adminSub}</p>
        </div>
        <button type="button" className="btn-secondary btn-small" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="admin-stats">
        <div className="kpi-box">
          <strong>{allUsers.length}</strong>
          <span>{t.statAccounts}</span>
        </div>
        <div className="kpi-box">
          <strong>{adminCount}</strong>
          <span>{t.statAdmins}</span>
        </div>
        <div className="kpi-box">
          <strong>{registeredCount}</strong>
          <span>{t.statRegistered}</span>
        </div>
      </div>

      {/* Hoạt động trực tiếp — chỉ Admin thấy */}
      <h3 className="admin-section-title">⚡ {t.adminLive}</h3>
      {liveSimEnabled ? (
        <ul className="live-pulse-list admin-live-list">
          {liveEvents.slice(0, 5).map((ev) => (
            <li key={ev.id} className="live-pulse-item">
              <span className="pulse-ev-icon">{ev.icon}</span>
              <span>{ev[lang] || ev.vi}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="auth-note">{t.liveOff}</p>
      )}

      {/* Quản lý tài khoản & phân quyền */}
      <h3 className="admin-section-title">👥 {t.adminUsers}</h3>
      <ul className="admin-user-list">
        {allUsers.map((u) => {
          const isAdmin = u.access === "admin";
          const isSelf = u.id === currentUser.id;
          return (
            <li key={u.id} className="admin-user-row">
              <div className="admin-user-info">
                <strong className={isAdmin ? "nitro-text" : ""}>{u.name}</strong>
                <small>
                  @{u.username}
                  {u.email ? ` • ${u.email}` : ""}
                </small>
              </div>
              <div className="admin-user-tags">
                <span className={isAdmin ? "role-badge admin" : "role-badge"}>
                  {isAdmin ? t.roleAdmin : t.roleMember}
                </span>
                <span className="role-badge soft">
                  {u.seed ? t.seedAcc : `✓ ${t.verified}`}
                </span>
              </div>
              <div className="admin-user-actions">
                <button
                  type="button"
                  className="btn-secondary btn-small"
                  onClick={() => {
                    if (u.id === FOUNDER_ID && isAdmin) {
                      onNotify(t.cantDemoteFounder);
                      return;
                    }
                    onChangeAccess(u.id, isAdmin ? "member" : "admin");
                  }}
                >
                  {isAdmin ? t.demote : t.promote}
                </button>
                {!u.seed && (
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() =>
                      isSelf ? onNotify(t.cantDeleteSelf) : onDeleteAccount(u.id)
                    }
                  >
                    {t.deleteAcc}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Cấu hình EmailJS để gửi mã thật về Gmail */}
      <h3 className="admin-section-title">
        📧 {t.adminEmail}{" "}
        <span className={configured ? "role-badge ok" : "role-badge warn"}>
          {configured ? t.statusConfigured : t.statusNotConfigured}
        </span>
      </h3>
      <p className="auth-note">{t.emailCfgDesc}</p>
      {emailConfig.source === "env" ? (
        <p className="auth-note">✅ {t.cfgEnv}</p>
      ) : (
        <form
          className="admin-email-form"
          onSubmit={(e) => {
            e.preventDefault();
            onSaveEmailConfig(cfg);
          }}
        >
          {[
            ["serviceId", t.serviceId, "service_xxxxxx"],
            ["templateId", t.templateId, "template_xxxxxx"],
            ["publicKey", t.publicKey, "AbCdEf123..."],
          ].map(([key, label, ph]) => (
            <div className="form-group" key={key}>
              <label htmlFor={`cfg-${key}`}>{label}</label>
              <input
                id={`cfg-${key}`}
                value={cfg[key]}
                placeholder={ph}
                onChange={(e) => setCfg((c) => ({ ...c, [key]: e.target.value }))}
              />
            </div>
          ))}
          <button type="submit" className="btn-small">
            💾 {t.saveCfg}
          </button>
        </form>
      )}

      {configured && (
        <form className="admin-test-form" onSubmit={handleTest}>
          <input
            type="email"
            value={testTo}
            onChange={(e) => setTestTo(e.target.value)}
            placeholder={t.testEmailTo}
            aria-label={t.testEmailTo}
          />
          <button type="submit" className="btn-small" disabled={sending}>
            {sending ? "⏳" : "📨"} {t.testEmail}
          </button>
        </form>
      )}
    </section>
  );
}

export default AdminPanel;
