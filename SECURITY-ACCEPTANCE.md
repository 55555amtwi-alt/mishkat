# Security acceptance M101–M110
This register is not a production security certification. CI evidence, deployment evidence and provider evidence are distinct.
| Control | Evidence or outstanding requirement |
| --- | --- |
| 1 API keys | Worker-side configuration; high-confidence source/bundle scan; provider inventory pending |
| 2 ENV/Git | Sensitive HTTP paths denied; tracked and historical filename checks; complete history-content audit pending |
| 3 Rotation | Provider-only: inventory and rotate any exposed key, verify revoked key fails; never print values |
| 4 MFA | Owner TOTP and session tag checks; confirm configured secret in each environment and enrollment/recovery; wider privileged MFA pending |
| 5 Rate limits | Atomic account login reservation; test concurrent requests; assess distributed/IP limits at provider |
| 6 Roles | Server actor identity and strict permission parser; complete endpoint inventory pending |
| 7 IDOR | Synthetic scoped circle/role checks; full object-by-object negative API matrix pending |
| 8 HTTPS/HSTS | HTTPS response HSTS; verify Cloudflare HTTP redirect and live headers |
| 9 CSP | Enforced object/base/frame/form baseline; strict script policy report-only, nonce migration pending |
| 10 Clickjacking | DENY and frame-ancestors none |
| 11 Headers | nosniff, referrer policy, selected permissions policy; runtime checks |
| 12 Sessions | Secure HttpOnly Strict cookies, expiry, atomic revocation/transfer checks; live synthetic MFA/session tests pending |
| 13 Dependency audit | Production npm audit high/critical gate; remediate actual findings |
| 14 Unused dependencies | Direct-import inventory is advisory; review dynamic imports before deleting |
| 15 Provenance | Check generated lock integrity and registry; commit reviewed reproducible lockfile separately if absent |
| 16 SQL injection | Bound SQL and invalid scope tests; complete dynamic-query review pending |
| 17 Uploads | Inventory potential file handlers; review accepted types, length, storage and auth before enabling uploads |
| 18 Errors | Outer Worker errors redact stack/message; inspect framework RPC serialization and internal logging separately |
| 19 Recovery | Encrypted independent backup and isolated restore drill required, not performed by CI |
| 20 Email | Verify authorized sender DNS SPF/DKIM/DMARC and provider alignment, not guessed |
## Provider runbook (M108/M109/M110)
- Confirm exact production and preview Worker names, routes, deployment version and isolated D1 targets. Do not expose credentials.
- Export an authorized D1 snapshot to access-controlled encrypted storage outside Git/GitHub; record timestamp and checksum without publishing data. Restore only into a disposable isolated database; validate schema, counts, representative synthetic queries and recovery time; remove test copy according to retention policy. Never import into live production for a drill.
- Identify actual sending domain and provider; inspect its SPF TXT, provider-issued DKIM selector TXT/CNAME and _dmarc TXT. Confirm exactly one SPF record, aligned authenticated delivery using a test mailbox and controlled DMARC rollout. No DNS edits without confirmed sender inventory.
- Verify live URLs, HTTPS redirect, HSTS and headers on HTML/RPC/error responses, installed PWA version and synthetic role/session matrix; compare deployment revision with tested commit. Record device/browser evidence.
- Keep main and preview independent. Merge only exact tested heads with all blocking CI checks successful. Never interpret test success as production deployment or completed provider controls.

## Follow-up M103/M107/M108
- Reject contradictory or cross-origin RPC metadata; atomically enforce the privacy request cap; test synthetic scoped SQLite data.
- Local encryption tool: `node scripts/encrypted-backup.mjs encrypt INPUT OUTPUT` and `node scripts/encrypted-backup.mjs decrypt INPUT OUTPUT`. Set MISHKAT_BACKUP_PASSPHRASE locally via a trusted secret manager (do not paste into chat, command history, or CI). AES-256-GCM with random salt/nonce and scrypt; max 128 MiB; exclusive file creation. Use an authorized encrypted workstation, restricted external storage and protected passphrase recovery; securely handle plaintext. Verify actual D1 export and restore in an isolated provider database separately. Synthetic SQLite tests do not certify production recovery.

## Follow-up historical scan and deployment evidence
- Scan reachable Git textual diffs (including deleted lines) for high-confidence credential formats without printing matches or filenames. This is not a complete secret detector, binary scan, unreachable-object audit, or proof of credential rotation. Investigate any nonzero count securely.
- Enforce CSP `script-src-attr 'none'`; inline bootstrap scripts still require a separate nonce migration. CI reports candidate file-handling paths, not proof of an upload vulnerability.
- Build output reports the expected public 20-character content hash. From the exact tested release, run `npm run verify:live -- VERIFIED_HTTPS_ORIGIN EXPECTED_HASH` separately for main and preview. Public read-only probes do not attest private provider settings, authenticated roles, or installed devices. Verify the Cloudflare deployment identifier and connected commit separately. No provider credentials required for these probes.

## Production-only operation (owner authorization)
- New changes and pull requests target `main` only. CI on the main workflow is restricted to main pushes and pull requests targeting main. Do not use or merge preview for new work.
- Preview decommission is pending authenticated provider access: verify the exact `mishkat-preview` Worker, its routes, bindings and independent D1 database; disconnect its build trigger and remove only its Worker/routes. Verify `mishkat` production and its database remain unchanged. Preserve database/backups until retention and isolation are verified; do not delete the production database or a shared domain. Old preview branch remains until an authorized Git ref deletion is available.
- CSV report downloads share a formula-prefix defense, including whitespace/control and fullwidth prefixes; preserve numbers, Arabic text and escaped quotes. CSV importer behavior varies; prefer the existing typed XLSX export for untrusted text.
