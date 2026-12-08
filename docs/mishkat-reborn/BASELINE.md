# Baseline and readiness — 2026-12-08
- Review branch: chore/mishkat-design-skills
- Tested review head: 9a3ddb5ee9acb663602e15e9fb62fe7ff4a505d1; PR303 draft, no merge.
- Preview base: 911f4a114c424d2439d96c5fd79ea973ec5fe3cd (PR294).
- Main: abf290d4a64541cf8bd539d28737d4eaf9f2d102.
- PR298, PR300, PR301 merged into main; PR302 open/not merged. Do not use preview as final functional baseline. Main index.tsx no longer contains MishkatAssistant or المرحليات; preview index.tsx contains both. Verify remaining surfaces and server paths in Phase 01, do not infer complete feature parity.
- Inventory of review head: 125 component TSX files, 133 src/lib files, 27 migration files, 121 scripts. Router entry src/routes/index.tsx and root __root.tsx; robots and sitemap routes. Server API contracts live in src/lib/*.functions.ts and *.server.ts, using scoped D1. PWA public/sw.js uses a no-store network fetch and public offline fallback, no authenticated Cache Storage.
- Source blob snapshot baseline-files.json is for this review head only, not a final product baseline, not a backup of student data, and contains paths and hashes only. No database backups were downloaded or requested.
- Approved CI evidence for tested head: 48126870638 (116 successful steps), 48126871025 (9), 48126870711 (7), 48126870625 (13). 145/145 including setup/cleanup. Codex discovered 42 definitions in isolated fixture, 40 are in branch. Smoke tests not full runtime integration. New documentation commits require their own checks.
- No actual design work, source changes, deployments, migrations, account changes, or authorized real data access in prep.
