# Changelog

Agent Toolkit has evolved from a hardened installer foundation into a catalog-driven release with pinned external skills, multi-runtime support, and safer release operations.

| Milestone | Versions | Meaningful evolution |
|---|---|---|
| Foundation | `0.1.0`–`0.1.16` | Hardened installer foundation, interactive selection, bundled language/workflow skills, granular skill selection, Graphify workflow, and Antigravity runtime. |
| Toolkit expansion | `0.1.17`–`0.1.22` | Improve, GSAP, toolkit operations, strict review, revenue/design workflows, and official GSD integration. |
| Lifecycle hardening | `0.1.23`–`0.1.26` | React Doctor, safer uninstall/repair, pinned-source enforcement, Windows support, redirect checks, provenance, and Graphify 0.9.11. |
| Onboarding and catalog growth | `0.1.27`–`0.1.31` | Planning skills, Web Design Guidelines, repository onboarding, multi-runtime guidance, Agent Browser, and Remotion skills. |
| Catalog-driven release | `0.2.0` | Normalized agent-skill catalog plus bounded HTTP, release, Antigravity, manifest, and publication hardening. |
| Documentation overhaul | `0.2.1` | Rebuilt onboarding and operational documentation, reconstructed release history, and clarified architecture, configuration, testing, deployment, contribution, and security boundaries. |

The release entries below are based on Git tag ranges and npm publication metadata. Publication uses Git tags plus GitHub Actions, not GitHub Release objects.

## [Unreleased]

- **Changed the default tool set:** Superpowers and GSD are now opt-in, like Agent Browser. `--all`, the menu's "All tools" and runs without a tool selector no longer install them; use `--superpowers-only` or `--gsd-only`, the latter with `--local` to keep it inside one project. In a comparison on one test project (one or two runs per option), Superpowers did not beat plain Claude Code, and GSD found more defects at about eight times the cost. Existing installations are left as they are. In the menu, an opt-in tool picked together with "All tools" is now added instead of ignored.
- Moved the pinned RTK from `v0.52.0` to `v1.4.0` and to its open source `rtk-oss` archives, with new checksums for every supported platform. `--rtk-only --repair` no longer downgrades a machine that already runs RTK 1.x.
- Fixed the GSD install for Codex under Orca, whose per-account `CODEX_HOME` links `gsd-core`, `agents` and other directories back to `~/.codex` and made GSD refuse to write. When every top-level link resolves inside `~/.codex`, a global install now targets `~/.codex` itself, so the links stay in place and every account gets the same version ([#29](https://github.com/raniellimontagna/agent-toolkit/issues/29)).
- Added the bundled `frontend/design/design-taste-frontend` skill, the official compact package of `Leonxlnx/taste-skill` v2.6.0 (MIT, asset checksum in its `NOTICE.md`). The compact package has no `Stop` hook. Its nested style guides are renamed from `SKILL.md` to `GUIDE.md` so that Codex lists one skill instead of eleven.
- Removed the first-party `frontend/design/frontend-design` skill, also from the shared refs of `@ranimontagna/agent-skills`. It repeated Anthropic's official `frontend-design` plugin; use `design-taste-frontend` for new sites and `ui-ux-pro-max` for restrained interfaces. Existing installations keep their copy until it is deleted.
- Added the first-party `marketing/marketing` skill, a router to the 53 playbooks of `coreyhaines31/marketingskills@52e78c7` (2.14.65, MIT): one description instead of 53 in every session, and a script that clones the commit pinned in `tools.lock.json` into the user cache the first time a playbook is used.
- Refreshed bundled third-party skills against their upstreams: `ui-ux-pro-max` to `nextlevelbuilder/ui-ux-pro-max-skill@dfb47a4` (design token export, HTML preview, right-to-left filter, more UX guidelines and a PySide6 stack), `react-native-unistyles-v3` to `jpudysz/react-native-unistyles@a444dfd` (Metro integration and the deprecated Babel plugin), `react-native-expert` to `Jeffallan/claude-skills@2a77592`, `brag-slim` to `latent-spaces/brag@51a7c5a` (media-only downloads, safe area for vertical video, asks before installing tools), and `accessibility`, `api-design` and `react-performance` to `affaan-m/ECC@40de59a` (iOS 17 announcements, and the re-render rules moved to a reference file).
- Added the bundled `frontend/modern-web-guidance` skill, a modified copy of `GoogleChrome/modern-web-guidance@f86bda7` (v1.0.5, Apache-2.0) that has the agent search the web platform guides before writing web UI code. Its CLI commands are pinned to `modern-web-guidance@1.0.5` instead of `@latest` and run with `DISABLE_TELEMETRY=1`, and a unit test keeps both in place.
- `pnpm audit` now ignores GHSA-fc5q-39xc-vjpf, a ReDoS in `picomatch` <=4.0.7 that reaches only the development tooling (Vitest and Vite) and has no patched release yet; the entry in `pnpm-workspace.yaml` comes out once `picomatch` 4.0.8 is published.
- Refreshed the pinned external tools: Graphify `0.9.134`, Agent Skills CLI `1.12.2`, the `pbakaus/impeccable`, `remotion-dev/skills`, `mattpocock/skills` and `gabrielgreco1/skills` sources, and the Claude Code `2.1.358` and Codex `0.180.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. Graphify `0.9.135`–`0.9.137` and the newest `pbakaus/impeccable` and `mattpocock/skills` commits were less than 24 hours old, so they wait for the next weekly run, following the `minimumReleaseAge` policy. GSD Core `1.26.0` stays out: it drops the `--gemini` runtime flag (Gemini CLI was replaced by Antigravity upstream), so a Gemini-only GSD install would exit with an error until the installer stops passing `--gemini`. Caveman and the `vercel-labs/agent-browser` HEAD still stay out pending review.
- Updated the development dependency `@biomejs/biome` to `2.6.12`.
- Refreshed the pinned external tools: Graphify `0.9.132`, GSD Core `1.25.0`, Agent Browser `0.45.1` with its matching `vercel-labs/agent-browser` tag commit, Agent Skills CLI `1.11.0`, the `pbakaus/impeccable`, `vercel-labs/agent-skills`, `millionco/react-doctor`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.353`, Codex `0.179.0` and Gemini `0.74.1` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. Agent Skills CLI `1.12.1` and the newest `pbakaus/impeccable` commits were less than 24 hours old, so they wait for the next weekly run, following the `minimumReleaseAge` policy. RTK `1.x`, Caveman `4.x` and the `vercel-labs/agent-browser` HEAD still stay out pending review.
- Updated the development dependencies `@biomejs/biome` to `2.6.11` (its formatter now keeps short union types on one line, applied to four files), `@types/node` to `26.6.12` and `typescript` to `7.1.2`.
- Raised the `vite` override in `pnpm-workspace.yaml` to `^8.3.8` and regenerated the lockfile, which moves the Vitest dependency `vite` from `8.3.5` to `8.4.4` and clears the critical advisory GHSA-p4f5-76q4-ffq7.
- Refreshed the pinned external tools: Graphify `0.9.127`, Agent Skills CLI `1.10.1`, the `pbakaus/impeccable`, `millionco/react-doctor`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.337`, Codex `0.174.0` and Gemini `0.72.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x`, Caveman `4.x` and the `vercel-labs/agent-browser` HEAD still stay out pending review.
- Updated the development dependency `@biomejs/biome` to `2.6.10`.
- Refreshed the pinned external tools: Graphify `0.9.123`, GSD Core `1.24.0`, Agent Browser `0.45.0` with its matching `vercel-labs/agent-browser` tag commit, Agent Skills CLI `1.9.1`, the `pbakaus/impeccable`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.332`, Codex `0.172.0` and Gemini `0.71.1` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` still stay out pending review.
- Updated the development dependencies `@biomejs/biome` to `2.6.9`, `@types/node` to `26.6.11` and `vitest` to `5.1.2`.
- Refreshed the pinned external tools: Graphify `0.9.115`, GSD Core `1.23.0`, Agent Skills CLI `1.9.0`, the `pbakaus/impeccable`, `vercel-labs/agent-skills`, `millionco/react-doctor`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.330`, Codex `0.171.0`, OpenCode `1.19.6` and Gemini `0.70.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` still stay out pending review.
- Updated the development dependencies `@biomejs/biome` to `2.6.8` and `vitest` to `5.1.1`.
- Refreshed the pinned external tools: Graphify `0.9.111`, GSD Core `1.21.0`, Agent Browser `0.43.0` with its matching `vercel-labs/agent-browser` tag commit, the `pbakaus/impeccable`, `millionco/react-doctor`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.325` and Codex `0.169.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` still stay out pending review.
- Updated the development dependency `@biomejs/biome` to `2.6.7`.
- Refreshed the pinned external tools: Graphify `0.9.106`, GSD Core `1.20.1`, Agent Skills CLI `1.8.1`, Agent Browser `0.42.0` with its matching `vercel-labs/agent-browser` tag commit, the `pbakaus/impeccable`, `millionco/react-doctor`, `remotion-dev/skills` and `gabrielgreco1/skills` sources, and the Claude Code `2.1.322`, Codex `0.167.1` and Gemini `0.68.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` still stay out pending review.
- Updated `@clack/prompts` to `1.9.0` and the development dependencies `@biomejs/biome` to `2.6.6` and `vitest` to `5.1.0`.
- Refreshed the pinned external tools: Graphify `0.9.100`, GSD Core `1.19.0`, Agent Browser `0.41.1` with its matching `vercel-labs/agent-browser` tag commit, the `pbakaus/impeccable`, `vercel-labs/agent-skills`, `millionco/react-doctor`, `remotion-dev/skills`, `mattpocock/skills` and `gabrielgreco1/skills` sources, and the Claude Code `2.1.316`, Codex `0.166.0`, OpenCode `1.19.5` and Gemini `0.66.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` still stay out pending review.
- Updated the development dependencies `@biomejs/biome` to `2.6.4` and `@types/node` to `26.6.6`.
- Superpowers now names a logged-out Codex CLI as the cause when its plugin install fails, and `--doctor` reports it before installing, instead of ending with only the catalog's authorization error.
- Removed the unused `docs/assets` installer screenshots, which showed old version numbers, from the repository and the npm package.
- Refreshed the pinned external tools: Graphify `0.9.95`, Agent Skills CLI `1.7.4`, Agent Browser `0.39.4` with its matching `vercel-labs/agent-browser` tag commit, the `pbakaus/impeccable`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.310`, Codex `0.164.0`, OpenCode `1.19.4` and Gemini `0.65.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` still stay out pending review.
- Updated the development dependency `@biomejs/biome` to `2.6.3`.
- Added `--skills-exclude SCOPE` and the `SKILLS_EXCLUDE` environment variable to skip Custom Skills under a scope or at an exact path after the other selectors, so stacks you never use (for example `backend/go,backend/java,backend/kotlin`) stay out of reinstalls and `--repair`; dry-run and the summary list the exclusions.
- Refreshed the pinned external tools: RTK `v0.52.0` (the last `0.x` release, Apache-2.0) with new archive checksums, Graphify `0.9.92`, GSD Core `1.18.0`, Agent Browser `0.39.1` with its matching `vercel-labs/agent-browser` tag commit, the `pbakaus/impeccable`, `millionco/react-doctor` and `remotion-dev/skills` sources, and the Claude Code `2.1.303`, Codex `0.163.0`, OpenCode `1.19.3` and Gemini `0.64.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each. RTK `1.x` and Caveman `4.x` stay out pending review.
- Updated the development dependency `vitest` to `5.0.5`.
- Added the bundled `security/security-audit` multi-agent audit skill, vendored unchanged from `cloudflare/security-audit-skill@c1c8a8c` with its MIT license, attribution notice and validator tests; Biome skips the directory to keep it byte-identical to upstream.
- Updated the bundled `revenue-centric-design` skill to upstream `heliocosta-dev/revenue-centric-design@1942760` (1.3.0, 101 → 134 principles), adding the Checkout & Forms and Dashboards & Data Visualization references and vendoring only the assets they cite.
- Refreshed bundled third-party skills against their upstreams: `ui-ux-pro-max` to `nextlevelbuilder/ui-ux-pro-max-skill@477bcb2` (curated data overhaul, design dials, GSAP presets and new references, with command paths kept relative to the skill directory and the upstream test suite left out), `react-native-unistyles-v3` to `jpudysz/react-native-unistyles@eef411b` (docs refresh), `fastify-best-practices` to `mcollina/skills@58b3eeb` (tables of contents in long rules), `brag-slim` to `latent-spaces/brag@069432c` (skip list and secrets rule), the `golang-patterns` golangci-lint `govet` example to `enable: [shadow]` from `affaan-m/ECC@d29cf65`, and the `docker-patterns` Node examples to `npm prune --omit=dev` with group-scoped `adduser`, following `sickn33/antigravity-awesome-skills@e0bcf88`.
- Fixed the Codex Superpowers install on a `CODEX_HOME` that never synced the local `openai-curated` marketplace: the installer now falls back to `superpowers@openai-curated-remote`, the account's remote catalog.
- Added the bundled `media/brag-slim` launch-video skill, vendored from `latent-spaces/brag@fd7de7e` with its MIT license and attribution notice.
- Refreshed the pinned external tools: RTK `v0.51.0` with new archive checksums, Caveman `3.2.0` at `2e08b91`, Graphify `0.9.87`, GSD Core `1.16.0`, Agent Skills CLI `1.7.2`, Agent Browser `0.39.0` with its matching `vercel-labs/agent-browser` tag commit, the `pbakaus/impeccable`, `millionco/react-doctor`, `remotion-dev/skills` and `mattpocock/skills` sources, and the Claude Code `2.1.296`, Codex `0.162.1`, OpenCode `1.19.0` and Gemini `0.63.0` runtime CLIs, after re-checking the installer and Ariadne headless flags on each.
- Updated `@clack/prompts` to `1.8.1` and the development dependencies `@biomejs/biome` `2.5.15`, `@types/node` `26.6.5` and `vitest` `5.0.3`.
- Refreshed the pinned external tools: RTK `v0.50.0` with new archive checksums, Caveman `3.0.0` at `f5d7294`, Graphify `0.9.73`, GSD Core `1.15.0`, Agent Skills CLI `1.7.0`, and the Claude Code `2.1.286`, Codex `0.159.3`, OpenCode `1.18.34` and Gemini `0.62.0` runtime CLIs, after re-checking the Ariadne headless flags on each.
- Refreshed the pinned Agent Skills sources: `shadcn/improve`, `pbakaus/impeccable`, `millionco/react-doctor`, `remotion-dev/skills`, `mattpocock/skills`, and Agent Browser `0.38.1` with its matching `vercel-labs/agent-browser` tag commit.
- Added deterministic `skills.index.json` generation, prompt-sized `BRIEF.md`
  auditing, six shared skill imports, and editorial merges for accessibility,
  UI/UX, and GSAP motion guidance.
- Added the independent, dependency-free `@ranimontagna/agent-skills` Markdown
  workspace package with nine shared skills, a review-only pack command, an
  isolated `agent-skills-vX.Y.Z` provenance release, and tarball-level payload,
  index, and root-license verification.
- Removed the Git-tracked Agent Skills mirror and generated indexes; local pack
  inspection and provenance publication now assemble the exact npm payload from
  root `skills/` in disposable staging.
- Added Ariadne, a runtime-neutral autonomous coding loop for Claude Code, Codex CLI, OpenCode, Gemini CLI, and Antigravity, with private-index exact-tree commits on an explicit certified ref, persistent pre-probe and cross-invocation ownership certification, contained creator-certified artifacts, project-root durable quarantine, strict lock ownership, sanitized failure memory, retries, recovery, diagnostics, and stable exit codes.
- Added first-party `ariadne` and `ariadne-prd` companion skills through the existing Custom Skills pipeline, plus immutable MIT-licensed upstream attribution in `tools.lock.json` and per-skill notices.
- Refreshed the pinned GSD Core and Impeccable sources used by local hook and skill repairs.
- Documented Ariadne setup, configuration, permissions, migration, runtime support, logs, recovery, testing, architecture boundaries, and non-goals without creating a release.
- Refreshed every pinned external source: RTK `v0.46.0` with new archive checksums, Caveman, Graphify `0.9.51`, GSD Core `1.11.0`, Agent Browser `0.35.1`, Agent Skills CLI `1.5.23`, all pinned skill repositories, and the Claude Code, Codex, OpenCode and Gemini runtime CLIs.
- Updated Biome, `@types/node` and Vitest development dependencies and re-verified the bundled `revenue-centric-design` skill against its upstream commit.
- Fixed cross-platform Ariadne failures: parent-directory `fsync` is now best effort where the platform refuses it, repository-root comparison uses native realpath so Windows short names and casing resolve to the same root, and the status snapshot helper tolerates Git background-maintenance churn.
- Fixed Ariadne quality checks on Windows: the command line is wrapped for `cmd.exe /s` and spawned verbatim, so a quoted executable path is no longer mangled into an unrecognized command, and persisted canonical certificates accept the 64-bit NTFS file index.

## [0.2.1] - 2026-07-14

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.2.0...v0.2.1)

- Rebuilt the public documentation into a concise README plus focused onboarding, architecture, configuration, development, testing, deployment, contribution, and security guides.
- Reconstructed the complete Git and npm release history with per-version differences, publication status, dates, and compare links.
- Added adversarial documentation verification for source-backed claims, CLI flags, package scripts, local links, release invariants, packaging, and public-safety checks.

## [0.2.0] - 2026-07-14

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.31...v0.2.0)

- Added catalog-driven agent-skill metadata and installer, containment of skill roots, bounded HTTP requests, and hardened release state, publish retries, Antigravity environment handling, and manifest uninstall paths.

## [0.1.31] - 2026-07-12

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.30...v0.1.31)

- Added Agent Browser and Remotion skills, stabilized custom-skill fixtures, and ignored local worktrees.

## [0.1.30] - 2026-07-11

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.29...v0.1.30)

- Corrected multi-runtime flag guidance for `onboard-repo`.

## [0.1.29] - 2026-07-11

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.28...v0.1.29)

- Added the bundled `onboard-repo` skill for stack detection, matching skill installation, and agent-doc organization.

## [0.1.28] - 2026-07-11

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.27...v0.1.28)

- Replaced Taste Skill with Vercel Web Design Guidelines to complement Impeccable.

## [0.1.27] - 2026-07-11

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.26...v0.1.27)

- Added pinned planning skills from Matt Pocock: grilling variants and domain modeling.

## [0.1.26] - 2026-07-09

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.25...v0.1.26)

- Updated Graphify from `0.8.51` to `0.9.11`.

## [0.1.25] - 2026-07-09

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.24...v0.1.25)

- Required explicit permission for source-identity overrides and alternate locks, enforced HTTPS for Antigravity override scripts, restored Windows npm/RTK execution, and added RTK download/checksum integration coverage.

## [0.1.24] - 2026-07-09

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.23...v0.1.24)

- Made uninstall dry-run non-destructive, fixed exact runtime-version matching and failure propagation, verified pinned checkouts and redirect safety, added npm provenance, strengthened repair behavior, reduced package size, and declared Node engines.

## [0.1.23] - 2026-07-09

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.22...v0.1.23)

- Added pinned React Doctor integration, generalized frontend-skill installation, corrected RTK hook wiring, improved EACCES and flag-override guidance, and stabilized tests.

## [0.1.22] - 2026-07-08

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.21...v0.1.22)

- Switched to official `@opengsd/gsd-core`, fixed macOS integration tests, and rejected target paths that are files.

## [0.1.21] - 2026-07-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.20...v0.1.21)

- Added the complete design-to-code lifecycle, hardened it through dogfood, and added interaction, responsive, multi-screen, consolidation, and anti-drift guidance.

## [0.1.20] - 2026-07-02

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.19...v0.1.20)

- Added the revenue-centric design skill.

## [0.1.19] - 2026-06-28

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.18...v0.1.19)

- Refreshed toolkit pins and bundled skills.

## [0.1.18] - 2026-06-19

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.17...v0.1.18)

- Added toolkit operation commands and the thermonuclear code-quality review skill.

## [0.1.17] - 2026-06-18

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.16...v0.1.17)

- Added pinned Improve installation and GSAP skills, refreshed source/runtime pins, and published through the trusted npm release flow.

## [0.1.16] - 2026-06-07

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.15...v0.1.16)

- Added Antigravity as a supported runtime.

## [0.1.15] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.14...v0.1.15)

- Documented the Graphify workflow and handled macOS install drift.

## [0.1.14] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.13...v0.1.14)

- Consolidated the custom-skill refinement prompt.

## [0.1.13] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.12...v0.1.13)

- Streamlined custom-skill prompts.

## [0.1.12] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.11...v0.1.12)

- Removed a secret-scan false positive from the API skill.

## [0.1.11] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.10...v0.1.11)

- Added API-design and Astro skills.

## [0.1.10] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.9...v0.1.10)

- Added package, scope, and exact-path skill selection.

## [0.1.9] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.8...v0.1.9)

- Added Python and Kotlin skill packages.

## [0.1.8] - 2026-06-04

Git tag only — not published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.7...v0.1.8)

- Added bundled workflow skills.

## [0.1.7] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.6...v0.1.7)

- Added Java and Go skill packages.

## [0.1.6] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.5...v0.1.6)

- Added React frontend skill packages.

## [0.1.5] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.4...v0.1.5)

- Improved onboarding, migrated to pnpm, and added Fastify skills.

## [0.1.4] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.3...v0.1.4)

- Added bundled-skill package selection and npm trusted publishing.

## [0.1.3] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.2...v0.1.3)

- Displayed installer status before installation.

## [0.1.2] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.1...v0.1.2)

- Added the visual installer menu.

## [0.1.1] - 2026-06-04

Published to npm

[Compare](https://github.com/raniellimontagna/agent-toolkit/compare/v0.1.0...v0.1.1)

- Corrected the npm account scope.

## [0.1.0] - 2026-06-04

Git tag only — not published to npm

[Tag](https://github.com/raniellimontagna/agent-toolkit/tree/v0.1.0)

- Established the installer, project rules, CI/security gates, immutable provenance, frontend-skill installer, and npm release workflow.
