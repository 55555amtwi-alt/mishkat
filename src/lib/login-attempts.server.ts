import type {D1Database} from '@cloudflare/workers-types';
// Reserve a request before password/TOTP verification, atomically in D1.
export type LoginReservation={attempts:number;expires:number};
export async function reserveLoginAttempt(db:D1Database,key:string,now:number){
 return db.prepare('INSERT INTO mishkat_attempts(id,attempts,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END WHERE expires<=? OR attempts<8 RETURNING attempts,expires').bind(key,now+900000,now,now,now).first<LoginReservation>();
}
// A successful login must not erase reservations made by later requests.
export async function clearLoginReservation(db:D1Database,key:string,reservation:LoginReservation){
 await db.prepare('DELETE FROM mishkat_attempts WHERE id=? AND attempts=? AND expires=?').bind(key,reservation.attempts,reservation.expires).run();
}
