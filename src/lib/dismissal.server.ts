import {audit} from './security.server';
import {database} from './mishkat.server';
import {saudiToday} from './school';
import {permit,type Staff} from './attendance.server';
export const canManageDismissal=(a:Staff)=>permit(a,'accounts')||permit(a,'attendance');
export async function evaluateDismissals(){
 const d=database(),today=saudiToday();
 const policy=await d.prepare('SELECT enabled,limit_days FROM mishkat_dismissal_policy WHERE id=1').first<{enabled:number;limit_days:number}>();
 if(!policy?.enabled)return;
 // Only saved, due days with an explicit mark for this student count; a non-absent mark breaks a streak.
 const matches=(await d.prepare(`WITH recent AS (
 SELECT r.id, a.state, ROW_NUMBER() OVER (PARTITION BY r.id ORDER BY s.day DESC) rn
 FROM mishkat_roster r JOIN mishkat_attendance_days s ON s.circle_id=r.circle_id
 JOIN mishkat_attendance a ON a.circle_id=s.circle_id AND a.day=s.day AND a.student_id=r.id
 LEFT JOIN mishkat_blacklist b ON b.student_id=r.id
 WHERE r.role='student' AND COALESCE(b.active,0)=0 AND s.day<=?
 AND (b.restored_day IS NULL OR s.day>b.restored_day)
 ), hits AS (SELECT id,COUNT(*) n,SUM(CASE WHEN state='غائب' THEN 1 ELSE 0 END) absent FROM recent WHERE rn<=? GROUP BY id)
 SELECT id FROM hits WHERE n=? AND absent=?`).bind(today,policy.limit_days,policy.limit_days,policy.limit_days).all<{id:string}>()).results;
 const reason='غياب '+policy.limit_days+' أيام حلقات متتالية دون استئذان';
 for(const p of matches){const result=await d.batch([
 d.prepare("INSERT INTO mishkat_dismissal_log SELECT ?,?,'dismiss',?,?,'automatic',? WHERE NOT EXISTS(SELECT 1 FROM mishkat_blacklist WHERE student_id=? AND active=1)").bind(crypto.randomUUID(),p.id,reason,today,Date.now(),p.id),
 d.prepare("INSERT INTO mishkat_blacklist(student_id,active,reason,dismissed_day,dismissed_at,changed_by) VALUES(?,1,?,?,?,'automatic') ON CONFLICT(student_id) DO UPDATE SET active=1,reason=excluded.reason,dismissed_day=excluded.dismissed_day,dismissed_at=excluded.dismissed_at,changed_by=excluded.changed_by WHERE mishkat_blacklist.active=0").bind(p.id,reason,today,Date.now())]);if(result[1].meta.changes===1)await audit('automatic','dismissStudent',p.id,{detail:reason});}
}
