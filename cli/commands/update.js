import path from "path";
import chalk from "chalk";
import ora from "ora";

import { getConfig } from "../utils/config.js";
import { readLockfile, addComponent } from "../utils/lockfile.js";
import backupFile from "../utils/backup.js";
import writeFiles from "../utils/fileWriter.js";
import { getManifest, getLatestVersion } from "../services/registry.js";

export default async function update(component) {
  if (!component) {
    process.exitCode = 1;
    console.log(chalk.red("Usage: dropui update <component>"));
    return;
  }

  const spinner = ora(`Checking updates for ${component}...`).start();

  try {
    const config = getConfig();
    const lock = readLockfile();
    const installedVersion = lock.components?.[component];

    if (!installedVersion) {
      throw new Error(`${component} is not installed. Use 'dropui add ${component}' first.`);
    }

    const [latest, manifestRes] = await Promise.all([
      getLatestVersion(component),
      getManifest(component),
    ]);

    const latestVersion = latest?.version || latest?.latestVersion;
    if (!latestVersion) {
      throw new Error(`Could not determine the latest version of ${component}.`);
    }

    if (installedVersion === latestVersion) {
      spinner.succeed(
        `${chalk.cyan(component)} is already up to date ${chalk.gray(`(v${installedVersion})`)}`
      );
      return;
    }

    const manifest = manifestRes?.manifest;
    if (!manifest || !Array.isArray(manifest.files)) {
      throw new Error(`No manifest returned for ${component}.`);
    }

    const componentsDir = config.componentsDir || "src/components";
    const currentFile = path.join(componentsDir, `${component}.jsx`);
    const backup = backupFile(currentFile);
    if (backup) {
      console.log(chalk.gray(`  backup: ${backup}`));
    }

    spinner.text = `Writing ${manifest.name || component} v${latestVersion} files...`;
    const written = await writeFiles(manifest.files, componentsDir);
    if (!written.length) {
      throw new Error(`Manifest for ${component} contained no files to write.`);
    }

    addComponent(
      manifest.name || component,
      latestVersion,
      manifest.files.map((file) => file.path || file.name).filter(Boolean)
    );

    spinner.succeed(
      `${chalk.cyan(manifest.name || component)} updated ${chalk.gray(`v${installedVersion} → v${latestVersion}`)}`
    );
    for (const file of written) {
      console.log(chalk.gray(`  → ${path.relative(process.cwd(), file) || file}`));
    }
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(
      chalk.red(error.response?.data?.message || error.message)
    );
  }
}
