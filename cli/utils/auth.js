import fs from "fs";
import os from "os";
import path from "path";

const AUTH_DIR = path.join(os.homedir(), ".dropui");
const AUTH_FILE = process.env.DROPUI_AUTH_FILE || path.join(AUTH_DIR, "auth.json");

const ensureDir = () => {
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true, mode: 0o700 });
};

export function saveToken(token, role = "user") {
  if (!token) throw new Error("Cannot save an empty token");
  ensureDir();
  const payload = JSON.stringify({ token, role: role === "admin" ? "admin" : "user" }, null, 2);
  fs.writeFileSync(AUTH_FILE, payload, { mode: 0o600 });
  try {
    fs.chmodSync(AUTH_FILE, 0o600);
  } catch {
    // chmod is best-effort on platforms that don't support POSIX permissions.
  }
}

export function getAuth() {
  try {
    if (!fs.existsSync(AUTH_FILE)) return { token: null, role: null };
    const data = JSON.parse(fs.readFileSync(AUTH_FILE, "utf8"));
    if (!data || typeof data.token !== "string") return { token: null, role: null };
    return {
      token: data.token,
      role: data.role === "admin" ? "admin" : "user",
    };
  } catch {
    return { token: null, role: null };
  }
}

export function getToken() {
  return getAuth().token;
}

export function getRole() {
  return getAuth().role;
}

export function clearToken() {
  try {
    fs.rmSync(AUTH_FILE, { force: true });
  } catch {
    // ignore
  }
}

export function getAuthFile() {
  return AUTH_FILE;
}
