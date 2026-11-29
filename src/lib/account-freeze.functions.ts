import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';

async function access(){const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();return database();}
export const listFreezableAccounts=createServerFn({method:'GET'}).handler(async()=>{
 const d=await access();return (await d.prepare("SELECT r.id,r.full_name,r.role,r.permissions,f.frozen_at FROM mishkat_roster r LEFT JOIN mishkat_account_freezes f ON f.person_id=r.id ORDER BY r.full_name,r.id").all<{id:string;full_name:string;role:string;permissions:string;frozen_at:number|null}>()).results.map(({permissions,...r})=>({...r,isDeputy:r.role==='supervisor'&&JSON.parse(permissions).includes('deputyOwner')}));
});
export const setAccountFrozen=createServerFn({method:'POST'}).validator(z.object({id:z.string().min(1).max(100),frozen:z.boolean()})).handler(async({data:x})=>{
 const d=await access(),p=await d.prepare('SELECT id,username,role,full_name FROM mishkat_roster WHERE id=?').bind(x.id).first<{id:string;username:string;role:string;full_name:string}>();
 if(!p||p.id==='owner')throw Error('Invalid account');
 const state=x.frozen?d.prepare('INSERT OR IGNORE INTO mishkat_account_freezes VALUES(?,?)').bind(p.id,Date.now()):d.prepare('DELETE FROM mishkat_account_freezes WHERE person_id=?').bind(p.id);
 await d.batch([state,...(x.frozen?[d.prepare('DELETE FROM mishkat_sessions WHERE username=?').bind(p.username)]:[]),...await auditStatements('owner',x.frozen?'freezeAccount':'unfreezeAccount',p.id,{targetName:p.full_name,targetRole:p.role})]);return true;
});
