import slugify from "slugify";
import Component from "../models/Component.js";
import ComponentVersion from "../models/ComponentVersion.js";
import extractProps from "../utils/extractProps.js";
import extractDependencies from "../utils/extractDependencies.js";
import { renderThumbnail } from "./renderThumbnail.js";
import { buildManifest } from "./manifestService.js";
import { saveTemplate } from "./templateService.js";

const safeSlug = (name) =>
  slugify(String(name || "component"), { lower: true, strict: true }) ||
  `component-${Date.now()}`;

const safeExtractProps = (code) => {
  try {
    const result = extractProps(code || "");
    return Array.isArray(result) ? result : [];
  } catch {
    return [];
  }
};

const safeExtractDependencies = (code) => {
  try {
    const result = extractDependencies(code || "");
    return Array.isArray(result) ? result : [];
  } catch {
    return [];
  }
};

export const createComponent = async (payload, adminId) => {
  const {
    name,
    label,
    category,
    type,
    description,
    code = "",
    props,
    assets,
    marketplace,
    dependencies,
    version,
  } = payload || {};

  if (!name || !String(name).trim()) {
    const error = new Error("Component name is required");
    error.statusCode = 400;
    throw error;
  }

  let slug = safeSlug(name);
  if (await Component.exists({ slug })) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const detectedProps =
    Array.isArray(props) && props.length ? props : safeExtractProps(code);
  const detectedDependencies =
    Array.isArray(dependencies) && dependencies.length
      ? dependencies
      : safeExtractDependencies(code);

  // 1. Save the physical template file (best effort).
  let templatePath = "";
  try {
    const template = await saveTemplate({
      type: category || "components",
      slug,
      code,
      name,
    });
    templatePath = template.path || "";
  } catch (error) {
    console.warn("Template file could not be saved:", error.message);
  }

  // 2. Create the component document.
  const component = await Component.create({
    name,
    slug,
    label: label || name,
    category,
    type: type || "frontend",
    description: description || "",
    template: templatePath,
    code,
    props: detectedProps,
    dependencies: detectedDependencies,
    assets: Array.isArray(assets) ? assets : [],
    marketplace: marketplace || undefined,
    version: version || "1.0.0",
    createdBy: adminId,
    status: "draft",
  });

  // 3. Thumbnail is best-effort; never fail creation if rendering is unavailable.
  try {
    const thumbnail = await renderThumbnail(component);
    if (thumbnail?.url) {
      component.thumbnail = thumbnail.url;
      component.thumbnailPublicId = thumbnail.publicId || "";
      await component.save();
    }
  } catch (error) {
    console.warn("Thumbnail generation skipped:", error.message);
  }

  // 4. Version history + manifest.
  await ComponentVersion.create({
    componentId: component._id,
    version: component.version,
    code: component.code,
    template: component.code,
    props: component.props,
    dependencies: component.dependencies,
    changelog: "Initial version",
  }).catch(() => {});

  await buildManifest(component).catch(() => {});

  return component;
};
