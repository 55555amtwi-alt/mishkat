CREATE TABLE IF NOT EXISTS mishkat_admin_summons (id TEXT PRIMARY KEY, batch_id TEXT NOT NULL, teacher_id TEXT NOT NULL, student_id TEXT NOT NULL, circle_id TEXT NOT NULL, created_by TEXT NOT NULL, created_at INTEGER NOT NULL, acknowledged_at INTEGER);
CREATE INDEX IF NOT EXISTS mishkat_summons_teacher ON mishkat_admin_summons(teacher_id,acknowledged_at,created_at);
