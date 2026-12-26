# Getting Started

This guide takes you from prerequisites to a verified Agent Toolkit installation, then explains how to repair or remove the skill paths the toolkit records.

## Prerequisites

- `Node.js >=24` with `npm` and `npx`.
- Git when installing the default third-party Agent Skills bundles.
- `uv` for the default Graphify installer, or `pipx` when you set `GRAPHIFY_INSTALLER=pipx`.
- A supported platform. The complete default path has pinned RTK binaries for macOS arm64/x64, Linux arm64/x64, and Windows x64. Other operating-system or architecture combinations require a manual RTK install.
- Any runtime CLIs you already use: `claude`, `codex`, `opencode`, `gemini`, or `agy`. They are optional before the first run; pass `--install-missing-clis` to let Agent Toolkit install or update selected CLIs. Antigravity uses its official installer rather than npm.

The `npx` entry point is the portable installation path. The checkout wrapper requires Bash, so Windows users should prefer `npx` unless they are working in a compatible Bash environment.

## Interactive Installation with npx

1. Start the installer without selection flags:

   ```bash
   npx -y @ranimontagna/agent-toolkit
   ```

2. Select tools, target runtimes, and either global or local scope. If you include Custom Skills, you can refine the selection by package, scope, or exact skill.
3. Review the detected status and final plan, then confirm the installation.

The interactive menu does not install missing runtime CLIs unless you explicitly approve that step.

## Run from a Local Checkout

Use the compatibility wrapper when developing the toolkit or testing an unpublished checkout:

```bash
git clone https://github.com/raniellimontagna/agent-toolkit.git
cd agent-toolkit
corepack prepare pnpm@11.8.0 --activate
pnpm install --frozen-lockfile
pnpm run build
bash setup-agent-toolkit.sh
```

The wrapper validates Node.js 24+, then delegates to the compiled Node CLI in `dist/`. It accepts the same flags as the `npx` command.

## Choose Tools

For a non-interactive install of the default tool set, combine `--all` with a runtime selector:

```bash
npx -y @ranimontagna/agent-toolkit --all --codex
```

`--all` selects RTK, Caveman, Graphify, Improve, Frontend Skills, Planning Skills, Research Skills, and bundled Custom Skills. Three tools are opt-in and need their own run:

- **Superpowers** and **GSD** are full workflows that load in every session, so install them only where you use them. GSD accepts `--local` to stay inside one project.
- **Agent Browser** installs its pinned CLI, provisions Chrome for Testing, and copies its agent skill.

```bash
npx -y @ranimontagna/agent-toolkit --superpowers-only --claude
npx -y @ranimontagna/agent-toolkit --gsd-only --claude --local
npx -y @ranimontagna/agent-toolkit --agent-browser-only --codex
```

Use one `--<tool>-only` flag when you want a single tool. If multiple `-only` flags are supplied, the later selector replaces the earlier one; use `--all` with `--no-<tool>` exclusions for a combined non-interactive selection.

## Choose Runtimes

Agent Toolkit targets Claude Code, Codex CLI, OpenCode, Gemini CLI, and Antigravity. The bare selectors `--claude`, `--codex`, `--opencode`, `--gemini`, and `--antigravity` are mutually exclusive: a later bare selector replaces the earlier one.

For multiple runtimes, select all runtimes and exclude the ones you do not want. This example targets Claude Code, Codex CLI, and OpenCode:

```bash
npx -y @ranimontagna/agent-toolkit \
  --all \
  --all-runtimes \
  --no-gemini \
  --no-antigravity
```

Do not combine bare runtime selectors to express a multi-runtime selection.

## Choose Global or Local Scope

`--global` is the default. It installs runtime assets in user configuration directories and keeps the global manifest under the user's Agent Toolkit state directory.

`--local` targets the current project. Supported integrations use project-specific destinations, Graphify receives its project flag, and the manifest is written below the project's `.agent-toolkit/` directory.

Run a local install from the project you intend to configure:

```bash
npx -y @ranimontagna/agent-toolkit --skills-only --codex --local
```

## Select Custom Skills

Bundled Custom Skills use repository-relative paths below `skills/`. Filters are repeatable and can be combined; package filtering runs first, scope filtering narrows the result, and exact paths select individual skills from the remaining set. The `security` package contains authorized, non-destructive application and code security review skills; use `--skills-package security` or `--skills-scope security` to select only that package or scope.

Select a first-level package:

```bash
npx -y @ranimontagna/agent-toolkit \
  --skills-only \
  --codex \
  --local \
  --skills-package backend
```

Select a nested scope:

```bash
npx -y @ranimontagna/agent-toolkit \
  --skills-only \
  --codex \
  --local \
  --skills-scope backend/java
```

Select one exact skill path:

```bash
npx -y @ranimontagna/agent-toolkit \
  --skills-only \
  --codex \
  --local \
  --skills-path frontend/react/react-testing
```

Use `--skills-list` to inspect the current package, scope, and path inventory before selecting filters.

## Preview, Install, and Verify

Preview the exact plan before allowing mutations:

```bash
npx -y @ranimontagna/agent-toolkit --all --codex --dry-run
```

If the plan is correct, run the same selection without `--dry-run`:

```bash
npx -y @ranimontagna/agent-toolkit --all --codex
```

After installation, inspect the selected tools and runtime as machine-readable output:

```bash
npx -y @ranimontagna/agent-toolkit --doctor --json --codex
```

`--status` is an alias for `--doctor`. Doctor reports missing tools or runtime CLIs but does not install them.

## Manifest, Repair, and Uninstall

Agent Toolkit currently writes manifest entries only for Custom Skills installed through its Custom Skills installer, including skills loaded from an alternate source directory selected with `--skills-dir`. The versioned manifest records its scope and generation time, plus each recorded Custom Skill's runtime, source, absolute destination, and installation time. External Agent Skills bundles such as Improve, Frontend Skills, Planning Skills, and Agent Browser are not recorded; neither are RTK, Caveman, Superpowers, Graphify, GSD, or runtime CLIs. Local and global scopes use separate manifests.

Repair re-runs the selected installers, but only successful Custom Skill installations handled by the Custom Skills installer update or insert manifest entries and refresh the manifest generation time. This includes toolkit-managed copies from an alternate `--skills-dir` source and successful installs delegated to Gemini CLI. External Agent Skills bundles and other tools may be reinstalled by their own installers; `--repair` does not bring them under manifest management:

```bash
npx -y @ranimontagna/agent-toolkit --repair --all --codex
```

Preview manifest-backed removal before deleting anything:

```bash
npx -y @ranimontagna/agent-toolkit \
  --uninstall \
  --skills-only \
  --codex \
  --dry-run
```

Then remove the validated entries for the selected runtime:

```bash
npx -y @ranimontagna/agent-toolkit --uninstall --skills-only --codex
```

Uninstall removes only manifest-recorded Custom Skill destinations created by the Custom Skills installer, including recorded copies sourced through `--skills-dir`, and only when they are direct, contained children of recognized runtime skill roots. It does not uninstall external Agent Skills bundles or other tools, sweep unrecorded files, or remove arbitrary directories. If a destination escapes its expected root, changes identity during removal, or otherwise fails safety validation, removal is rejected and the manifest is preserved for review or retry.

## Run Ariadne

Run Ariadne from the Git repository it will modify. `init` auto-detects package
quality checks: it prefers `check`; otherwise it uses available `lint`,
`typecheck`, and `test` scripts in that order. It can also select a runtime when
exactly one healthy or unverified supported runtime is available. Pass `--check`
or `--runtime` to override those choices; a non-interactive init with no
detected check requires `--check`.

```bash
npx -y @ranimontagna/agent-toolkit ariadne init \
  --runtime codex \
  --check "pnpm test"
npx -y @ranimontagna/agent-toolkit ariadne doctor
npx -y @ranimontagna/agent-toolkit ariadne run --dry-run
npx -y @ranimontagna/agent-toolkit ariadne run
npx -y @ranimontagna/agent-toolkit ariadne status
```

`init` creates schema-version-1 `.ariadne/config.json` and `.ariadne/prd.json`, an empty `.ariadne/progress.md`, `.ariadne/archive/`, `.ariadne/runs/`, and the required `.gitignore` entries for `.ariadne/lock`, `.ariadne/runs/`, `.ariadne-quarantine.json`, and `.ariadne-quarantine.checkpoint.json`. If a repository-root `prd.json` exists in canonical, Ralph, or Helix form, `init` normalizes it and archives a copy of the imported source under `.ariadne/archive/`; review the canonical result before running. The `ariadne-prd` companion skill can author or refine the canonical backlog with one-iteration stories and explicit acceptance evidence.

A normal run is autonomous: the selected runtime receives headless project access, implements one story at a time, and writes structured evidence. Ariadne validates the result and acceptance criteria, runs every configured quality check, transitions the story, and creates the commit. Ariadne never pushes and never resets, reverts, cleans, checks out over changes, or discards a failed diff. The runtime agent is explicitly forbidden from committing or editing `.ariadne/prd.json` and `.ariadne/progress.md`.

### Recovery and logs

Process, result, criterion, and check failures preserve the diff and retry the
same `in_progress` story. After the configured attempt limit (default `3`),
Ariadne marks it `blocked` and later runs stop. Doctor reports the blocked story
as the owner of its intentionally preserved dirty diff rather than treating it
as unrelated worktree dirtiness. A commit or staging failure instead leaves
the story `in_progress`, records the failure, and preserves the worktree diff,
original shared-index state, and run progress for manual resolution and a deliberate resume; it is not retried
or blocked automatically. Use `status`, `doctor`, `.ariadne/progress.md`, and
the latest `.ariadne/runs/<run-id>/` artifacts to identify the failure. A run
directory can contain `prompt.md`, `attempt.json`, `process.json`, `result.json`,
`checks.json`, `failure.json`, or `stop.json`, depending on where it stopped.
Durable progress includes only sanitized validated summaries, changed-file
names, reusable learnings, and structured check status/duration. Raw process
output and its paths stay under the ignored run directory. Ariadne pins those
log leaves and the state/run/lock directories by filesystem identity and stops
structurally if a runtime relocates, hard-links, or replaces them.

Repair the cause without discarding the preserved diff. A human operator may then deliberately change the blocked story in `.ariadne/prd.json` to `pending` or `in_progress` and rerun `doctor` before resuming. A stale lock is reported by `doctor`; do not remove a live lock. Interrupted and budget-exhausted runs preserve the active story for continuation.

If a runtime changes the certified branch reference or `HEAD`, edits `.ariadne/prd.json` or `.ariadne/progress.md`, or breaks a pinned operational boundary, Ariadne writes the repository-root `.ariadne-quarantine.json`. Its location is independent of the replaceable `.ariadne/runs/` tree. The ignored `.ariadne-quarantine.checkpoint.json` persists the last certified ref/`HEAD` and exact PRD/progress certificates; a canonical progress marker makes that checkpoint mandatory after execution begins. Every later `init`, normal run, or dry run therefore validates the earlier ownership boundary and exits with a state error before probing or mutation when the checkpoint is missing, malformed, or mismatched. `status` and `doctor` remain available. Inspect the marker, recorded ref/HEAD, canonical files, run evidence, and preserved diff; restore the intended Git/canonical/operational state yourself. Only after that deliberate recovery should you remove the quarantine marker and rerun `doctor`. Ariadne never rebases the illicit state as a new baseline and never removes the marker automatically.

### Exit codes

| Code | Meaning |
|---|---|
| `0` | Successful read-only command, initialization, or complete run. |
| `1` | Incomplete, blocked, or budget-exhausted run. |
| `2` | Invalid Ariadne command or flags. |
| `3` | Runtime detection/invocation or unexpected operational failure. |
| `4` | Invalid Git/state/schema, structural failure, or Doctor errors. |
| `130` | Interrupted run. |

## Common Problems

### A runtime CLI is missing

Run Doctor for the intended runtime. Install the CLI yourself, or let Agent Toolkit install or update the selected CLI:

```bash
npx -y @ranimontagna/agent-toolkit \
  --skills-only \
  --gemini \
  --install-missing-clis
```

### npm reports `EACCES`

Prefer a Node version manager so global npm packages belong to your user. If you keep the current Node installation, move npm's global prefix to a user-writable directory:

```bash
npm config set prefix ~/.npm-global
export PATH="$HOME/.npm-global/bin:$PATH"
```

Retry the installer after opening a new shell or exporting the updated path. Avoid solving this with a privileged global npm install.

### Graphify cannot find its installer

Graphify uses `uv` by default. Install `uv`, or install `pipx` and select it explicitly:

```bash
GRAPHIFY_INSTALLER=pipx \
  npx -y @ranimontagna/agent-toolkit --graphify-only --codex
```

Only `uv` and `pipx` are accepted installer choices. If Graphify installs outside `PATH`, add the reported executable directory to `PATH` and retry.

### A target path is already a file

Agent Toolkit will not replace a file with a skill directory. Remove or rename the reported file, confirm that the intended parent path is a directory, and rerun the same command.

### An external source is rejected

External package versions, repository commits, checksums, and source identities are immutable by default. Remove the override to use `tools.lock.json`, or update that lock through review. `--allow-mutable-sources` also permits mutable versions, source-identity changes, and alternate lock files, so use it only when you explicitly accept that trust change.

## Next Steps

- [Configuration](CONFIGURATION.md) — environment variables, defaults, and source overrides
- [Architecture](ARCHITECTURE.md) — components, install flow, and trust boundaries
- [Testing](TESTING.md) — unit, integration, and release-gate commands
- [Security](../SECURITY.md) — vulnerability reporting and supply-chain controls
- [Changelog](../CHANGELOG.md) — release history and upgrade context
