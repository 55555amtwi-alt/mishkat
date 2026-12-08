---
name: mishkat-designlang
description: Analyze public website design systems and translate observations into original design tokens.
---

# Designlang — Mishkat workflow

## Scope
Analyze public website design systems and translate observations into original design tokens. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Choose public reference sites; avoid private or authenticated user data.
2. Use the official CLI only if available and authorized; otherwise inspect public references manually.
3. Extract general patterns for type scales, color roles, spacing and component states.
4. Create original Mishkat semantic tokens rather than cloning third-party branding.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Reference provenance; original token mapping; contrast checks; no private data or copied protected assets.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://designlang.app/
Check current documentation and applicable license before use.
