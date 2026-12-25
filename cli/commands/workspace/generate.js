import inquirer from "inquirer";
import axios from "axios";
import chalk from "chalk";
import ora from "ora";

import { getAuth } from "../../utils/auth.js";
import { API_BASE } from "../../utils/config.js";

function extractCode(data) {
  if (!data) return "";
  if (typeof data === "string") {
    const cleaned = data
      .trim()
      .replace(/^```(?:json|jsx|js|javascript|tsx|ts)?\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed.code === "string") return parsed.code;
    } catch {
      // Raw JSX/JS response
    }
    return cleaned;
  }
  if (typeof data.component?.code === "string") return data.component.code;
  if (typeof data.code === "string") return data.code;
  if (typeof data.data === "string") return extractCode(data.data);
  if (typeof data.data?.code === "string") return data.data.code;
  return "";
}

export default async function generate() {
  const { token, role } = getAuth();

  if (!token) {
    process.exitCode = 1;
    console.log(chalk.red("Not logged in. Run 'dropui admin-login' first."));
    return;
  }

  if (role !== "admin") {
    process.exitCode = 1;
    console.log(chalk.red("AI component generation requires an admin session."));
    console.log(chalk.gray("Run 'dropui admin-login' to authenticate as an administrator."));
    return;
  }

  const { prompt } = await inquirer.prompt([
    {
      name: "prompt",
      message: "Describe the component",
      validate: (value) => value.trim().length > 0 || "Enter a prompt",
    },
  ]);

  const spinner = ora("Generating component...").start();

  try {
    const res = await axios.post(
      `${API_BASE}/ai/generate`,
      { prompt: prompt.trim() },
      {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 120000,
      }
    );

    const code = extractCode(res.data);
    if (!code) {
      throw new Error("The AI response did not contain component code.");
    }

    spinner.succeed("Component generated");
    console.log("");
    console.log(code);
  } catch (error) {
    process.exitCode = 1;
    spinner.fail(chalk.red(error.response?.data?.message || error.message));
  }
}
