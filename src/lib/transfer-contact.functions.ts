import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor,permit} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity} from './security.server';
// Deliberately return only the two contact fields, within the current complex.
// Do not expand the privileges of an enrollment-only supervisor.
export const transferStudentContact=createServerFn({method:'POST'}).validator(z.object({id:z.string().min(1).max(100)})).handler(async({data:x})=>{
 const a=await actor();
 if(!permit(a,'accounts')||!permit(a,'enroll'))throw Error('Unauthorized');
 await ensureSecurity();
 const row=await database().prepare("SELECT c.identity_number AS identityNumber,c.phone AS phone FROM mishkat_roster r LEFT JOIN mishkat_person_contacts c ON c.person_id=r.id WHERE r.id=? AND r.role='student'").bind(x.id).first<{identityNumber:string|null;phone:string|null}>();
 if(!row)throw Error('Unauthorized');
 return {identityNumber:row.identityNumber,phone:row.phone};
});
