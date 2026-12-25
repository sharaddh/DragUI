import fs from "fs";
import chalk from "chalk";

import { detectFramework } from "../utils/framework.js";
import { CONFIG_FILE, getConfig, saveConfig } from "../utils/config.js";

export default async function init() {
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const existing = getConfig();
      console.log(chalk.yellow(`${CONFIG_FILE} already exists.`));
      console.log(chalk.gray(`  framework: ${existing.framework || "react"}`));
      console.log(chalk.gray(`  componentsDir: ${existing.componentsDir || "src/components"}`));
      console.log(chalk.gray("Delete the file and re-run 'dropui init' to recreate it."));
      return;
    } catch {
      console.log(chalk.yellow(`${CONFIG_FILE} exists but is invalid; rewriting it.`));
    }
  }

  const config = {
    framework: detectFramework(),
    componentsDir: "src/components",
    registry: "default",
  };

  saveConfig(config);
  fs.mkdirSync(config.componentsDir, { recursive: true });

  console.log(chalk.green("✓ DropUI initialized"));
  console.log(chalk.gray(`  Created ${CONFIG_FILE} (${config.framework})`));
  console.log(chalk.gray(`  Component directory: ${config.componentsDir}`));
}
