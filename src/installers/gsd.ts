import os from "node:os";
import path from "node:path";
import { codexHomeLinksIntoSharedHome } from "../codex-home.js";
import { err, info, ok, step } from "../logger.js";
import { hasSelectedGsdRuntime, selectedGsdArgs } from "../runtimes.js";
import { state } from "../state.js";
import { requireCommand, requireNode, run } from "../system.js";

// GSD refuses to write through links, and its opt-in replaces the gsd-core link
// with a private copy. Installing into the shared home keeps the links and
// updates every Orca account at once.
function sharedCodexHome(): string | undefined {
  if (!state.runtimes.codex || state.gsdScope === "local") return undefined;
  const home = os.homedir();
  const codexHome = process.env.CODEX_HOME;
  return codexHomeLinksIntoSharedHome({ home, codexHome })
    ? path.join(home, ".codex")
    : undefined;
}

export function installGsd(): boolean {
  step("GSD");
  console.log(
    "   Get-shit-done workflows for planning, execution and verification",
  );

  requireNode(24);
  requireCommand("npx");

  if (!hasSelectedGsdRuntime()) {
    ok("No GSD-supported runtimes selected; skipping GSD installer");
    return true;
  }

  info("Running GSD installer for selected runtimes...");
  const codexHome = sharedCodexHome();
  if (codexHome) {
    info(`CODEX_HOME links into ${codexHome}; installing GSD for Codex there`);
  }
  const result = run(
    "npx",
    ["-y", state.gsdPackage, ...selectedGsdArgs()],
    codexHome ? { env: { ...process.env, CODEX_HOME: codexHome } } : {},
  );
  if (result.ok) {
    ok("GSD installer completed");
    return true;
  }

  err("GSD installer failed");
  return false;
}
