#!/usr/bin/env node
// Resolves a playbook from the pinned marketingskills commit, cloning it once.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPOSITORY = "coreyhaines31/marketingskills";
// Keep equal to tools.agentSkills.repositories.marketingSkills.ref in tools.lock.json.
export const REF = "52e78c716af775e50b80f72025413872aa0b09b5";

function git(cwd, ...args) {
  return execFileSync("git", ["-c", "core.hooksPath=/dev/null", ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 120_000,
  }).trim();
}

function isIntact(checkout, ref) {
  if (!fs.existsSync(path.join(checkout, ".git"))) return false;
  try {
    return (
      git(checkout, "rev-parse", "HEAD") === ref &&
      git(checkout, "status", "--porcelain", "--ignored") === ""
    );
  } catch {
    return false;
  }
}

export function ensureCheckout({
  url = `https://github.com/${REPOSITORY}.git`,
  ref = REF,
  cacheRoot = path.join(
    os.homedir(),
    ".cache",
    "agent-toolkit",
    "marketingskills",
  ),
} = {}) {
  const checkout = path.join(cacheRoot, ref);
  if (isIntact(checkout, ref)) return checkout;

  fs.mkdirSync(cacheRoot, { recursive: true });
  const staging = fs.mkdtempSync(path.join(cacheRoot, ".staging-"));
  try {
    git(staging, "init", "--quiet");
    git(staging, "config", "core.autocrlf", "false");
    git(staging, "fetch", "--quiet", "--depth", "1", url, ref);
    git(staging, "checkout", "--quiet", "--detach", ref);
    if (!isIntact(staging, ref)) {
      throw new Error(`Fetched commit does not match the pin ${ref}`);
    }
    fs.rmSync(checkout, { recursive: true, force: true });
    fs.renameSync(staging, checkout);
  } catch (error) {
    fs.rmSync(staging, { recursive: true, force: true });
    // Another session may have finished the same clone first.
    if (isIntact(checkout, ref)) return checkout;
    throw error;
  }
  return checkout;
}

export function listPlaybooks(checkout) {
  const skillsDir = path.join(checkout, "skills");
  return fs
    .readdirSync(skillsDir)
    .filter((name) => fs.existsSync(path.join(skillsDir, name, "SKILL.md")))
    .sort();
}

export function resolvePlaybook(checkout, name) {
  if (!listPlaybooks(checkout).includes(name)) {
    throw new Error(
      `Unknown playbook "${name}". Run with --list to see the available names.`,
    );
  }
  return path.join(checkout, "skills", name, "SKILL.md");
}

function main([name]) {
  if (!name || name === "--help") {
    console.log("Usage: node playbook.mjs <name> | --list");
    return name ? 0 : 2;
  }
  try {
    const checkout = ensureCheckout();
    console.log(
      name === "--list"
        ? listPlaybooks(checkout).join("\n")
        : resolvePlaybook(checkout, name),
    );
    return 0;
  } catch (error) {
    const detail = error?.stderr?.toString().trim() || error?.message;
    console.error(`marketing playbook: ${detail || error}`);
    return 1;
  }
}

if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = main(process.argv.slice(2));
}
