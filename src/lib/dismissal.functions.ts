import {audit} from './security.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {database} from './mishkat.server';
import {actor} from './attendance.server';
import {canManageDismissal,evaluateDismissals} from './dismissal.server';
import {saudiToday} from './school';
const id=z.string().min(1).max(100);
export const dismissalView=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();if(!canManageDismissal(a))throw Error('Unauthorized');
 await evaluateDismissals();const d=database();
 const policy=await d.prepare('SELECT enabled,limit_days FROM mishkat_dismissal_policy WHERE id=1').first<{enabled:number;limit_days:number}>();
 const entries=(await d.prepare('SELECT r.id,r.full_name,c.name circle_name,b.reason,b.dismissed_day FROM mishkat_blacklist b JOIN mishkat_roster r ON r.id=b.student_id LEFT JOIN mishkat_classes c ON c.id=r.circle_id WHERE b.active=1 AND NOT EXISTS(SELECT 1 FROM mishkat_student_archive ar WHERE ar.student_id=b.student_id) ORDER BY b.dismissed_at DESC').all<{id:string;full_name:string;circle_name:string|null;reason:string;dismissed_day:string}>()).results;
 return {policy,entries};
});
export const saveDismissalPolicy=createServerFn({method:'POST'}).validator(z.object({enabled:z.boolean(),days:z.number().int().min(1).max(90)})).handler(async({data:x})=>{
 const a=await actor();if(!canManageDismissal(a))throw Error('Unauthorized');
 await database().prepare('UPDATE mishkat_dismissal_policy SET enabled=?,limit_days=?,updated=? WHERE id=1').bind(x.enabled?1:0,x.days,Date.now()).run();
 await evaluateDismissals();await audit(a.id,'saveDismissalPolicy','',{detail:x.enabled?'الفصل التلقائي بعد '+x.days+' أيام غياب متتالية':'إيقاف الفصل التلقائي'});return true;
});
export const dismissStudent=createServerFn({method:'POST'}).validator(z.object({student:id,reason:z.string().trim().min(2).max(300)})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!canManageDismissal(a))throw Error('Unauthorized');
 if(!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='student'").bind(x.student).first())throw Error('Invalid student');
 const today=saudiToday();
 const result=await d.batch([d.prepare("INSERT INTO mishkat_dismissal_log SELECT ?,?,'dismiss',?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM mishkat_blacklist WHERE student_id=? AND active=1)").bind(crypto.randomUUID(),x.student,x.reason,today,a.id,Date.now(),x.student),d.prepare('INSERT INTO mishkat_blacklist(student_id,active,reason,dismissed_day,dismissed_at,changed_by) VALUES(?,1,?,?,?,?) ON CONFLICT(student_id) DO UPDATE SET active=1,reason=excluded.reason,dismissed_day=excluded.dismissed_day,dismissed_at=excluded.dismissed_at,changed_by=excluded.changed_by WHERE mishkat_blacklist.active=0').bind(x.student,x.reason,today,Date.now(),a.id)]);if(result[1].meta.changes===1)await audit(a.id,'dismissStudent',x.student);return true;
});
export const restoreStudent=createServerFn({method:'POST'}).validator(z.object({student:id})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!canManageDismissal(a))throw Error('Unauthorized');
 if(await d.prepare('SELECT student_id FROM mishkat_student_archive WHERE student_id=?').bind(x.student).first())throw Error('Restore from archive');
 const today=saudiToday();
 const result=await d.batch([d.prepare("INSERT INTO mishkat_dismissal_log SELECT ?,?,'restore','إعادة الطالب',?,?,? WHERE EXISTS(SELECT 1 FROM mishkat_blacklist WHERE student_id=? AND active=1)").bind(crypto.randomUUID(),x.student,today,a.id,Date.now(),x.student),d.prepare('UPDATE mishkat_blacklist SET active=0,restored_day=?,changed_by=? WHERE student_id=? AND active=1').bind(today,a.id,x.student)]);if(result[1].meta.changes===1)await audit(a.id,'restoreStudent',x.student);return true;
});
