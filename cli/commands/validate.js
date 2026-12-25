import fs from "fs";
import chalk from "chalk";
import { getConfig } from "../utils/config.js";
import { readLockfile, getLockfilePath } from "../utils/lockfile.js";

export default function validate() {
  const errors = [];
  const checks = [];

  const check = (label, ok, hint) => {
    checks.push({ label, ok, hint });
    if (!ok) errors.push(hint ? `${label}: ${hint}` : label);
  };

  check("package.json", fs.existsSync("package.json"), "Run this inside a project root.");

  let config = null;
  try {
    config = getConfig();
    check("dropui.config.json", true);
  } catch (error) {
    check("dropui.config.json", false, error.message);
  }

  if (config) {
    const dir = config.componentsDir || "src/components";
    check(`componentsDir (${dir})`, fs.existsSync(dir), "Run 'dropui init' or create the directory.");
  }

  const lockPath = getLockfilePath();
  if (fs.existsSync(lockPath)) {
    try {
      const lock = readLockfile();
      check("dropui.lock", true);
      if (config) {
        const dir = config.componentsDir || "src/components";
        for (const [name, files] of Object.entries(lock.files || {})) {
          for (const file of files || []) {
            const target = `${dir}/${String(file).replace(/^[/\\]+/, "")}`;
            if (!fs.existsSync(target)) {
              errors.push(`Missing installed file for ${name}: ${target}`);
            }
          }
        }
      }
    } catch (error) {
      check("dropui.lock", false, error.message);
    }
  } else {
    checks.push({ label: "dropui.lock", ok: true, hint: "not created yet" });
  }

  console.log("");
  for (const item of checks) {
    const icon = item.ok ? chalk.green("✓") : chalk.red("✗");
    const hint = !item.ok && item.hint ? chalk.gray(` — ${item.hint}`) : "";
    console.log(`${icon} ${item.label}${hint}`);
  }

  if (errors.length) {
    process.exitCode = 1;
    console.log("");
    console.log(chalk.red(`Validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}).`));
    return;
  }

  console.log("");
  console.log(chalk.green("✓ Project is valid"));
}
