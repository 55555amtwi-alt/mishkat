CREATE TABLE IF NOT EXISTS mishkat_policy_acceptance (person_id TEXT NOT NULL, version TEXT NOT NULL, accepted_at INTEGER NOT NULL, PRIMARY KEY(person_id,version));
CREATE TABLE IF NOT EXISTS mishkat_guardian_consent_log (id TEXT PRIMARY KEY, student_id TEXT NOT NULL, recorded_by TEXT NOT NULL, consent_kind TEXT NOT NULL, granted INTEGER NOT NULL, version TEXT NOT NULL, recorded_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS mishkat_admin_audit (id TEXT PRIMARY KEY, actor_id TEXT NOT NULL, action TEXT NOT NULL, target_id TEXT NOT NULL, recorded_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS mishkat_audit_date ON mishkat_admin_audit(recorded_at DESC);
CREATE TABLE IF NOT EXISTS mishkat_privacy_requests (id TEXT PRIMARY KEY, person_id TEXT NOT NULL, kind TEXT NOT NULL, message TEXT NOT NULL, created INTEGER NOT NULL, resolved INTEGER);
CREATE TABLE IF NOT EXISTS mishkat_owner_mfa_sessions (session_id TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS mishkat_owner_mfa_steps (step INTEGER PRIMARY KEY);
