import {createServerFn} from '@tanstack/react-start';
import {actor} from './attendance.server';
import {database} from './mishkat.server';
import {currentComplex,complexes} from './complex-scope.server';
import {ensureSecurity,audit} from './security.server';
// Explicit columns for credentials-adjacent tables; never export hashes, sessions or API tokens.
const sources:Record<string,string>={
 mishkat_roster:'SELECT id,username,full_name,role,permissions,circle_id,created FROM mishkat_roster',
 mishkat_person_contacts:'SELECT person_id,identity_number,phone FROM mishkat_person_contacts',
 mishkat_preferences:'SELECT username,theme FROM mishkat_preferences',
 ...Object.fromEntries(['mishkat_classes','mishkat_attendance','mishkat_attendance_days','mishkat_attendance_saved_by','mishkat_attendance_mark_time','mishkat_recitations','mishkat_recitation_assessment','mishkat_student_details','mishkat_staff_details','mishkat_substitutes','mishkat_next_plans','mishkat_workload','mishkat_review_workload','mishkat_blacklist','mishkat_dismissal_log','mishkat_dismissal_policy','mishkat_student_archive','mishkat_director','mishkat_session_closure','mishkat_progress','mishkat_admin_summons','mishkat_site_notices','mishkat_notice_retractions','mishkat_workload_changes','mishkat_notification_reads','mishkat_student_message_pause','mishkat_guardian_consent_log','mishkat_admin_audit','mishkat_audit_details','mishkat_policy_acceptance','mishkat_privacy_requests'].map(t=>[t,'SELECT * FROM '+t])),
 mishkat_message_switches:"SELECT * FROM mishkat_message_switches WHERE kind NOT IN ('exam','reminder','success','examAbsent','examFailed','suspensionExam')",
 mishkat_message_templates:"SELECT * FROM mishkat_message_templates WHERE kind NOT IN ('exam','reminder','success','examAbsent','examFailed','suspensionExam')",
 mishkat_daily_report_delivery:'SELECT circle_id,student_id,day,sent_hash,sent_at,sent_by,sent_count FROM mishkat_daily_report_delivery',
 mishkat_daily_report_history:'SELECT circle_id,student_id,day,body,correction,prepared_by,prepared_at,opened_at,finished_by,finished_at,status FROM mishkat_daily_report_history'
};
export const downloadBusinessBackup=createServerFn({method:'POST'}).handler(async()=>{
 const a=await actor();if(a.role!=='owner')throw Error('Unauthorized');await ensureSecurity();const d=database(),id=currentComplex(),name=(await complexes()).find(c=>c.id===id)?.name??'جهة التحفيظ';
 const tables:Record<string,unknown[]>=Object.create(null);let size=0;
 for(const [table,sql] of Object.entries(sources)){const rows=(await d.prepare(sql+' LIMIT 50001').all()).results;if(rows.length>50000)throw Error('Use provider backup for large dataset');size+=JSON.stringify(rows).length;if(size>6000000)throw Error('Use provider backup for large dataset');tables[table]=rows;}
 await audit(a.id,'downloadBusinessBackup','',{detail:'نسخة بيانات تشغيلية للجهة الحالية دون أسرار الدخول'});
 const created=new Date().toISOString();return {created,complex:{id,name},payload:JSON.stringify({format:'mishkat-business-backup',version:1,created,complex:{id,name},tables,completeDatabase:false},null,2)};
});
