import Fuse from "fuse.js";
import Component from "../models/Component.js";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Search published, public components.
 * Falls back to a database regex when Fuse is not needed / query is empty.
 */
export default async function searchComponents(query = "", filters = {}) {
  const q = typeof query === "string" ? query.trim() : "";
  const filter = {
    status: "published",
    visibility: { $ne: "private" },
  };

  if (filters.type) filter.type = filters.type;
  if (filters.category) filter.category = filters.category;

  if (q) {
    filter.$or = [
      { name: { $regex: escapeRegex(q), $options: "i" } },
      { label: { $regex: escapeRegex(q), $options: "i" } },
      { description: { $regex: escapeRegex(q), $options: "i" } },
      { tags: { $regex: escapeRegex(q), $options: "i" } },
    ];
  }

  const components = await Component.find(filter)
    .sort({ downloads: -1, usageCount: -1, updatedAt: -1 })
    .limit(200)
    .lean();

  if (!q) return components;

  const fuse = new Fuse(components, {
    keys: [
      { name: "name", weight: 0.5 },
      { name: "label", weight: 0.3 },
      { name: "description", weight: 0.15 },
      { name: "tags", weight: 0.2 },
      { name: "category", weight: 0.1 },
    ],
    threshold: 0.45,
    ignoreLocation: true,
  });

  const results = fuse.search(q).map((result) => result.item);
  // Preserve relevant DB matches even when Fuse's fuzzy threshold drops them.
  const seen = new Set(results.map((item) => String(item._id)));
  for (const component of components) {
    if (!seen.has(String(component._id))) {
      results.push(component);
      seen.add(String(component._id));
    }
  }
  return results;
}
