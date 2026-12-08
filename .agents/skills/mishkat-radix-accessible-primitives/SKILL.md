---
name: mishkat-radix-accessible-primitives
description: Use accessible low-level UI primitives for dialogs, menus, tabs and popovers.
---

# Radix UI — Mishkat workflow

## Scope
Use accessible low-level UI primitives for dialogs, menus, tabs and popovers. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Select a primitive that solves a real semantic interaction problem.
2. Preserve accessible names, focus management and expected keyboard behavior.
3. Configure direction, portal layering and controlled state.
4. Test Escape, focus return, scrolling and touch interaction.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Keyboard interaction checklist; focus restoration; correct direction and layering.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://www.radix-ui.com/primitives
Check current documentation and applicable license before use.
