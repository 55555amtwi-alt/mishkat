---
name: mishkat-ui-ux-pro-max
description: Research and improve task flows, navigation, information architecture and usability.
---

# UI/UX Pro Max — Mishkat workflow

## Scope
Research and improve task flows, navigation, information architecture and usability. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Map user roles and the highest-frequency tasks.
2. Identify friction, navigation dead ends and confusing terminology.
3. Prototype streamlined flows and validate permissions and edge cases.
4. Document usability heuristics and test with representative scenarios.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Role-specific flow maps; actionable usability findings; tested critical journeys.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
Check current documentation and applicable license before use.
