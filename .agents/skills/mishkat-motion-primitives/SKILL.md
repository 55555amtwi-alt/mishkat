---
name: mishkat-motion-primitives
description: Create small reusable motion patterns and refine interaction details.
---

# Motion Primitives — Mishkat workflow

## Scope
Create small reusable motion patterns and refine interaction details. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Select a single well-scoped motion primitive for the task.
2. Use existing animation tools if they already meet the need.
3. Parameterize motion with shared tokens and support reduced motion.
4. Test content changes, layout constraints and cancellation.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Reusable primitive; clear inputs; reduced-motion fallback and regression evidence.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://motion-primitives.com/
Check current documentation and applicable license before use.
