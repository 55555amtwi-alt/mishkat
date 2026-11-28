import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,auditStatements} from './security.server';
import {purgeExpiredTrash,restoreWrites} from './trash.server';
import {isReservedOwnerUsername} from './owner-identity.server';
const id=z.string().uuid();
async function access(){const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();return database();}
export const listTrash=createServerFn({method:'GET'}).handler(async()=>{
 const d=await access(),now=Date.now();await purgeExpiredTrash(now);
 return (await d.prepare("SELECT t.id,t.kind,t.title,t.role,t.deleted_at,t.expires_at,CASE WHEN t.deleted_by='owner' THEN 'المالك' ELSE COALESCE(p.full_name,'حساب سابق') END deleted_name,(SELECT COUNT(*) FROM mishkat_trash_rows r WHERE r.trash_id=t.id) records FROM mishkat_trash t LEFT JOIN mishkat_roster p ON p.id=t.deleted_by WHERE t.expires_at>? ORDER BY t.deleted_at DESC LIMIT 200").bind(now).all<{id:string;kind:'account'|'circle';title:string;role:string|null;deleted_at:number;expires_at:number;deleted_name:string;records:number}>()).results;
});
export const restoreTrash=createServerFn({method:'POST'}).validator(z.object({id,confirm:z.literal('استرجاع')})).handler(async({data:x})=>{
 const d=await access(),now=Date.now();const item=await d.prepare('SELECT kind,target_id,title,role FROM mishkat_trash WHERE id=? AND expires_at>?').bind(x.id,now).first<{kind:'account'|'circle';target_id:string;title:string;role:string|null}>();
 if(!item)return false;
 if(item.kind==='account'){
 const row=await d.prepare("SELECT json_extract(payload,'$[1]') username FROM mishkat_trash_rows WHERE trash_id=? AND row_type='roster'").bind(x.id).first<{username:string}>();
 if(!row||isReservedOwnerUsername(row.username))throw Error('Reserved or missing username');
 }else if(!await d.prepare("SELECT trash_id FROM mishkat_trash_rows WHERE trash_id=? AND row_type='classes'").bind(x.id).first())throw Error('Missing circle');
 // Restore original rows atomically. A conflict rolls back all rows and retains the trash item.
 const audit=await auditStatements('owner','restoreTrash',item.target_id,{targetName:item.title,targetRole:item.role??'circle',detail:'استعادة من سلة المحذوفات'});
 const results=await d.batch([...restoreWrites(item.kind,x.id,now),d.prepare('DELETE FROM mishkat_trash_rows WHERE trash_id=? AND EXISTS(SELECT 1 FROM mishkat_trash WHERE id=? AND expires_at>?)').bind(x.id,x.id,now),d.prepare('DELETE FROM mishkat_trash WHERE id=? AND expires_at>?').bind(x.id,now),...audit]);
 return !!results[results.length-audit.length-1]?.meta.changes;
});
