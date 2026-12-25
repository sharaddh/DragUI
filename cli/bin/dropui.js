#!/usr/bin/env node
import fs from "fs";
import { Command } from "commander";

import loginCommand from "../commands/login.js";
import adminLoginCommand from "../commands/adminLogin.js";
import whoamiCommand from "../commands/whoami.js";
import logoutCommand from "../commands/logout.js";
import projectsCommand from "../commands/projects.js";
import pullCommand from "../commands/pull.js";
import initCommand from "../commands/init.js";
import searchCommand from "../commands/search.js";
import addCommand from "../commands/add.js";
import listCommand from "../commands/list.js";
import updateCommand from "../commands/update.js";
import removeCommand from "../commands/remove.js";
import publishCommand from "../commands/publish.js";
import syncCommand from "../commands/sync.js";
import validateCommand from "../commands/validate.js";
import doctorCommand from "../commands/doctor.js";
import workspaceListCommand from "../commands/workspace/list.js";
import workspaceGenerateCommand from "../commands/workspace/generate.js";

const pkg = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")
);

const program = new Command();

program
  .name("dropui")
  .description("DropUI CLI — pull visual projects and manage registry components")
  .version(pkg.version, "-v, --version", "Print the CLI version")
  .showHelpAfterError("(run with --help for usage)");

// ---- Account ----
program
  .command("login")
  .description("Sign in with email & password, Google/GitHub in the browser, or a token")
  .action(loginCommand);

program
  .command("admin-login")
  .description("Sign in as a platform admin")
  .action(adminLoginCommand);

program
  .command("whoami")
  .description("Show the signed-in account and role")
  .action(whoamiCommand);

program
  .command("logout")
  .description("Clear stored credentials")
  .action(logoutCommand);

// ---- Projects ----
program
  .command("projects")
  .description("List your projects with their pull ids")
  .action(projectsCommand);

program
  .command("pull <projectId>")
  .description("Export a project as design.json, index.html, Component.jsx and README.md")
  .option("-d, --dir <dir>", "Output directory")
  .action(pullCommand);

// ---- Components / registry ----
program
  .command("init")
  .description("Create dropui.config.json in the current project")
  .action(initCommand);

program
  .command("search <query>")
  .description("Search the public component registry")
  .action(searchCommand);

program
  .command("add <component>")
  .description("Install a registry component into componentsDir")
  .action(addCommand);

program
  .command("list")
  .description("List locally installed components")
  .action(listCommand);

program
  .command("update <component>")
  .description("Update an installed component to the latest version")
  .action(updateCommand);

program
  .command("remove <component>")
  .description("Uninstall a component")
  .action(removeCommand);

program
  .command("publish [dir]")
  .description("Publish .jsx files from a directory to the registry (admin)")
  .action(publishCommand);

program
  .command("sync")
  .description("Fetch the registry index and show its size")
  .action(syncCommand);

program
  .command("validate")
  .description("Check that required project files exist")
  .action(validateCommand);

program
  .command("doctor")
  .description("Run environment and connection diagnostics")
  .action(doctorCommand);

// ---- Workspaces ----
const workspace = program
  .command("workspace")
  .description("Manage workspaces");

workspace
  .command("list")
  .description("List your workspaces")
  .action(workspaceListCommand);

workspace
  .command("generate")
  .description("Generate a component from a prompt (admin)")
  .action(workspaceGenerateCommand);

program
  .parseAsync(process.argv)
  .catch((error) => {
    process.exitCode = 1;
    console.error(error?.message || error);
  });
