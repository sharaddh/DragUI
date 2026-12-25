import Comment from "../models/Comment.js";

const MAX_COMPONENT_ID = 200;
const MAX_MESSAGE = 2000;

export const createComment = async (req, res) => {
  try {
    const rawComponentId = req.body?.componentId;
    const rawMessage = req.body?.message;
    const rawLine = req.body?.line;

    const componentId =
      typeof rawComponentId === "string" ? rawComponentId.trim() : "";

    if (!componentId || componentId.length > MAX_COMPONENT_ID) {
      return res.status(400).json({
        success: false,
        message: "A valid componentId is required",
      });
    }

    const message = typeof rawMessage === "string" ? rawMessage.trim() : "";
    if (!message || message.length > MAX_MESSAGE) {
      return res.status(400).json({
        success: false,
        message: `message is required and must be at most ${MAX_MESSAGE} characters`,
      });
    }

    const line = Number(rawLine);
    if (rawLine !== undefined && rawLine !== null && rawLine !== "" && !Number.isFinite(line)) {
      return res.status(400).json({
        success: false,
        message: "line must be a number",
      });
    }

    const comment = await Comment.create({
      componentId,
      message,
      ...(Number.isFinite(line) ? { line } : {}),
      author: req.adminId,
    });

    return res.status(201).json({
      success: true,
      comment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getComments = async (req, res) => {
  try {
    const componentId = String(req.params.id || "").trim();

    if (!componentId) {
      return res.status(400).json({
        success: false,
        message: "A valid component id is required",
      });
    }

    const comments = await Comment.find({ componentId }).sort({ createdAt: 1 });

    return res.json({
      success: true,
      comments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
