# Architecture

## System Overview

Agent Toolkit is a layered Node.js command-line installer that turns command-line arguments, interactive answers, environment-backed defaults, and a validated catalog of lock-backed external sources into a resolved set of tools, runtimes, and install scope. A central orchestrator validates applicable provenance and prerequisites, delegates work to tool-specific adapters, installs supported skills into runtime-specific targets, records the Custom Skill paths it manages, and reports human-readable status with JSON available for supported read-only operations. The project is intentionally adapter-based: selection and policy remain in shared modules, while installers own the commands required by each external tool.

## Component and Data Flow

```mermaid
flowchart LR
  CLI[CLI entrypoint] --> Selection[Arguments or interactive menu]
  Selection --> State[Resolved tools runtimes and scope]
  Lock[tools.lock.json] --> Provenance[Identity and immutability checks]
  State --> Installers[Tool and skill installers]
  Provenance --> Installers
  Installers --> Targets[Runtime target directories]
  Installers --> Manifest[Managed-file manifest]
  Manifest --> Lifecycle[Doctor repair and uninstall]
```

The installed commands declared in [`package.json`](../package.json) resolve to the generated `dist/bin/agent-toolkit.js` artifact. Its authoring source is [`bin/agent-toolkit.ts`](../bin/agent-toolkit.ts), which calls `runInstaller()` and converts expected `InstallerError` failures into a concise error and nonzero process exit.

A normal invocation follows this path:

1. Importing [`src/state.ts`](../src/state.ts) loads and validates [`tools.lock.json`](../tools.lock.json), combines locked values with supported environment overrides, and initializes the singleton selection state. [`src/args.ts`](../src/args.ts) then applies command-line selectors and operation flags. `--all` selects the default tool set and leaves the tools in `optInToolNames` (Superpowers, GSD and Agent Browser) disabled; each one requires its own `--*-only` selector.
2. Read-only operations such as skill listing, catalog auditing, lock-update reporting, and Doctor return early. Otherwise, [`src/menu.ts`](../src/menu.ts) collects tools, runtimes, scope, optional runtime CLI installation, and Custom Skill filters when no noninteractive selector was supplied. The menu's “All tools” choice also excludes them, but an opt-in tool picked next to it is added.
3. The orchestrator requires at least one tool and runtime. Manifest-backed uninstall and dry-run branch before installation. A normal dry-run checks provenance, detects current state, prints the resolved plan, and performs no prerequisites, installs, copies, or manifest writes. An uninstall dry-run validates and reports matching manifest entries without deleting paths or rewriting the manifest.
4. A real install checks selected external-source identity and mutability, prints the selection, and asks [`src/runtimes.ts`](../src/runtimes.ts) to validate prerequisites and optionally install or update selected runtime CLIs.
5. [`src/main.ts`](../src/main.ts) dispatches selected installers in a fixed order: RTK, Caveman, Superpowers, Graphify, GSD, Improve, Agent Browser, Frontend Skills, Planning Skills, and Custom Skills. Each adapter returns success or failure; nonfatal failures are accumulated so independent later installers can still run.
6. Successful Custom Skill installations call `recordSkillInstall()`; when Gemini CLI performs the install, the toolkit records the expected runtime destination after that command succeeds. At the end of dispatch, [`src/manifest.ts`](../src/manifest.ts) writes any pending manifest atomically, the UI prints the final scope and source summary, and any accumulated failure sets `process.exitCode` to `1`. Fatal validation errors propagate to the CLI boundary and terminate immediately.

## Ariadne Subsystem Boundary

The top-level CLI routes `agent-toolkit ariadne` away from the installer and into [`src/ariadne/`](../src/ariadne/). Ariadne keeps its own argument parser, schema validation, atomic store, Git/check adapters, process lifecycle, runtime registry, loop, diagnostics, and rendering. Its runtime-neutral control flow is:

```mermaid
flowchart LR
  Command["init, doctor, run, or status"] --> Store[".ariadne canonical state"]
  Store --> Loop["Ariadne orchestrator"]
  Loop --> Adapter["Selected runtime adapter"]
  Adapter --> Agent["One headless story iteration"]
  Agent --> Evidence["Structured result and run artifacts"]
  Evidence --> Checks["Ariadne quality checks"]
  Checks --> Commit["Ariadne-owned Git commit"]
```

`.ariadne/config.json`, `.ariadne/prd.json`, `.ariadne/progress.md`, and `.ariadne/archive/` are canonical versionable state. `.ariadne/lock`, `.ariadne/runs/`, and the repository-root `.ariadne-quarantine.json` and `.ariadne-quarantine.checkpoint.json` files are operational and ignored. The runtime agent may edit project files and durable applicable `AGENTS.md`, but the generated prompt forbids commits and edits to the canonical PRD or progress log. Ariadne alone transitions story state, runs configured checks, stages the successful story delta, and commits it. Before staging, the Git port case-folds and scans the complete real index and `HEAD` tree, verifies effective ignores, and rejects every operational artifact. It copies the exact real index into a private index, stages only the literal project delta there, proves the private delta complete, and writes an immutable candidate tree. Only after rechecking the real index, certified fully-qualified branch ref, `HEAD`, worktree, and operational boundary does it atomically install the private index and publish the exact tree with an expected-old compare-and-swap on that explicit ref. Post-publication verification covers the ref, index, tree, and worktree; a detected late race triggers a safe ref CAS rollback and original-index restore. Repository hooks cannot add operational artifacts, remove project files, or substitute a new parent after certification. Prompts, results, lock coordination, quarantine state, and raw stdout/stderr therefore cannot enter an Ariadne-owned commit even if a runtime edits `.gitignore`, force-stages a local artifact with case-variant spelling, installs a hook, switches branches at the same commit, or moves `HEAD`; the run fails closed and preserves the evidence instead.

Normal runs are autonomous and use each runtime's supported headless permission mode. The Git boundary therefore requires the configured branch and either a clean worktree or a preserved `in_progress`/`blocked` story diff. Before any runtime probe, Ariadne captures an in-memory ref/`HEAD` and canonical-file baseline; it validates that baseline before the first mutation. Immediately before untrusted execution, Ariadne writes the ignored `.ariadne-quarantine.checkpoint.json` with the certified ref/`HEAD` and exact PRD/progress identity and bytes. A marker in canonical progress makes this checkpoint mandatory, so later iterations and later mutating invocations cannot silently accept changed ownership state as a new baseline. Prompt and result leaves are created exclusively before the runtime starts. Runtime and check logs are also opened exclusively; the process returns their exact file-descriptor identities synchronously before completion, and the Store extends rather than re-baselines the pinned run boundary. The coordinator similarly pins the state root, runs root, active run directory, lock coordinator, and public lock identities, revalidating them around untrusted execution, checks, staging, and publication. Canonical PRD writes and progress appends return exact coordinator-written byte/identity certificates instead of recapturing arbitrary later bytes. Stale-lock recovery uses owner tokens and private atomic transitions; retained diagnostics stay inside the verified pinned lock-coordinator directory. A ref/HEAD, canonical, or operational violation creates the strict repository-root `.ariadne-quarantine.json` sentinel containing sanitized certification metadata and affected surface names. Because it is outside `.ariadne`, replacing the state/archive/runs tree cannot suppress it. Init, normal runs, and dry runs fail closed while the sentinel exists; status and Doctor remain available for inspection, Doctor exposes it as an error, and Ariadne never clears it automatically. Ariadne never pushes, resets, reverts, cleans, checks out over changes, or discards a failed diff.

The `tools.ariadne` lock entry is a provenance record for the first-party `ariadne` and `ariadne-prd` adaptations. It pins `snarktank/ralph`, the reviewed MIT license, and both upstream source hashes. It is not an installer source: normal Ariadne execution performs no upstream download or prompt execution, and the adapted skills travel through the existing Custom Skills pipeline.

Ariadne does not schedule multiple stories concurrently, push branches, open pull requests, rewrite Git history, manage remote CI, choose product requirements, or replace repository-specific quality checks. Runtime adapters translate the same bounded iteration contract; they do not own orchestration policy or canonical state.

## Module Map

The top-level `src/` modules each have one primary responsibility:

| Module | Responsibility |
|---|---|
| [`args.ts`](../src/args.ts) | Parse flags into the shared selection and operation state. |
| [`checksum.ts`](../src/checksum.ts) | Compute and compare SHA-256 file digests. |
| [`context.ts`](../src/context.ts) | Resolve the package root and user home in source and compiled layouts. |
| [`doctor.ts`](../src/doctor.ts) | Build and format read-only health reports from detected status. |
| [`lock-update.ts`](../src/lock-update.ts) | Compare current source pins with upstream candidates without changing the lock. |
| [`logger.ts`](../src/logger.ts) | Provide consistent status output and the expected installer error type. |
| [`main.ts`](../src/main.ts) | Orchestrate selection, lifecycle branches, validation, installer dispatch, manifest persistence, and exit status. |
| [`manifest.ts`](../src/manifest.ts) | Validate, update, atomically persist, and safely uninstall recorded Custom Skill destinations. |
| [`menu.ts`](../src/menu.ts) | Resolve interactive, plain-text, or piped selections into shared state. |
| [`provenance.ts`](../src/provenance.ts) | Enforce locked source identity, immutability, and Antigravity installer URL policy. |
| [`release.ts`](../src/release.ts) | Prepare version commits and tags after validating local and optional remote Git state. |
| [`runtimes.ts`](../src/runtimes.ts) | Map runtime names to commands, adapter arguments, prerequisite checks, and optional CLI installation. |
| [`skill-targets.ts`](../src/skill-targets.ts) | Resolve global or project-local skill roots for each supported runtime. |
| [`skills-audit.ts`](../src/skills-audit.ts) | Validate bundled Custom Skill metadata and local links. |
| [`skills.ts`](../src/skills.ts) | Discover, filter, validate, install, and record Custom Skills. |
| [`state.ts`](../src/state.ts) | Define tool/runtime names and hold the lock-backed mutable invocation state. |
| [`status.ts`](../src/status.ts) | Detect installed or available tools and runtimes and format the install plan. |
| [`system.ts`](../src/system.ts) | Wrap command execution, command lookup, and bounded HTTP fetch/download behavior. |
| [`tool-lock.ts`](../src/tool-lock.ts) | Define and validate the external-tool lock, Agent Skills catalog, and Ariadne attribution schema. |
| [`ui.ts`](../src/ui.ts) | Render the install header, resolved selections, and final summary. |
| [`usage.ts`](../src/usage.ts) | Own public CLI help text. |

Tool-specific side effects live behind installer adapters:

| Installer | Responsibility |
|---|---|
| [`installers/agent-browser.ts`](../src/installers/agent-browser.ts) | Install the pinned Agent Browser package, provision Chrome for Testing, and install its catalog skill. |
| [`installers/agent-skills.ts`](../src/installers/agent-skills.ts) | Fetch catalog repositories at pinned commits, contain skill roots, and invoke the pinned Agent Skills CLI. |
| [`installers/caveman.ts`](../src/installers/caveman.ts) | Delegate selected supported runtimes to the pinned Caveman package. |
| [`installers/graphify.ts`](../src/installers/graphify.ts) | Install the pinned Python package and invoke supported runtime integration commands. |
| [`installers/gsd.ts`](../src/installers/gsd.ts) | Delegate selected supported runtimes and scope to the pinned GSD package; target `~/.codex` when `CODEX_HOME` only links into it. |
| [`installers/rtk.ts`](../src/installers/rtk.ts) | Select, download, verify, install, and initialize the platform-specific RTK binary. |
| [`installers/superpowers.ts`](../src/installers/superpowers.ts) | Invoke each supported runtime's native plugin or extension command. |

## Catalog and Provenance Boundary

[`tools.lock.json`](../tools.lock.json) is the source of truth for the external identities represented in it: RTK, Caveman, Graphify, GSD, Agent Browser, the Agent Skills CLI and repositories, and npm-installed runtime CLIs. [`loadToolLock()`](../src/tool-lock.ts) rejects unsupported schema versions, mutable package versions, non-full Git refs, invalid SHA-256 values, unknown bundle IDs, unsafe relative catalog paths, and bundle entries that reference unknown repositories. The Agent Skills section separates repository identity from bundle metadata: repository records pin upstream projects to full commits, while bundle records provide the label, description, skill name, and optional repository-relative path. Status derives bundle counts and source details from the catalog; [`installAgentSkillBundle()`](../src/installers/agent-skills.ts) consumes the metadata and entries to perform installation.

Before dry-run, Doctor, or real installation, [`checkExternalToolProvenance()`](../src/provenance.ts) applies source-specific gates. Package and Git specifications must retain the locked package or repository identity and use an immutable version or full commit. RTK uses a different contract: by default its release-metadata URL must stay below the locked repository's `/releases/` namespace and must not use `/releases/latest`, but the URL is not required to name the exact `tools.rtk.tag`; another tagged-release URL in the same repository can pass this gate. [`installers/rtk.ts`](../src/installers/rtk.ts) anchors the selected archive separately by verifying its bytes against the locked per-asset SHA-256 before extraction. Alternate lock files, re-identified locked sources, mutable locked-source versions, RTK URLs outside that boundary, and a non-default Antigravity installer URL require the explicit mutable-source override. This opt-in changes provenance policy for that invocation rather than modifying the catalog.

Two installer paths sit outside content-pinned lock guarantees. [`installers/superpowers.ts`](../src/installers/superpowers.ts) delegates to runtime-native plugin or extension systems using the unversioned identifiers `superpowers@claude-plugins-official` and `superpowers@openai-curated` (with `superpowers@openai-curated-remote` as the Codex fallback when the local catalog was never synced), or the Gemini extension URL `https://github.com/obra/superpowers`; Agent Toolkit does not pin the content those identifiers resolve to in `tools.lock.json`. The official Antigravity install script is also outside the lock: [`src/provenance.ts`](../src/provenance.ts) requires HTTPS without embedded credentials and identity-gates overrides against the official URL, but it does not pin the script content by checksum or commit. These exceptions do not weaken validation for sources that are represented in the lock.

The Agent Skills installer clones each referenced repository once into a temporary directory, fetches the pinned commit, checks out detached `FETCH_HEAD`, and verifies that `HEAD` exactly matches the lock. Before invoking the Agent Skills CLI, it resolves both checkout and requested skill roots and rejects a path that is not a directory contained by the checkout. External Agent Skills bundles use the catalog and their own installer, but they are not entered into the managed-file manifest.

## Runtime and Target Boundary

The canonical runtime names are Claude Code, Codex CLI, OpenCode, Gemini CLI, and Antigravity. [`runtimeMeta`](../src/state.ts) maps them to command names and display labels; [`src/runtimes.ts`](../src/runtimes.ts) translates the selection into each external installer's argument vocabulary. Selection is intentionally broader than adapter support: an adapter that cannot automate a selected runtime warns and skips that integration rather than inventing a target.

For local scope, [`resolveSkillTargetDirs()`](../src/skill-targets.ts) makes every Custom Skill destination project-relative to the invocation directory:

| Runtime | Local Custom Skill root |
|---|---|
| Claude Code | `.claude/skills/` |
| Codex CLI | `.codex/skills/` |
| OpenCode | `.opencode/skills/` |
| Gemini CLI | `.gemini/skills/` |
| Antigravity | `.agents/skills/` |

Global scope resolves roots from supported runtime-specific environment variables or user configuration defaults. Antigravity can mirror a Custom Skill into both its current and legacy global roots. The target resolver is shared by installation and uninstall validation so lifecycle operations agree on the allowed destination boundary.

## Manifest and Lifecycle Boundary

The versioned manifest tracks only Custom Skills installed through [`src/skills.ts`](../src/skills.ts), including Custom Skills selected from an alternate `--skills-dir` source. It does not track external Agent Skills bundles, tool packages, runtime CLIs, plugins, extensions, or RTK binaries. Each entry records a runtime, source, absolute destination, and installation timestamp; local and global scopes use separate manifests below the project or user `.agent-toolkit/` directory.

Toolkit-managed Custom Skill copies use a sibling temporary directory and rename for each destination. This path covers non-Gemini runtimes and the Gemini fallback used when Gemini CLI is unavailable. When Gemini CLI is present, the toolkit instead delegates to `gemini skills install`; after that command succeeds, it records the expected destination below the resolved Gemini skill root even though that destination did not pass through `copySkillDir()` staging. Manifest entries from both paths are upserted by absolute destination and held in memory until dispatch finishes. Manifest persistence writes formatted JSON to a sibling `.tmp` file and renames it over the manifest, so consumers do not observe a partially written manifest document.

Doctor is read-only: it combines current detection with the resolved selection and reports missing tools, runtimes, or skills. Repair re-runs selected installers; only successful Custom Skill installations handled by the Custom Skills installer, whether toolkit-copied or Gemini-delegated, refresh managed entries. Uninstall reads the recorded paths instead of scanning runtime directories. Before removal, it validates the complete manifest, selected runtimes, current scope, recognized skill roots, direct-child relationship, canonical containment, and filesystem identity. A separate Node subprocess rechecks root and destination identity, renames the destination to a same-root random tombstone, rechecks containment, and only then removes it. A missing recorded destination can be pruned from the manifest, while an identity or containment failure preserves the manifest for manual review or retry.

## Transport and Filesystem Security

The main trust controls are deliberately split across layers:

- [`src/tool-lock.ts`](../src/tool-lock.ts) validates pinned version, ref, checksum, catalog, and relative-path formats before state can consume them.
- [`src/provenance.ts`](../src/provenance.ts) gates selected lock-backed state values and the Antigravity installer URL before side effects, within the pinning limits described above.
- [`src/system.ts`](../src/system.ts) limits a request to five redirects and a 30-second total deadline, caps JSON responses at 5 MiB and downloads at 512 MiB by default, enforces both declared and streamed sizes, and rejects redirects from HTTPS to a non-HTTPS protocol. Downloads go to a unique exclusive partial file and are renamed only after a complete response; failed partials are removed.
- [`src/installers/rtk.ts`](../src/installers/rtk.ts) verifies the selected archive against the per-platform SHA-256 value in the lock before extraction or installation.
- [`src/installers/agent-skills.ts`](../src/installers/agent-skills.ts) verifies fetched commit identity and canonical skill-root containment before handing a path to an external CLI.
- [`src/skills.ts`](../src/skills.ts) prevents directory creation through a file path and stages toolkit-managed Custom Skill copies before replacement; Gemini CLI-delegated installs remain inside Gemini's own write boundary.
- [`src/manifest.ts`](../src/manifest.ts) combines lexical checks, real paths, direct-child containment, `lstat` identities, same-root renames, and identity rechecks to defend uninstall against traversal, symlink escape, and time-of-check/time-of-use substitution.

These controls protect the toolkit's own download, copy, and recorded-path lifecycle boundaries. External package managers and runtime-native plugin commands remain responsible for the internals of the third-party packages they execute.

## CI and Release Architecture

[`CI`](../.github/workflows/ci.yml) runs for pushes to `main` and pull requests targeting `main`. On Node.js 24 it installs the locked pnpm dependencies and runs the full `pnpm run check` gate. Separate jobs scan Git history for secrets, audit dependencies without lifecycle scripts, and review dependency changes on pull requests.

[`src/release.ts`](../src/release.ts) is the local preparation boundary. It requires the repository root, `main`, a clean tree, and a new local tag; push mode additionally requires `main` to track `origin/main`, checks divergence and remote tag absence, then uses an atomic push for the release commit and tag. Unless explicitly bypassed, it runs the full check before creating the Conventional Commit and tag.

[`Release`](../.github/workflows/release.yml) is triggered by `v*` tags. The Node.js 24 publish job installs frozen dependencies, reruns the full check, requires the tag name to equal `v` plus the package version, and verifies that the tagged commit is an ancestor of `origin/main`. Workflow permissions are limited to read-only repository contents and OIDC `id-token: write`; [`scripts/publish-npm-with-retry.sh`](../scripts/publish-npm-with-retry.sh) publishes the public package with npm provenance and verifies publication across bounded retries. Operational release and recovery steps belong in [Deployment and Releases](DEPLOYMENT.md).

[`Release Agent Skills`](../.github/workflows/release-agent-skills.yml) applies
the same ancestry, full-check, OIDC provenance, and retry gates to the
dependency-free Markdown package. Its independent `agent-skills-v*` tag
namespace is matched against `packages/agent-skills/package.json`, so toolkit
and shared-catalog versions advance separately. Root `skills/` is its sole
versioned content source: the workflow creates a disposable package tree and
index, inspects that exact staging payload, then publishes from it with npm
provenance.

## Key Abstractions

| Abstraction | Role |
|---|---|
| [`ToolName`, `RuntimeName`, and `state`](../src/state.ts) | Canonical selection vocabulary and the resolved invocation state. |
| [`ToolLock`, `AgentSkillRepository`, and `AgentSkillBundle`](../src/tool-lock.ts) | Validated external identity and third-party skill catalog contract. |
| [`InstallerStatus` and `Detection`](../src/status.ts) | Shared current-state model for menus, plans, and Doctor. |
| [`BundleInstallResult`](../src/installers/agent-skills.ts) | Per-skill installed, failed, or blocked outcomes for catalog bundles. |
| [`SkillTargetContext`](../src/skill-targets.ts) | Explicit scope, working directory, home, and environment used to resolve allowed roots. |
| [`InstallManifest` and `ManifestEntry`](../src/manifest.ts) | Versioned ownership record for managed Custom Skill destinations. |
| [`DoctorReport`](../src/doctor.ts) | Stable human- or JSON-renderable health report. |
| [`RunResult` and `HttpRequestOptions`](../src/system.ts) | Process and transport results shared by installers and release code. |
| [`ReleaseExecutionContext`](../src/release.ts) | Injectable repository root and command runner used by release validation and tests. |

## Directory Structure Rationale

```text
bin/                 TypeScript CLI entrypoint
src/                 Shared selection, policy, lifecycle, and orchestration modules
src/installers/      Tool-specific side-effect adapters
skills/              Bundled Custom Skill source tree
packages/agent-skills/ Generated workspace package for shared Markdown skills
scripts/             Build cleanup and npm publication helpers
tests/               Unit and end-to-end shell verification
docs/                Public guides and retained project design records
.github/workflows/    CI, security, and tag-driven publication boundaries
dist/                Generated JavaScript package output; never an authoring source
```

Root configuration files define the package, TypeScript build, formatter/linter, tests, and pinned dependencies. Keeping external commands in `src/installers/` prevents tool-specific invocation details from leaking into selection and lifecycle policy, while the shared target, manifest, provenance, and system modules give every adapter the same safety boundaries.

The production build also runs `src/build-skills-index.ts`. It writes the full
repository catalog to `skills.index.json`, replaces the generated skill tree in
`packages/agent-skills/` from an explicit nine-skill allowlist, and writes the
package-local index. Ordinal ref sorting keeps both JSON files byte-stable across
host locales. `BRIEF.md` remains optional for the full toolkit catalog, but the
shared package requires one for every included skill; the skills audit rejects
empty briefs, briefs over 2,500 characters, and broken local links.
