import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit,type Staff} from './attendance.server';
import {database} from './mishkat.server';
import {complexes,currentComplex,runInComplex} from './complex-scope.server';
import {ensureSecurity,auditStatements} from './security.server';
import {saudiToday} from './school';
const id=z.string().min(1).max(100);
async function isDirector(a:Staff){return a.role==='supervisor'&&!!await database().prepare('SELECT person_id FROM mishkat_director WHERE id=1 AND person_id=?').bind(a.id).first();}
const active="r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1)";
type CircleMetric={id:string;name:string;teacher:string|null;students:number;marked:number;present:number;mem:number;review:number;confirmed:number;closed_at:number|null};
async function metrics(day:string,attendance:boolean){
 const d=database();
 const totals=await d.prepare("SELECT COALESCE(SUM("+active+"),0) students,COALESCE(SUM(r.role='teacher'),0) teachers,COALESCE(SUM(r.role='supervisor'),0) supervisors FROM mishkat_roster r").first<{students:number;teachers:number;supervisors:number}>();
 const count=await d.prepare('SELECT COUNT(*) n FROM mishkat_classes').first<{n:number}>();
 const circles=attendance?(await d.prepare("SELECT c.id,c.name,t.full_name teacher,(SELECT COUNT(*) FROM mishkat_roster r WHERE r.circle_id=c.id AND "+active+") students,(SELECT COUNT(*) FROM mishkat_attendance a JOIN mishkat_attendance_days ad ON ad.circle_id=a.circle_id AND ad.day=a.day AND ad.saved_at>0 WHERE a.circle_id=c.id AND a.day=?) marked,(SELECT COUNT(*) FROM mishkat_attendance a JOIN mishkat_attendance_days ad ON ad.circle_id=a.circle_id AND ad.day=a.day AND ad.saved_at>0 WHERE a.circle_id=c.id AND a.day=? AND a.state IN ('حاضر','متأخر','مستأذن')) present,(SELECT COUNT(*) FROM mishkat_recitations r WHERE r.circle_id=c.id AND r.day=? AND r.kind='memorization' AND r.from_surah IS NOT NULL) mem,(SELECT COUNT(*) FROM mishkat_recitations r WHERE r.circle_id=c.id AND r.day=? AND r.kind='review' AND r.from_surah IS NOT NULL) review,(SELECT COUNT(*) FROM mishkat_daily_report_delivery l WHERE l.circle_id=c.id AND l.day=? AND l.sent_at IS NOT NULL) confirmed,(SELECT closed_at FROM mishkat_session_closure s WHERE s.circle_id=c.id AND s.day=?) closed_at FROM mishkat_classes c LEFT JOIN mishkat_roster t ON t.id=c.teacher_id ORDER BY c.name").bind(day,day,day,day,day,day).all<CircleMetric>()).results:[];
 const evaluation=attendance?(await d.prepare("SELECT r.id,r.full_name,(SELECT COUNT(*) FROM mishkat_classes c WHERE c.teacher_id=r.id) assigned,(SELECT COUNT(*) FROM mishkat_attendance_saved_by s JOIN mishkat_attendance_days d ON d.circle_id=s.circle_id AND d.day=s.day AND d.saved_at>0 WHERE s.actor_id=r.id AND s.day BETWEEN date(?,'-29 days') AND ?) attendance,(SELECT COUNT(*) FROM mishkat_recitations t WHERE t.recorded_by=r.id AND t.day BETWEEN date(?,'-29 days') AND ?) recitations,(SELECT COUNT(*) FROM mishkat_daily_report_history h WHERE h.finished_by=r.id AND h.status='confirmed' AND h.day BETWEEN date(?,'-29 days') AND ?) reports,(SELECT COUNT(*) FROM mishkat_session_closure s WHERE s.closed_by=r.id AND s.day BETWEEN date(?,'-29 days') AND ?) closures FROM mishkat_roster r WHERE r.role='teacher' ORDER BY r.full_name").bind(day,day,day,day,day,day,day,day).all<{id:string;full_name:string;assigned:number;attendance:number;recitations:number;reports:number;closures:number}>()).results:[];
 return {evaluation,students:totals?.students??0,teachers:totals?.teachers??0,supervisors:totals?.supervisors??0,circleCount:count?.n??0,circles};
}
export const managementDashboard=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();await ensureSecurity();if(a.role!=='owner'&&!await isDirector(a))throw Error('Unauthorized');
 const list=await complexes(),current=currentComplex(),allowed=a.role==='owner'?list:list.filter(c=>c.id===current),day=saudiToday();
 const groups=[];for(const c of allowed){const data=await runInComplex(c.id,async()=>{await ensureSecurity();return metrics(day,permit(a,'attendance'));});groups.push({...c,...data});}return {day,groups,attendance:permit(a,'attendance')};
});
export const archiveList=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();if(!permit(a,'accounts'))throw Error('Unauthorized');await ensureSecurity();
 return (await database().prepare("SELECT r.id,r.full_name,c.name circle_name,ar.reason,ar.archived_at FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id LEFT JOIN mishkat_student_archive ar ON ar.student_id=r.id WHERE r.role='student' AND (ar.student_id IS NOT NULL OR NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1)) ORDER BY r.full_name").all<{id:string;full_name:string;circle_name:string|null;reason:string|null;archived_at:number|null}>()).results;
});
export const archiveStudent=createServerFn({method:'POST'}).validator(z.object({student:id,reason:z.string().trim().min(2).max(300),archive:z.boolean()})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'accounts'))throw Error('Unauthorized');await ensureSecurity();const d=database(),now=Date.now(),today=saudiToday();
 if(!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='student'").bind(x.student).first())throw Error('Invalid student');
 if(x.archive){const result=await d.batch([d.prepare("INSERT OR IGNORE INTO mishkat_student_archive SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM mishkat_blacklist WHERE student_id=? AND active=1)").bind(x.student,x.reason,a.id,now,x.student),d.prepare("INSERT INTO mishkat_blacklist(student_id,active,reason,dismissed_day,dismissed_at,changed_by) SELECT ?,1,?,?,?,? WHERE EXISTS(SELECT 1 FROM mishkat_student_archive WHERE student_id=? AND archived_at=?) ON CONFLICT(student_id) DO UPDATE SET active=1,reason=excluded.reason,dismissed_day=excluded.dismissed_day,dismissed_at=excluded.dismissed_at,changed_by=excluded.changed_by").bind(x.student,'أرشفة: '+x.reason,today,now,a.id,x.student,now)]);
 if(result[0].meta.changes!==1)throw Error('Already inactive');
 }else{const [r]=await d.batch([d.prepare("UPDATE mishkat_blacklist SET active=0,restored_day=?,changed_by=? WHERE student_id=? AND EXISTS(SELECT 1 FROM mishkat_student_archive WHERE student_id=?)").bind(today,a.id,x.student,x.student),d.prepare('DELETE FROM mishkat_student_archive WHERE student_id=?').bind(x.student)]);if(!r.meta.changes)throw Error('Not archived');}
 await d.batch([d.prepare('DELETE FROM mishkat_session_closure WHERE circle_id=(SELECT circle_id FROM mishkat_roster WHERE id=?) AND day=?').bind(x.student,today),...await auditStatements(a.id,x.archive?'archiveStudent':'unarchiveStudent',x.student,{detail:x.reason})]);return true;
});
