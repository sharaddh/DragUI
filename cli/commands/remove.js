import fs from "fs";
import path from "path";
import chalk from "chalk";

import { getConfig } from "../utils/config.js";
import { readLockfile, removeComponent } from "../utils/lockfile.js";

export default function remove(component) {
  if (!component) {
    process.exitCode = 1;
    console.log(chalk.red("Usage: dropui remove <component>"));
    return;
  }

  try {
    const config = getConfig();
    const lock = readLockfile();

    if (!lock.components?.[component]) {
      process.exitCode = 1;
      console.log(chalk.red(`${component} is not installed (not found in dropui.lock).`));
      return;
    }

    const root = path.resolve(config.componentsDir || "src/components");
    const recorded = Array.isArray(lock.files?.[component]) ? lock.files[component] : [];
    const paths = new Set([`${component}.jsx`, ...recorded]);

    let removed = 0;
    for (const relative of paths) {
      const target = path.resolve(root, String(relative).replace(/^[/\\]+/, ""));
      if (target !== root && !target.startsWith(root + path.sep)) {
        continue;
      }
      if (fs.existsSync(target) && fs.statSync(target).isFile()) {
        fs.unlinkSync(target);
        removed += 1;
        console.log(chalk.gray(`  removed ${path.relative(process.cwd(), target)}`));
      }
    }

    removeComponent(component);
    console.log(chalk.green(`✓ ${component} removed`) + (removed ? "" : chalk.gray(" (no files found on disk)")));
  } catch (error) {
    process.exitCode = 1;
    console.log(chalk.red(error.message));
  }
}
