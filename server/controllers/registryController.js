import Component from "../models/Component.js";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const publicQuery = (extra = {}) => ({
  status: "published",
  visibility: { $ne: "private" },
  ...extra,
});

const findPublicComponent = (identifier, extra = {}) => {
  const value = String(identifier || "").trim();
  if (!value) return null;
  return Component.findOne(
    publicQuery({
      ...extra,
      $or: [
        { slug: value },
        { name: { $regex: `^${escapeRegex(value)}$`, $options: "i" } },
      ],
    })
  );
};

const buildManifest = (component) => {
  const slug = component.slug || component.name;
  const code = component.code || "";
  const files =
    Array.isArray(component.files) && component.files.length
      ? component.files.map((file) => {
          const plain = typeof file.toObject === "function" ? file.toObject() : file;
          if (plain.content) {
            return { path: plain.path || plain.name || `${slug}.jsx`, content: plain.content };
          }
          return {
            path: plain.path || plain.name || `${slug}.jsx`,
            url: plain.url,
            type: plain.type,
            content: "",
          };
        })
      : [];

  if (!files.some((file) => file.content)) {
    const codePath = files[0]?.path || `${slug}.jsx`;
    files.unshift({ path: codePath, content: code });
  }

  return {
    name: slug,
    displayName: component.name,
    version: component.version || "1.0.0",
    description: component.description || "",
    category: component.category || "",
    type: component.type || "frontend",
    code,
    template: code,
    props: component.props || [],
    files,
    dependencies: component.dependencies || [],
    peerDependencies: component.peerDependencies || [],
    envVariables: component.envVariables || [],
    assets: component.assets || [],
    thumbnail: component.thumbnail || "",
    checksum: component.updatedAt
      ? new Date(component.updatedAt).getTime().toString(36)
      : undefined,
  };
};

export const getRegistry = async (req, res) => {
  try {
    const { q, type, category } = req.query || {};
    const query = publicQuery();
    if (type) query.type = type;
    if (category) query.category = category;
    if (q && typeof q === "string") {
      const pattern = new RegExp(escapeRegex(q.trim()), "i");
      query.$or = [{ name: pattern }, { label: pattern }, { description: pattern }];
    }

    const components = await Component.find(query)
      .select(
        "name slug label description category tags type version template code thumbnail downloads usageCount views props dependencies marketplace createdAt updatedAt"
      )
      .sort({ downloads: -1, updatedAt: -1 })
      .limit(200);

    res.json({ success: true, components });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRegistryComponent = async (req, res) => {
  try {
    const component = await findPublicComponent(req.params.slug);
    if (!component) {
      return res.status(404).json({
        success: false,
        message: "Component not found",
      });
    }

    res.json({ success: true, component });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getManifest = async (req, res) => {
  try {
    const component = await findPublicComponent(req.params.name);
    if (!component) {
      return res.status(404).json({
        success: false,
        message: "Component not found",
      });
    }

    res.json({ success: true, manifest: buildManifest(component) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getVersion = async (req, res) => {
  try {
    const component = await findPublicComponent(req.params.component);
    if (!component) {
      return res.status(404).json({
        success: false,
        message: "Component not found",
      });
    }

    res.json({
      success: true,
      name: component.slug || component.name,
      version: component.version || "1.0.0",
      latestVersion: component.version || "1.0.0",
      updatedAt: component.updatedAt,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const searchRegistry = async (req, res) => {
  try {
    const q = req.params.query || req.query.q || "";
    const query = publicQuery();
    if (q) {
      const pattern = new RegExp(escapeRegex(String(q).trim()), "i");
      query.$or = [{ name: pattern }, { label: pattern }, { description: pattern }, { tags: pattern }];
    }
    const components = await Component.find(query)
      .select(
        "name slug label description category tags type version thumbnail downloads usageCount marketplace"
      )
      .sort({ downloads: -1, updatedAt: -1 })
      .limit(100);

    res.json({ success: true, results: components });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
