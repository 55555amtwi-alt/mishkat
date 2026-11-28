import {operationBatch} from './operation-history.server';
import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';
export const appointDirector=createServerFn({method:'POST'}).validator(z.object({person:z.string().min(1).max(100).nullable()})).handler(async({data:x})=>{
 const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();const d=database();
 if(x.person&&!await d.prepare("SELECT id FROM mishkat_roster WHERE id=? AND role='supervisor'").bind(x.person).first())throw Error('Invalid supervisor');
 const old=await d.prepare('SELECT person_id FROM mishkat_director WHERE id=1').first<{person_id:string}>();
 const stmt=x.person?d.prepare('INSERT INTO mishkat_director VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET person_id=excluded.person_id,appointed_at=excluded.appointed_at').bind(x.person,Date.now()):d.prepare('DELETE FROM mishkat_director WHERE id=1');
 await operationBatch(a,'appointDirector',x.person??old?.person_id??'',[{kind:'director',keys:['1']}],[stmt,...await auditStatements(a.id,'appointDirector',x.person??old?.person_id??'',{detail:x.person?'تعيين مدير التحفيظ':'إنهاء تكليف مدير التحفيظ'})]);return true;
});
export const saveComplexName=createServerFn({method:'POST'}).validator(z.string().trim().min(2).max(100)).handler(async({data:name})=>{const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();const d=database();await d.batch([d.prepare('INSERT INTO mishkat_complex_settings VALUES(1,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind(name),...await auditStatements(a.id,'renameComplex','',{detail:name})]);return true;});
