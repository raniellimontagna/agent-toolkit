import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { codexHomeLinksIntoSharedHome } from "../../src/codex-home.js";
import { installGsd } from "../../src/installers/gsd.js";
import { state } from "../../src/state.js";
import type { RunResult } from "../../src/system.js";

type RunCall = [string, string[]?, { env?: NodeJS.ProcessEnv }?];

const { runMock } = vi.hoisted(() => ({
  runMock: vi.fn(
    (..._call: unknown[]): RunResult => ({
      ok: true,
      status: 0,
      stdout: "",
      stderr: "",
    }),
  ),
}));

vi.mock("../../src/system.js", () => ({
  requireCommand: vi.fn(),
  requireNode: vi.fn(),
  run: runMock,
}));

let home: string;
let codexHome: string;
let originalRuntimes: typeof state.runtimes;
let originalScope: typeof state.gsdScope;

function linkIntoSharedHome(name: string): void {
  const target = path.join(home, ".codex", name);
  fs.mkdirSync(target, { recursive: true });
  fs.symlinkSync(target, path.join(codexHome, name), "junction");
}

function runs(): { flags: string[]; codexHome: string | undefined }[] {
  return (runMock.mock.calls as unknown as RunCall[]).map(
    ([, args = [], options]) => ({
      flags: args.slice(2),
      codexHome: options?.env?.CODEX_HOME,
    }),
  );
}

beforeEach(() => {
  home = fs.mkdtempSync(path.join(os.tmpdir(), "agent-toolkit-gsd-"));
  codexHome = path.join(home, "accounts", "one", "home");
  fs.mkdirSync(codexHome, { recursive: true });
  fs.mkdirSync(path.join(home, ".codex"));
  originalRuntimes = { ...state.runtimes };
  originalScope = state.gsdScope;
  Object.assign(state.runtimes, {
    claude: true,
    codex: true,
    opencode: false,
    gemini: false,
    antigravity: false,
  });
  state.gsdScope = "global";
  vi.spyOn(os, "homedir").mockReturnValue(home);
  vi.stubEnv("CODEX_HOME", codexHome);
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  runMock.mockClear();
  Object.assign(state.runtimes, originalRuntimes);
  state.gsdScope = originalScope;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fs.rmSync(home, { recursive: true, force: true });
});

describe("GSD installer", () => {
  it("leaves the environment alone for a plain Codex home", () => {
    fs.mkdirSync(path.join(codexHome, "agents"));

    expect(installGsd()).toBe(true);
    expect(runs()).toEqual([
      { flags: ["--global", "--claude", "--codex"], codexHome: undefined },
    ]);
  });

  it("installs into ~/.codex when the Codex home links into it", () => {
    linkIntoSharedHome("gsd-core");
    linkIntoSharedHome("agents");

    expect(installGsd()).toBe(true);
    expect(runs()).toEqual([
      {
        flags: ["--global", "--claude", "--codex"],
        codexHome: path.join(home, ".codex"),
      },
    ]);
  });

  it("reports a failed GSD run", () => {
    linkIntoSharedHome("gsd-core");
    runMock.mockReturnValueOnce({
      ok: false,
      status: 1,
      stdout: "",
      stderr: "",
    });

    expect(installGsd()).toBe(false);
  });

  it("does not redirect when Codex is not selected", () => {
    state.runtimes.codex = false;
    linkIntoSharedHome("gsd-core");

    installGsd();
    expect(runs()).toEqual([
      { flags: ["--global", "--claude"], codexHome: undefined },
    ]);
  });

  it("does not redirect a local install", () => {
    state.gsdScope = "local";
    linkIntoSharedHome("gsd-core");

    installGsd();
    expect(runs()).toEqual([
      { flags: ["--local", "--claude", "--codex"], codexHome: undefined },
    ]);
  });
});

describe("codexHomeLinksIntoSharedHome", () => {
  const check = () => codexHomeLinksIntoSharedHome({ home, codexHome });

  it("rejects a home where one link leaves ~/.codex", () => {
    linkIntoSharedHome("gsd-core");
    const outside = path.join(home, "outside");
    fs.mkdirSync(outside);
    fs.symlinkSync(outside, path.join(codexHome, "agents"), "junction");

    expect(check()).toBe(false);
  });

  it("rejects a link to ~/.codex itself and a sibling with the same prefix", () => {
    fs.symlinkSync(
      path.join(home, ".codex"),
      path.join(codexHome, "agents"),
      "junction",
    );
    expect(check()).toBe(false);

    fs.rmSync(path.join(codexHome, "agents"), { recursive: true });
    const sibling = path.join(home, ".codex-other");
    fs.mkdirSync(sibling);
    fs.symlinkSync(sibling, path.join(codexHome, "agents"), "junction");
    expect(check()).toBe(false);
  });

  it("rejects a dangling link", () => {
    linkIntoSharedHome("gsd-core");
    fs.rmSync(path.join(home, ".codex", "gsd-core"), { recursive: true });

    expect(check()).toBe(false);
  });

  it("returns false when there is no link, no CODEX_HOME or no ~/.codex", () => {
    expect(check()).toBe(false);
    expect(codexHomeLinksIntoSharedHome({ home, codexHome: undefined })).toBe(
      false,
    );
    linkIntoSharedHome("gsd-core");
    expect(
      codexHomeLinksIntoSharedHome({
        home: path.join(home, "missing"),
        codexHome,
      }),
    ).toBe(false);
  });
});
