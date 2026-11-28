import {saudiToday} from './school';
import { database, account } from './mishkat.server';
import {ownerName} from './owner-identity';
export {ownerName} from './owner-identity';
export type Role='owner'|'supervisor'|'teacher'|'student';
export type Staff={id:string;username:string;full_name:string;role:Role;permissions:string;circle_id:string|null};
export async function actor():Promise<Staff>{
 const a=await account();if(!a)throw Error('Unauthorized');
 if(a.username===ownerName)return {id:'owner',username:a.username,full_name:'خالد',role:'owner',permissions:'[]',circle_id:null};
 const r=await database().prepare('SELECT id,username,full_name,role,permissions,circle_id FROM mishkat_roster WHERE username=?').bind(a.username).first<Staff>();
 if(!r)throw Error('Unauthorized');return r;
}
export function permit(a:Staff,p:string){return a.role==='owner'||(a.role==='supervisor'&&JSON.parse(a.permissions).includes(p));}
export async function mayRecord(a:Staff,circle:string,day=saudiToday()){
 if(a.role==='teacher'&&day!==saudiToday())return false;
 const db=database(),c=await db.prepare('SELECT id,teacher_id FROM mishkat_classes WHERE id=?').bind(circle).first<{id:string;teacher_id:string|null}>();
 if(!c)return false;
 if(permit(a,'attendance')||(a.role==='teacher'&&c.teacher_id===a.id))return true;
 if(a.role!=='teacher')return false;
 const now=saudiToday();
 return !!await db.prepare('SELECT teacher_id FROM mishkat_substitutes WHERE circle_id=? AND teacher_id=? AND starts=? AND ends>=? AND starts<=? AND ends>=?').bind(circle,a.id,now,now,day,day).first();
}
