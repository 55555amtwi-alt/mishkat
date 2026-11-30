import {createServerFn} from '@tanstack/react-start';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity} from './security.server';
import {saudiToday} from './school';
type Task={circle_id:string;name:string;students:number;unmarked:number;missing_records:number;pending_reports:number;closed:number};
type Risk={id:string;full_name:string;absent:number;mem:number;review:number};
type Week={period:number;present:number;absent:number;mem:number;review:number;confirmed:number};
type Flag={id:string;full_name:string;day:string;circle_name:string;kind:string};
export const operationsOverview=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor(),d=database(),today=saudiToday(),manage=permit(a,'attendance'),teacher=a.role==='teacher',owner=a.role==='owner';if(!manage&&!teacher)throw Error('Unauthorized');await ensureSecurity();
 const tasks=(await d.prepare(`SELECT c.id circle_id,c.name,
 COUNT(r.id) students,
 COALESCE(SUM(CASE WHEN r.id IS NOT NULL AND at.student_id IS NULL THEN 1 ELSE 0 END),0) unmarked,
 COALESCE(SUM(CASE WHEN at.state IN ('حاضر','متأخر') THEN (CASE WHEN rv.student_id IS NULL THEN 1 ELSE 0 END)+(CASE WHEN mm.student_id IS NULL AND NOT EXISTS(SELECT 1 FROM mishkat_milestones m WHERE m.student_id=r.id AND m.starts<=? AND (m.ends IS NULL OR m.ends>?)) THEN 1 ELSE 0 END) ELSE 0 END),0) missing_records,
 COALESCE(SUM(CASE WHEN dl.pending_token IS NOT NULL THEN 1 ELSE 0 END),0) pending_reports,
 MAX(CASE WHEN cl.closed_at IS NOT NULL THEN 1 ELSE 0 END) closed
 FROM mishkat_classes c LEFT JOIN mishkat_roster r ON r.circle_id=c.id AND r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1)
 LEFT JOIN mishkat_attendance at ON at.student_id=r.id AND at.circle_id=c.id AND at.day=?
 LEFT JOIN mishkat_recitations mm ON mm.student_id=r.id AND mm.circle_id=c.id AND mm.day=? AND mm.kind='memorization'
 LEFT JOIN mishkat_recitations rv ON rv.student_id=r.id AND rv.circle_id=c.id AND rv.day=? AND rv.kind='review'
 LEFT JOIN mishkat_daily_report_delivery dl ON dl.student_id=r.id AND dl.circle_id=c.id AND dl.day=?
 LEFT JOIN mishkat_session_closure cl ON cl.circle_id=c.id AND cl.day=?
 WHERE (?=1 OR c.teacher_id=? OR c.id IN (SELECT circle_id FROM mishkat_substitutes WHERE teacher_id=? AND starts=? AND ends>=?))
 GROUP BY c.id,c.name ORDER BY c.name`).bind(today,today,today,today,today,today,today,manage?1:0,a.id,a.id,today,today).all<Task>()).results;
 let risks:Risk[]=[],weeks:Week[]=[],flags:Flag[]=[];
 if(manage){
 risks=(await d.prepare(`WITH signals AS (
 SELECT student_id,day,1 absent,0 mem,0 review FROM mishkat_attendance at WHERE day BETWEEN date(?,'-13 days') AND ? AND state='غائب' AND EXISTS(SELECT 1 FROM mishkat_attendance_days ad WHERE ad.circle_id=at.circle_id AND ad.day=at.day AND ad.saved_at>0)
 UNION ALL SELECT student_id,day,0,CASE WHEN kind='memorization' THEN 1 ELSE 0 END,CASE WHEN kind='review' THEN 1 ELSE 0 END FROM mishkat_recitations t WHERE day BETWEEN date(?,'-13 days') AND ? AND from_surah IS NULL AND from_ayah IS NULL AND to_surah IS NULL AND to_ayah IS NULL AND (kind='review' OR NOT EXISTS(SELECT 1 FROM mishkat_milestones m WHERE m.student_id=t.student_id AND m.starts<=t.day AND (m.ends IS NULL OR m.ends>t.day))) AND EXISTS(SELECT 1 FROM mishkat_attendance at WHERE at.student_id=t.student_id AND at.circle_id=t.circle_id AND at.day=t.day AND at.state IN ('حاضر','متأخر'))
 ), daily AS (SELECT student_id,day,MAX(absent) absent,MAX(mem) mem,MAX(review) review FROM signals GROUP BY student_id,day)
 SELECT r.id,r.full_name,SUM(d.absent) absent,SUM(d.mem) mem,SUM(d.review) review FROM daily d JOIN mishkat_roster r ON r.id=d.student_id AND r.role='student' WHERE NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) GROUP BY r.id,r.full_name HAVING SUM(d.absent)>=3 OR SUM(d.mem)>=3 OR SUM(d.review)>=3 ORDER BY SUM(d.absent)+SUM(d.mem)+SUM(d.review) DESC,r.full_name LIMIT 100`).bind(today,today,today,today).all<Risk>()).results;
 weeks=(await d.prepare(`WITH bounds AS (SELECT 0 period,date(?,'-7 days') start,date(?,'-1 day') end UNION ALL SELECT 1,date(?,'-14 days'),date(?,'-8 days'))
 SELECT period,
 (SELECT COUNT(*) FROM mishkat_attendance a JOIN mishkat_attendance_days ad ON ad.circle_id=a.circle_id AND ad.day=a.day AND ad.saved_at>0 WHERE a.day BETWEEN b.start AND b.end AND a.state IN ('حاضر','متأخر')) present,
 (SELECT COUNT(*) FROM mishkat_attendance a JOIN mishkat_attendance_days ad ON ad.circle_id=a.circle_id AND ad.day=a.day AND ad.saved_at>0 WHERE a.day BETWEEN b.start AND b.end AND a.state='غائب') absent,
 (SELECT COUNT(*) FROM mishkat_recitations t WHERE t.day BETWEEN b.start AND b.end AND t.kind='memorization' AND t.from_surah IS NOT NULL AND t.to_surah IS NOT NULL) mem,
 (SELECT COUNT(*) FROM mishkat_recitations t WHERE t.day BETWEEN b.start AND b.end AND t.kind='review' AND t.from_surah IS NOT NULL AND t.to_surah IS NOT NULL) review,
 (SELECT COUNT(*) FROM mishkat_daily_report_delivery l WHERE l.day BETWEEN b.start AND b.end AND l.sent_at IS NOT NULL) confirmed FROM bounds b ORDER BY period`).bind(today,today,today,today).all<Week>()).results;
 }
 if(owner)flags=(await d.prepare(`SELECT r.id,r.full_name,t.day,c.name circle_name,t.kind FROM mishkat_recitations t JOIN mishkat_roster r ON r.id=t.student_id JOIN mishkat_classes c ON c.id=t.circle_id JOIN mishkat_attendance at ON at.student_id=t.student_id AND at.circle_id=t.circle_id AND at.day=t.day AND at.state='غائب' WHERE t.day BETWEEN date(?,'-29 days') AND ? AND t.from_surah IS NOT NULL AND t.to_surah IS NOT NULL ORDER BY t.day DESC LIMIT 100`).bind(today,today).all<Flag>()).results;
 return {today,tasks,risks,weeks,flags,manage,owner};
});

export const studentTodayTasks=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();if(a.role!=='student')throw Error('Unauthorized');const d=database(),today=saudiToday();
 const exams=(await d.prepare("SELECT e.number,e.exam_day FROM mishkat_milestone_exams e LEFT JOIN mishkat_exam_results r ON r.exam_id=e.id WHERE e.student_id=? AND e.cancelled_at IS NULL AND r.exam_id IS NULL AND e.exam_day>=? ORDER BY e.exam_day LIMIT 10").bind(a.id,today).all<{number:number;exam_day:string}>()).results;
 return {today,exams};
});
