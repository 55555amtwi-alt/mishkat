---
name: mishkat-impeccable
description: Audit and polish existing web interfaces for visual quality, consistency, and usability.
---

# Impeccable — Mishkat workflow

## Scope
Audit and polish existing web interfaces for visual quality, consistency, and usability. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Capture baseline screenshots at desktop and mobile; identify inconsistent spacing, type, color, and visual hierarchy.
2. Rank issues by severity and distinguish functional defects from taste preferences.
3. Repair the highest-impact defects with existing tokens and components.
4. Review all loading, empty, error, focus and disabled states in both themes.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Before/after screenshots; ranked issue list; no visual clipping; documented unresolved issues.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://impeccable.style/
Check current documentation and applicable license before use.
