// Atomically enforce the per-person daily request cap; the scoped D1 database binds all user inputs.
export const privacyReservationSql='INSERT INTO mishkat_privacy_requests SELECT ?,?,?,?,?,NULL WHERE (SELECT COUNT(*) FROM mishkat_privacy_requests WHERE person_id=? AND created>?)<5';
