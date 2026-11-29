import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,ownerName} from './attendance.server';
import {database,deriveCode,clearSessionCookies} from './mishkat.server';
import {ensureSecurity} from './security.server';
import {normalizeDigits} from './normalize';

export const changeOwnCredentials=createServerFn({method:'POST'}).validator(z.object({
 username:z.string().trim().transform(normalizeDigits).pipe(z.string().min(1).max(60).regex(/^[a-zA-Z0-9_.-]+$/)),
 currentCode:z.string().min(1).max(128),
 newCode:z.string().regex(/^[A-Za-z0-9]{10,128}$/)
})).handler(async({data:x})=>{
 const a=await actor();
 if(a.role!=='supervisor'&&a.role!=='teacher')throw Error('Unauthorized');
 const d=database();await ensureSecurity();
 const old=await d.prepare('SELECT username,salt,verifier FROM mishkat_roster WHERE id=? AND role=?').bind(a.id,a.role).first<{username:string;salt:string;verifier:string}>();
 if(!old||old.username!==a.username)throw Error('Unauthorized');
 const now=Date.now(),key='self-change:'+a.id;
 const attempts=await d.prepare('INSERT INTO mishkat_attempts VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN expires>? THEN attempts+1 ELSE 1 END,expires=CASE WHEN expires>? THEN expires ELSE excluded.expires END RETURNING attempts').bind(key,now+900000,now,now).first<{attempts:number}>();
 if(!attempts||attempts.attempts>8)return {ok:false,message:'محاولات كثيرة. حاول بعد ١٥ دقيقة.'};
 if(await deriveCode(x.currentCode,old.salt)!==old.verifier)return {ok:false,message:'رمز الدخول الحالي غير صحيح.'};
 if(x.username!==old.username||x.username===ownerName)return {ok:false,message:'تغيير اسم المستخدم من صلاحيات المالك فقط.'};
 if(x.newCode===x.currentCode)return {ok:false,message:'اختر رمز دخول جديدًا مختلفًا عن الحالي.'};
 const salt=crypto.randomUUID().replaceAll('-',''),verifier=await deriveCode(x.newCode,salt);
 const guard='EXISTS (SELECT 1 FROM mishkat_roster WHERE id=? AND salt=?)';
 const writes=[d.prepare('UPDATE mishkat_roster SET salt=?,verifier=? WHERE id=? AND username=? AND salt=? AND verifier=? AND role=?').bind(salt,verifier,a.id,old.username,old.salt,old.verifier,a.role)];
 const auditId=crypto.randomUUID();
 writes.push(d.prepare('DELETE FROM mishkat_sessions WHERE username=? AND '+guard).bind(old.username,a.id,salt),
 d.prepare('INSERT INTO mishkat_admin_audit SELECT ?,?,?,?,? WHERE '+guard).bind(auditId,a.id,'changeOwnCredentials',a.id,now,a.id,salt),
 d.prepare('INSERT INTO mishkat_audit_details SELECT ?,?,?,?,?,? WHERE '+guard).bind(auditId,a.full_name,a.role,a.full_name,a.role,'تغيير رمز الدخول',a.id,salt),
 d.prepare('DELETE FROM mishkat_attempts WHERE id=? AND '+guard).bind(key,a.id,salt));
 const result=await d.batch(writes);
 if(result[0].meta.changes!==1)return {ok:false,message:'تغيرت بيانات الحساب. سجّل الدخول مجددًا.'};
 clearSessionCookies();return {ok:true,message:'تم تحديث بيانات الدخول.',username:x.username};
});
