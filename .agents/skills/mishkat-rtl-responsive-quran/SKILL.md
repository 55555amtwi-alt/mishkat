---
name: mishkat-rtl-responsive-quran
description: Build Arabic-first responsive Quran learning screens while preserving verified Quran content and memorization logic.
---

# Mishkat RTL and Quran UI — Mishkat workflow

## Scope
Build Arabic-first responsive Quran learning screens while preserving verified Quran content and memorization logic. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Inventory Quran sources, direction settings, verse identifiers and current page/line calculations.
2. Use dir=rtl and logical CSS; isolate mixed numbers and identifiers with appropriate bidi handling.
3. Keep verse text sourced verbatim; do not generate, truncate or decorate it in ways that alter meaning.
4. Test 320/360/390/768/1024/1440 widths, themes, zoom, offline states and both learning directions.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Verified Quran data parity; no clipping or bidi defects; synthetic boundary tests for both directions.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://www.w3.org/International/questions/qa-html-dir
Check current documentation and applicable license before use.
