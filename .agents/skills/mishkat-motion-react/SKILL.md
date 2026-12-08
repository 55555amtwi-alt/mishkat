---
name: mishkat-motion-react
description: Build component-level React transitions with Motion when it is the appropriate animation engine.
---

# Motion for React — Mishkat workflow

## Scope
Build component-level React transitions with Motion when it is the appropriate animation engine. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Audit existing animation dependencies before adding Motion.
2. Implement mount, exit and layout changes using stable keys and supported APIs.
3. Respect reduced motion and preserve keyboard focus through transitions.
4. Test interrupted animations and avoid unnecessary layout measurement.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Documented motion choice; cleanup and interaction tests; no competing animation engine on same element.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://motion.dev/docs/react
Check current documentation and applicable license before use.
