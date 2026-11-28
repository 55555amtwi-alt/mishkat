import {ensureSecurity} from './security.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {normalizeDigits} from './normalize';
export const findStudentIdentity=createServerFn({method:'POST'}).validator(z.string().trim().transform(normalizeDigits).pipe(z.string().min(1).max(60).regex(/^[a-zA-Z0-9_.-]+$/))).handler(async({data:q})=>{
 const a=await actor();if(a.role!=='owner'&&!(a.role==='supervisor'&&['accounts','enroll','attendance','classes','milestones','whatsapp'].some(p=>permit(a,p))))return [];
 await ensureSecurity();const rows=await database().prepare("SELECT r.id FROM mishkat_roster r LEFT JOIN mishkat_person_contacts c ON c.person_id=r.id WHERE r.role='student' AND (r.username=? OR c.identity_number=?)").bind(q,q).all<{id:string}>();return rows.results.map(r=>r.id);
});
