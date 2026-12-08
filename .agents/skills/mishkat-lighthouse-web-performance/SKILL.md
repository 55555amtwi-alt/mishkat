---
name: mishkat-lighthouse-web-performance
description: Measure and improve frontend performance and web quality using reproducible audits.
---

# Lighthouse Performance — Mishkat workflow

## Scope
Measure and improve frontend performance and web quality using reproducible audits. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Measure a baseline on representative public and authenticated test pages where feasible.
2. Inspect LCP, CLS and available responsiveness diagnostics; distinguish lab data from field INP.
3. Optimize large assets, fonts, JavaScript and render-blocking work.
4. Repeat under comparable settings and report scores without manipulating test conditions.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Baseline and follow-up reports; measured changes; lab versus field limitations.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://developer.chrome.com/docs/lighthouse/
Check current documentation and applicable license before use.
