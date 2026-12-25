import chalk from "chalk";
import ora from "ora";

import { getRegistry } from "../services/registry.js";

export default async function sync() {
  const spinner = ora("Syncing registry index...").start();

  try {
    const data = await getRegistry();
    const components = Array.isArray(data?.components) ? data.components : [];

    spinner.succeed(`Registry synced — ${components.length} component${components.length === 1 ? "" : "s"}`);

    if (!components.length) {
      console.log(chalk.gray("The public registry is currently empty."));
      return;
    }

    const preview = components.slice(0, 15);
    console.log("");
    for (const component of preview) {
      const name = component.name || component.slug || "unnamed";
      const version = component.version ? chalk.gray(`v${component.version}`) : "";
      const category = component.category ? chalk.magenta(` [${component.category}]`) : "";
      console.log(`  ${chalk.cyan(name)} ${version}${category}`);
    }
    if (components.length > preview.length) {
      console.log(chalk.gray(`  …and ${components.length - preview.length} more`));
    }
    console.log("");
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
