import chalk from "chalk";
import { clearToken, getAuth } from "../utils/auth.js";

export default function logout() {
  const { token } = getAuth();
  clearToken();
  if (token) {
    console.log(chalk.green("✓ Logged out. Stored credentials removed."));
  } else {
    console.log(chalk.gray("No stored credentials found."));
  }
}
