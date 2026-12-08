# Mishkat upstream design skills — review record

Six official instruction packages are pinned to exact upstream commits in upstream-lock.json. 55 files include licenses and reference assets. The 30 Mishkat workflows and 4 existing GSAP skills remain. No UI, package.json, lockfile, database, application scripts or deployment configuration changes.

| Source | License / disposition |
| --- | --- |
| anthropics/skills frontend-design | Apache-2.0; two files; copied unchanged. |
| Manavarya09/design-extract extract-design | MIT; instructions + root license; CLI not installed. Repository manifest version 13.4.1 lists Node >=20, Playwright ^1.61.0, MCP SDK and other dependencies. Separate pinned isolated environment and audit required before executing. |
| Jakubantalik/transitions.dev | Custom license permits product usage, forbids repackaging as competing motion library; full transitions-dev and transitions-polish skill folders copied for Mishkat product use, not a standalone distribution. CSS/reference code not imported into app. |
| Leonxlnx/taste-skill-classics | MIT; original v1 and minimalist, both opt-in with original agents/openai.yaml. No external assets or packages imported. |
| pbakaus/impeccable | Apache-2.0 (LICENSE reviewed); version 4.13.1 SKILL.md references launcher with binary download. Deferred full installation: review binary provenance, hashes, platform and scripts, then test in isolated environment. |
| Leonxlnx/taste-skill | MIT (LICENSE reviewed); current v2.5.1 uses Node >=22, browser assets and stop-hook running scripts/gate.mjs. Deferred current version until all code and hooks reviewed; classic v1 already added. |
| DavidHDev/react-bits | MIT + Commons Clause (LICENSE.md reviewed); no standalone component/tool redistribution. Select and review individual components only during an approved design task. Not installed. |

Reviewed manifest of Mishkat: React ^19.2.0, Vite 8.4.0, Node >=22.13.0, GSAP 3.15.1, Motion 12.23.24, Anime.js 4.2.2. These are declared versions, not execution evidence. No new app dependency is justified in the installation-only stage. Designlang Node floor appears compatible, but transitive dependencies, Chromium and npm vulnerability audit still need execution. Do not install unpinned packages, run global installers or use an authenticated production page for extraction. Static verification checks source blob equality and skill frontmatter; it cannot prove Codex discovery or runtime compatibility/security. Actual runtime/Codex invocation requires a connected coding environment. This branch is for review only; no merge, deploy or design work.

Run: `node docs/mishkat-skills/verify.mjs`.
