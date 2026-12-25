import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import Activity from "../models/activity.js";
import AuditLog from "../models/AuditLog.js";
import RealtimeSession from "../models/RealtimeSession.js";

const router = express.Router();

router.get("/", adminAuth, async (req, res) => {
  try {
    const path = req.baseUrl.endsWith("presence") ? "presence" : "activity";

    if (path === "presence") {
      const sessions = await RealtimeSession.find()
        .sort({ joinedAt: -1 })
        .limit(50)
        .populate("user", "username email avatar");
      return res.json({ success: true, sessions, users: sessions });
    }

    const [activities, logs] = await Promise.all([
      Activity.find().sort({ createdAt: -1 }).limit(25).lean().catch(() => []),
      AuditLog.find().sort({ createdAt: -1 }).limit(25).lean().catch(() => []),
    ]);

    const mapped = [
      ...activities.map((a) => ({
        _id: a._id,
        message: [a.action, a.resource].filter(Boolean).join(" "),
        createdAt: a.createdAt,
      })),
      ...logs.map((l) => ({
        _id: l._id,
        message: `${l.action}${l.resourceType ? ` ${l.resourceType}` : ""}`,
        createdAt: l.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 30);

    res.json({ success: true, activities: mapped });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
