import {rejectRetiredMilestones} from './retired-milestones';
import {operationBatch} from './operation-history.server';
import {milestoneFor} from './milestone-ranges';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';
import {saudiToday} from './school';
const id=z.string().min(1).max(100);
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
async function access(){rejectRetiredMilestones();const a=await actor();if(!permit(a,'milestones'))throw Error('Unauthorized');await ensureSecurity();return a;}
async function noticeAccess(){const a=await access();if(!permit(a,'milestoneMessages'))throw Error('Unauthorized');return a;}
export const examList=createServerFn({method:'GET'}).handler(async()=>{
 await access();const d=database();
 const rows=(await d.prepare(`SELECT e.id,e.student_id,e.number,e.exam_day,e.created_at,e.sent_at,e.cancelled_at,r.full_name,c.name circle_name,
 n.body draft,er.result,er.result_day,CASE WHEN EXISTS(SELECT 1 FROM mishkat_student_message_pause mp WHERE mp.student_id=e.student_id AND mp.paused=1) THEN 0 ELSE COALESCE(sd.guardian_consent,0) END consent,CASE WHEN b.active=1 THEN 0 ELSE 1 END available
 FROM mishkat_milestone_exams e JOIN mishkat_roster r ON r.id=e.student_id AND r.role='student'
 LEFT JOIN mishkat_exam_results er ON er.exam_id=e.id LEFT JOIN mishkat_exam_notice_drafts n ON n.exam_id=e.id LEFT JOIN mishkat_student_details sd ON sd.student_id=r.id LEFT JOIN mishkat_classes c ON c.id=r.circle_id LEFT JOIN mishkat_blacklist b ON b.student_id=r.id
 ORDER BY CASE WHEN e.cancelled_at IS NULL AND e.exam_day>=? THEN 0 ELSE 1 END,e.exam_day DESC,e.created_at DESC LIMIT 200`).bind(saudiToday()).all<{id:string;student_id:string;number:number;exam_day:string;created_at:number;sent_at:number|null;cancelled_at:number|null;full_name:string;circle_name:string|null;draft:string|null;result:'passed'|'failed'|'absent'|null;result_day:string|null;consent:number;available:number}>()).results;
 return rows;
});
export const scheduleExams=createServerFn({method:'POST'}).validator(z.object({students:z.array(id).min(1).max(25),number:z.number().int().min(1).max(15).nullable(),examDay:day})).handler(async({data:x})=>{
 const a=await access(),d=database(),today=saudiToday();
 const date=new Date(x.examDay+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==x.examDay||x.examDay<today)throw Error('Invalid exam date');
 const ids=[...new Set(x.students)];let count=0;const examIds:string[]=[];const targets:{student:string;number:number}[]=[];
 for(const student of ids){
  const p=await d.prepare("SELECT id,full_name FROM mishkat_roster WHERE id=? AND role='student' AND id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1)").bind(student).first<{id:string;full_name:string}>();
  if(!p)throw Error('Invalid student');const current=x.number===null?await d.prepare('SELECT label FROM mishkat_milestones WHERE student_id=? AND ends IS NULL ORDER BY starts DESC LIMIT 1').bind(student).first<{label:string}>():null;const number=x.number??milestoneFor(current?.label)?.number;if(!number)throw Error('Missing current milestone');targets.push({student,number});}
 for(const {student,number} of targets){
  const old=await d.prepare('SELECT id,cancelled_at FROM mishkat_milestone_exams WHERE student_id=? AND number=? AND exam_day=?').bind(student,number,x.examDay).first<{id:string;cancelled_at:number|null}>();
  if(old&&!old.cancelled_at){examIds.push(old.id);continue;}
  const examId=old?.id??crypto.randomUUID();
  const history=await auditStatements(a.id,'scheduleMilestoneExam',student,{detail:'المرحلية '+number+' · الاختبار: '+x.examDay});
  const writes=[d.prepare('INSERT INTO mishkat_milestone_exams VALUES(?,?,?,?,?,?,NULL,NULL,NULL) ON CONFLICT(student_id,number,exam_day) DO UPDATE SET created_at=excluded.created_at,created_by=excluded.created_by,sent_at=NULL,sent_by=NULL,cancelled_at=NULL WHERE mishkat_milestone_exams.cancelled_at IS NOT NULL AND mishkat_milestone_exams.id=excluded.id').bind(examId,student,number,x.examDay,Date.now(),a.id),d.prepare('DELETE FROM mishkat_exam_notice_drafts WHERE exam_id=? AND changes()=1').bind(examId),...history];const result=await operationBatch(a,'scheduleMilestoneExam',student,[{kind:'examSchedule',keys:[examId]},{kind:'examDraft',keys:[examId]}],writes);count+=result[0].meta.changes;if(result[0].meta.changes)examIds.push(examId);else{const actual=await d.prepare('SELECT id FROM mishkat_milestone_exams WHERE student_id=? AND number=? AND exam_day=? AND cancelled_at IS NULL').bind(student,number,x.examDay).first<{id:string}>();if(actual)examIds.push(actual.id);}
 }
 return {count,examIds};
});
export const confirmExamNotice=createServerFn({method:'POST'}).validator(id).handler(async({data:examId})=>{
 const a=await noticeAccess(),d=database();
 const e=await d.prepare("SELECT e.student_id,e.number,e.exam_day FROM mishkat_milestone_exams e JOIN mishkat_student_details sd ON sd.student_id=e.student_id AND sd.guardian_consent=1 JOIN mishkat_roster r ON r.id=e.student_id AND r.role='student' WHERE e.id=? AND e.cancelled_at IS NULL AND e.sent_at IS NULL AND e.exam_day>=? AND e.student_id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1) AND NOT EXISTS(SELECT 1 FROM mishkat_student_message_pause mp WHERE mp.student_id=e.student_id AND mp.paused=1)").bind(examId,saudiToday()).first<{student_id:string;number:number;exam_day:string}>();
 if(!e)throw Error('Notice unavailable');
 const history=await auditStatements(a.id,'confirmMilestoneNotice',e.student_id,{detail:'إقرار إرسال يدوي · المرحلية '+e.number+' · '+e.exam_day});
 await d.batch([d.prepare('UPDATE mishkat_milestone_exams SET sent_at=?,sent_by=? WHERE id=? AND sent_at IS NULL AND cancelled_at IS NULL').bind(Date.now(),a.id,examId),...history]);return true;
});
export const cancelExam=createServerFn({method:'POST'}).validator(id).handler(async({data:examId})=>{
 const a=await access(),d=database();const e=await d.prepare('SELECT student_id,number,exam_day FROM mishkat_milestone_exams WHERE id=? AND cancelled_at IS NULL AND NOT EXISTS(SELECT 1 FROM mishkat_exam_results WHERE exam_id=?)').bind(examId,examId).first<{student_id:string;number:number;exam_day:string}>();if(!e)throw Error('Exam unavailable');
 await operationBatch(a,'cancelMilestoneExam',e.student_id,[{kind:'examSchedule',keys:[examId]}],[d.prepare('UPDATE mishkat_milestone_exams SET cancelled_at=? WHERE id=? AND cancelled_at IS NULL AND NOT EXISTS(SELECT 1 FROM mishkat_exam_results WHERE exam_id=?)').bind(Date.now(),examId,examId),...await auditStatements(a.id,'cancelMilestoneExam',e.student_id,{detail:'المرحلية '+e.number+' · '+e.exam_day})]);return true;
});

export const saveExamDraft=createServerFn({method:'POST'}).validator(z.object({exam:id,body:z.string().max(1500).refine(v=>!v||!!v.trim())})).handler(async({data:x})=>{
 const a=await noticeAccess(),d=database();
 const e=await d.prepare("SELECT e.student_id,e.number,e.exam_day FROM mishkat_milestone_exams e JOIN mishkat_student_details sd ON sd.student_id=e.student_id AND sd.guardian_consent=1 WHERE e.id=? AND e.cancelled_at IS NULL AND e.sent_at IS NULL AND e.exam_day>=? AND e.student_id NOT IN (SELECT student_id FROM mishkat_blacklist WHERE active=1) AND NOT EXISTS(SELECT 1 FROM mishkat_student_message_pause mp WHERE mp.student_id=e.student_id AND mp.paused=1)").bind(x.exam,saudiToday()).first<{student_id:string;number:number;exam_day:string}>();
 if(!e)throw Error('Notice not editable');
 const statement=x.body?d.prepare('INSERT INTO mishkat_exam_notice_drafts VALUES(?,?,?,?) ON CONFLICT(exam_id) DO UPDATE SET body=excluded.body,updated_at=excluded.updated_at,updated_by=excluded.updated_by').bind(x.exam,x.body.trim(),Date.now(),a.id):d.prepare('DELETE FROM mishkat_exam_notice_drafts WHERE exam_id=?').bind(x.exam);
 await operationBatch(a,'editExamNotice',e.student_id,[{kind:'examDraft',keys:[x.exam]}],[statement,...await auditStatements(a.id,'editExamNotice',e.student_id,{detail:(x.body?'تعديل مسودة الإشعار':'استعادة النص الافتراضي')+' · المرحلية '+e.number+' · '+e.exam_day})]);return true;
});

export const prepareExamNotice=createServerFn({method:'POST'}).validator(id).handler(async({data:examId})=>{
 const a=await noticeAccess(),d=database();
 const r=await d.prepare("SELECT pc.phone FROM mishkat_milestone_exams e JOIN mishkat_roster r ON r.id=e.student_id AND r.role='student' JOIN mishkat_student_details sd ON sd.student_id=r.id AND sd.guardian_consent=1 LEFT JOIN mishkat_person_contacts pc ON pc.person_id=r.id WHERE e.id=? AND e.cancelled_at IS NULL AND e.exam_day>=? AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) AND NOT EXISTS(SELECT 1 FROM mishkat_student_message_pause mp WHERE mp.student_id=r.id AND mp.paused=1) AND NOT EXISTS(SELECT 1 FROM mishkat_message_switches s WHERE s.actor_id IN ('owner',?) AND s.kind='exam' AND s.enabled=0)").bind(examId,saudiToday(),a.id).first<{phone:string|null}>();
 if(!r)return {allowed:false,phone:null};
 const stored=(r.phone??'').trim();const raw=stored.replace(/[^0-9]/g,'');const phone=raw.startsWith('00')?raw.slice(2):/^05\d{8}$/.test(raw)?'966'+raw.slice(1):stored.startsWith('+')||/^9665\d{8}$/.test(raw)?raw:'';
 return {allowed:true,phone:/^[1-9]\d{9,14}$/.test(phone)?phone:null};
});

export const recordExamResult=createServerFn({method:'POST'}).validator(z.object({exam:id,result:z.enum(['passed','failed','absent']),resultDay:day})).handler(async({data:x})=>{
 const a=await access(),d=database(),date=new Date(x.resultDay+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==x.resultDay||x.resultDay>saudiToday())throw Error('Invalid result date');
 const e=await d.prepare("SELECT e.student_id,e.number FROM mishkat_milestone_exams e JOIN mishkat_roster r ON r.id=e.student_id AND r.role='student' WHERE e.id=? AND e.cancelled_at IS NULL AND e.exam_day<=?").bind(x.exam,saudiToday()).first<{student_id:string;number:number}>();
 if(!e)throw Error('Exam not available');
 const label={passed:'ناجح',failed:'راسب',absent:'لم يحضر الاختبار'}[x.result];
 const writes=await operationBatch(a,'recordExamResult',e.student_id,[{kind:'examResult',keys:[x.exam]}],[d.prepare("INSERT INTO mishkat_exam_results(exam_id,student_id,circle_id,result_day,result,recorded_by,recorded_at) SELECT e.id,e.student_id,r.circle_id,?,?,?,? FROM mishkat_milestone_exams e JOIN mishkat_roster r ON r.id=e.student_id AND r.role='student' WHERE e.id=? AND e.cancelled_at IS NULL ON CONFLICT(exam_id) DO UPDATE SET result_day=excluded.result_day,result=excluded.result,recorded_by=excluded.recorded_by,recorded_at=excluded.recorded_at").bind(x.resultDay,x.result,a.id,Date.now(),x.exam),...await auditStatements(a.id,'recordExamResult',e.student_id,{detail:'المرحلية '+e.number+' · '+label+' · '+x.resultDay})]);
 if(writes[0].meta.changes!==1)throw Error('Exam changed');return true;
});
