import fs from "fs";
import path from "path";
import axios from "axios";
import chalk from "chalk";
import ora from "ora";

import { getAuth } from "../utils/auth.js";
import { getConfig, API_BASE } from "../utils/config.js";

const toComponentName = (file) => {
  const base = path.basename(file, ".jsx");
  return base
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "component";
};

export default async function publish(dirArg) {
  const { token, role } = getAuth();

  if (!token) {
    process.exitCode = 1;
    console.log(chalk.red("Not logged in. Run 'dropui admin-login' first."));
    return;
  }

  if (role !== "admin") {
    process.exitCode = 1;
    console.log(chalk.red("Publishing to the registry requires an admin session."));
    console.log(chalk.gray("Run 'dropui admin-login' to authenticate as an administrator."));
    return;
  }

  let config = {};
  try {
    config = getConfig();
  } catch {
    // Publishing a folder does not strictly need dropui.config.json.
  }

  const sourceDir = path.resolve(dirArg || config.componentsDir || "src/components");

  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    process.exitCode = 1;
    console.log(chalk.red(`Directory not found: ${sourceDir}`));
    return;
  }

  const files = fs
    .readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".jsx"))
    .map((entry) => entry.name)
    .sort();

  if (!files.length) {
    process.exitCode = 1;
    console.log(chalk.yellow(`No .jsx files found in ${sourceDir}.`));
    return;
  }

  const components = files.map((fileName) => {
    const fullPath = path.join(sourceDir, fileName);
    const code = fs.readFileSync(fullPath, "utf8");
    const rawName = path.basename(fileName, ".jsx");
    const name = toComponentName(fileName);
    return {
      name,
      label: rawName,
      code,
      category: "components",
      type: "frontend",
      description: rawName,
    };
  });

  const spinner = ora(`Publishing ${components.length} component${components.length === 1 ? "" : "s"}...`).start();

  try {
    const res = await axios.post(
      `${API_BASE}/cli/publish`,
      { components },
      {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 30000,
      }
    );

    const published = res.data?.components || (res.data?.component ? [res.data.component] : []);
    spinner.succeed(
      `Published ${published.length || components.length} component${components.length === 1 ? "" : "s"}`
    );
    for (const item of published) {
      console.log(chalk.gray(`  → ${item.name} ${item._id ? `(${item._id})` : ""}`));
    }
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
