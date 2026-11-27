CREATE TABLE IF NOT EXISTS mishkat_dismissal_policy (id INTEGER PRIMARY KEY CHECK(id=1), enabled INTEGER NOT NULL DEFAULT 0, limit_days INTEGER NOT NULL DEFAULT 3, updated INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO mishkat_dismissal_policy(id) VALUES(1);
CREATE TABLE IF NOT EXISTS mishkat_blacklist (student_id TEXT PRIMARY KEY, active INTEGER NOT NULL DEFAULT 1, reason TEXT NOT NULL, dismissed_day TEXT NOT NULL, dismissed_at INTEGER NOT NULL, restored_day TEXT, changed_by TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS mishkat_dismissal_log (id TEXT PRIMARY KEY, student_id TEXT NOT NULL, action TEXT NOT NULL, reason TEXT NOT NULL, day TEXT NOT NULL, actor_id TEXT NOT NULL, created INTEGER NOT NULL);
