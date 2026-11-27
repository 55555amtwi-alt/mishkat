ALTER TABLE mishkat_student_details ADD COLUMN guardian_last4 TEXT;
CREATE TABLE IF NOT EXISTS mishkat_staff_details (person_id TEXT PRIMARY KEY, age INTEGER);
CREATE TABLE IF NOT EXISTS mishkat_substitutes (circle_id TEXT NOT NULL, teacher_id TEXT NOT NULL, starts TEXT NOT NULL, ends TEXT NOT NULL, PRIMARY KEY(circle_id,teacher_id));
CREATE TABLE IF NOT EXISTS mishkat_recitations (circle_id TEXT NOT NULL,student_id TEXT NOT NULL,day TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('memorization','review')),from_surah INTEGER,from_ayah INTEGER,to_surah INTEGER,to_ayah INTEGER,recorded_by TEXT NOT NULL,PRIMARY KEY(circle_id,student_id,day,kind));
