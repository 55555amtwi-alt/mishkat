CREATE TABLE IF NOT EXISTS mishkat_exam_results (exam_id TEXT PRIMARY KEY, student_id TEXT NOT NULL, circle_id TEXT, result_day TEXT NOT NULL, result TEXT NOT NULL CHECK(result IN ('passed','failed','absent')), recorded_by TEXT NOT NULL, recorded_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS mishkat_exam_results_day ON mishkat_exam_results(result_day,circle_id,student_id);
