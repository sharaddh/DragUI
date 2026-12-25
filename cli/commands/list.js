import { readLockfile } from "../utils/lockfile.js";
import chalk from "chalk";

export default function list() {
  let lock;
  try {
    lock = readLockfile();
  } catch (error) {
    process.exitCode = 1;
    console.log(chalk.red(error.message));
    return;
  }

  const entries = Object.entries(lock.components || {});
  if (!entries.length) {
    console.log(chalk.gray("No components installed. Add one with 'dropui add <component>'."));
    return;
  }

  console.log("");
  console.log(chalk.bold("Installed components"));
  console.log(chalk.gray("  " + "-".repeat(44)));

  const width = Math.max(...entries.map(([name]) => name.length), 12);
  for (const [name, version] of entries.sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`  ${chalk.cyan(name.padEnd(width + 2))}${chalk.gray(`v${version}`)}`);
  }
  console.log("");
  console.log(chalk.gray(`${entries.length} component${entries.length === 1 ? "" : "s"} in dropui.lock`));
}

