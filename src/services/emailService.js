// Gửi mã xác minh thật về Gmail qua EmailJS (https://www.emailjs.com) — không cần server riêng
const CONFIG_KEY = "dadiep-emailjs-config";
const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

export function getEmailConfig() {
  const env = {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || "",
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "",
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "",
  };
  if (env.serviceId && env.templateId && env.publicKey) {
    return { ...env, source: "env" };
  }
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
    return {
      serviceId: saved.serviceId || "",
      templateId: saved.templateId || "",
      publicKey: saved.publicKey || "",
      source: "local",
    };
  } catch {
    return { serviceId: "", templateId: "", publicKey: "", source: "local" };
  }
}

export function saveEmailConfig(cfg) {
  localStorage.setItem(
    CONFIG_KEY,
    JSON.stringify({
      serviceId: cfg.serviceId.trim(),
      templateId: cfg.templateId.trim(),
      publicKey: cfg.publicKey.trim(),
    })
  );
}

export function isEmailConfigured(cfg) {
  return Boolean(cfg?.serviceId && cfg?.templateId && cfg?.publicKey);
}

export async function sendVerificationEmail({ config, toEmail, toName, code }) {
  const response = await fetch(EMAILJS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: config.serviceId,
      template_id: config.templateId,
      user_id: config.publicKey,
      template_params: {
        to_email: toEmail,
        email: toEmail,
        to_name: toName,
        passcode: code,
        app_name: "Dạ Diệp Các (夜葉閣)",
        time: new Date(Date.now() + 5 * 60 * 1000).toLocaleTimeString("vi-VN"),
      },
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `HTTP ${response.status}`);
  }
  return true;
}
