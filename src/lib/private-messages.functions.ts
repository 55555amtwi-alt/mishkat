import {rejectRetiredMilestones} from './retired-milestones';
import {matchesPrivateExam,type PrivateExam} from './private-exam-notices';
import {examDateLabel} from './exam-dates';
import {dualDay} from './message-dates';
import {milestoneRanges,rangeText} from './milestone-ranges';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit,mayRecord} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';
import {privateMessageKinds,isPrivateExamKind,defaults,withCircleVariable,renderMessage,cleanMessage,messageLabels} from './message-templates';
import {saudiToday} from './school';
const id=z.string().min(1).max(100);
const kind=z.enum(privateMessageKinds);
const time=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
async function access(){const a=await actor();if(a.role!=='teacher'&&!permit(a,'attendance')&&!permit(a,'whatsapp'))throw Error('Unauthorized');await ensureSecurity();return a;}
export const privateMessageStudents=createServerFn({method:'GET'}).handler(async()=>{
 const a=await access(),d=database();const rows=(await d.prepare("SELECT r.id,r.full_name,r.circle_id,c.name circle_name,CASE WHEN s.guardian_consent=1 AND COALESCE(mp.paused,0)=0 THEN 1 ELSE 0 END consent FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id LEFT JOIN mishkat_student_details s ON s.student_id=r.id LEFT JOIN mishkat_student_message_pause mp ON mp.student_id=r.id WHERE r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) ORDER BY c.name,r.full_name").all<{id:string;full_name:string;circle_id:string|null;circle_name:string|null;consent:number}>()).results;
 if(a.role!=='teacher')return rows;const allowed=new Set<string>();for(const c of new Set(rows.map(r=>r.circle_id).filter((v):v is string=>!!v)))if(await mayRecord(a,c))allowed.add(c);return rows.filter(r=>r.circle_id&&allowed.has(r.circle_id));
});
export const preparePrivateNotice=createServerFn({method:'POST'}).validator(z.object({student:id,kind,time,exam:id.optional(),notes:z.string().trim().max(300)})).handler(async({data:x})=>{
 if(isPrivateExamKind(x.kind))rejectRetiredMilestones();
 const a=await access(),d=database();
 if(isPrivateExamKind(x.kind)?!permit(a,'milestoneMessages'):a.role!=='teacher'&&!permit(a,'attendance')&&!permit(a,'whatsapp'))throw Error('Unauthorized');
 const r=await d.prepare("SELECT r.id,r.full_name,r.circle_id,c.name circle_name,pc.phone FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id JOIN mishkat_student_details s ON s.student_id=r.id AND s.guardian_consent=1 LEFT JOIN mishkat_person_contacts pc ON pc.person_id=r.id WHERE r.id=? AND r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) AND NOT EXISTS(SELECT 1 FROM mishkat_student_message_pause mp WHERE mp.student_id=r.id AND mp.paused=1) AND NOT EXISTS(SELECT 1 FROM mishkat_message_switches ms WHERE ms.actor_id IN ('owner',?) AND ms.kind=? AND ms.enabled=0)").bind(x.student,a.id,x.kind).first<{id:string;full_name:string;circle_id:string|null;circle_name:string|null;phone:string|null}>();
 if(!r||a.role==='teacher'&&(!r.circle_id||!await mayRecord(a,r.circle_id)))throw Error('Notice unavailable');
 const day=saudiToday();let details='',stage='',date='',range='';
 if(isPrivateExamKind(x.kind)){
  if(!x.exam)throw Error('Select exam');
  const e=await d.prepare("SELECT e.id,e.student_id,e.number,e.exam_day,er.result,er.result_day FROM mishkat_milestone_exams e LEFT JOIN mishkat_exam_results er ON er.exam_id=e.id WHERE e.id=? AND e.student_id=? AND e.cancelled_at IS NULL").bind(x.exam,r.id).first<PrivateExam>();
  if(!e||!matchesPrivateExam(x.kind,e,day)||!milestoneRanges[e.number-1])throw Error('Exam does not match saved result');
  stage=String(e.number);date=x.kind==='exam'?examDateLabel(e.exam_day):dualDay(e.result_day!);range=rangeText(milestoneRanges[e.number-1]);
  details=x.kind==='success'?'المرحلية رقم '+stage+' بتاريخ '+date:'';
  if(x.notes)details+=(details?'\n':'')+'ملاحظة: '+x.notes;
 }else{
  const instant=new Date(day+'T'+x.time+':00+03:00');if(instant.getTime()>Date.now()+60000)throw Error('Future event');
  const formatted=new Intl.DateTimeFormat('ar-SA',{timeZone:'Asia/Riyadh',hour:'numeric',minute:'2-digit',hour12:true}).format(instant);
  details=(x.kind==='late'?'نحيطكم علمًا بأن ابنكم حضر الحلقة اليوم متأخرًا، الساعة ':'نحيطكم علمًا بأن ابنكم غادر الحلقة دون إذن اليوم، الساعة ')+formatted+'.'+(x.notes?'\nملاحظة: '+x.notes:'');
 }
 const custom=await d.prepare('SELECT body FROM mishkat_message_templates WHERE kind=?').bind(x.kind).first<{body:string}>();
 const template=custom?withCircleVariable(x.kind,custom.body):defaults[x.kind];
 const body=cleanMessage(renderMessage(x.kind==='exam'&&x.notes&&!template.includes('{{details}}')?(template.includes('{{sentdate}}')?template.replace('{{sentdate}}','{{details}}\n{{sentdate}}'):template+'\n{{details}}'):template,{student:r.full_name,circle:r.circle_name||'غير معيّن بحلقة',details,stage,date,range}));
 const stored=(r.phone??'').trim(),raw=stored.replace(/[^0-9]/g,'');const phone=raw.startsWith('00')?raw.slice(2):/^05\d{8}$/.test(raw)?'966'+raw.slice(1):stored.startsWith('+')||/^9665\d{8}$/.test(raw)?raw:'';
 await d.batch(await auditStatements(a.id,'preparePrivateNotice',r.id,{detail:messageLabels[x.kind]+' · '+day+' · '+(x.exam?'اختبار '+x.exam+' · المرحلية '+stage:x.time)}));
 return {body,phone:/^[1-9]\d{9,14}$/.test(phone)?phone:null};
});

export const privateMessageExams=createServerFn({method:'GET'}).handler(async()=>{
 rejectRetiredMilestones();
 const a=await access(),d=database(),today=saudiToday();if(!permit(a,'milestoneMessages'))return [];
 const rows=(await d.prepare("SELECT e.id,e.student_id,e.number,e.exam_day,er.result,er.result_day,r.circle_id FROM mishkat_milestone_exams e JOIN mishkat_roster r ON r.id=e.student_id AND r.role='student' JOIN mishkat_student_details s ON s.student_id=r.id AND s.guardian_consent=1 LEFT JOIN mishkat_exam_results er ON er.exam_id=e.id WHERE e.cancelled_at IS NULL AND (er.result IS NOT NULL OR e.exam_day>=?) AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) AND NOT EXISTS(SELECT 1 FROM mishkat_student_message_pause mp WHERE mp.student_id=r.id AND mp.paused=1) ORDER BY e.exam_day DESC,e.id").bind(today).all<PrivateExam&{circle_id:string|null}>()).results;
 const allowed=new Set<string>();if(a.role==='teacher')for(const c of new Set(rows.map(r=>r.circle_id).filter((v):v is string=>!!v)))if(await mayRecord(a,c))allowed.add(c);
 return rows.filter(r=>a.role!=='teacher'||!!r.circle_id&&allowed.has(r.circle_id)).map(({circle_id,...r})=>r);
});
