import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';
import {saudiToday} from './school';
const states=z.enum(['حاضر','غائب','مستأذن']);
type State=z.infer<typeof states>;
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
type Event={seq:number;teacher_id:string;teacher_name:string;state:State;recorded_at:number;actor_name:string};
async function access(){const a=await actor();if(!permit(a,'attendance'))throw Error('Unauthorized');await ensureSecurity();return a;}
export const listTeacherAttendance=createServerFn({method:'POST'}).validator(z.object({day,offset:z.number().int().min(0).max(1000000)})).handler(async({data:x})=>{
 const a=await access(),d=database(),today=saudiToday();
 if(x.day>today||!Number.isFinite(Date.parse(x.day+'T00:00:00+03:00')))throw Error('Invalid date');
 const teachers=(await d.prepare("SELECT r.id,r.full_name,(SELECT group_concat(c.name,'، ') FROM mishkat_classes c WHERE c.teacher_id=r.id) AS circles FROM mishkat_roster r WHERE r.role='teacher' ORDER BY r.full_name,r.id").all<{id:string;full_name:string;circles:string|null}>()).results;
 const latest=(await d.prepare("SELECT e.teacher_id,e.state,e.recorded_at FROM mishkat_teacher_attendance e WHERE e.day=? AND e.seq=(SELECT MAX(t.seq) FROM mishkat_teacher_attendance t WHERE t.day=e.day AND t.teacher_id=e.teacher_id)").bind(x.day).all<{teacher_id:string;state:State;recorded_at:number}>()).results;
 const rows=(await d.prepare("SELECT seq,teacher_id,teacher_name,state,recorded_at,"+(a.role==='owner'?'actor_name':"'الإدارة' AS actor_name")+" FROM mishkat_teacher_attendance WHERE day=? ORDER BY seq DESC LIMIT 51 OFFSET ?").bind(x.day,x.offset).all<Event>()).results;
 return {today,teachers,latest,history:rows.slice(0,50),hasMore:rows.length>50};
});
export const markTeacherAttendance=createServerFn({method:'POST'}).validator(z.object({teacher:z.string().min(1).max(100),day,state:states})).handler(async({data:x})=>{
 const a=await access(),d=database();const now=Date.now(),today=saudiToday();
 if(x.day!==today)throw Error('Only current day may be recorded');
 const teacher=await d.prepare("SELECT full_name FROM mishkat_roster WHERE id=? AND role='teacher'").bind(x.teacher).first<{full_name:string}>();
 if(!teacher)throw Error('Invalid teacher');
 const writes=await auditStatements(a.id,'markTeacherAttendance',x.teacher,{targetName:teacher.full_name,targetRole:'teacher',detail:x.state+' · '+today});
 await d.batch([d.prepare("INSERT INTO mishkat_teacher_attendance(teacher_id,teacher_name,day,state,recorded_at,actor_id,actor_name) VALUES(?,(SELECT full_name FROM mishkat_roster WHERE id=? AND role='teacher'),?,?,?,?,?)").bind(x.teacher,x.teacher,today,x.state,now,a.id,a.role==='owner'?'المالك':a.full_name),...writes]);
 return {state:x.state,recorded_at:now};
});
