// Read-only checks; some historical records are retained intentionally, so report review candidates, not automatic errors.
export const integrityChecks=[
 {id:'studentCircle',label:'حسابات مرتبطة بحلقات غير موجودة',sql:"SELECT COUNT(*) n FROM mishkat_roster r WHERE r.circle_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM mishkat_classes c WHERE c.id=r.circle_id)"},
 {id:'teacher',label:'حلقات مرتبطة بشيخ غير موجود أو غير مؤهل',sql:"SELECT COUNT(*) n FROM mishkat_classes c WHERE c.teacher_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.id=c.teacher_id AND r.role='teacher')"},
 {id:'director',label:'تعيين مدير غير مرتبط بمشرف صالح',sql:"SELECT COUNT(*) n FROM mishkat_director d WHERE NOT EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.id=d.person_id AND r.role='supervisor')"},
 {id:'studentDetails',label:'حسابات طلاب بلا بيانات تعليمية',sql:"SELECT COUNT(*) n FROM mishkat_roster r WHERE r.role='student' AND NOT EXISTS(SELECT 1 FROM mishkat_student_details s WHERE s.student_id=r.id)"},
 {id:'attendanceRefs',label:'حضور مرتبط بطالب أو حلقة غير موجودة',sql:"SELECT COUNT(*) n FROM mishkat_attendance a WHERE NOT EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.id=a.student_id AND r.role='student') OR NOT EXISTS(SELECT 1 FROM mishkat_classes c WHERE c.id=a.circle_id)"},
 {id:'recitationRefs',label:'تسميع مرتبط بطالب أو حلقة غير موجودة',sql:"SELECT COUNT(*) n FROM mishkat_recitations a WHERE NOT EXISTS(SELECT 1 FROM mishkat_roster r WHERE r.id=a.student_id AND r.role='student') OR NOT EXISTS(SELECT 1 FROM mishkat_classes c WHERE c.id=a.circle_id)"},
 {id:'assessment',label:'تقييم تسميع بلا رصد مقابل',sql:"SELECT COUNT(*) n FROM mishkat_recitation_assessment a WHERE NOT EXISTS(SELECT 1 FROM mishkat_recitations r WHERE r.circle_id=a.circle_id AND r.student_id=a.student_id AND r.day=a.day AND r.kind=a.kind AND r.from_surah IS NOT NULL)"},
 {id:'exam',label:'نتائج مرحليات دون اختبار مطابق',sql:"SELECT COUNT(*) n FROM mishkat_exam_results a WHERE NOT EXISTS(SELECT 1 FROM mishkat_milestone_exams e WHERE e.id=a.exam_id AND e.student_id=a.student_id AND e.cancelled_at IS NULL)"},
 {id:'milestone',label:'طلاب لديهم أكثر من مرحلية نشطة',sql:"SELECT COUNT(*) n FROM (SELECT student_id FROM mishkat_milestones WHERE ends IS NULL GROUP BY student_id HAVING COUNT(*)>1)"},
 {id:'archive',label:'أرشيف طلاب دون حالة استبعاد نشطة',sql:"SELECT COUNT(*) n FROM mishkat_student_archive a WHERE NOT EXISTS(SELECT 1 FROM mishkat_blacklist b WHERE b.student_id=a.student_id AND b.active=1)"},
 {id:'pendingReports',label:'تقارير إرسال معلقة لأكثر من ساعة',sql:"SELECT COUNT(*) n FROM mishkat_daily_report_delivery WHERE pending_token IS NOT NULL AND pending_at < CAST(strftime('%s','now') AS INTEGER)*1000-3600000"},
 {id:'uncertainReports',label:'محاولات واتساب مجهولة النتيجة',sql:"SELECT COUNT(*) n FROM mishkat_report_api_attempts WHERE state='unknown'"},
 {id:'trash',label:'صفوف استرجاع بلا عنصر محذوف مطابق',sql:"SELECT COUNT(*) n FROM mishkat_trash_rows r WHERE NOT EXISTS(SELECT 1 FROM mishkat_trash t WHERE t.id=r.trash_id)"},
 {id:'operations',label:'أجزاء سجل عمليات بلا عملية مطابقة',sql:"SELECT COUNT(*) n FROM mishkat_operation_parts p WHERE NOT EXISTS(SELECT 1 FROM mishkat_operation_history h WHERE h.id=p.operation_id)"}
] as const;
