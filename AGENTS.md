# Mishkat — standing change-control instructions
The project owner's instructions in current and previous conversations remain cumulative. A new feature request is not permission to remove, disable, replace, weaken or silently override a previously agreed feature, permission, data rule, design requirement or exclusion.

- Before changing code, inspect existing behavior, relevant history and documented requirements. Check new requests for conflicts with earlier instructions.
- If a material conflict or a need to remove/change an existing agreed behavior is found, explain the old requirement, proposed change, reason, effects and alternatives to the owner, and obtain explicit approval before applying the conflicting change. Do not treat silence as approval. Continue only with independent, non-conflicting work.
- Preserve existing records, permissions, organization isolation, account behavior and user preferences. Do not make destructive migrations or reset data without explicit authorization.
- Preserve owner-only appointment of a director per organization from existing supervisors; delegated permissions and current-organization-only access for the director.
- Keep organization names flexible and exact; do not require a “مجمع” prefix. Keep authorized organization switching.
- Preserve supervisor-controlled milestone messages, pass/fail outcomes without numeric exam grades, absence as a separate state, and milestone message grouping. Keep the user's previously specified feature exclusions.
- Preserve light mode as the default for users without a saved choice, saved appearance choices, account menu and responsive accessible controls.
- Preserve the report calculations, duplicate protection, corrected-report apology, privacy/consent checks and accurate manual/API sending status distinctions.
- After a change, inspect the diff, run available type/build/regression checks, and report verified results separately from unverified deployment and real-world behavior. Never claim production verification without evidence.
- These reminders are not an exhaustive list of prior requirements. If prior intent is unclear and a conflict might exist, consult the relevant conversation/history and ask the owner before overriding it.

- Owner login username is configured via MISHKAT_OWNER_USERNAME; keep the stable internal owner key, legacy fallback only when unset, and collision checks. Never expose or commit configured credentials.

- Public root is eligible for search indexing; authenticated and organization-scoped content remains private. Recovery tools must be owner-only, scoped, previewed and conflict checked. Never infer historical before-values from audit text; do not erase other actors' work or sent-message evidence.

- Account and circle deletions must keep a 30-day scoped, owner-only recycle bin; snapshot affected rows atomically, do not restore sessions or overwrite live data, and exclude snapshot credentials from exports. Existing selective recovery remains available; do not silently shorten its retention.

- Owner and staff administrative rollback: record before/after values in a scoped 30-day journal for supported actions; preserve earlier recycle-bin and supervisor recovery. Do not undo externally sent messages, re-enable withdrawn privacy consent, restore credentials, or overwrite later changes. Creation undo requires no later account use. Small operation confirmations use non-numeric semantic-color countdown bars (success/error), earliest expiry first.

- Drafts are tab-local, expire after 24 hours, scoped to authenticated person/organization/date/record, and restored only after explicit confirmation against freshly loaded baseline data. Never automatically submit drafts or cache private server responses in a PWA.

- Installable web app uses the existing brand mark, a manifest and a network-only service worker; never persist private navigation or RPC responses offline.

- Health and integrity checks are owner-only, current-organization scoped and diagnostic only. Never automatically repair or delete records. Show unavailable checks explicitly; distinguish point-in-time health from historical monitoring.

- Mishkat assistant is authenticated staff-only and read-only. Only the owner or supervisors explicitly granted aiDevelopment may submit feature requests; owner decisions and preparation references are scoped and audited. Approval is not deployment. No AI tool access to production, secrets, or repository; never execute generated code from the web chat. Do not send student records or credentials to external AI. AI usage is opt-in, configured server-side, and quota-limited.

## Required motion and component design — UI Moments
- For every existing, new or revised interactive UI in Mishkat, use UI Moments as the primary reference: https://github.com/guanmo-ai/ui-moments and https://guanmo-ai.github.io/ui-moments/. Inspect the relevant source before adapting it. This applies to every role, organization, palette, and both appearances, including earlier pending changes and future requests.
- Prefer appropriate UI Moments originals or featured components for buttons, inputs, switches, selection, tabs, menus, accordions, dialogs, chat, notifications, loaders, progress and feedback. Record the source path, revision and license for any copied/adapted example in docs/ui-moments-adaptation.md. Do not import gallery demo state, iframe or remote executable code into authenticated pages.
- Use shared motion tokens and real application state; preserve Arabic RTL, keyboard/touch operation, focus, permissions, contrast, and reduced-motion settings. Do not apply every animation to every component or replace functional business logic with demonstrations. Explicitly report missing coverage and verify on real devices before claiming completion.
- Keep login verification one-way (salted PBKDF2); do not store reversible or plaintext user passwords, log them, export them, or send them to AI. Owner-only account metadata and authorized reset remain available without revealing existing passwords.

- Teacher attendance is separate from student attendance: only حاضر، غائب، مستأذن, owner or supervisor with attendance permission, server timestamp in Saudi time, historical event log retained, no automatic absence. Existing student states unchanged. Non-owner attendance history masks recorder identity.

- Appearance library: every authenticated role including students can save a personal palette in its current organization. Personal preference overrides organization/global defaults until reset and never changes another account. Only owner and appointed director can save organization palettes/layouts; director scope is only current organization. Personal preference uses authenticated stable person ID plus scope, never a client-supplied target user.
- Web design reference: https://github.com/anthropics/skills/tree/main/skills/web-artifacts-builder — apply relevant design principles (varied hierarchy, restrained rounding, no generic purple gradients, non-centered functional layouts), not its new-artifact initialization/bundling scripts to this existing SSR project. UI Moments remains primary interaction reference. Use Motion and Anime.js selectively, client-side, accessible with reduced motion and without changing data/permissions. Do not bundle unrelated 3D/game/video engines into authenticated workflows; record actual coverage and test.

## Preview branch only — never merge into main
This branch is configured exclusively for the dedicated mishkat-preview Worker and mishkat-preview-db D1. Never merge its environment-specific changes into main, use production credentials, copy real student data, or enable automatic non-production deployments on the production Worker. Preview builds must pass checks, and external messaging and AI must remain disabled. Merge approved feature changes selectively into production without these branch-specific settings.

- Owner update: excused attendance must use yellow (not green), in all palettes and appearances for both teachers and students, distinct from sky-blue late. Status feedback must start in the selected semantic color, never flash unrelated green; pending teacher saves must not show a saved check before server success. Use the revised slightly slower navigation motion (800 ms reveal, 400–800 ms scroll) and retain reduced-motion support.

- Non-recitation reporting distinguishes explicitly saved null-range entries from missing records; do not use zero completed pages as a failure. Allow day/range, circle, memorization/review/both on same day/either, optional present/late only; exclude memorization during milestones. Operational signals must be explained, scoped, read-only and not trigger penalties. Fast mode is optional, next-student advance only after confirmed save. Personal dashboard preferences are per authenticated person and organization. Weekly comparison counts recorded activity, not unique Quran pages. Offline persistence and auto-sync remain prohibited until explicitly approved with a secure design.

- Developer footer signature: exact text «المطور خالد» in one typographic run, equal size, weight, color and baseline for both words; preserve centered placement and decorative stars. Use identity-specific accessible signature colors in both modes without changing other palette roles.

## GSAP project skills and animation engine
- Read the installed GreenSock skills in `.agents/skills/gsap-core/SKILL.md`, `gsap-react/SKILL.md`, `gsap-timeline/SKILL.md` and `gsap-performance/SKILL.md` under the same directory for all future animation work. UI Moments remains the visual reference. GSAP is the shared client-side engine; retain native CSS and established Motion/Anime.js fallbacks. No remote executable animation code. Use scoped contexts, cleanup, reduced motion and visible, bounded stagger groups. Never animate business-state changes to imply a successful operation before server confirmation.
- The installed PWA uses the same responsive frontend. Preserve its manifest and network-only private-data policy; do not alter caching to facilitate animations.

## Mishkat Ultimate Design Skills — project routing (30 instruction-only workflows)
- Discover the project skills under `.agents/skills/mishkat-*/SKILL.md`. Read relevant SKILL.md files before work; start any separately authorized staged redesign with `$mishkat-rebuild-orchestrator`. These workflows supplement, not replace, the existing GSAP skills and UI Moments primary interaction reference.
- For art direction and audit use mishkat-frontend-design, mishkat-taste-skill, mishkat-high-end-visual-design, mishkat-impeccable and mishkat-ui-ux-pro-max as appropriate. For Quran screens use mishkat-rtl-responsive-quran. Use component and motion recipes selectively; retain existing engine priorities and avoid unnecessary dependencies. For QA consult the Playwright, axe, Vitest and Lighthouse workflows.
- Confirm tool availability, versions, licenses, branch scope and active PRs. The added files are instruction-only, not official upstream packages or proof of installed executable tools. Do not run installers or external code without review and authorization. Preserve server permissions, Quran data, approved feature exclusions and PWA privacy; earlier historical instructions about removed features do not authorize restoring them. Resolve material conflicts with owner before change.
- Do not merge, deploy, start redesign or proceed to any next phase without explicit owner authorization. Report actual tools used, evidence, and limitations. Preserve all earlier standing instructions and preview isolation.
