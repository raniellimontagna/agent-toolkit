# Third-party notice

This skill is a modified copy of the Modern Web Guidance skill from Google Chrome.

- Source: https://github.com/GoogleChrome/modern-web-guidance/tree/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/skills/modern-web-guidance
- Source commit: f86bda736bdb4cf7391e097b74adb0c2c8b700d0 (release v1.0.5)
- Source SHA-256 (`skills/modern-web-guidance/SKILL.md`): a7d4ef83cd43097ba2f79da609c1c608602802b1a9d53ac49d7f656e09d42b91
- CLI package: `modern-web-guidance@1.0.5` on npm, whose `SKILL.md` matches the source commit
- Skill version: `2026_12_03-43a3eefc`
- License: Apache-2.0
- Copyright: no copyright line upstream; published by the GoogleChrome GitHub organization

The upstream Apache License 2.0 is included in `LICENSE`. The upstream repository
has no `NOTICE` file. Only `SKILL.md` is copied: the guides, search index and
`legacy-scan` rules ship inside the npm package, which the skill runs through
`npx`. The `chrome-extensions` skill from the same repository is not included.

## Changes from upstream

- Every CLI command pins `modern-web-guidance@1.0.5` instead of `@latest`, so a
  new npm release cannot change what the agent runs.
- Every CLI command sets `DISABLE_TELEMETRY=1`. Without it the CLI sends each
  search query, retrieved guide ID, OS and agent name to Google.
- The "Attribution" rule, which has the agent credit Modern Web Guidance in its
  summary, is replaced by a step that names the applied guide IDs in one line.
- The `description` frontmatter is folded into one line so the toolkit's
  frontmatter parser reads it.

## Refreshing

Update the npm version, the `--skill-version` value (from
`skills/modern-web-guidance/skill-version.txt` in the package), the source
commit and the source hash together. `tests/unit/modern-web-guidance-skill.test.ts`
fails if a command drops the pin or the telemetry opt-out.
