export function getCorsOrigins() {
  const production = process.env.NODE_ENV === "production";
  const defaults = production
    ? ["https://dropuistudio.onrender.com", "https://dropui-admin.onrender.com"]
    : ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://localhost:3001"];
  const origins = new Set();

  for (const value of [
    ...defaults,
    process.env.CLIENT_URL,
    process.env.ADMIN_URL,
    ...(process.env.CORS_ORIGINS || "").split(","),
  ]) {
    if (!value?.trim()) continue;
    try {
      const url = new URL(value.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") continue;
      origins.add(url.origin);
      if (!production && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) {
        url.hostname = url.hostname === "localhost" ? "127.0.0.1" : "localhost";
        origins.add(url.origin);
      }
    } catch {
      // Ignore malformed environment values.
    }
  }
  return [...origins];
}
