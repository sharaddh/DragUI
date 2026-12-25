import express from "express";
import jwt from "jsonwebtoken";
import passport from "../config/Passport.js";

import authMiddleware from "../middleware/auth.middleware.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import * as authController from "../controllers/authController.js";

const router = express.Router();

const clientUrl = () =>
  (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");

// Only redirect back to origins we own. Prevents open redirects.
const allowedOrigins = () => {
  const origins = new Set();
  for (const value of [
    process.env.CLIENT_URL,
    process.env.ADMIN_URL,
    ...(process.env.OAUTH_ALLOWED_ORIGINS || "").split(","),
  ]) {
    if (!value) continue;
    try {
      origins.add(new URL(value.trim()).origin);
    } catch {
      // ignore malformed configured URLs
    }
  }
  if (origins.size === 0) origins.add("http://localhost:5173");
  return origins;
};

const isLoopbackRedirect = (url) =>
  url.protocol === "http:" &&
  ["127.0.0.1", "localhost", "[::1]", "::1"].includes(url.hostname);

const safeRedirect = (target) => {
  if (!target || typeof target !== "string") return null;
  try {
    const url = new URL(target);
    if (!allowedOrigins().has(url.origin) && !isLoopbackRedirect(url)) return null;
    return url;
  } catch {
    return null;
  }
};

const issueOAuthToken = (user) => {
  if (!user?._id) return null;
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const finishOAuth = (req, res) => {
  const token = issueOAuthToken(req.user);
  if (!token) {
    return res.redirect(`${clientUrl()}/login?error=oauth_failed`);
  }
  const target =
    safeRedirect(req.session?.oauthRedirect) ||
    safeRedirect(req.query.state) ||
    new URL("/auth-success", clientUrl());
  if (target.pathname !== "/auth-success") {
    target.pathname = "/auth-success";
  }
  target.searchParams.set("token", token);
  delete req.session?.oauthRedirect;
  res.redirect(target.toString());
};

import { oauthProviders } from "../config/Passport.js";

const requireProvider = (provider) => (req, res, next) => {
  if (!oauthProviders[provider]) {
    return res.status(503).json({
      success: false,
      message: `${provider} OAuth is not configured on this server`,
    });
  }
  next();
};

const startOAuth = (provider, scope) => [
  requireProvider(provider),
  (req, res, next) => {
    const redirect = safeRedirect(req.query.redirect);
    if (redirect && req.session) {
      req.session.oauthRedirect = redirect.toString();
    }
    next();
  },
  passport.authenticate(provider, { scope, session: false }),
];

// ---------- Email auth ----------
router.post("/register", authLimiter, authController.register);
router.post("/login", authLimiter, authController.login);

// ---------- Account ----------
router.get("/profile", authMiddleware, authController.getProfile);
router.put("/profile", authMiddleware, authController.updateProfile);
router.post("/change-password", authMiddleware, authController.changePassword);

// ---------- Notifications ----------
router.get("/notifications", authMiddleware, authController.getNotifications);
router.patch(
  "/notifications/mark-all-read",
  authMiddleware,
  authController.markAllNotificationsRead
);
router.post(
  "/notifications/mark-all-read",
  authMiddleware,
  authController.markAllNotificationsRead
);

// ---------- Google ----------
router.get("/google", ...startOAuth("google", ["profile", "email"]));
router.get("/user/google", ...startOAuth("google", ["profile", "email"]));
router.get(
  "/google/callback",
  requireProvider("google"),
  passport.authenticate("google", { session: false }),
  finishOAuth
);
router.get(
  "/user/google/callback",
  requireProvider("google"),
  passport.authenticate("google", { session: false }),
  finishOAuth
);

// ---------- GitHub ----------
router.get("/github", ...startOAuth("github", ["user:email"]));
router.get(
  "/github/callback",
  requireProvider("github"),
  passport.authenticate("github", { session: false }),
  finishOAuth
);

export default router;
