# M101–M110 security acceptance register
Status: work in progress; this register is not proof of deployed security.
- M101 (1–3): deny sensitive paths, ignore local secrets and backups, scan client assets and Git history without printing secrets; rotate exposed keys at provider and verify revocation.
- M102 (4,5,12): privileged MFA, rate limits, session revocation and cookie flags; synthetic accounts only.
- M103 (6,7): server-side role/ownership matrix and cross-complex negative tests.
- M104 (8–11): HTTPS/HSTS, CSP compatible with actual UI/PWA, frame and security headers.
- M105 (13–15): dependency audit, unused dependencies, registry provenance and lockfile integrity.
- M106 (16): dynamic SQL review, bound parameters and validation tests.
- M107 (17–18): upload inventory and validation, generic external errors, redacted logs.
- M108 (19): encrypted independent backup, isolated restore, verify integrity.
- M109 (20): validate authorized sending domain SPF, DKIM and DMARC; do not guess DNS changes.
- M110: full regression matrix and live verification after deployment.
## Release gate
Keep main and preview separate. Require CI success on exact PR head, then verify deployment and live checks separately. Never put secrets, backup SQL, personal data or credentials in this public repository or CI logs. Provider settings, key rotation, MFA activation, and backup/restore require authorized provider access. Do not mark them passed based on code alone.
