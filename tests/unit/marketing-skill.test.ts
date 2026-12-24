import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseSkillMetadata } from "../../src/skills.js";
import { loadToolLock } from "../../src/tool-lock.js";

const skillDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "skills",
  "marketing",
  "marketing",
);
const skillFile = path.join(skillDir, "SKILL.md");

type PlaybookModule = {
  REPOSITORY: string;
  REF: string;
  ensureCheckout(options: {
    url: string;
    ref: string;
    cacheRoot: string;
  }): string;
  listPlaybooks(checkout: string): string[];
  resolvePlaybook(checkout: string, name: string): string;
};

const playbook = (await import(
  pathToFileURL(path.join(skillDir, "scripts", "playbook.mjs")).href
)) as PlaybookModule;

function git(cwd: string, ...args: string[]): string {
  return execFileSync(
    "git",
    ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args],
    { cwd, encoding: "utf8" },
  ).trim();
}

describe("marketing skill", () => {
  it("has metadata the toolkit parser accepts", () => {
    const parsed = parseSkillMetadata(skillFile);
    if ("error" in parsed) throw new Error(parsed.error);

    expect(parsed.metadata.name).toBe("marketing");
    expect(parsed.metadata.description?.length ?? 0).toBeLessThanOrEqual(1024);
  });

  it("keeps the script, the notice and tools.lock.json on one commit", () => {
    const locked =
      loadToolLock().tools.agentSkills.repositories.marketingSkills;
    const notice = fs.readFileSync(path.join(skillDir, "NOTICE.md"), "utf8");

    expect(locked).toEqual({
      source: "github",
      repository: playbook.REPOSITORY,
      ref: playbook.REF,
    });
    expect(notice.match(/\b[0-9a-f]{40}\b/g)).toEqual([playbook.REF]);
  });

  it("indexes every playbook once", () => {
    const index = fs
      .readFileSync(skillFile, "utf8")
      .split("## Index")[1]
      ?.split("\n## ")[0];
    const names = [...(index ?? "").matchAll(/`([a-z-]+)`/g)].map(
      ([, name]) => name,
    );

    expect(names).toHaveLength(53);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("marketing playbook script", () => {
  let root: string;
  let options: { url: string; ref: string; cacheRoot: string };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "marketing-skill-"));
    const upstream = path.join(root, "upstream");
    fs.mkdirSync(path.join(upstream, "skills", "copywriting"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(upstream, "skills", "copywriting", "SKILL.md"),
      "# Copywriting\n",
    );
    git(upstream, "init", "--quiet");
    git(upstream, "config", "uploadpack.allowAnySHA1InWant", "true");
    git(upstream, "add", ".");
    git(upstream, "commit", "--quiet", "-m", "pinned");
    options = {
      url: upstream,
      ref: git(upstream, "rev-parse", "HEAD"),
      cacheRoot: path.join(root, "cache"),
    };
    fs.writeFileSync(path.join(upstream, "later.md"), "unreviewed\n");
    git(upstream, "add", ".");
    git(upstream, "commit", "--quiet", "-m", "later");
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("checks out the pinned commit, not the branch head", () => {
    const checkout = playbook.ensureCheckout(options);

    expect(playbook.listPlaybooks(checkout)).toEqual(["copywriting"]);
    expect(fs.existsSync(path.join(checkout, "later.md"))).toBe(false);
    expect(fs.readdirSync(options.cacheRoot)).toEqual([options.ref]);
  });

  it("reuses an intact cache without the network", () => {
    const checkout = playbook.ensureCheckout(options);
    fs.rmSync(options.url, { recursive: true, force: true });

    expect(playbook.ensureCheckout(options)).toBe(checkout);
  });

  it("restores a cache that was changed after the clone", () => {
    const checkout = playbook.ensureCheckout(options);
    const file = playbook.resolvePlaybook(checkout, "copywriting");
    fs.writeFileSync(file, "tampered\n");

    playbook.ensureCheckout(options);

    expect(fs.readFileSync(file, "utf8")).toBe("# Copywriting\n");
  });

  it("leaves no partial cache when the clone fails", () => {
    expect(() =>
      playbook.ensureCheckout({ ...options, ref: "0".repeat(40) }),
    ).toThrow();
    expect(fs.readdirSync(options.cacheRoot)).toEqual([]);
  });

  it("rejects names outside the playbook list", () => {
    const checkout = playbook.ensureCheckout(options);

    for (const name of ["../../etc", "nope", ""]) {
      expect(() => playbook.resolvePlaybook(checkout, name)).toThrow(
        /Unknown playbook/,
      );
    }
  });
});
