import fs from "fs";
import axios from "axios";
import chalk from "chalk";

import { getAuth } from "../utils/auth.js";
import { API_BASE, CLIENT_URL } from "../utils/config.js";

export default async function doctor() {
  const results = [];
  const record = (label, ok, detail = "") => {
    results.push({ ok });
    const icon = ok ? chalk.green("✓") : chalk.red("✗");
    console.log(`  ${icon} ${label}${detail ? chalk.gray(` — ${detail}`) : ""}`);
  };

  console.log("");
  console.log(chalk.bold("DropUI Doctor"));
  console.log("");

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  record("Node.js >= 22.13", nodeMajor > 22 || (nodeMajor === 22 && Number(process.versions.node.split(".")[1]) >= 13), `v${process.versions.node}`);

  record("package.json", fs.existsSync("package.json"), process.cwd());
  record("dropui.config.json", fs.existsSync("dropui.config.json"));
  const hasLock = fs.existsSync("dropui.lock");
  record("dropui.lock", true, hasLock ? "" : "not created yet");

  const { token, role } = getAuth();
  record(
    "Authentication",
    Boolean(token),
    token ? `signed in as ${role || "user"}` : `run 'dropui login' or 'dropui admin-login'`
  );

  console.log("");
  console.log(chalk.gray(`  API: ${API_BASE}`));
  console.log(chalk.gray(`  Client: ${CLIENT_URL}`));

  try {
    const res = await axios.get(`${API_BASE}/health`, { timeout: 90000 });
    record("API reachable", res.status >= 200 && res.status < 300, `HTTP ${res.status}`);
  } catch (error) {
    record("API reachable", false, error.response ? `HTTP ${error.response.status}` : error.message);
  }

  if (token) {
    try {
      const endpoint = role === "admin" ? "/admin-auth/profile" : "/auth/profile";
      const res = await axios.get(`${API_BASE}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 90000,
      });
      const account = res.data?.admin || res.data?.user || res.data || {};
      record("Session valid", true, account.adminId || account.username || account.email || role);
    } catch (error) {
      record("Session valid", false, error.response?.data?.message || error.message);
    }
  }

  const failures = results.filter((result) => !result.ok).length;
  console.log("");
  if (failures) {
    process.exitCode = 1;
    console.log(chalk.red(`${failures} check${failures === 1 ? "" : "s"} need attention.`));
  } else {
    console.log(chalk.green("All checks passed."));
  }
}
