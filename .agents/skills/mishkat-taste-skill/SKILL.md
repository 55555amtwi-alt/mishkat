---
name: mishkat-taste-skill
description: Set product art direction and eliminate generic AI-generated visual patterns.
---

# Taste Skill — Mishkat workflow

## Scope
Set product art direction and eliminate generic AI-generated visual patterns. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Select a restrained visual direction based on the product and real user tasks.
2. Specify typography, density, layout rhythm and imagery with justified choices.
3. Prototype a representative student and administrative screen; compare alternatives.
4. Refine the screens against actual browser output instead of relying on code review.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Approved art direction; comparison screenshots; coherent visual rhythm and consistent tokens.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://github.com/Leonxlnx/taste-skill
Check current documentation and applicable license before use.
