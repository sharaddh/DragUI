import Project from "../models/Project.js";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeProject = (payload, userId) => {
  const data = {
    name:
      typeof payload.name === "string"
        ? payload.name.trim()
        : payload.name,
    description:
      typeof payload.description === "string"
        ? payload.description.trim()
        : payload.description,
    type: payload.type,
  };

  for (const key of Object.keys(data)) {
    if (data[key] === undefined) delete data[key];
  }

  if (typeof payload.isPublic === "boolean") {
    data.isPublic = payload.isPublic;
    data.visibility = payload.isPublic ? "public" : "private";
  } else if (payload.visibility === "public" || payload.visibility === "private") {
    data.visibility = payload.visibility;
    data.isPublic = payload.visibility === "public";
  }

  if (payload.design !== undefined) data.design = payload.design;
  if (payload.frontend !== undefined) data.frontend = payload.frontend;
  if (payload.backend !== undefined) data.backend = payload.backend;
  if (payload.isMarketplace !== undefined) data.isMarketplace = !!payload.isMarketplace;
  if (payload.thumbnail !== undefined) data.thumbnail = payload.thumbnail;
  if (payload.tags !== undefined && Array.isArray(payload.tags)) data.tags = payload.tags;
  if (data.isPublic !== undefined) {
    data.status = data.isPublic ? "published" : "draft";
    data.isPublished = data.isPublic;
    data.publishedAt = data.isPublic ? new Date() : null;
    if (!data.isPublic) data.isMarketplace = false;
  }
  if (payload.version !== undefined) data.version = payload.version;
  if (payload.workspace !== undefined) data.workspace = payload.workspace;

  if (userId) data.owner = userId;
  return data;
};

export const createProject = async (payload, userId) => {
  const data = normalizeProject(payload || {}, userId);
  if (!data.name) {
    const error = new Error("Project name is required");
    error.statusCode = 400;
    throw error;
  }
  return Project.create(data);
};

export const listProjects = async (userId) => {
  return Project.find({ owner: userId }).sort({ updatedAt: -1 });
};

export const listMarketplace = async (search = "") => {
  const query = {
    isMarketplace: true,
    visibility: "public",
  };
  if (search) {
    query.name = { $regex: escapeRegex(search), $options: "i" };
  }
  return Project.find(query)
    .populate("owner", "username avatar")
    .sort({ updatedAt: -1 });
};

// Accepts either the short public projectId or the Mongo _id.
export const getProject = async (identifier) => {
  if (!identifier) return null;
  const byPublicId = await Project.findOne({ projectId: String(identifier) });
  if (byPublicId) return byPublicId;
  if (/^[a-f\d]{24}$/i.test(String(identifier))) {
    return Project.findById(identifier);
  }
  return null;
};

export const updateProject = async (identifier, payload) => {
  const project = await getProject(identifier);
  if (!project) return null;

  const data = normalizeProject(payload || {});
  if (data.name === "") {
    const error = new Error("Project name is required");
    error.statusCode = 400;
    throw error;
  }
  delete data.owner;

  Object.assign(project, data);
  await project.save();
  return project;
};

export const deleteProject = async (identifier) => {
  const project = await getProject(identifier);
  if (!project) return null;
  await project.deleteOne();
  return project;
};

export const canViewProject = (project, userId) => {
  if (!project) return false;
  if (project.isPublic || project.visibility === "public") return true;
  if (!userId) return false;
  return String(project.owner?._id || project.owner) === String(userId);
};

export const canEditProject = (project, userId) => {
  if (!project || !userId) return false;
  return String(project.owner?._id || project.owner) === String(userId);
};
