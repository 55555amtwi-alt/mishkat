import {database} from './mishkat.server';
import {ensureSecurity} from './security.server';
import type {Staff} from './attendance.server';
import type {D1PreparedStatement} from '@cloudflare/workers-types';
import {retentionMs} from './trash-specs';
type Spec={table:string;columns:string[];keys:string[];order:string[];partial?:boolean};
const specs={
 circle:{table:'mishkat_classes',columns:['id','name','teacher_id','created'],keys:['id'],order:['id']},
 personName:{table:'mishkat_roster',columns:['id','full_name'],keys:['id'],order:['id'],partial:true},
 learningDirection:{table:'mishkat_learning_directions',columns:['student_id','memorization_direction','review_direction'],keys:['student_id'],order:['student_id']},
 learning:{table:'mishkat_student_details',columns:['student_id','age','grade','memorized'],keys:['student_id'],order:['student_id'],partial:true},
 studentBirthDate:{table:'mishkat_student_details',columns:['student_id','birth_date'],keys:['student_id'],order:['student_id'],partial:true},
 studentNationality:{table:'mishkat_student_details',columns:['student_id','nationality'],keys:['student_id'],order:['student_id'],partial:true},
 studentMemorizationStart:{table:'mishkat_student_details',columns:['student_id','memorization_start'],keys:['student_id'],order:['student_id'],partial:true},
 studentReviewStart:{table:'mishkat_student_details',columns:['student_id','review_start'],keys:['student_id'],order:['student_id'],partial:true},
 staffDetails:{table:'mishkat_staff_details',columns:['person_id','age'],keys:['person_id'],order:['person_id']},
 permissions:{table:'mishkat_roster',columns:['id','permissions'],keys:['id'],order:['id'],partial:true},
 director:{table:'mishkat_director',columns:['id','person_id','appointed_at'],keys:['id'],order:['id']},
 transfer:{table:'mishkat_roster',columns:['id','circle_id'],keys:['id'],order:['id'],partial:true},
 plan:{table:'mishkat_next_plans',columns:['student_id','surah','ayah','updated'],keys:['student_id'],order:['student_id']},
 substitute:{table:'mishkat_substitutes',columns:['circle_id','teacher_id','starts','ends'],keys:['circle_id','teacher_id'],order:['circle_id','teacher_id']},
 milestones:{table:'mishkat_milestones',columns:['id','student_id','label','starts','ends','created_by'],keys:['student_id'],order:['id']},
 examSchedule:{table:'mishkat_milestone_exams',columns:['id','student_id','number','exam_day','created_at','created_by','sent_at','sent_by','cancelled_at'],keys:['id'],order:['id']},
 examResult:{table:'mishkat_exam_results',columns:['exam_id','student_id','circle_id','result_day','result','recorded_by','recorded_at'],keys:['exam_id'],order:['exam_id']},
 examDraft:{table:'mishkat_exam_notice_drafts',columns:['exam_id','body','updated_at','updated_by'],keys:['exam_id'],order:['exam_id']},
 template:{table:'mishkat_message_templates',columns:['kind','body','updated_at','updated_by'],keys:['kind'],order:['kind']},
 attendance:{table:'mishkat_attendance',columns:['circle_id','student_id','day','state'],keys:['circle_id','day'],order:['student_id']},
 attendanceMark:{table:'mishkat_attendance_mark_time',columns:['circle_id','student_id','day','state','marked_at'],keys:['circle_id','day'],order:['student_id']},
 attendanceDay:{table:'mishkat_attendance_days',columns:['circle_id','day','saved_at'],keys:['circle_id','day'],order:['circle_id','day']},
 attendanceSaved:{table:'mishkat_attendance_saved_by',columns:['circle_id','day','actor_id','actor_name','actor_role'],keys:['circle_id','day'],order:['circle_id','day']},
 recitation:{table:'mishkat_recitations',columns:['circle_id','student_id','day','kind','from_surah','from_ayah','to_surah','to_ayah','recorded_by'],keys:['circle_id','student_id','day','kind'],order:['circle_id','student_id','day','kind']},
 recAssessment:{table:'mishkat_recitation_assessment',columns:['circle_id','student_id','day','kind','lines','pages','grade'],keys:['circle_id','student_id','day','kind'],order:['circle_id','student_id','day','kind']}
} satisfies Record<string,Spec>;
export type Part={kind:keyof typeof specs;keys:string[]};
type SavedPart={kind:string;keys_json:string;before_json:string;after_json:string|null};
const specFor=(kind:string):Spec=>{if(!Object.hasOwn(specs,kind))throw Error('Unsupported operation');return specs[kind as keyof typeof specs];};
const where=(s:Spec)=>s.keys.map(k=>k+'=?').join(' AND ');
const snapshot=(s:Spec)=>"(SELECT json_group_array(json(v)) FROM (SELECT json_array("+s.columns.join(',')+") v FROM "+s.table+" WHERE "+where(s)+" ORDER BY "+s.order.join(',')+"))";
export async function operationBatch(a:Staff,action:string,target:string,parts:Part[],writes:D1PreparedStatement[]){
 await ensureSecurity();const d=database(),id=crypto.randomUUID(),now=Date.now();
 const before=parts.map(p=>{const s=specFor(p.kind);if(p.keys.length!==s.keys.length)throw Error('Invalid operation key');return d.prepare('INSERT INTO mishkat_operation_parts(operation_id,kind,keys_json,before_json) VALUES(?,?,?,'+snapshot(s)+')').bind(id,p.kind,JSON.stringify(p.keys),...p.keys);});
 const after=parts.map(p=>d.prepare('UPDATE mishkat_operation_parts SET after_json='+snapshot(specFor(p.kind))+' WHERE operation_id=? AND kind=? AND keys_json=?').bind(...p.keys,id,p.kind,JSON.stringify(p.keys)));
 const result=await d.batch([d.prepare('INSERT INTO mishkat_operation_history(id,action,target_id,actor_id,actor_name,actor_role,created_at,expires_at) VALUES(?,?,?,?,?,?,?,?)').bind(id,action,target,a.id,a.role==='owner'?'المالك':a.full_name,a.role,now,now+retentionMs),...before,...writes,...after]);
 return result.slice(1+before.length,1+before.length+writes.length);
}
type Resolved={part:SavedPart;spec:Spec;keys:string[]};
function resolve(p:SavedPart):Resolved{const spec=specFor(p.kind),keys=JSON.parse(p.keys_json);if(!Array.isArray(keys)||keys.length!==spec.keys.length||keys.some(k=>typeof k!=='string'))throw Error('Invalid stored keys');return {part:p,spec,keys};}
export async function revertOperation(id:string,now=Date.now()){
 const d=database(),item=await d.prepare('SELECT seq,action,target_id,created_at FROM mishkat_operation_history WHERE id=? AND reverted_at IS NULL AND expires_at>?').bind(id,now).first<{seq:number;action:string;target_id:string;created_at:number}>();
 if(!item)return false;
 // Retired feature records remain historical; undo must never reactivate them.
 if(await d.prepare("SELECT 1 FROM mishkat_operation_parts p WHERE p.operation_id=? AND (p.kind IN ('milestones','examSchedule','examResult','examDraft') OR (p.kind='template' AND json_extract(p.keys_json,'$[0]') IN ('exam','reminder','success','examAbsent','examFailed','suspensionExam')))").bind(id).first())return false;
 const rows=(await d.prepare('SELECT kind,keys_json,before_json,after_json FROM mishkat_operation_parts WHERE operation_id=? ORDER BY kind,keys_json').bind(id).all<SavedPart>()).results.map(resolve);
 if(!rows.length||rows.every(r=>r.part.before_json===r.part.after_json))return false;
 const token=crypto.randomUUID(),checks:string[]=[],args:(string|number|null)[]=[];
 for(const {part,spec,keys} of rows){
 checks.push(snapshot(spec)+' IS ?');args.push(...keys,part.after_json);
 checks.push('NOT EXISTS(SELECT 1 FROM mishkat_operation_parts p JOIN mishkat_operation_history h ON h.id=p.operation_id WHERE p.kind=? AND p.keys_json=? AND h.seq>? AND h.reverted_at IS NULL AND p.before_json IS NOT p.after_json)');args.push(part.kind,part.keys_json,item.seq);
 // Require live parents and valid references. Never restore a deleted account or circle here.
 const prior=JSON.parse(part.before_json) as (string|number|null)[][];
 if(part.kind==='director'&&prior.length){checks.push("EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role='supervisor')");args.push(prior[0][1]);}
 if(part.kind==='permissions'||part.kind==='transfer'){if(prior.length!==1)return false;checks.push('EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role=?)');args.push(keys[0],part.kind==='permissions'?'supervisor':'student');}
 if(part.kind==='transfer'&&prior[0][1]!==null){checks.push('EXISTS(SELECT 1 FROM mishkat_classes WHERE id=?)');args.push(prior[0][1]);}
 if(part.kind==='circle'){
  if(prior.length&&prior[0][2]!==null){checks.push("EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role='teacher')");args.push(prior[0][2]);}
  if(!prior.length){for(const table of ['mishkat_roster','mishkat_attendance','mishkat_recitations','mishkat_substitutes','mishkat_site_notices','mishkat_admin_summons','mishkat_daily_report_delivery','mishkat_exam_results','mishkat_session_closure','mishkat_attendance_days','mishkat_attendance_saved_by','mishkat_attendance_mark_time','mishkat_recitation_assessment','mishkat_daily_report_history','mishkat_report_api_attempts']){checks.push('NOT EXISTS(SELECT 1 FROM '+table+' WHERE circle_id=?)');args.push(keys[0]);}}
 }
 if(part.kind==='personName'||part.kind==='staffDetails'){checks.push('EXISTS(SELECT 1 FROM mishkat_roster WHERE id=?)');args.push(keys[0]);}
 if(part.kind==='learning'||part.kind==='studentBirthDate'||part.kind==='studentNationality'||part.kind==='studentMemorizationStart'||part.kind==='studentReviewStart'){if(prior.length!==1)return false;checks.push("EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role='student')");args.push(keys[0]);}
 if(part.kind==='learningDirection'||part.kind==='plan'||part.kind==='milestones'){checks.push("EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role='student')");args.push(keys[0]);}
 if(part.kind==='milestones'){checks.push('NOT EXISTS(SELECT 1 FROM mishkat_milestone_exams WHERE student_id=? AND created_at>?)');args.push(keys[0],item.created_at);checks.push("NOT EXISTS(SELECT 1 FROM mishkat_admin_audit WHERE target_id=? AND action='saveRecitation' AND recorded_at>?)");args.push(keys[0],item.created_at);}
 if(part.kind==='substitute'){checks.push('EXISTS(SELECT 1 FROM mishkat_classes WHERE id=?) AND EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role=\'teacher\')');args.push(...keys);}
 if(part.kind==='examSchedule'){
  const after=JSON.parse(part.after_json??'[]') as (string|number|null)[][];
  if(after.length!==1||prior.some(r=>r[6]!==null||r[7]!==null)||after.some(r=>r[6]!==null||r[7]!==null))return false;
  const student=after[0][1];checks.push("EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role='student')");args.push(student);
  checks.push('NOT EXISTS(SELECT 1 FROM mishkat_exam_results WHERE exam_id=?)');args.push(keys[0]);
  checks.push("NOT EXISTS(SELECT 1 FROM mishkat_admin_audit WHERE target_id=? AND action IN ('confirmMilestoneNotice','confirmPrivateNotice','preparePrivateNotice') AND recorded_at>=?)");args.push(student,item.created_at);
  checks.push('NOT EXISTS(SELECT 1 FROM mishkat_exam_notice_drafts WHERE exam_id=?)');args.push(keys[0]);
 }
 if(part.kind==='examResult'||part.kind==='examDraft'){checks.push('EXISTS(SELECT 1 FROM mishkat_milestone_exams e JOIN mishkat_roster r ON r.id=e.student_id WHERE e.id=? AND e.cancelled_at IS NULL)');args.push(keys[0]);if(part.kind==='examDraft'){checks.push('NOT EXISTS(SELECT 1 FROM mishkat_milestone_exams WHERE id=? AND sent_at IS NOT NULL)');args.push(keys[0]);}}
 }
 // Academic data can be corrected, but never erase sent reports or roll back automatic dismissal.
 const academic=rows.find(r=>r.part.kind==='attendance'||r.part.kind==='recitation');
 if(academic){const circle=academic.keys[0],day=academic.keys[academic.part.kind==='attendance'?1:2];
 checks.push('EXISTS(SELECT 1 FROM mishkat_classes WHERE id=?)');args.push(circle);
 checks.push('NOT EXISTS(SELECT 1 FROM mishkat_session_closure WHERE circle_id=? AND day=?)');args.push(circle,day);
 checks.push('NOT EXISTS(SELECT 1 FROM mishkat_daily_report_delivery WHERE circle_id=? AND day=? AND pending_token IS NOT NULL)');args.push(circle,day);
 checks.push("NOT EXISTS(SELECT 1 FROM mishkat_report_api_attempts WHERE circle_id=? AND state IN ('sending','unknown'))");args.push(circle);
 if(academic.part.kind==='attendance'){checks.push("NOT EXISTS(SELECT 1 FROM mishkat_dismissal_log l JOIN mishkat_roster r ON r.id=l.student_id WHERE r.circle_id=? AND l.actor_id='automatic' AND l.created>=?)");args.push(circle,item.created_at);}
 else{checks.push("EXISTS(SELECT 1 FROM mishkat_roster WHERE id=? AND role='student')");args.push(academic.keys[1]);}
 }
 // D1 binding limits: refuse overly complex reversals rather than split the atomic check.
 if(args.length>90)return false;
 const claim=d.prepare('UPDATE mishkat_operation_history SET reverted_at=?,revert_token=? WHERE id=? AND reverted_at IS NULL AND expires_at>? AND '+checks.join(' AND ')).bind(now,token,id,now,...args);
 const gate='EXISTS(SELECT 1 FROM mishkat_operation_history WHERE id=? AND revert_token=?)';
 const mutations:D1PreparedStatement[]=[];
 for(const {part,spec,keys} of rows){
 if(part.before_json===part.after_json)continue;
 if(spec.partial){const cols=spec.columns.filter(c=>!spec.keys.includes(c));const values=JSON.parse(part.before_json)[0];mutations.push(d.prepare('UPDATE '+spec.table+' SET '+cols.map(c=>c+'=?').join(',')+' WHERE '+where(spec)+' AND '+gate).bind(...cols.map(c=>values[spec.columns.indexOf(c)]),...keys,id,token));}
 else{mutations.push(d.prepare('DELETE FROM '+spec.table+' WHERE '+where(spec)+' AND '+gate).bind(...keys,id,token),d.prepare("INSERT INTO "+spec.table+"("+spec.columns.join(',')+") SELECT "+spec.columns.map((_,i)=>"json_extract(j.value,'$["+i+"]')").join(',')+" FROM json_each(?) j WHERE "+gate).bind(part.before_json,id,token));}
 }
 // A restored transfer invalidates both affected daily sign-offs; do not restore old sign-offs.
 const transfer=rows.find(r=>r.part.kind==='transfer');if(transfer&&transfer.part.before_json!==transfer.part.after_json){const before=JSON.parse(transfer.part.before_json)[0][1],after=JSON.parse(transfer.part.after_json!)[0][1];mutations.push(d.prepare("DELETE FROM mishkat_session_closure WHERE (circle_id=? OR circle_id=?) AND day=strftime('%Y-%m-%d','now','+3 hours') AND "+gate).bind(before,after,id,token));}
 const result=await d.batch([claim,...mutations]);return !!result[0].meta.changes;
}
