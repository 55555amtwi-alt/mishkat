CREATE TABLE IF NOT EXISTS mishkat_student_message_pause (student_id TEXT PRIMARY KEY, paused INTEGER NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL);
-- Reset daily and weekly templates once to use the requested layout.
CREATE TABLE IF NOT EXISTS mishkat_message_templates (kind TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL);
DELETE FROM mishkat_message_templates WHERE kind IN ('followup','weekly');
