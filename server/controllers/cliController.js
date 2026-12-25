import * as projectService from "../services/projectService.js";
import * as componentService from "../services/componentService.js";

const normalizePublishItem = (item) => ({
  name: item.name,
  label: item.label || item.name,
  code: item.code || item.template || "",
  category: item.category || "components",
  type: item.type || "frontend",
  description: item.description || "",
  props: Array.isArray(item.props) ? item.props : undefined,
  dependencies: Array.isArray(item.dependencies) ? item.dependencies : undefined,
  assets: Array.isArray(item.assets) ? item.assets : [],
  marketplace: item.marketplace || undefined,
  version: item.version || "1.0.0",
});

export const publishPackage = async (req, res) => {
  try {
    const body = req.body || {};
    const items = Array.isArray(body.components) ? body.components : [body];

    if (!items.length) {
      return res.status(400).json({
        success: false,
        message: "At least one component is required",
      });
    }

    const published = [];
    for (const raw of items) {
      if (!raw || !raw.name || !String(raw.name).trim()) {
        return res.status(400).json({
          success: false,
          message: "Every published component needs a name",
        });
      }
      if (!raw.code && !raw.template) {
        return res.status(400).json({
          success: false,
          message: `Component "${raw.name}" is missing code`,
        });
      }

      const component = await componentService.createComponent(
        normalizePublishItem(raw),
        req.adminId
      );
      component.status = "published";
      await component.save();
      published.push(component);
    }

    res.status(201).json({
      success: true,
      component: published[0],
      components: published,
      count: published.length,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    res.status(status).json({ success: false, message: error.message });
  }
};

export const pullProject = async (req, res) => {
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
        message:
          "You do not have access to this project. Run 'dropui login' with the project owner account.",
      });
    }

    res.json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
