CREATE TABLE IF NOT EXISTS mishkat_trash (id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN ('account','circle')),target_id TEXT NOT NULL,title TEXT NOT NULL,role TEXT,deleted_by TEXT NOT NULL,deleted_at INTEGER NOT NULL,expires_at INTEGER NOT NULL CHECK(expires_at>deleted_at));
CREATE TABLE IF NOT EXISTS mishkat_trash_rows (trash_id TEXT NOT NULL,row_type TEXT NOT NULL,payload TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mishkat_trash_rows_lookup ON mishkat_trash_rows(trash_id,row_type);
CREATE INDEX IF NOT EXISTS mishkat_trash_expiry ON mishkat_trash(expires_at);
