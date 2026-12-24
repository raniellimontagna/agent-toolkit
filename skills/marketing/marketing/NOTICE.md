# Third-party notice

This first-party skill routes to the Marketing Skills repository by Corey Haines.
No upstream file is copied here: `scripts/playbook.mjs` clones the pinned commit
into the user's cache on first use.

- Source: https://github.com/coreyhaines31/marketingskills
- Source commit: 52e78c716af775e50b80f72025413872aa0b09b5 (2.14.65)
- License: MIT
- Copyright: Copyright (c) 2025 Corey Haines

The upstream project is funded by sponsors, which it marks as "◆ Verified Partner".

## Refreshing

Review the upstream diff, then move the commit in `scripts/playbook.mjs`, in this
file and in `tools.agentSkills.repositories.marketingSkills` of `tools.lock.json`
together, and update the index in `SKILL.md`. `tests/unit/marketing-skill.test.ts`
fails when the three commits differ.
