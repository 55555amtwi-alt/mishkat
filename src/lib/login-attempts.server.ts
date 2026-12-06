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

/** Build cross-complex owner transfer statements using already validated scoped table names.
 * The source session (and MFA marker, when configured) must still exist at write time. */
export function ownerTransferSql(source:string,target:string,sourceMfa:string,targetMfa:string,mfa:boolean){
 const guard=' FROM '+source+' s WHERE s.id=? AND s.username=? AND s.expires>?'+(mfa?' AND EXISTS (SELECT 1 FROM '+sourceMfa+' m WHERE m.session_id=s.id AND m.expires>? AND m.secret_tag=?)':'');
 const session='INSERT INTO '+target+' (id,username,expires) SELECT s.id,s.username,?'+guard+' ON CONFLICT(id) DO UPDATE SET expires=excluded.expires WHERE username=excluded.username';
 const marker='INSERT INTO '+targetMfa+' (session_id,expires,secret_tag) SELECT s.id,?,?'+guard+' AND EXISTS (SELECT 1 FROM '+target+' t WHERE t.id=s.id AND t.username=s.username AND t.expires>?) ON CONFLICT(session_id) DO UPDATE SET expires=excluded.expires,secret_tag=excluded.secret_tag';
 return {session,marker};
}
