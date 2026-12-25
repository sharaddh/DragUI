import ora from "ora";
import chalk from "chalk";

import { getConfig } from "../utils/config.js";
import writeFiles from "../utils/fileWriter.js";
import installPackages from "../utils/installPackages.js";
import { addComponent } from "../utils/lockfile.js";
import { getManifest } from "../services/registry.js";

export default async function add(component) {
  const spinner = ora(`Installing ${component}...`).start();

  try {
    const config = getConfig();
    const data = await getManifest(component);
    const manifest = data?.manifest;

    if (!manifest) {
      throw new Error(`No manifest returned for ${component}`);
    }

    if (Array.isArray(manifest.dependencies) && manifest.dependencies.length) {
      spinner.text = `Installing dependencies for ${component}...`;
      installPackages(manifest.dependencies);
      spinner.text = `Writing ${manifest.name} files...`;
    }

    spinner.text = `Writing ${manifest.name} files...`;
    const written = await writeFiles(manifest.files, config.componentsDir);

    if (!written.length) {
      throw new Error(`Manifest for ${component} contained no files to write`);
    }

    addComponent(
      manifest.name || component,
      manifest.version || "1.0.0",
      manifest.files.map((file) => file.path || file.name).filter(Boolean)
    );

    spinner.succeed(
      `${chalk.cyan(manifest.name || component)}@${manifest.version || "1.0.0"} installed`
    );

    for (const file of written) {
      console.log(chalk.gray(`  → ${file}`));
    }
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
