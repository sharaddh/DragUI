import { execFileSync } from "child_process";
import { detectPackageManager } from "./packageManager.js";

// Accepts plain package names, scoped packages and version specifiers.
const SAFE_PACKAGE =
  /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*(?:@[a-zA-Z0-9._^~*<>=|-]+)?$/;

export default function installPackages(packages = []) {
  const requested = (Array.isArray(packages) ? packages : [])
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  if (!requested.length) return;

  const safe = requested.filter((name) => SAFE_PACKAGE.test(name) && !name.startsWith("-"));

  if (!safe.length) {
    throw new Error("Dependency names contain invalid package specifiers");
  }

  const unique = [...new Set(safe)];
  const manager = detectPackageManager();

  let command = "npm";
  let args = ["install", ...unique];

  if (manager === "pnpm") {
    command = "pnpm";
    args = ["add", ...unique];
  } else if (manager === "yarn") {
    command = "yarn";
    args = ["add", ...unique];
  }

  execFileSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
}
