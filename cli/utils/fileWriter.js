import fs from "fs-extra";
import path from "path";

export default async function writeFiles(files = [], componentsDir = "src/components") {
  const root = path.resolve(componentsDir);
  await fs.ensureDir(root);

  const written = [];

  for (const file of files || []) {
    if (!file || typeof file.content !== "string" || !file.content.trim()) {
      continue;
    }

    const relative = String(file.path || file.name || "component.jsx").replace(/^[/\\]+/, "");
    const target = path.resolve(root, relative);

    if (target !== root && !target.startsWith(root + path.sep)) {
      throw new Error(`Unsafe file path in manifest: ${relative}`);
    }

    await fs.ensureDir(path.dirname(target));
    await fs.writeFile(target, file.content, "utf8");
    written.push(target);
  }

  return written;
}
