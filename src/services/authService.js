// Quản lý tài khoản & phân quyền (Admin / Thành viên) cho Dạ Diệp Các
import { users as SEED_USERS } from "../data/posts";

const ACCOUNTS_KEY = "dadiep-accounts-v1";
const ROLE_OVERRIDES_KEY = "dadiep-role-overrides-v1";

export const FOUNDER_ID = "u0";

export function loadAccounts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAccounts(list) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
}

export function loadRoleOverrides() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ROLE_OVERRIDES_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveRoleOverrides(map) {
  localStorage.setItem(ROLE_OVERRIDES_KEY, JSON.stringify(map));
}

// Băm mật khẩu SHA-256 (không lưu mật khẩu dạng chữ thường cho tài khoản đăng ký mới)
export async function hashPassword(password) {
  const data = new TextEncoder().encode(`dadiep::${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, "0");
}

// Gộp tài khoản mẫu + tài khoản đăng ký thật, áp dụng quyền đã chỉnh bởi Admin
export function getAllUsers(accounts, overrides) {
  const seeds = SEED_USERS.map((u) => ({
    ...u,
    access: overrides[u.id] || (u.id === FOUNDER_ID ? "admin" : "member"),
    verified: true,
    seed: true,
  }));
  const registered = accounts.map((a) => ({
    ...a,
    access: overrides[a.id] || a.access || "member",
  }));
  return [...seeds, ...registered];
}

export async function verifyLogin(allUsers, identifier, password) {
  const key = identifier.trim().toLowerCase();
  const user = allUsers.find(
    (u) =>
      u.username?.toLowerCase() === key ||
      (u.email && u.email.toLowerCase() === key)
  );
  if (!user) return null;
  if (user.seed) return user.password === password ? user : null;
  const hashed = await hashPassword(password);
  return user.passwordHash === hashed ? user : null;
}
