CREATE TABLE IF NOT EXISTS mishkat_attendance_days (circle_id TEXT NOT NULL, day TEXT NOT NULL, saved_at INTEGER NOT NULL, PRIMARY KEY(circle_id,day));
INSERT OR IGNORE INTO mishkat_attendance_days SELECT circle_id,day,0 FROM mishkat_attendance GROUP BY circle_id,day;
CREATE TABLE IF NOT EXISTS mishkat_next_plans (student_id TEXT PRIMARY KEY, surah INTEGER NOT NULL, ayah INTEGER NOT NULL, updated INTEGER NOT NULL);
