import {operationBatch} from './operation-history.server';
import {aggregateAchievements,emptyAchievement} from './report-achievements';
import {ensureSecurity} from './security.server';
import {measuredEntry,nextRangeLines,directionIsDescending} from './recitation-measure';
import {milestoneFor} from './milestone-ranges';
import {audit} from './security.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {saudiToday} from './school';
import surahs from '../surahs.json';
import pages from '../quran-pages.json';
const id=z.string().min(1).max(100);
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
type Counts={id:string;full_name:string;circle_id:string|null;circle_name:string|null;total:number;present:number;late:number;absent:number;excused:number};
function summarize(r:Counts){return {...r,rate:r.total?Math.round((r.present+r.late)*10000/r.total)/100:null};}
function ranked(rows:Counts[]){
 const out=rows.map(summarize).sort((a,b)=>(b.rate??-1)-(a.rate??-1)||b.present-a.present||a.full_name.localeCompare(b.full_name,'ar'));
 let last:number|null=null,prevPresent=-1,rank=0;
 return out.map((r,i)=>{if(r.rate!==last||r.present!==prevPresent)rank=i+1;last=r.rate;prevPresent=r.present;return {...r,rank:r.total?rank:null};});
}
async function counts(circle:string|null,start:string,end:string){
 const d=database();
 return (await d.prepare(`SELECT r.id,r.full_name,r.circle_id,c.name circle_name,
 COUNT(t.student_id) total,
 COALESCE(SUM(t.state='حاضر'),0) present,COALESCE(SUM(t.state='متأخر'),0) late,
 COALESCE(SUM(t.state='غائب'),0) absent,COALESCE(SUM(t.state='مستأذن'),0) excused
 FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id
 LEFT JOIN (SELECT * FROM (SELECT a.*,ROW_NUMBER() OVER(PARTITION BY a.student_id,a.day ORDER BY s.saved_at DESC,a.circle_id DESC) rn FROM mishkat_attendance a JOIN mishkat_attendance_days s ON s.circle_id=a.circle_id AND s.day=a.day WHERE a.day BETWEEN ? AND ? AND (? IS NULL OR a.circle_id=?)) WHERE rn=1) t ON t.student_id=r.id
 WHERE r.role='student' AND (? IS NULL OR r.circle_id=? OR t.circle_id=?)
 GROUP BY r.id,r.full_name,r.circle_id,c.name`).bind(start,end,circle,circle,circle,circle,circle).all<Counts>()).results;
}
async function achievements(circle:string|null,start:string,end:string,student:string|null=null){
 const d=database();
 const [rec,exam]=await Promise.all([
 d.prepare("SELECT t.student_id,t.kind,t.from_surah,t.from_ayah,t.to_surah,t.to_ayah,m.lines,m.pages FROM mishkat_recitations t LEFT JOIN mishkat_recitation_assessment m ON m.circle_id=t.circle_id AND m.student_id=t.student_id AND m.day=t.day AND m.kind=t.kind WHERE t.day BETWEEN ? AND ? AND (? IS NULL OR t.circle_id=?) AND (? IS NULL OR t.student_id=?) AND t.from_surah IS NOT NULL AND t.to_surah IS NOT NULL").bind(start,end,circle,circle,student,student).all<{student_id:string;kind:string;from_surah:number|null;from_ayah:number|null;to_surah:number|null;to_ayah:number|null;lines:number|null;pages:number|null}>(),
 d.prepare("SELECT er.student_id,e.number,er.result FROM mishkat_exam_results er JOIN mishkat_milestone_exams e ON e.id=er.exam_id AND e.cancelled_at IS NULL WHERE er.result_day BETWEEN ? AND ? AND (? IS NULL OR er.circle_id=?) AND (? IS NULL OR er.student_id=?)").bind(start,end,circle,circle,student,student).all<{student_id:string;number:number;result:string}>()]);
 return aggregateAchievements(rec.results.map(r=>r.pages===null?measuredEntry(r):r),exam.results);
}
export const attendanceReport=createServerFn({method:'POST'}).validator(z.object({circle:id.nullable(),start:day,end:day})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'attendance')||x.start>x.end)throw Error('Unauthorized or invalid period');
 const end=x.end>saudiToday()?saudiToday():x.end;
 await ensureSecurity();const [attendance,achievement]=await Promise.all([counts(x.circle,x.start,end),achievements(x.circle,x.start,end)]);
 const known=new Set(attendance.map(r=>r.id));const missing=[...achievement.keys()].filter(id=>!known.has(id));
 for(const id of missing){const r=await database().prepare("SELECT r.id,r.full_name,r.circle_id,c.name circle_name FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id WHERE r.id=? AND r.role='student'").bind(id).first<Pick<Counts,'id'|'full_name'|'circle_id'|'circle_name'>>();if(r)attendance.push({...r,total:0,present:0,late:0,absent:0,excused:0});}
 const rows=ranked(attendance).map(r=>({...r,...(achievement.get(r.id)??emptyAchievement())}));
 const saved=await database().prepare('SELECT COUNT(DISTINCT day) days,COUNT(*) sessions FROM mishkat_attendance_days WHERE day BETWEEN ? AND ? AND (? IS NULL OR circle_id=?)').bind(x.start,end,x.circle,x.circle).first<{days:number;sessions:number}>();
 return {rows,start:x.start,end,completedDays:saved?.days??0,completedSessions:saved?.sessions??0};
});
export const setNextPlan=createServerFn({method:'POST'}).validator(z.object({student:id,surah:z.number().int().min(1).max(114),ayah:z.number().int().min(1).max(286)})).handler(async({data:x})=>{
 const a=await actor(),d=database();if(!permit(a,'milestones'))throw Error('Unauthorized');
 if(x.ayah>surahs[x.surah-1].count||!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='student'").bind(x.student).first())throw Error('Invalid plan');
 await operationBatch(a,'setNextPlan',x.student,[{kind:'plan',keys:[x.student]}],[d.prepare('INSERT INTO mishkat_next_plans VALUES(?,?,?,?) ON CONFLICT(student_id) DO UPDATE SET surah=excluded.surah,ayah=excluded.ayah,updated=excluded.updated').bind(x.student,x.surah,x.ayah,Date.now())]);await audit(a.id,'setNextPlan',x.student);return true;
});
export const studentDashboard=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();if(a.role!=='student')throw Error('Unauthorized');
 const d=database(),today=saudiToday();
 const global=ranked(await counts(null,'0001-01-01',today));
 const local=a.circle_id?ranked(await counts(a.circle_id,'0001-01-01',today)).filter(r=>r.circle_id===a.circle_id):[];
 // Rank only peers currently in this circle, using attendance recorded in that circle.
 const localRank=ranked(local);
 const me=global.find(r=>r.id===a.id),here=localRank.find(r=>r.id===a.id);
 const dismissed=!!await d.prepare('SELECT student_id FROM mishkat_blacklist WHERE student_id=? AND active=1').bind(a.id).first();
 const plan=await d.prepare('SELECT surah,ayah FROM mishkat_next_plans WHERE student_id=?').bind(a.id).first<{surah:number;ayah:number}>();
 const workload=await d.prepare("SELECT COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='memorization' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),w.memorization_pages*15,30) memorization_lines FROM mishkat_roster r LEFT JOIN mishkat_workload w ON w.student_id=r.id WHERE r.id=?").bind(a.id).first<{memorization_lines:number}>();
 const milestone=await d.prepare('SELECT label FROM mishkat_milestones WHERE student_id=? AND starts<=? AND (ends IS NULL OR ends>?) ORDER BY starts DESC LIMIT 1').bind(a.id,today,today).first<{label:string}>();
 const review=await d.prepare("SELECT COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='review' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),rw.pages*15,30) review_lines FROM mishkat_roster r LEFT JOIN mishkat_review_workload rw ON rw.student_id=r.id WHERE r.id=?").bind(a.id).first<{review_lines:number}>();
 return {memorizationLines:workload?.memorization_lines??30,reviewLines:review?.review_lines??30,milestone:milestone?.label??null,dismissed,circle:me?.circle_name??null,circleRank:here?.rank??null,circleCount:localRank.filter(r=>r.total>0).length,globalRank:me?.rank??null,globalCount:global.filter(r=>r.total>0).length,plan:plan?{...plan,page:pages[plan.surah-1]?.[plan.ayah-1]??null}:null};
});
export const individualReport=createServerFn({method:'POST'}).validator(z.object({student:id,circle:id.nullable(),start:day,end:day})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'attendance')||x.start>x.end)throw Error('Unauthorized');
 const end=x.end>saudiToday()?saudiToday():x.end,d=database();
 const days=(await d.prepare('SELECT day,state,circle_name,marked_at FROM (SELECT a.day,a.state,c.name circle_name,m.marked_at,ROW_NUMBER() OVER(PARTITION BY a.day ORDER BY s.saved_at DESC,a.circle_id DESC) rn FROM mishkat_attendance a JOIN mishkat_attendance_days s ON s.circle_id=a.circle_id AND s.day=a.day JOIN mishkat_classes c ON c.id=a.circle_id LEFT JOIN mishkat_attendance_mark_time m ON m.circle_id=a.circle_id AND m.student_id=a.student_id AND m.day=a.day AND m.state=a.state WHERE a.student_id=? AND a.day BETWEEN ? AND ? AND (? IS NULL OR a.circle_id=?)) WHERE rn=1 ORDER BY day DESC').bind(x.student,x.start,end,x.circle,x.circle).all<{day:string;state:string;circle_name:string;marked_at:number|null}>()).results;
 const recitations=(await d.prepare('SELECT t.day,t.kind,t.from_surah,t.from_ayah,t.to_surah,t.to_ayah,m.lines,m.pages,m.grade FROM mishkat_recitations t LEFT JOIN mishkat_recitation_assessment m ON m.circle_id=t.circle_id AND m.student_id=t.student_id AND m.day=t.day AND m.kind=t.kind WHERE t.student_id=? AND t.day BETWEEN ? AND ? AND (? IS NULL OR t.circle_id=?) ORDER BY t.day DESC').bind(x.student,x.start,end,x.circle,x.circle).all<{day:string;kind:string;from_surah:number|null;from_ayah:number|null;to_surah:number|null;to_ayah:number|null;lines:number|null;pages:number|null;grade:string|null}>()).results.map(measuredEntry);
 await ensureSecurity();
 const directions=await d.prepare('SELECT memorization_direction,review_direction FROM mishkat_learning_directions WHERE student_id=?').bind(x.student).first<{memorization_direction:string;review_direction:string}>();
 const contact=await d.prepare('SELECT guardian_consent FROM mishkat_student_details WHERE student_id=?').bind(x.student).first<{guardian_consent:number}>();const paused=!!await d.prepare('SELECT student_id FROM mishkat_student_message_pause WHERE student_id=? AND paused=1').bind(x.student).first();
 const workload=await d.prepare("SELECT COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='memorization' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),w.memorization_pages*15,30) memorization_lines FROM mishkat_roster r LEFT JOIN mishkat_workload w ON w.student_id=r.id WHERE r.id=?").bind(x.student).first<{memorization_lines:number}>();
 const review=await d.prepare("SELECT COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='review' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),rw.pages*15,30) review_lines FROM mishkat_roster r LEFT JOIN mishkat_review_workload rw ON rw.student_id=r.id WHERE r.id=?").bind(x.student).first<{review_lines:number}>();
 const active=await d.prepare('SELECT label FROM mishkat_milestones WHERE student_id=? AND ends IS NULL ORDER BY starts DESC LIMIT 1').bind(x.student).first<{label:string}>();
 const latest=(await d.prepare("SELECT kind,from_surah,to_surah,to_ayah FROM mishkat_recitations WHERE student_id=? AND day<=? AND to_surah IS NOT NULL AND to_ayah IS NOT NULL ORDER BY day DESC,rowid DESC").bind(x.student,end).all<{kind:string;from_surah:number;to_surah:number;to_ayah:number}>()).results;
 const plan=await d.prepare('SELECT surah,ayah FROM mishkat_next_plans WHERE student_id=?').bind(x.student).first<{surah:number;ayah:number}>();
 function upcoming(kind:string,amount:number|null){if(!amount)return 'لم يحدد المقدار';if(kind==='memorization'&&active)return 'مراجعة فقط أثناء المرحلية';const last=latest.find(v=>v.kind===kind);if(!last)return kind==='memorization'&&plan?'بداية الخطة المحددة: سورة '+surahs[plan.surah-1].name+' آية '+plan.ayah+' · '+amount+' سطرًا (لم يسجل حفظ سابق)':'التكليف: '+amount+' سطرًا · لم يحدد نطاق سابق';const mr=kind==='review'?milestoneFor(active?.label):undefined;const descending=directionIsDescending(kind==='memorization'?directions?.memorization_direction:directions?.review_direction,last.from_surah,last.to_surah,!!mr);const r=nextRangeLines({surah:last.to_surah,ayah:last.to_ayah},amount,descending,mr?{min:mr.end,max:mr.start}:undefined);return r?'من سورة '+surahs[r.from.surah-1].name+' آية '+r.from.ayah+' إلى سورة '+surahs[r.to.surah-1].name+' آية '+r.to.ayah+' · المطلوب '+amount+' سطرًا':'انتهى النطاق المحدد؛ يحتاج الشيخ إلى تحديد الخطة التالية';}
 const studentCircle=await d.prepare('SELECT r.circle_id,c.name circle_name FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id WHERE r.id=? AND r.role=\'student\'').bind(x.student) .first<{circle_id:string|null;circle_name:string|null}>();
 const achievement=(await achievements(x.circle,x.start,end,x.student)).get(x.student)??emptyAchievement();
 return {...achievement,circleId:x.circle??studentCircle?.circle_id??null,studentId:x.student,messagesPaused:paused,days,recitations,circleName:studentCircle?.circle_name??null,consent:contact?.guardian_consent===1&&!paused,start:x.start,end,nextMemorization:upcoming('memorization',workload?.memorization_lines??30),nextReview:upcoming('review',review?.review_lines??30)};
});
