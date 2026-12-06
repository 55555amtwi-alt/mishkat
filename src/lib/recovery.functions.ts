import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {ensureSecurity,audit} from './security.server';
const id=z.string().min(1).max(100);
async function access(){const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();return database();}
const legacySupervisorNotice="(EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.id=n.created_by AND r.role='supervisor') OR EXISTS(SELECT 1 FROM mishkat_admin_audit l JOIN mishkat_audit_details v ON v.audit_id=l.id WHERE l.actor_id=n.created_by AND l.action='publishSiteNotice' AND v.actor_role IN ('supervisor','director')))";
const ownerWindow="CAST(strftime('%s','now') AS INTEGER)*1000-2592000000";
const supervisorNotice="("+legacySupervisorNotice+" OR (n.created_by='owner' AND n.created_at>"+ownerWindow+")) AND n.title NOT LIKE '%مرحلي%' AND n.body NOT LIKE '%مرحلي%'";
const currentValue="CASE WHEN j.id LIKE 'lines-%' THEN (SELECT v.after_value FROM mishkat_workload_changes v WHERE v.student_id=j.student_id AND v.kind=j.kind AND v.id LIKE 'lines-%' AND v.reverted_at IS NULL ORDER BY v.seq DESC LIMIT 1) ELSE CASE j.kind WHEN 'memorization' THEN (SELECT memorization_pages FROM mishkat_workload WHERE student_id=j.student_id) ELSE (SELECT pages FROM mishkat_review_workload WHERE student_id=j.student_id) END END";
const canRevert="j.id NOT LIKE 'lines-init-%' AND j.reverted_at IS NULL AND (j.actor_role='supervisor' OR (j.actor_role='owner' AND j.created_at>"+ownerWindow+")) AND EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.id=j.student_id AND r.role='student') AND NOT EXISTS(SELECT 1 FROM mishkat_workload_changes later WHERE later.student_id=j.student_id AND later.kind=j.kind AND later.seq>j.seq AND later.reverted_at IS NULL) AND ("+currentValue+") IS j.after_value";
type Change={id:string;actor_id:string;actor_name:string;title:string;at:number;kind:'workload'|'notice';before_value:number|null;after_value:number|null;can_undo:number;undone:number};
export const recoveryView=createServerFn({method:'POST'}).validator(z.object({supervisor:z.string().max(100),offset:z.number().int().min(0).max(1000000)})).handler(async({data:x})=>{
 const d=await access(),filter=x.supervisor||null;
 const [staff,changes,audits]=await Promise.all([
 d.prepare("SELECT id,MAX(name) name FROM (SELECT id,full_name name FROM mishkat_roster WHERE role='supervisor' UNION ALL SELECT l.actor_id id,v.actor_name name FROM mishkat_admin_audit l JOIN mishkat_audit_details v ON v.audit_id=l.id WHERE v.actor_role IN ('supervisor','director') UNION ALL SELECT actor_id id,actor_name name FROM mishkat_workload_changes WHERE actor_role='supervisor') GROUP BY id ORDER BY name").all<{id:string;name:string}>(),
 d.prepare("SELECT * FROM (SELECT j.id,j.actor_id,j.actor_name,COALESCE(r.full_name,'طالب سابق')||' · '||CASE j.kind WHEN 'memorization' THEN 'تكليف الحفظ' ELSE 'تكليف المراجعة' END||CASE WHEN j.id LIKE 'lines-%' THEN ' (سطور)' ELSE ' (أوجه)' END title,j.created_at at,'workload' kind,j.before_value,j.after_value,CASE WHEN "+canRevert+" THEN 1 ELSE 0 END can_undo,j.reverted_at IS NOT NULL undone FROM mishkat_workload_changes j LEFT JOIN mishkat_roster r ON r.id=j.student_id WHERE j.id NOT LIKE 'lines-init-%' AND (j.actor_role='supervisor' OR (j.actor_role='owner' AND j.created_at>"+ownerWindow+")) AND (? IS NULL OR j.actor_id=?) UNION ALL SELECT n.id,n.created_by,COALESCE(CASE WHEN n.created_by='owner' THEN 'المالك' END,r.full_name,(SELECT v.actor_name FROM mishkat_admin_audit l JOIN mishkat_audit_details v ON v.audit_id=l.id WHERE l.actor_id=n.created_by AND v.actor_role IN ('supervisor','director') ORDER BY l.recorded_at DESC LIMIT 1),'مشرف سابق'),n.title,n.created_at,'notice',NULL,NULL,t.notice_id IS NULL,t.notice_id IS NOT NULL FROM mishkat_site_notices n LEFT JOIN mishkat_roster r ON r.id=n.created_by LEFT JOIN mishkat_notice_retractions t ON t.notice_id=n.id WHERE "+supervisorNotice+" AND (? IS NULL OR n.created_by=?)) ORDER BY at DESC,id DESC LIMIT 51 OFFSET ?").bind(filter,filter,filter,filter,x.offset).all<Change>(),
 d.prepare("SELECT COUNT(*) n FROM mishkat_admin_audit l JOIN mishkat_audit_details v ON v.audit_id=l.id WHERE v.actor_role IN ('supervisor','director','owner','teacher') AND (? IS NULL OR l.actor_id=?)").bind(filter,filter).first<{n:number}>()]);
 return {supervisors:[{id:'owner',name:'المالك (عملياتي)'},...staff.results],changes:changes.results.slice(0,50),more:changes.results.length>50,auditCount:audits?.n??0};
});
export const undoSupervisorChange=createServerFn({method:'POST'}).validator(z.object({id,kind:z.enum(['workload','notice']),confirm:z.literal('تراجع')})).handler(async({data:x})=>{
 const d=await access(),now=Date.now();
 if(x.kind==='notice'){
 const r=await d.prepare("INSERT OR IGNORE INTO mishkat_notice_retractions SELECT n.id,?,'owner' FROM mishkat_site_notices n WHERE n.id=? AND "+supervisorNotice).bind(now,x.id).run();
 if(!r.meta.changes)return false;
 await audit('owner','retractSiteNotice',x.id,{detail:'سحب إشعار داخلي مع الاحتفاظ بأصله'});return true;
 }
 const token=crypto.randomUUID();
 const result=await d.batch([
 d.prepare("UPDATE mishkat_workload_changes AS j SET reverted_at=?,revert_token=? WHERE j.id=? AND "+canRevert).bind(now,token,x.id),
 d.prepare("DELETE FROM mishkat_workload WHERE student_id IN (SELECT student_id FROM mishkat_workload_changes WHERE revert_token=? AND id NOT LIKE 'lines-%' AND kind='memorization' AND before_value IS NULL)").bind(token),
 d.prepare("INSERT INTO mishkat_workload(student_id,memorization_pages,updated) SELECT student_id,before_value,COALESCE(before_updated,created_at) FROM mishkat_workload_changes WHERE revert_token=? AND id NOT LIKE 'lines-%' AND kind='memorization' AND before_value IS NOT NULL ON CONFLICT(student_id) DO UPDATE SET memorization_pages=excluded.memorization_pages,updated=excluded.updated").bind(token),
 d.prepare("DELETE FROM mishkat_review_workload WHERE student_id IN (SELECT student_id FROM mishkat_workload_changes WHERE revert_token=? AND id NOT LIKE 'lines-%' AND kind='review' AND before_value IS NULL)").bind(token),
 d.prepare("INSERT INTO mishkat_review_workload(student_id,pages) SELECT student_id,before_value FROM mishkat_workload_changes WHERE revert_token=? AND id NOT LIKE 'lines-%' AND kind='review' AND before_value IS NOT NULL ON CONFLICT(student_id) DO UPDATE SET pages=excluded.pages").bind(token)]);
 if(!result[0].meta.changes)return false;
 const row=await d.prepare('SELECT student_id,kind,actor_name FROM mishkat_workload_changes WHERE revert_token=?').bind(token).first<{student_id:string;kind:string;actor_name:string}>();
 if(row)await audit('owner','revertWorkload',row.student_id,{detail:'استعادة التكليف السابق · '+row.actor_name+' · '+row.kind});return true;
});
export const restoreRetractedNotice=createServerFn({method:'POST'}).validator(id).handler(async({data:notice})=>{
 const d=await access(),r=await d.prepare("DELETE FROM mishkat_notice_retractions WHERE notice_id=? AND EXISTS(SELECT 1 FROM mishkat_site_notices n WHERE n.id=? AND n.title NOT LIKE '%مرحلي%' AND n.body NOT LIKE '%مرحلي%' AND ("+legacySupervisorNotice+" OR (n.created_by='owner' AND mishkat_notice_retractions.retracted_at>"+ownerWindow+")))").bind(notice,notice).run();
 if(r.meta.changes)await audit('owner','restoreSiteNotice',notice);return !!r.meta.changes;
});
