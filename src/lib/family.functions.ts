import {createServerFn} from '@tanstack/react-start';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity} from './security.server';
import {saudiToday} from './school';
export const familyOverview=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();if(a.role!=='student')throw Error('Unauthorized');await ensureSecurity();const d=database(),today=saudiToday();
 const [attendance,recitations,stages,exams,details,plan,workload,report]=await Promise.all([
 d.prepare("SELECT a.day,a.state,c.name circle_name FROM mishkat_attendance a JOIN mishkat_attendance_days s ON s.circle_id=a.circle_id AND s.day=a.day AND s.saved_at>0 LEFT JOIN mishkat_classes c ON c.id=a.circle_id WHERE a.student_id=? ORDER BY a.day DESC,s.saved_at DESC LIMIT 120").bind(a.id).all<{day:string;state:string;circle_name:string|null}>(),
 d.prepare("SELECT t.day,t.kind,t.from_surah,t.from_ayah,t.to_surah,t.to_ayah,m.lines,m.pages,m.grade FROM mishkat_recitations t LEFT JOIN mishkat_recitation_assessment m ON m.circle_id=t.circle_id AND m.student_id=t.student_id AND m.day=t.day AND m.kind=t.kind WHERE t.student_id=? ORDER BY t.day DESC LIMIT 120").bind(a.id).all<{day:string;kind:string;from_surah:number|null;from_ayah:number|null;to_surah:number|null;to_ayah:number|null;lines:number|null;pages:number|null;grade:string|null}>(),
 d.prepare('SELECT label,starts,ends FROM mishkat_milestones WHERE student_id=? ORDER BY starts DESC LIMIT 100').bind(a.id).all<{label:string;starts:string;ends:string|null}>(),
 d.prepare('SELECT number,exam_day FROM mishkat_milestone_exams WHERE student_id=? AND cancelled_at IS NULL AND exam_day>=? ORDER BY exam_day LIMIT 30').bind(a.id,today).all<{number:number;exam_day:string}>(),
 d.prepare('SELECT s.memorized,c.name circle_name,t.full_name teacher_name FROM mishkat_roster r LEFT JOIN mishkat_student_details s ON s.student_id=r.id LEFT JOIN mishkat_classes c ON c.id=r.circle_id LEFT JOIN mishkat_roster t ON t.id=c.teacher_id WHERE r.id=?').bind(a.id).first<{memorized:string|null;circle_name:string|null;teacher_name:string|null}>(),
 d.prepare('SELECT surah,ayah FROM mishkat_next_plans WHERE student_id=?').bind(a.id).first<{surah:number;ayah:number}>(),
 d.prepare("SELECT COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='memorization' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),w.memorization_pages*15,30) mem,COALESCE((SELECT j.after_value FROM mishkat_workload_changes j WHERE j.student_id=r.id AND j.kind='review' AND j.id LIKE 'lines-%' AND j.reverted_at IS NULL ORDER BY j.seq DESC LIMIT 1),rw.pages*15,30) review FROM mishkat_roster r LEFT JOIN mishkat_workload w ON w.student_id=r.id LEFT JOIN mishkat_review_workload rw ON rw.student_id=r.id WHERE r.id=?").bind(a.id).first<{mem:number;review:number}>(),
 d.prepare("SELECT body,day,finished_at FROM mishkat_daily_report_history WHERE student_id=? AND status='confirmed' ORDER BY finished_at DESC LIMIT 1").bind(a.id).first<{body:string;day:string;finished_at:number}>()]);
 const summary=await d.prepare("SELECT COUNT(*) total,COALESCE(SUM(state IN ('حاضر','متأخر','مستأذن')),0) present,COALESCE(SUM(state='غائب'),0) absent FROM (SELECT a.state,ROW_NUMBER() OVER(PARTITION BY a.day ORDER BY s.saved_at DESC,a.circle_id DESC) rn FROM mishkat_attendance a JOIN mishkat_attendance_days s ON s.circle_id=a.circle_id AND s.day=a.day AND s.saved_at>0 WHERE a.student_id=?) WHERE rn=1").bind(a.id).first<{total:number;present:number;absent:number}>();
 return {name:a.full_name,attendance:attendance.results,recitations:recitations.results,stages:stages.results,exams:exams.results,details,plan,workload,report,summary};
});
