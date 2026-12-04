# UI Moments adaptation

Source: https://github.com/guanmo-ai/ui-moments (MIT notice in ui-moments-license.txt).

- Originals / Core: Ink Switch (native RTL switches; no simulated toggle state), Leaf Tabs (selected category motion, wrapping preserved).
- Originals / Inputs: Stroke Checklist (native checkboxes and pop motion; no strikethrough for consent or permissions).
- Originals / Actions: Code Shake and Copy Button check-draw, spring timing.
- Dashboard progress uses actual values, with spring transition on supported browsers.

No gallery iframe or remote JS in authenticated pages. Existing access checks, consent and disabled states remain authoritative. Respect reduced motion.

- Inputs / Secret Eye and Chip Input: password-control feedback and clear-search animation.
- Shared interaction.css: press and return timing for main controls; consistent panel, details and chat transitions. These are adaptations, not a wholesale replacement of application-specific forms and reports.

## Standing coverage requirement
UI Moments is the first design/motion reference for all future UI changes. Shared interaction timing is adapted from `gallery/originals/interaction.css` (press-ease, return-ease, press-duration and focus-visible). Extended to links, summaries, labeled controls, account metadata and accordion feedback; avoids dimming text during presses. Existing Arabic layout, real state, and reduced-motion behavior are retained. The gallery README identifies further candidate originals (Paper Plane Send, Download Ring, Bell Toggle, Tide Progress, Step Track) for future targeted adaptation; these are not claimed implemented. The source was inspected from upstream main; source attribution and MIT notice are retained.

- Teacher attendance: uses shared Originals interaction.css press/return timing, status selection feedback and history reveal, with real saved state and reduced-motion support.

## GSAP integration — 2026-12-03
The official GreenSock core, React, timeline and performance agent skills are vendored unmodified in .agents/skills, with MIT license notice (upstream greensock/gsap-skills, core blob 98639432f4112b664aa5e53cf5d8ea1a4697eff9, React e2e51805457943cd4982fe792b858c14fa2c3c8f, performance 05792acf5b0ea7fd30042cdc5e91282e8e047898, timeline 1fed372b0e5276b2a207d80bc23f81180a0dff55). GSAP 3.15.1 is pinned from npm; lazy-load only on the client. The existing global press, view reveal, invalid field and notice icon helpers use scoped GSAP when ready, with existing fallbacks. Metric tweening and drawer row sequencing use GSAP; CSS retains native modal panel opening/closing, reduced motion and basic transitions. No ScrollTrigger or unrelated plugin, no perpetual animation, no private data cache. GSAP contexts revert on cleanup. Existing save scroll durations and data semantics are unchanged. App PWA shares the same code; actual installed-device and live deployment verification are separate from browser tests.

## Extended product polish
UI Moments reference inspected: gallery/originals/interaction.css (blob cd04af6dd5ff5527258a92628d71d5c82b05f344), gallery/originals/index.html (Leaf Tabs, blob 304e41614f0f00ab8c62473d5a0f292bde30bfc9), gallery/originals/inputs.html (Chip Input and Stroke Checklist, blob 43c7c3c798c94e4be05df4711d1e53eec6293ae8). MIT source notice already retained. Adapted ideas, not demo code. Shared GSAP observer applies finite entrances to account menu, search panel, assistant and confirmed operation notifications; search focus and selected role icon feedback use actual state. CSS selected indicator and focus styles remain available without JS. No animation on each typed character, no fake success, no layout manipulation of account disclosures, no unbounded list animation. Native controls and reduced motion retained. PWA shares the frontend; installed-device testing remains separate.

## Hifz shared UI synchronization — 2026-12-03
Same reader, range/repetition helpers and GSAP hook on main and preview. UI Moments `gallery/originals/interaction.css` (previously documented blob cd04af6dd5ff5527258a92628d71d5c82b05f344) inspected again; adapted focus and return timing, no copied gallery JS. Animate bounded setup cards, stats, selected icon and repetition number, not Quran text. Context cleanup on unmount, reduced motion cancels animations, native fallback. Existing server progress writer, role and scope remain authoritative. Browser tests use fictional data and simulated audio; live CDN and installed device verification remain separate.

## M01 — login background
Original inline SVG eight-point geometric rosettes, palette-token glow and finite 4.4s CSS entrance inspired by the already documented UI Moments interaction easing. No copied gallery code, remote asset or new runtime library. Decorative layer is isolated, clipped, aria-hidden and cannot intercept touch or keyboard input. Reduced-motion preference removes motion; the original Quran photo, logo, login form, route logic, PWA cache and data remain unchanged. Dedicated Playwright test covers 320, 390, 768, 1024 and 1440px in light/dark and reduced motion; real installed-device and deployment checks remain separate.

## M02 — login logo
Original image preserved; independently drawn geometric SVG frame, animated stroke and short sparkle plus a finite image reveal. UI Moments interaction easing is reused as a reference, with CSS rather than a redundant runtime engine. Decoration is aria-hidden, pointer-transparent and scoped to the login header. Reduced motion leaves a static logo and frame. Existing responsive Playwright checks also assert original asset, finite motion, no overlap with theme control, both themes and reduced motion. No data, authentication, logo asset or deployment changes.

## M03 — cinematic Quran photograph
Preserve the exact existing local image and caption; finite 4.2s transform-only camera settling from scale 1.045 to 1 and a finite subtle light sweep behind the caption. Inspired by the existing UI Moments interaction easing, CSS only for this decorative effect (no redundant engine). Clip effects within the current figure, keep the responsive 2.15:1 crop and 50% 69% position, no text deformation, no perpetual animation, static photo for reduced motion. Shared PWA code; browser assertions cover the original asset path, layering, crop, five viewport widths and light/dark themes. No database, authentication, or environment changes.

## M05 — username field focus
Scoped CSS uses the existing UI Moments press/return easing tokens and accent palette. Finite focus halo and expanding bottom trace, native focus-within and visible solid outline even with reduced motion. No login markup, input values, password field, authentication, or PWA changes. Shared Playwright suite checks keyboard and touch focus, dimensions, typing, blur, both themes and five widths. No redundant animation library.

## M06 — password field and lock
UI Moments press/return easing tokens applied to a finite focus halo and gentle closed-lock bounce/rotation. Focus remains visibly outlined in reduced motion. The existing closed-lock drawing, native password masking, eye toggle, login handlers and layout remain unchanged; no lock-open state is implied. Scope to login password shell, no animation on typing. Shared Playwright checks test real keyboard/touch focus, masking and eye toggle with synthetic values, dimensions, reduced motion and both themes at five widths. No added dependencies or data changes.

## M08 — login submit motion
UI Moments shared press/return easing and existing GSAP pressControl retain the button compression/rebound, while a finite clipped CSS radial ripple runs on press and actual pending state. Native disabled and aria-busy reflect the existing request; a synchronous ref guard prevents duplicate submission before React paints. No fake success or authentication changes. Browser test intercepts and aborts synthetic local POSTs, checks actual busy state and one request, reduced motion and keyboard/touch across five widths and both themes. No added dependency or database access.


# M24 — cinematic chart reveal
Existing authorized dashboard, family and report values are used for horizontal RTL bars. The figures preserve the existing numbers, labels and denominator logic, including the separate personal progress indicator and attendance overlap in reports. A common scale within each figure uses its largest valid value; counts remain legible throughout, zero stays zero and invalid values are not fabricated. The management group chart shows existing memorization and review counts (not unique Quran pages); report achievements separate pages and milestones. No weekly comparison (M25), new API, permission, cache or database changes.
UI Moments: re-inspected `gallery/originals/interaction.css`, blob cd04af6dd5ff5527258a92628d71d5c82b05f344, MIT, upstream guanmo-ai/ui-moments. Adapted its bounded return timing without copying demo code. GSAP core, React, timeline and performance skills: finite transform-only, scoped timeline, native WAAPI fallback, intersection start, cleanup, static reduced motion and print. No additional runtime dependency.
Responsive browser fixture tests actual helper and source wiring at 320/390/768/1024/1440px in light/dark, not authenticated live accounts or installed PWA.


## M25 — animated weekly comparisons
Enhance the existing executive weekly summary in OperationsOverview only, retaining its manage permission, original two completed seven-day rolling periods (excluding today, Saudi server date), five metrics, and recorded-activity semantics. No query or API change, no new permission or data storage. Current and previous bars share a scale within each pair; both zero remain zero; unavailable values show a dash. The current count and signed absolute delta reuse AnimatedMetric (M22), and the bars reuse the finite viewport-scoped GSAP timeline and WAAPI fallback (M24). Direction words and arrows are neutral: changes in counts are not a quality judgment or an attendance penalty. No percent division or invented baseline. Keep visible numbers, RTL, theme tokens, reduced motion, print and cleanup. Each chart has two bars; five cards max in actual application. UI Moments upstream `gallery/originals/interaction.css` blob cd04af6dd5ff5527258a92628d71d5c82b05f344, MIT, inspected; use the already adapted shared easing in the M24 helper, no gallery runtime or new dependency. Test uses server-rendered actual comparison card with AnimatedMetric stub (M22 tests the real counter independently), actual M24 animation helper, five widths, two themes, zero, invalid, up/down/flat and fallback. No authenticated live account or installed PWA verified.
