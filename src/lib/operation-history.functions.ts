import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,audit} from './security.server';
import {revertOperation} from './operation-history.server';
import {retentionMs} from './trash-specs';
async function access(){const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();return database();}
export const operationHistory=createServerFn({method:'POST'}).validator(z.object({by:z.string().max(100),offset:z.number().int().min(0).max(1000000)})).handler(async({data:x})=>{
 const d=await access(),now=Date.now(),by=x.by||null;
 const [rows,people,other]=await Promise.all([
 d.prepare("SELECT h.id,h.action,h.target_id,h.actor_id,h.actor_name,h.actor_role,h.created_at,h.expires_at,h.reverted_at,COALESCE(p.full_name,c.name,'') target_name FROM mishkat_operation_history h LEFT JOIN mishkat_roster p ON p.id=h.target_id LEFT JOIN mishkat_classes c ON c.id=h.target_id WHERE h.expires_at>? AND (? IS NULL OR h.actor_id=?) AND NOT EXISTS(SELECT 1 FROM mishkat_operation_parts p WHERE p.operation_id=h.id AND (p.kind IN ('milestones','examSchedule','examResult','examDraft') OR (p.kind='template' AND json_extract(p.keys_json,'$[0]') IN ('exam','reminder','success','examAbsent','examFailed','suspensionExam')))) AND EXISTS(SELECT 1 FROM mishkat_operation_parts q WHERE q.operation_id=h.id AND q.before_json IS NOT q.after_json) ORDER BY h.seq DESC LIMIT 51 OFFSET ?").bind(now,by,by,x.offset).all<{id:string;action:string;target_id:string;actor_id:string;actor_name:string;actor_role:string;created_at:number;expires_at:number;reverted_at:number|null;target_name:string}>(),
 d.prepare("SELECT actor_id id,MAX(actor_name) name FROM mishkat_operation_history WHERE expires_at>? GROUP BY actor_id ORDER BY name").bind(now).all<{id:string;name:string}>(),
 d.prepare("SELECT COUNT(*) n FROM mishkat_admin_audit WHERE recorded_at>? AND (? IS NULL OR actor_id=?)").bind(now-retentionMs,by,by).first<{n:number}>()]);
 return {rows:rows.results.slice(0,50),more:rows.results.length>50,people:people.results,auditCount:other?.n??0};
});
export const undoOperation=createServerFn({method:'POST'}).validator(z.object({id:z.string().uuid(),confirm:z.literal('تراجع')})).handler(async({data:x})=>{
 const d=await access(),row=await d.prepare('SELECT action,target_id FROM mishkat_operation_history WHERE id=?').bind(x.id).first<{action:string;target_id:string}>();
 if(!row)return false;const ok=await revertOperation(x.id);if(ok)await audit('owner','undoOperation',row.target_id,{detail:'استرجاع القيم السابقة للعملية: '+row.action});return ok;
});

export const createdAccountsForUndo=createServerFn({method:'GET'}).handler(async()=>{const d=await access();return (await d.prepare("SELECT l.id,l.target_id,l.actor_id,l.recorded_at,p.full_name,p.role,COALESCE(v.actor_name,CASE WHEN l.actor_id='owner' THEN 'المالك' ELSE 'حساب سابق' END) actor_name FROM mishkat_admin_audit l JOIN mishkat_roster p ON p.id=l.target_id LEFT JOIN mishkat_audit_details v ON v.audit_id=l.id WHERE l.action='createPerson' AND l.recorded_at>? ORDER BY l.recorded_at DESC LIMIT 100").bind(Date.now()-retentionMs).all<{id:string;target_id:string;actor_id:string;recorded_at:number;full_name:string;role:string;actor_name:string}>()).results;});
