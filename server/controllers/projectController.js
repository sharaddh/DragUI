import * as projectService from "../services/projectService.js";
import Notification from "../models/Notification.js";
import Submission from "../models/Submission.js";

const handleError = (res, error) => {
  const status = error.statusCode || (error.name === "ValidationError" ? 400 : 500);
  return res.status(status).json({
    success: false,
    message: error.message || "Request failed",
  });
};

const notify = async (userId, title, message, type = "info") => {
  try {
    if (userId) await Notification.create({ user: userId, title, message, type });
  } catch {
    // Notifications are best-effort and must never fail the main request.
  }
};

export const create = async (req, res) => {
  try {
    const project = await projectService.createProject(req.body, req.userId);
    await notify(
      req.userId,
      "Project created",
      `"${project.name}" is ready to build.`,
      "success"
    );
    res.status(201).json({ success: true, project });
  } catch (error) {
    handleError(res, error);
  }
};

export const list = async (req, res) => {
  try {
    const projects = await projectService.listProjects(req.userId);
    res.json({ success: true, projects });
  } catch (error) {
    handleError(res, error);
  }
};

export const marketplace = async (req, res) => {
  try {
    const projects = await projectService.listMarketplace(
      typeof req.query.q === "string" ? req.query.q : ""
    );
    res.json({ success: true, projects });
  } catch (error) {
    handleError(res, error);
  }
};

export const getOne = async (req, res) => {
  try {
    const project = await projectService.getProject(req.params.projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (!projectService.canViewProject(project, req.userId)) {
      return res.status(403).json({ success: false, message: "You do not have access to this project" });
    }
    res.json({ success: true, project });
  } catch (error) {
    handleError(res, error);
  }
};

export const update = async (req, res) => {
  try {
    const existing = await projectService.getProject(req.params.projectId);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (!projectService.canEditProject(existing, req.userId)) {
      return res.status(403).json({ success: false, message: "You cannot edit this project" });
    }
    const project = await projectService.updateProject(req.params.projectId, req.body);
    res.json({ success: true, project });
  } catch (error) {
    handleError(res, error);
  }
};

export const remove = async (req, res) => {
  try {
    const existing = await projectService.getProject(req.params.projectId);
    if (!existing) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (!projectService.canEditProject(existing, req.userId)) {
      return res.status(403).json({ success: false, message: "You cannot delete this project" });
    }
    await existing.deleteOne();
    await Submission.deleteMany({ project: existing._id });
    res.json({ success: true, message: "Project deleted" });
  } catch (error) {
    handleError(res, error);
  }
};
