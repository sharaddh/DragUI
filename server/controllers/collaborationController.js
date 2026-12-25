import RealtimeSession from "../models/RealtimeSession.js";
import * as projectService from "../services/projectService.js";

export const getActiveUsers = async (req, res) => {
  try {
    const project = await projectService.getProject(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (!projectService.canViewProject(project, req.userId)) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this project",
      });
    }

    const sessions = await RealtimeSession.find({
      project: project._id,
    })
      .sort({ joinedAt: -1 })
      .populate("user", "username avatar");

    return res.json({
      success: true,
      sessions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
