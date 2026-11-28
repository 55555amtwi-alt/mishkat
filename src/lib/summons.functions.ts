import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit,mayRecord} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';
import {saudiToday} from './school';
import {dualDate} from './message-dates';
const id=z.string().min(1).max(100);
async function admin(){const a=await actor();if(!permit(a,'summons'))throw Error('Unauthorized');await ensureSecurity();return a;}
const normalizePhone=(stored:string|null)=>{const s=(stored??'').trim(),r=s.replace(/[^0-9]/g,''),n=r.startsWith('00')?r.slice(2):/^05\d{8}$/.test(r)?'966'+r.slice(1):s.startsWith('+')||/^9665\d{8}$/.test(r)?r:'';return /^[1-9]\d{9,14}$/.test(n)?n:null;};
export const summonsStudents=createServerFn({method:'GET'}).handler(async()=>{await admin();return (await database().prepare("SELECT r.id,r.full_name,r.circle_id,c.name circle_name FROM mishkat_roster r LEFT JOIN mishkat_classes c ON c.id=r.circle_id WHERE r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) ORDER BY c.name,r.full_name").all<{id:string;full_name:string;circle_id:string|null;circle_name:string|null}>()).results;});
type Recipient={id:string;name:string;phone:string|null;students:{id:string;name:string;circle:string}[]};
export const createSummons=createServerFn({method:'POST'}).validator(z.object({students:z.array(id).min(1).max(25)})).handler(async({data:x})=>{
 const a=await admin(),d=database(),day=saudiToday(),now=Date.now(),batch=crypto.randomUUID(),ids=[...new Set(x.students)],groups=new Map<string,Recipient>();
 for(const student of ids){
 const r=await d.prepare("SELECT r.full_name,r.circle_id,c.name circle_name FROM mishkat_roster r JOIN mishkat_classes c ON c.id=r.circle_id WHERE r.id=? AND r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1)").bind(student).first<{full_name:string;circle_id:string;circle_name:string}>();
 if(!r)throw Error('Student has no active circle');
 const teachers=(await d.prepare("SELECT DISTINCT t.id,t.full_name,p.phone FROM mishkat_roster t LEFT JOIN mishkat_person_contacts p ON p.person_id=t.id WHERE t.role='teacher' AND (t.id=(SELECT teacher_id FROM mishkat_classes WHERE id=?) OR t.id IN (SELECT teacher_id FROM mishkat_substitutes WHERE circle_id=? AND starts<=? AND ends>=?))").bind(r.circle_id,r.circle_id,day,day).all<{id:string;full_name:string;phone:string|null}>()).results;
 if(!teachers.length)throw Error('No teacher assigned');
 for(const t of teachers){const g=groups.get(t.id)??{id:t.id,name:t.full_name,phone:normalizePhone(t.phone),students:[]};g.students.push({id:student,name:r.full_name,circle:r.circle_name});groups.set(t.id,g);}
 }
 const writes=[];for(const g of groups.values())for(const s of g.students){const row=await d.prepare("SELECT circle_id FROM mishkat_roster WHERE id=? AND role='student'").bind(s.id).first<{circle_id:string}>();if(!row||!await mayRecord({id:g.id,username:'',full_name:g.name,role:'teacher',permissions:'[]',circle_id:null},row.circle_id))throw Error('Assignment changed');writes.push(d.prepare('INSERT INTO mishkat_admin_summons VALUES(?,?,?,?,?,?,?,NULL)').bind(crypto.randomUUID(),batch,g.id,s.id,row.circle_id,a.id,now));}
 if(writes.length>80)throw Error('Too many recipients; split the request');
 await d.batch([...writes,...await auditStatements(a.id,'createSummons','',{detail:'عدد الطلاب: '+ids.length+' · عدد الشيوخ: '+groups.size+' · رقم الطلب: '+batch})]);
 const clock=new Intl.DateTimeFormat('ar-SA',{timeZone:'Asia/Riyadh',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(now));
 return [...groups.values()].map(g=>({id:g.id,name:g.name,phone:g.phone,body:'السلام عليكم ورحمة الله وبركاته،\n\nشيخ الحلقة: '+g.name+'\n\nتنبيه | استدعاء للإدارة\nنرجو توجيه '+(g.students.length===1?'الطالب التالي':'الطلاب الآتية أسماؤهم')+' إلى الإدارة الآن:\n'+g.students.map(s=>'• '+s.name+' — '+s.circle).join('\n')+'\n\nشكرًا لتعاونكم.\nمِشْكَاة | إدارة التحفيظ\n'+dualDate(new Date(now))+' · '+clock}));
});
export const mySummons=createServerFn({method:'GET'}).handler(async()=>{
 const a=await actor();if(a.role!=='teacher')throw Error('Unauthorized');await ensureSecurity();const day=saudiToday();
 return (await database().prepare("SELECT s.id,s.batch_id,s.created_at,r.full_name,c.name circle_name FROM mishkat_admin_summons s JOIN mishkat_roster r ON r.id=s.student_id AND r.role='student' AND r.circle_id=s.circle_id JOIN mishkat_classes c ON c.id=s.circle_id WHERE s.teacher_id=? AND s.acknowledged_at IS NULL AND (c.teacher_id=? OR EXISTS(SELECT 1 FROM mishkat_substitutes b WHERE b.circle_id=c.id AND b.teacher_id=? AND b.starts<=? AND b.ends>=?)) AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=r.id AND b.active=1) ORDER BY s.created_at DESC LIMIT 100").bind(a.id,a.id,a.id,day,day).all<{id:string;batch_id:string;created_at:number;full_name:string;circle_name:string}>()).results;
});
export const acknowledgeSummons=createServerFn({method:'POST'}).validator(z.array(id).min(1).max(100)).handler(async({data:ids})=>{
 const a=await actor();if(a.role!=='teacher')throw Error('Unauthorized');await ensureSecurity();const d=database();
 await d.batch([...new Set(ids)].map(id=>d.prepare('UPDATE mishkat_admin_summons SET acknowledged_at=? WHERE id=? AND teacher_id=? AND acknowledged_at IS NULL').bind(Date.now(),id,a.id)));return true;
});
export const summonsHistory=createServerFn({method:'GET'}).handler(async()=>{await admin();return (await database().prepare("SELECT s.id,s.batch_id,s.created_at,s.acknowledged_at,COALESCE(r.full_name,'حساب سابق') full_name,COALESCE(c.name,'حلقة سابقة') circle_name,COALESCE(t.full_name,'حساب سابق') teacher_name FROM mishkat_admin_summons s LEFT JOIN mishkat_roster r ON r.id=s.student_id LEFT JOIN mishkat_classes c ON c.id=s.circle_id LEFT JOIN mishkat_roster t ON t.id=s.teacher_id ORDER BY s.created_at DESC LIMIT 200").all<{id:string;batch_id:string;created_at:number;acknowledged_at:number|null;full_name:string;circle_name:string;teacher_name:string}>()).results;});
