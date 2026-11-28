import {ensureSecurity} from './security.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {normalizeDigits} from './normalize';
import {saudiToday} from './school';
export const findStudentIdentity=createServerFn({method:'POST'}).validator(z.string().trim().min(1).max(80)).handler(async({data:query})=>{
 const a=await actor();if(a.role==='student')return [];
 const q=normalizeDigits(query).toLowerCase();const document=q.replace(/\s/g,'');
 const phone=q.replace(/[\s()+-]/g,'');
 const number=/^\d+$/.test(phone)?phone:'';
 const canonical=number.startsWith('00966')?'0'+number.slice(5):number.startsWith('966')?'0'+number.slice(3):number;
 const doc=/^[a-z0-9_.-]{1,60}$/.test(document)?document:'';
 if(!doc&&!number)return [];
 await ensureSecurity();
 const where:string[]=[];const args:(string|number)[]=[];
 if(a.role==='teacher'){where.push("r.role='student' AND r.circle_id IN (SELECT id FROM mishkat_classes WHERE teacher_id=? UNION SELECT circle_id FROM mishkat_substitutes WHERE teacher_id=? AND starts=? AND ends>=?)");args.push(a.id,a.id,saudiToday(),saudiToday());}
 else if(a.role==='supervisor'){
  if(!['accounts','enroll','attendance','classes','milestones','whatsapp','audit','summons','milestoneMessages'].some(p=>permit(a,p)))return [];
  where.push(permit(a,'accounts')||permit(a,'audit')?"r.role IN ('student','teacher')":"r.role='student'");
 }else if(a.role!=='owner')return [];
 const matches:string[]=[];
 if(doc){matches.push("(LOWER(r.username)=? OR LOWER(c.identity_number)=?)");args.push(doc,doc);if(doc.length>=3){matches.push("(instr(LOWER(r.username),?)>0 OR instr(LOWER(c.identity_number),?)>0)");args.push(doc,doc);}}
 if(number.length>=3){const stored="REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(COALESCE(c.phone,''),'+',''),' ',''),'-',''),'(',''),')','')";
 const variants=[...new Set([number,canonical,...(canonical.startsWith('0')?['966'+canonical.slice(1),'00966'+canonical.slice(1)]:canonical.startsWith('5')?['0'+canonical]:[])])];
 for(const v of variants){if(v.length<3)continue;matches.push("instr("+stored+",?)>0");args.push(v);}
 }
 if(!matches.length)return [];
 const sql="SELECT DISTINCT r.id FROM mishkat_roster r LEFT JOIN mishkat_person_contacts c ON c.person_id=r.id WHERE "+[...where,'('+matches.join(' OR ')+')'].join(' AND ');
 const rows=await database().prepare(sql).bind(...args).all<{id:string}>();return rows.results.map(r=>r.id);
});
