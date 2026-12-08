---
name: mishkat-axe-accessibility
description: Audit accessibility with axe-core and manual checks against WCAG 2.2 AA goals.
---

# Axe Accessibility — Mishkat workflow

## Scope
Audit accessibility with axe-core and manual checks against WCAG 2.2 AA goals. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Scan representative routes, dialogs and interactive states.
2. Manually test keyboard navigation, focus order, screen reader labels and reflow.
3. Fix contrast, semantic and interaction problems rather than suppressing violations.
4. Retest themes, RTL, zoom and reduced-motion preferences.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Automated and manual evidence; unresolved violations with severity; no unsupported compliance claim.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://github.com/dequelabs/axe-core
Check current documentation and applicable license before use.
