# Third-party notice

This skill was copied from the official compact package of Taste Skill 2.6.0.

- Source: https://github.com/Leonxlnx/taste-skill/releases/tag/v2.6.0
- Asset: `design-taste-frontend-2.6.0.zip`
- Asset SHA-256: `9b7262eb51a2d6c08e924ccf037743f3dc72870dd9405ddf4d73c56a29e67c02`
- Source commit: 7de35f0ae302b709f3d3e402d637288bd0298632
- License: MIT
- Copyright: Copyright (c) 2026 Leonxlnx

The upstream MIT license is included in `LICENSE`. The bundled fonts keep the
license files that ship next to them.

The compact package has no `Stop` hook and no `gate.mjs`. The full kit in the
upstream repository has both and is about 120 MB.

Changes made to this copy:

- `subskills/*/SKILL.md` were renamed to `GUIDE.md`, and
  `scripts/lib/style-catalogue.mjs` points to the new name. Codex scans skill
  directories recursively and would list each one as a separate skill.
- The `description` in `SKILL.md` is on a single line, because the toolkit's
  frontmatter reader does not fold YAML block scalars.
