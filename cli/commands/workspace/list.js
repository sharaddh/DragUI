import axios from "axios";
import chalk from "chalk";
import ora from "ora";

import { getAuth } from "../../utils/auth.js";
import { API_BASE } from "../../utils/config.js";

export default async function list() {
  const { token, role } = getAuth();

  if (!token) {
    process.exitCode = 1;
    console.log(chalk.red("Not logged in. Run 'dropui login' first."));
    return;
  }

  if (role !== "user") {
    process.exitCode = 1;
    console.log(chalk.red("Workspaces belong to user accounts. Run 'dropui login' with a user account."));
    return;
  }

  const spinner = ora("Fetching workspaces...").start();

  try {
    const res = await axios.get(`${API_BASE}/workspaces`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    });

    const workspaces = Array.isArray(res.data?.workspaces) ? res.data.workspaces : [];
    spinner.succeed(`${workspaces.length} workspace${workspaces.length === 1 ? "" : "s"} found`);

    if (!workspaces.length) {
      console.log(chalk.gray("No workspaces yet. Create one in the DropUI web app."));
      return;
    }

    console.table(
      workspaces.map((workspace) => ({
        id: workspace._id || workspace.id || "",
        name: workspace.name || "Untitled",
        slug: workspace.slug || "",
        role: workspace.role || workspace.myRole || "",
        members: Array.isArray(workspace.members) ? workspace.members.length : workspace.memberCount ?? "",
      }))
    );
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
