import fs from "node:fs";

export function detectFramework() {
  for (const framework of ["next", "vite"]) {
    if (["js", "mjs", "cjs", "ts", "mts", "cts"].some(ext =>
      fs.existsSync(`${framework}.config.${ext}`)
    )) return framework;
  }
  return "react";
}
