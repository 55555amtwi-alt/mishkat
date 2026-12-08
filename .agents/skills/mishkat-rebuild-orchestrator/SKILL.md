---
name: mishkat-rebuild-orchestrator
description: Coordinate an authorized staged rebuild of Mishkat, selecting design, engineering, security and QA skills as needed.
---

# Mishkat Rebuild Orchestrator — Mishkat workflow

## Scope
Coordinate an authorized staged rebuild of Mishkat, selecting design, engineering, security and QA skills as needed. This is an original, instruction-only Mishkat skill; it is not the official third-party package. Use the upstream resource only when needed and available.

## Workflow
1. Read repository guidance and docs; inventory routes, roles, API contracts, data and active branches before editing.
2. Create a baseline and isolated branch; plan design, migration, rollback and evidence per phase.
3. Select only relevant installed skills; preserve approved Quran workflows, PWA, support and removed features.
4. Execute only the approved phase; run real tests, provide evidence and stop for explicit next-phase approval.

## Guardrails
- Follow repository instructions and the current user authorization. Read existing files before editing. Do not install packages, run external code, change permissions, modify data, deploy, or merge outside authorized scope.
- Prefer the existing React/TypeScript/Vite architecture where confirmed. Check package versions and licenses before integration; never assume a tool is installed or available.
- Preserve server-side authorization, existing user roles, Quran text, memorization/revision records and direction, PWA behavior, and accepted product decisions. Do not restore removed stage exams or the removed AI assistant unless explicitly requested.
- Use synthetic fixtures; never send student/guardian information, tokens, or secrets to external design tools. No production writes or direct main deployments without explicit approval.
- If a referenced tool is not available, use a clearly labeled manual alternative or report the blocker. Never claim screenshots, test results, installation or deployment that did not occur.

## Acceptance and output
Phase report; actual skill inventory; commit and PR evidence when available; no production changes without explicit approval.
Report files changed, tools actually used, test commands/results, and remaining limitations. Stop at the approved scope.

## Upstream reference
https://developers.openai.com/codex/skills/
Check current documentation and applicable license before use.
