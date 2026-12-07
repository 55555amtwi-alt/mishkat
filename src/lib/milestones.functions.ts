import {rejectRetiredMilestones} from './retired-milestones';
import {operationBatch} from './operation-history.server';
import {workloadWrites} from './workload-history.server';
import {ensureSecurity,audit,auditStatements} from './security.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {saudiToday} from './school';
const id=z.string().min(1).max(100);
export const milestoneView=createServerFn({method:'GET'}).handler(async()=>{
 rejectRetiredMilestones();
 const a=await actor();if(!permit(a,'milestones'))throw Error('Unauthorized');
 const d=database();await ensureSecurity();
 const students=(await d.prepare("SELECT r.id,r.full_name,c.name circle_name,COALESCE(w.memorization_pages,1) memorization_pages,COALESCE(rw.pages,3) review_pages FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id LEFT JOIN mishkat_workload w ON w.student_id=r.id LEFT JOIN mishkat_review_workload rw ON rw.student_id=r.id WHERE r.role='student' AND r.id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1) ORDER BY r.created DESC,r.id DESC").all<{id:string;full_name:string;circle_name:string|null;memorization_pages:number|null;review_pages:number|null}>()).results;
 const active=(await d.prepare('SELECT m.id,m.student_id,m.label,m.starts,r.full_name FROM mishkat_milestones m JOIN mishkat_roster r ON r.id=m.student_id WHERE m.ends IS NULL ORDER BY m.starts DESC').all<{id:string;student_id:string;label:string;starts:string;full_name:string}>()).results;
 return {students,active};
});
export const assignMilestone=createServerFn({method:'POST'}).validator(z.object({student:id,number:z.number().int().min(1).max(15)})).handler(async({data:x})=>{
 rejectRetiredMilestones();
 const a=await actor(),d=database();if(!permit(a,'milestones'))throw Error('Unauthorized');
 if(!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='student' AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1)").bind(x.student).first())throw Error('Invalid student');
 const today=saudiToday();
 // Closing a milestone retains its dated history; review-only takes effect immediately.
 await operationBatch(a,'assignMilestone',x.student,[{kind:'milestones',keys:[x.student]}],[d.prepare('UPDATE mishkat_milestones SET ends=? WHERE student_id=? AND ends IS NULL').bind(today,x.student),d.prepare('INSERT INTO mishkat_milestones VALUES(?,?,?,?,NULL,?)').bind(crypto.randomUUID(),x.student,'المرحلية '+x.number,today,a.id)]);await audit(a.id,'assignMilestone',x.student,{detail:'المرحلية '+x.number});return true;
});
export const finishMilestone=createServerFn({method:'POST'}).validator(z.object({id})).handler(async({data:x})=>{
 rejectRetiredMilestones();
 const a=await actor();if(!permit(a,'milestones'))throw Error('Unauthorized');
 const d=database(),m=await d.prepare('SELECT student_id,label FROM mishkat_milestones WHERE id=? AND ends IS NULL').bind(x.id).first<{student_id:string;label:string}>();if(!m)throw Error('Milestone not active');await operationBatch(a,'finishMilestone',m.student_id,[{kind:'milestones',keys:[m.student_id]}],[d.prepare('UPDATE mishkat_milestones SET ends=? WHERE id=? AND ends IS NULL').bind(saudiToday(),x.id),...await auditStatements(a.id,'finishMilestone',m.student_id,{detail:m.label})]);return true;
});
export const setWorkload=createServerFn({method:'POST'}).validator(z.object({student:id,pages:z.number().int().min(1).max(604)})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'milestones'))throw Error('Unauthorized');
 if(!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='student'").bind(x.student).first())throw Error('Invalid student');
 await ensureSecurity();await d.batch([...workloadWrites(a,x.student,'memorization',x.pages),...await auditStatements(a.id,'setWorkload',x.student,{detail:x.pages+' أوجه'})]);return true;
});

export const setReviewWorkload=createServerFn({method:'POST'}).validator(z.object({student:id,pages:z.number().int().min(1).max(604)})).handler(async({data:x})=>{const a=await actor();if(!permit(a,'milestones'))throw Error('Unauthorized');await ensureSecurity();const d=database();if(!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='student'").bind(x.student).first())throw Error('Invalid student');await d.batch([...workloadWrites(a,x.student,'review',x.pages),...await auditStatements(a.id,'setReviewWorkload',x.student,{detail:x.pages+' أوجه للمراجعة'})]);return true;});
