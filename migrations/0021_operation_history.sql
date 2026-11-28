CREATE TABLE IF NOT EXISTS mishkat_operation_history (seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT NOT NULL UNIQUE,action TEXT NOT NULL,target_id TEXT NOT NULL,actor_id TEXT NOT NULL,actor_name TEXT NOT NULL,actor_role TEXT NOT NULL,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,reverted_at INTEGER,revert_token TEXT);
CREATE TABLE IF NOT EXISTS mishkat_operation_parts (operation_id TEXT NOT NULL,kind TEXT NOT NULL,keys_json TEXT NOT NULL,before_json TEXT NOT NULL,after_json TEXT,PRIMARY KEY(operation_id,kind,keys_json));
CREATE INDEX IF NOT EXISTS mishkat_operation_lookup ON mishkat_operation_parts(kind,keys_json);
CREATE INDEX IF NOT EXISTS mishkat_operation_expiry ON mishkat_operation_history(expires_at);
