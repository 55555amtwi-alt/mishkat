// Account-creation undo is intentionally narrower than ordinary account deletion.
// Require the exact creation audit and no subsequent account activity or linked records.
export const unusedCreationCheck=`
EXISTS(SELECT 1 FROM mishkat_admin_audit l JOIN mishkat_roster p ON p.id=l.target_id
 WHERE l.id=? AND l.action='createPerson' AND l.target_id=? AND l.recorded_at>?
 AND NOT EXISTS(SELECT 1 FROM mishkat_admin_audit later WHERE later.id<>l.id AND (later.target_id=p.id OR later.actor_id=p.id) AND later.recorded_at>=l.recorded_at)
 AND NOT EXISTS(SELECT 1 FROM mishkat_operation_history h WHERE (h.target_id=p.id OR h.actor_id=p.id) AND h.created_at>=l.recorded_at)
 AND NOT EXISTS(SELECT 1 FROM mishkat_sessions WHERE username=p.username)
 AND NOT EXISTS(SELECT 1 FROM mishkat_policy_acceptance WHERE person_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_preferences WHERE username=p.username)
 AND NOT EXISTS(SELECT 1 FROM mishkat_progress WHERE username=p.username)
 AND NOT EXISTS(SELECT 1 FROM mishkat_classes WHERE teacher_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.circle_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_director WHERE person_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_substitutes WHERE teacher_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_attendance WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_recitations WHERE student_id=p.id OR recorded_by=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_milestones WHERE student_id=p.id OR created_by=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_milestone_exams WHERE student_id=p.id OR created_by=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_workload WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_review_workload WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_next_plans WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_blacklist WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_student_archive WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_student_message_pause WHERE student_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_site_notices WHERE created_by=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_admin_summons WHERE student_id=p.id OR teacher_id=p.id OR created_by=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_daily_report_delivery WHERE student_id=p.id OR sent_by=p.id OR pending_by=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_privacy_requests WHERE person_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_notification_reads WHERE person_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM mishkat_guardian_consent_log WHERE student_id=p.id AND recorded_at>l.recorded_at+1000)
)`;
