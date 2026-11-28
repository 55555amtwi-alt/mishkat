import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,ownerName} from './attendance.server';
import {database,deriveCode,clearSessionCookies} from './mishkat.server';
import {ensureSecurity} from './security.server';
import {normalizeDigits} from './normalize';

export const changeOwnCredentials=createServerFn({method:'POST'}).validator(z.object({
 username:z.string().trim().transform(normalizeDigits).pipe(z.string().min(3).max(60).regex(/^[a-zA-Z0-9_.-]+$/)),
 currentCode:z.string().min(1).max(128),
 newCode:z.union([z.literal(''),z.string().min(10).max(128)])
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
 if(x.username===ownerName||await d.prepare('SELECT id FROM mishkat_roster WHERE username=? AND id<>?').bind(x.username,a.id).first())return {ok:false,message:'اسم المستخدم غير متاح. اختر اسمًا آخر.'};
 if(a.role==='supervisor'&&x.username!==old.username)return {ok:false,message:'اسم مستخدم المشرف هو رقم الهوية، ولا يمكن تغييره من إعدادات الحساب.'};
 const nameChanged=x.username!==old.username,codeChanged=!!x.newCode;
 if(!nameChanged&&!codeChanged)return {ok:false,message:'لم تغيّر أيًا من بيانات الدخول.'};
 const salt=crypto.randomUUID().replaceAll('-',''),verifier=await deriveCode(x.newCode||x.currentCode,salt);
 const guard='EXISTS (SELECT 1 FROM mishkat_roster WHERE id=? AND salt=?)';
 const writes=[d.prepare('UPDATE mishkat_roster SET username=?,salt=?,verifier=? WHERE id=? AND username=? AND salt=? AND verifier=? AND role=?').bind(x.username,salt,verifier,a.id,old.username,old.salt,old.verifier,a.role)];
 if(nameChanged)writes.push(
  d.prepare('UPDATE mishkat_preferences SET username=? WHERE username=? AND '+guard).bind(x.username,old.username,a.id,salt),
  d.prepare('UPDATE mishkat_progress SET username=? WHERE username=? AND '+guard).bind(x.username,old.username,a.id,salt)
 );
 const auditId=crypto.randomUUID();
 writes.push(d.prepare('DELETE FROM mishkat_sessions WHERE username=? AND '+guard).bind(old.username,a.id,salt),
 d.prepare('INSERT INTO mishkat_admin_audit SELECT ?,?,?,?,? WHERE '+guard).bind(auditId,a.id,'changeOwnCredentials',a.id,now,a.id,salt),
 d.prepare('INSERT INTO mishkat_audit_details SELECT ?,?,?,?,?,? WHERE '+guard).bind(auditId,a.full_name,a.role,a.full_name,a.role,nameChanged&&codeChanged?'تغيير اسم المستخدم ورمز الدخول':nameChanged?'تغيير اسم المستخدم':'تغيير رمز الدخول',a.id,salt),
 d.prepare('DELETE FROM mishkat_attempts WHERE id=? AND '+guard).bind(key,a.id,salt));
 const result=await d.batch(writes);
 if(result[0].meta.changes!==1)return {ok:false,message:'تغيرت بيانات الحساب. سجّل الدخول مجددًا.'};
 clearSessionCookies();return {ok:true,message:'تم تحديث بيانات الدخول.',username:x.username};
});
