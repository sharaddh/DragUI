import axios from "axios";
import chalk from "chalk";

import { clearToken, getAuth } from "../utils/auth.js";
import { API_BASE } from "../utils/config.js";

export default async function whoami() {
  const { token, role } = getAuth();

  if (!token) {
    console.log(chalk.red("Not logged in. Run 'dropui login' or 'dropui admin-login'."));
    process.exitCode = 1;
    return;
  }

  try {
    const endpoint = role === "admin" ? "/admin-auth/profile" : "/auth/profile";
    const res = await axios.get(`${API_BASE}${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000,
    });

    if (role === "admin") {
      const admin = res.data.admin || res.data;
      console.log(`${chalk.green("✓")} ${chalk.bold(admin.adminId || "admin")} ${chalk.gray("(admin)")}`);
      if (admin.email) console.log(chalk.gray(`  ${admin.email}`));
    } else {
      const user = res.data.user || res.data;
      console.log(
        `${chalk.green("✓")} ${chalk.bold(user.username || user.email || "user")} ${chalk.gray("(user)")}`
      );
      if (user.email) console.log(chalk.gray(`  ${user.email}`));
      if (user.plan) console.log(chalk.gray(`  Plan: ${user.plan}`));
    }
  } catch (error) {
    process.exitCode = 1;
    if (error.response?.status === 401) {
      clearToken();
      console.log(chalk.red("Session expired or invalid. Please log in again."));
    } else {
      console.log(chalk.red(error.response?.data?.message || error.message));
    }
  }
}
