---
name: mishkat-playwright-e2e
description: Verify end-to-end web workflows and collect reproducible cross-browser evidence.
---

# Playwright E2E — Mishkat workflow

## Scope
Verify end-to-end web workflows and collect reproducible cross-browser evidence. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Inspect existing test setup and use synthetic role-based fixtures.
2. Test critical success and failure flows, unauthorized access and session transitions.
3. Run relevant Chromium, Firefox and WebKit projects with responsive and theme variants.
4. Collect reports, traces and screenshots; distinguish emulation from actual hardware.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Test commands, pass/fail counts and artifacts; no skipped critical tests without documented reason.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://playwright.dev/docs/intro
Check current documentation and applicable license before use.
