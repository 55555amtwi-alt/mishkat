CREATE TABLE IF NOT EXISTS mishkat_person_contacts (person_id TEXT PRIMARY KEY, identity_number TEXT UNIQUE, phone TEXT);
-- Legacy identity and phone are not inferred from login credentials.
