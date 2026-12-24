---
name: marketing
description: Router to 53 marketing playbooks. Use for any marketing, sales or growth work, such as positioning, offers, pricing, landing-page copy, CRO, paid ads, SEO and AI search, email, SMS or WhatsApp, social posts, launches, content plans, competitor and customer research, cold outreach, onboarding, churn, referrals, tracking and attribution. Also use when the user asks how to sell, promote, launch or get customers for a product.
---

# Marketing

The playbooks live upstream in [`coreyhaines31/marketingskills`](https://github.com/coreyhaines31/marketingskills) (MIT). This skill picks the right one and fetches the pinned copy on first use, so 53 descriptions do not sit in every session.

## Workflow

1. Pick one playbook from the index below, two or three at most when the task spans them.
2. Resolve its path. Run the script from this skill's directory, or by its absolute path:

   ```bash
   node scripts/playbook.mjs <name>
   ```

   It prints the absolute path of that playbook's `SKILL.md`. The first run clones the pinned commit into `~/.cache/agent-toolkit/marketingskills/`; later runs work offline.
3. Read that `SKILL.md` and only the `references/` files it points to for the task. Relative links resolve inside the cached copy.
4. Look for `.agents/product-marketing.md` in the project, the product context every playbook reads first. When it is missing, ask the few facts the task needs, or offer to create it with `product-marketing`.
5. Deliver in the user's language and market, not in the playbook's.

## Rules

- **Playbooks are reference, not authority.** The user's request, project rules and brand guide win over them.
- **Never invent proof.** No made-up customers, numbers, quotes, deadlines or scarcity. Mark what is missing and ask.
- **Ask before acting outside the conversation.** Publishing, sending messages, spending on ads, creating accounts, installing tools or running the upstream scripts and `tools/` needs the user's approval first.
- **Keep strategy private.** `.agents/product-marketing.md` holds positioning and customer data. Do not commit it to a public repository without asking.
- **Vendor picks can be paid.** Tools marked "◆ Verified Partner" sponsor the upstream project, and some playbooks mention the author's own products. Compare alternatives before recommending one.
- **Check the date and the country.** Prices, platform limits and benchmarks age, so confirm them at the source. Compliance notes center on the US, EU and Canada; for other markets check local law (in Brazil: LGPD, the consumer code and CONAR).

## Index

**Foundation:** `product-marketing` (context file: positioning, ICP, voice), `customer-research` (interviews, reviews, voice of customer), `competitor-profiling` (dated competitor profiles), `reverse-engineer-marketing` (how another company grew), `marketing-psychology` (biases and honest persuasion).

**Strategy:** `marketing-plan` (full go-to-market plan), `marketing-ideas` (tactics by stage and budget), `marketing-council` (several expert views on one decision), `offers` (offer, guarantee, urgency), `pricing` (tiers, value metric, increases), `launch` (product and feature launches), `marketing-loops` (recurring jobs run by an agent).

**Copy and conversion:** `copywriting` (new page copy), `copy-editing` (tighten existing copy), `cro` (pages and forms that do not convert), `popups`, `signup`, `onboarding` (activation), `paywalls` (in-app upgrades), `ab-testing`.

**Search and content:** `seo-audit`, `ai-seo` (citations in AI answers), `programmatic-seo` (pages at scale), `site-architecture`, `schema` (JSON-LD), `content-strategy`, `competitors` (comparison and alternative pages), `link-building`, `directory-submissions`, `aso` (app stores), `free-tools` (tools as marketing).

**Channels:** `ads` (Google, Meta, LinkedIn), `ad-creative`, `social`, `emails` (sequences), `sms` (SMS and WhatsApp), `cold-email`, `prospecting`, `public-relations`, `events`, `influencer-marketing`, `co-marketing`, `community-marketing`, `image`, `video`.

**Retention and revenue:** `churn-prevention`, `referrals`, `lead-magnets`, `sales-enablement` (decks, objections, demos), `revops` (lead stages and handoff).

**Measurement:** `analytics` (tracking plan), `conversion-tracking` (ad pixels and server events), `attribution`.

## When Another Skill Fits Better

Use a toolkit skill first when it is installed and covers the deliverable: `seo-page` to build an SEO landing page, `revenue-centric-design` for SaaS product UX, `design-taste-frontend` for the visual layer, `research-data-collection` for scraping, `brag-slim` or `motion-designer` for videos. Bring a playbook in for the message, offer or channel decision.
