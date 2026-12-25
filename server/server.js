import dotenv from "dotenv";
dotenv.config();

import http from "http";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import session from "express-session";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";

import passport from "./config/Passport.js";
import connectDB from "./config/db.js";
import { getCorsOrigins } from "./config/corsOrigins.js";
import { initializeSocket } from "./socket/index.js";
import errorHandler from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimiter.js";

import authRoutes from "./routes/authRoutes.js";
import adminAuthRoutes from "./routes/adminAuth.js";
import adminRoutes from "./routes/adminRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import componentRoutes from "./routes/componentRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import cliRoutes from "./routes/cliRoutes.js";
import collaborationRoutes from "./routes/collaborationRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import componentAnalyticsRoutes from "./routes/componentAnalyticsRoutes.js";
import marketplaceRoutes from "./routes/marketplaceRoutes.js";
import aiProjectRoutes from "./routes/aiProjectRoutes.js";
import publishRoutes from "./routes/publishRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import versionRoutes from "./routes/versionRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import registryRoutes from "./routes/registryRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";

const app = express();
const production = process.env.NODE_ENV === "production";

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: process.env.NODE_ENV === "production" ? undefined : false,
  })
);
app.set("trust proxy", 1);
app.use(compression());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const allowedOrigins = new Set(getCorsOrigins());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      return callback(null, allowedOrigins.has(origin));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dropui-dev-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "DropUI API Running",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/api/health", (req, res) => {
  const db = mongoose.connection.readyState === 1;
  const ready = db || !production;
  res.status(ready ? 200 : 503).json({
    success: ready,
    status: db ? "ok" : "degraded",
    db,
  });
});

app.use("/api", apiLimiter);

app.use("/api/admin", adminRoutes);
app.use("/api/admin-auth", adminAuthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/components", componentRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/cli", cliRoutes);
app.use("/api/collaboration", collaborationRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/component-analytics", componentAnalyticsRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/ai-projects", aiProjectRoutes);
app.use("/api/publish", publishRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/versions", versionRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/registry", registryRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/presence", activityRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API route not found" });
});

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;
const server = http.createServer(app);

initializeSocket(server);

const start = async () => {
  if (production) {
    const missing = ["MONGO_URI", "JWT_SECRET", "SESSION_SECRET", "CLIENT_URL", "ADMIN_URL"]
      .filter(key => !process.env[key]?.trim());
    if (missing.length) {
      console.error(`Missing production settings: ${missing.join(", ")}`);
      process.exitCode = 1;
      return;
    }
  }
  const connected = await connectDB();
  if (production && !connected) {
    process.exitCode = 1;
    return;
  }
  server.listen(PORT, () => {
    console.log(`🚀 DropUI Server running on http://localhost:${PORT}`);
  });
};

start();

export { app, server };
