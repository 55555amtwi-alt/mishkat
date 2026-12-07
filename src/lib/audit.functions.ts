import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {database} from './mishkat.server';
import {actor,permit} from './attendance.server';
import {ensureSecurity} from './security.server';
import {auditActions} from './audit-labels';
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const listAudit=createServerFn({method:'POST'}).validator(z.object({action:z.string().max(60),start:day.or(z.literal('')),end:day.or(z.literal('')),offset:z.number().int().min(0).max(1000000)})).handler(async({data:x})=>{
 const a=await actor();if(!permit(a,'audit'))throw Error('Unauthorized');
 if(x.action&&!Object.hasOwn(auditActions,x.action))throw Error('Invalid action');
 if(x.start&&x.end&&x.start>x.end)throw Error('Invalid dates');
 await ensureSecurity();const d=database(),args:(string|number)[]=[];
 const where=['l.action IN ('+Object.keys(auditActions).map(()=>'?').join(',')+')'];args.push(...Object.keys(auditActions));
 where.push("COALESCE(v.detail,'') NOT LIKE '%مرحلي%' AND COALESCE(v.detail,'') NOT LIKE '%مرحلة الاختبار%'");
 if(a.role!=='owner')where.push("l.action NOT IN ('changePermissions','appointDirector') AND COALESCE(v.target_role,t.role,'') NOT IN ('supervisor','director','deputyOwner') AND COALESCE(v.actor_role,'') <> 'deputyOwner' AND l.actor_id <> 'owner'");
 if(x.action){where.push('l.action=?');args.push(x.action);}
 if(x.start){const n=Date.parse(x.start+'T00:00:00+03:00');if(!Number.isFinite(n))throw Error('Invalid start');where.push('l.recorded_at>=?');args.push(n);}
 if(x.end){const n=Date.parse(x.end+'T00:00:00+03:00');if(!Number.isFinite(n))throw Error('Invalid end');where.push('l.recorded_at<?');args.push(n+86400000);}
 const rows=(await d.prepare("SELECT l.id,l.actor_id,l.target_id,l.action,l.recorded_at,CASE WHEN l.actor_id='owner' THEN 'المالك' ELSE COALESCE(v.actor_name,CASE WHEN l.actor_id='automatic' THEN 'النظام تلقائيًا' ELSE r.full_name END,'حساب سابق') END actor_name,COALESCE(v.actor_role,r.role,CASE WHEN l.actor_id='owner' THEN 'owner' WHEN l.actor_id='automatic' THEN 'system' ELSE '' END) actor_role,COALESCE(NULLIF(v.target_name,''),t.full_name,c.name,'') target_name,COALESCE(NULLIF(v.target_role,''),t.role,CASE WHEN c.id IS NOT NULL THEN 'circle' ELSE '' END) target_role,COALESCE(v.detail,'') detail FROM mishkat_admin_audit l LEFT JOIN mishkat_audit_details v ON v.audit_id=l.id LEFT JOIN mishkat_roster r ON r.id=l.actor_id LEFT JOIN mishkat_roster t ON t.id=l.target_id LEFT JOIN mishkat_classes c ON c.id=l.target_id WHERE "+where.join(' AND ')+" ORDER BY l.recorded_at DESC,l.id DESC LIMIT 51 OFFSET ?").bind(...args,x.offset).all<{id:string;actor_id:string;target_id:string;action:string;recorded_at:number;actor_name:string;actor_role:string;target_name:string;target_role:string;detail:string}>()).results;
 return {rows:rows.slice(0,50),hasMore:rows.length>50};
});
