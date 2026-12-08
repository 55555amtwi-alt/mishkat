---
name: mishkat-storybook-component-qa
description: Document and visually test reusable interface components and variants.
---

# Storybook — Mishkat workflow

## Scope
Document and visually test reusable interface components and variants. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Inspect existing Storybook version or assess whether adding it is justified.
2. Create isolated stories with synthetic data for each relevant component state.
3. Add RTL, theme and viewport variants; include keyboard behavior.
4. Run supported tests and document reproducible story commands.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Story catalog; state coverage; visual test evidence without real student data.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://storybook.js.org/docs
Check current documentation and applicable license before use.
