CREATE TABLE IF NOT EXISTS mishkat_session_closure (circle_id TEXT NOT NULL, day TEXT NOT NULL, closed_by TEXT NOT NULL, closed_at INTEGER NOT NULL, PRIMARY KEY(circle_id,day));
CREATE TABLE IF NOT EXISTS mishkat_student_archive (student_id TEXT PRIMARY KEY, reason TEXT NOT NULL, archived_by TEXT NOT NULL, archived_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS mishkat_notification_reads (person_id TEXT NOT NULL, notice_id TEXT NOT NULL, read_at INTEGER NOT NULL, PRIMARY KEY(person_id,notice_id));
