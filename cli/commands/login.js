import http from "http";
import { spawn } from "child_process";
import inquirer from "inquirer";
import axios from "axios";
import chalk from "chalk";
import ora from "ora";

import { saveToken } from "../utils/auth.js";
import { API_BASE } from "../utils/config.js";

const api = axios.create({ baseURL: API_BASE, timeout: 90000 });

function openBrowser(url) {
  const platform = process.platform;
  const command = platform === "darwin" ? "open" : platform === "win32" ? "cmd" : "xdg-open";
  const args = platform === "win32" ? ["/c", "start", "", url] : [url];
  try {
    const child = spawn(command, args, { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {
    // The URL is printed so the user can open it manually.
  }
}

function browserOAuth(provider) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer;

    const server = http.createServer((req, res) => {
      try {
        const url = new URL(req.url, "http://127.0.0.1");
        const token = url.searchParams.get("token");
        const error = url.searchParams.get("error");

        if (!token && !error) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("Waiting for DropUI sign-in...");
          return;
        }

        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          token
            ? "<html><body style=\"font-family:system-ui;padding:40px;text-align:center\"><h2>✓ DropUI CLI signed in</h2><p>You can close this window and return to the terminal.</p></body></html>"
            : "<html><body style=\"font-family:system-ui;padding:40px;text-align:center\"><h2>Sign-in failed</h2><p>You can close this window and try again.</p></body></html>"
        );

        settled = true;
        clearTimeout(timer);
        server.close();
        if (token) resolve(token);
        else reject(new Error(error || "OAuth sign-in failed"));
      } catch (error) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Authentication error");
      }
    });

    server.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });

    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      const redirect = `http://127.0.0.1:${port}/callback`;
      const authUrl = `${API_BASE}/auth/${provider}?redirect=${encodeURIComponent(redirect)}`;
      console.log(chalk.gray("Opening your browser to finish sign-in..."));
      console.log(chalk.cyan(authUrl));
      console.log(chalk.gray("If the browser does not open, copy the URL above into a browser."));
      openBrowser(authUrl);

      timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        server.close();
        reject(new Error("Timed out waiting for browser sign-in"));
      }, 120000);
    });
  });
}

async function verifyUserToken(token) {
  const res = await api.get("/auth/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.user || res.data;
}

export default async function login() {
  const { method } = await inquirer.prompt([
    {
      type: "select",
      name: "method",
      message: "How would you like to sign in?",
      choices: [
        { name: "Email & password", value: "password" },
        { name: "Continue with Google (browser)", value: "google" },
        { name: "Continue with GitHub (browser)", value: "github" },
        { name: "Paste an access token", value: "token" },
      ],
    },
  ]);

  try {
    let token;
    let user;

    if (method === "password") {
      const answers = await inquirer.prompt([
        {
          name: "email",
          message: "Email",
          validate: (value) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || "Enter a valid email address",
        },
        {
          type: "password",
          name: "password",
          message: "Password",
          validate: (value) => value.length > 0 || "Enter your password",
        },
      ]);

      const spinner = ora("Signing in...").start();
      try {
        const res = await api.post("/auth/login", {
          email: answers.email.trim().toLowerCase(),
          password: answers.password,
        });
        token = res.data.token;
        user = res.data.user;
        if (!token) throw new Error(res.data.message || "No token returned");
        spinner.succeed("Signed in");
      } catch (error) {
        spinner.fail(chalk.red(error.response?.data?.message || error.message));
        process.exitCode = 1;
        return;
      }
    } else if (method === "google" || method === "github") {
      const { data } = await api.get("/auth/providers").catch((error) => {
        // Older DropUI servers do not expose provider availability.
        if (error.response?.status === 404) return { data: {} };
        throw error;
      });
      if (data[method] === false) {
        throw new Error("This provider is disabled. Run dropui login and choose email and password.");
      }
      token = await browserOAuth(method);
      const spinner = ora("Verifying session...").start();
      try {
        user = await verifyUserToken(token);
        spinner.succeed("Signed in with browser");
      } catch (error) {
        spinner.fail(chalk.red(error.response?.data?.message || error.message));
        process.exitCode = 1;
        return;
      }
    } else {
      const answers = await inquirer.prompt([
        {
          name: "token",
          message: "Access token",
          validate: (value) => value.trim().length > 0 || "Paste a token",
        },
      ]);
      token = answers.token.trim();
      const spinner = ora("Verifying token...").start();
      try {
        user = await verifyUserToken(token);
        spinner.succeed("Token verified");
      } catch (error) {
        spinner.fail(chalk.red(error.response?.data?.message || error.message));
        process.exitCode = 1;
        return;
      }
    }

    saveToken(token, "user");
    const label = user?.username || user?.email || "user";
    console.log(chalk.green(`✓ Logged in as ${label} (user)`));
    if (user?.email) console.log(chalk.gray(`  ${user.email}`));
  } catch (error) {
    process.exitCode = 1;
    console.error(chalk.red(error.response?.data?.message || error.message));
  }
}
