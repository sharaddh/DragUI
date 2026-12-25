import chalk from "chalk";
import ora from "ora";

import { searchComponents } from "../services/registry.js";

export default async function search(query) {
  const spinner = ora(`Searching for "${query}"...`).start();

  try {
    const result = await searchComponents(query);
    const results =
      result?.results || result?.components || (Array.isArray(result) ? result : []);

    if (!results.length) {
      spinner.info(chalk.yellow(`No components found for "${query}".`));
      return;
    }

    spinner.succeed(`Found ${results.length} component${results.length === 1 ? "" : "s"}`);

    console.log("");
    for (const component of results) {
      const name = component.name || component.slug || "unnamed";
      const version = component.version ? chalk.gray(`v${component.version}`) : "";
      const category = component.category ? chalk.magenta(` [${component.category}]`) : "";
      console.log(`  ${chalk.cyan.bold(name)} ${version}${category}`);
      if (component.description) {
        console.log(`    ${chalk.gray(component.description)}`);
      }
    }
    console.log("");
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
