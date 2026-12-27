import fs from "fs";

const trimSlash = (value) => String(value || "").replace(/\/+$/, "");

export const API_BASE = trimSlash(
  process.env.DROPUI_API_URL || process.env.DROPUI_API || "https://dropui-api.onrender.com/api"
);

export const CLIENT_URL = trimSlash(
  process.env.DROPUI_CLIENT_URL || "https://dropuistudio.onrender.com"
);

export const CONFIG_FILE = "dropui.config.json";

export function getConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    throw new Error("No dropui.config.json found. Run 'dropui init' first.");
  }
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
  } catch {
    throw new Error("dropui.config.json is invalid JSON. Re-run 'dropui init'.");
  }
}

export function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2) + "\n");
}
