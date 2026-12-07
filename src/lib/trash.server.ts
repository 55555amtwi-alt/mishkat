import {unusedCreationCheck} from './creation-undo.server';
import {database} from './mishkat.server';
import {trashSpecs,retentionMs,type TrashKind} from './trash-specs';
export async function purgeExpiredTrash(now=Date.now()){
 const d=database();await d.batch([d.prepare('DELETE FROM mishkat_trash_rows WHERE trash_id IN (SELECT id FROM mishkat_trash WHERE expires_at<=?)').bind(now),d.prepare('DELETE FROM mishkat_trash WHERE expires_at<=?').bind(now)]);
}
export function snapshotDeletion(kind:TrashKind,target:string,username:string,actorId:string,creationAudit?:string){
 const d=database(),id=crypto.randomUUID(),now=Date.now();
 const field=kind==='account'?'student_id':'circle_id';
 // Refuse deletion while a report has an unsettled send; never recreate an uncertain send.
 const blocked="EXISTS(SELECT 1 FROM mishkat_daily_report_delivery WHERE "+field+"=? AND pending_token IS NOT NULL) OR EXISTS(SELECT 1 FROM mishkat_report_api_attempts WHERE "+field+"=? AND state IN ('sending','unknown'))"+(creationAudit?' OR NOT '+unusedCreationCheck:'');
 const title=kind==='account'?'(SELECT full_name FROM mishkat_roster WHERE id=?)':'(SELECT name FROM mishkat_classes WHERE id=?)';
 const role=kind==='account'?'(SELECT role FROM mishkat_roster WHERE id=?)':'NULL';
 const start=d.prepare("INSERT INTO mishkat_trash(id,kind,target_id,title,role,deleted_by,deleted_at,expires_at) VALUES(?,?,?,"+title+","+role+",?,?,CASE WHEN "+blocked+" THEN 0 ELSE ? END)").bind(id,kind,target,target,...(kind==='account'?[target]:[]),actorId,now,target,target,...(creationAudit?[creationAudit,target,now-retentionMs]:[]),now+retentionMs);
 const selects=trashSpecs[kind].map(s=>'SELECT ?,?,json_array('+s.columns.join(',')+') FROM '+s.table+' WHERE '+s.where);
 const args=trashSpecs[kind].flatMap(s=>[id,s.key,s.arg==='username'?username:target]);
 return [start,d.prepare('INSERT INTO mishkat_trash_rows(trash_id,row_type,payload) '+selects.join(' UNION ALL ')).bind(...args)];
}
export function restoreWrites(kind:TrashKind,id:string,now:number){
 const d=database();
 return [...trashSpecs[kind]].reverse().filter(s=>s.key!=='director'&&s.key!=='substitutes'&&!['mishkat_milestones','mishkat_milestone_exams','mishkat_exam_results','mishkat_exam_notice_drafts'].includes(s.table)).map(s=>{
 const values=s.columns.map((col,i)=>{
 const val="json_extract(r.payload,'$["+i+"]')";
 if(s.key==='roster'&&col==='circle_id')return 'CASE WHEN EXISTS(SELECT 1 FROM mishkat_classes c WHERE c.id='+val+') THEN '+val+' ELSE NULL END';
 if(s.key==='classes'&&col==='teacher_id')return 'CASE WHEN EXISTS(SELECT 1 FROM mishkat_roster p WHERE p.id='+val+" AND p.role='teacher') THEN "+val+' ELSE NULL END';
 return val;
 });
 // Any duplicate key aborts the entire batch; never overwrite live records.
 return d.prepare('INSERT INTO '+s.table+'('+s.columns.join(',')+') SELECT '+values.join(',')+' FROM mishkat_trash_rows r JOIN mishkat_trash t ON t.id=r.trash_id WHERE t.id=? AND t.kind=? AND t.expires_at>? AND r.row_type=?').bind(id,kind,now,s.key);
 });
}
