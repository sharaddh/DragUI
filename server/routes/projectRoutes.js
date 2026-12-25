import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import optionalAuth from "../middleware/optionalAuth.js";
import * as projectController from "../controllers/projectController.js";
import { getProject, canEditProject } from "../services/projectService.js";
import Submission from "../models/Submission.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Public marketplace listing (must be declared before /:projectId).
router.get("/marketplace", projectController.marketplace);

// Project list + aliases expected by the client.
router.get("/list", authMiddleware, projectController.list);
router.get("/", authMiddleware, projectController.list);

router.post("/save", authMiddleware, projectController.create);
router.post("/", authMiddleware, projectController.create);

const formLimit = rateLimit({
  windowMs: 60000, limit: 10,
  message: { message: "Too many messages. Please wait a minute." },
});

router.post("/:projectId/submissions", formLimit, async (req, res) => {
  const { formId, email, message } = req.body || {};
  if (typeof formId !== "string" || !formId || formId.length > 100 ||
      typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof message !== "string" || !message.trim() || message.length > 2000) {
    return res.status(400).json({ message: "Enter a valid email and message." });
  }
  const project = await getProject(req.params.projectId);
  const hasForm = node => (node?.type === "ContactForm" && node.id === formId) ||
    (Array.isArray(node?.children) && node.children.some(hasForm));
  if (!project?.isPublic || !hasForm(project.design)) {
    return res.status(404).json({ message: "This form is no longer available." });
  }
  await Submission.create({ project: project._id, formId, email, message: message.trim() });
  res.status(201).json({ success: true });
});

router.get("/:projectId/submissions", authMiddleware, async (req, res) => {
  const project = await getProject(req.params.projectId);
  if (!canEditProject(project, req.userId)) return res.sendStatus(403);
  const submissions = await Submission.find({ project: project._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ submissions });
});

router.get("/:projectId", optionalAuth, projectController.getOne);
router.put("/:projectId", authMiddleware, projectController.update);
router.patch("/:projectId", authMiddleware, projectController.update);
router.delete("/:projectId", authMiddleware, projectController.remove);

export default router;
