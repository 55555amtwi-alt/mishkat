CREATE TABLE IF NOT EXISTS mishkat_milestones (id TEXT PRIMARY KEY,student_id TEXT NOT NULL,label TEXT NOT NULL,starts TEXT NOT NULL,ends TEXT,created_by TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mishkat_milestones_student ON mishkat_milestones(student_id,starts,ends);
CREATE TABLE IF NOT EXISTS mishkat_workload (student_id TEXT PRIMARY KEY,memorization_pages INTEGER NOT NULL CHECK(memorization_pages BETWEEN 1 AND 604),updated INTEGER NOT NULL);
