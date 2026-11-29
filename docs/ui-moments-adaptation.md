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
