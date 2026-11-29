import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity} from './security.server';
import {saudiToday} from './school';
const id=z.string().min(1).max(100);
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const attendanceHistory=createServerFn({method:'POST'}).validator(z.object({circle:id.nullable(),start:day,end:day,offset:z.number().int().min(0).max(1000000)})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'attendance')||x.start>x.end)throw Error('Unauthorized or invalid period');
 await ensureSecurity();const d=database();
 const rows=(await d.prepare(`SELECT s.circle_id,s.day,s.saved_at,c.name circle_name,CASE WHEN b.actor_id='owner' THEN 'المالك' ELSE b.actor_name END actor_name,b.actor_role,
 COUNT(t.student_id) total,COALESCE(SUM(t.state='حاضر'),0) present,COALESCE(SUM(t.state='غائب'),0) absent,COALESCE(SUM(t.state='متأخر'),0) late,COALESCE(SUM(t.state='مستأذن'),0) excused
 FROM mishkat_attendance_days s JOIN mishkat_classes c ON c.id=s.circle_id LEFT JOIN mishkat_attendance_saved_by b ON b.circle_id=s.circle_id AND b.day=s.day LEFT JOIN mishkat_attendance t ON t.circle_id=s.circle_id AND t.day=s.day
 WHERE s.day BETWEEN ? AND ? AND (? IS NULL OR s.circle_id=?)
 GROUP BY s.circle_id,s.day,s.saved_at,c.name,b.actor_name,b.actor_role ORDER BY s.day DESC,s.saved_at DESC,s.circle_id DESC LIMIT 51 OFFSET ?`).bind(x.start,x.end,x.circle,x.circle,x.offset).all<{circle_id:string;day:string;saved_at:number;circle_name:string;actor_name:string|null;actor_role:string|null;total:number;present:number;absent:number;late:number;excused:number}>()).results;
 const totals=await d.prepare('SELECT COUNT(DISTINCT CASE WHEN day<=? THEN day END) days,COUNT(CASE WHEN day<=? THEN 1 END) sessions,COUNT(CASE WHEN day>? THEN 1 END) future FROM mishkat_attendance_days WHERE day BETWEEN ? AND ? AND (? IS NULL OR circle_id=?)').bind(saudiToday(),saudiToday(),saudiToday(),x.start,x.end,x.circle,x.circle).first<{days:number;sessions:number;future:number}>();
 return {rows:rows.slice(0,50).map(r=>a.role!=='owner'&&(r.actor_role==='deputyOwner'||r.actor_role==='owner')?{...r,actor_name:'الإدارة',actor_role:null}:r),hasMore:rows.length>50,totals:totals??{days:0,sessions:0,future:0}};
});
export const attendanceHistoryDay=createServerFn({method:'POST'}).validator(z.object({circle:id,day})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'attendance'))throw Error('Unauthorized');
 const d=database();if(!await d.prepare('SELECT day FROM mishkat_attendance_days WHERE circle_id=? AND day=?').bind(x.circle,x.day).first())throw Error('No saved attendance');
 return (await d.prepare('SELECT r.id,r.full_name,t.state FROM mishkat_attendance t JOIN mishkat_roster r ON r.id=t.student_id WHERE t.circle_id=? AND t.day=? ORDER BY r.full_name,r.id').bind(x.circle,x.day).all<{id:string;full_name:string;state:string}>()).results;
});
