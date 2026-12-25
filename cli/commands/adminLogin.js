import inquirer from "inquirer";
import axios from "axios";
import chalk from "chalk";
import ora from "ora";

import { saveToken } from "../utils/auth.js";
import { API_BASE } from "../utils/config.js";

export default async function adminLogin() {
  const { adminId, password } = await inquirer.prompt([
    {
      name: "adminId",
      message: "Admin ID",
      validate: (value) => value.trim().length > 0 || "Enter your admin ID",
    },
    {
      type: "password",
      name: "password",
      message: "Password",
      validate: (value) => value.length > 0 || "Enter your password",
    },
  ]);

  const spinner = ora("Signing in as admin...").start();

  try {
    const res = await axios.post(
      `${API_BASE}/admin-auth/login`,
      { adminId: adminId.trim(), password },
      { timeout: 15000 }
    );

    const token = res.data?.token;
    if (!token) throw new Error(res.data?.message || "No token returned");

    saveToken(token, "admin");

    let adminLabel = res.data.admin?.adminId || adminId.trim();
    try {
      const profile = await axios.get(`${API_BASE}/admin-auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      adminLabel = profile.data.admin?.adminId || adminLabel;
    } catch {
      // Keep the label from login response.
    }

    spinner.succeed(`Logged in as ${adminLabel} (admin)`);
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
