import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {normalizeDigits} from './normalize';
export const findStudentIdentity=createServerFn({method:'POST'}).validator(z.string().trim().transform(normalizeDigits).pipe(z.string().min(1).max(60).regex(/^[a-zA-Z0-9_.-]+$/))).handler(async({data:q})=>{
 const a=await actor();if(a.role!=='owner'&&!(a.role==='supervisor'&&['accounts','enroll','attendance','classes','milestones','whatsapp'].some(p=>permit(a,p))))return null;
 const r=await database().prepare("SELECT id FROM mishkat_roster WHERE role='student' AND username=?").bind(q).first<{id:string}>();return r?.id??null;
});
