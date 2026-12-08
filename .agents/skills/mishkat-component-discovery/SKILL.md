---
name: mishkat-component-discovery
description: Discover candidate components and evaluate their quality, licensing and fit before importing.
---

# 21st.dev Components — Mishkat workflow

## Scope
Discover candidate components and evaluate their quality, licensing and fit before importing. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Describe the desired behavior and identify candidate components.
2. Review provenance, licensing, source code, dependencies and accessibility.
3. Compare candidates against existing project primitives; import only approved code.
4. Refactor to internal design tokens and test all states.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Component comparison; provenance record; verified integration and no unnecessary imports.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://21st.dev/
Check current documentation and applicable license before use.
