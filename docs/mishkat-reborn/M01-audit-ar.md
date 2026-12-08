# M01 — جرد الوظائف وخط الأساس الوظيفي
تاريخ المراجعة: 2026-12-08. قراءة فقط لكود التطبيق. هذا التقرير يحفظ نتائج الفحص ولا يغير التطبيق أو البيانات. لا يبدأ M02 تلقائيًا.

## القرار المقترح
اعتماد main عند abf290d4a64541cf8bd539d28737d4eaf9f2d102 كمرجع الوظائف المعتمدة، وليس preview عند 911f4a114c424d2439d96c5fd79ea973ec5fe3cd. هذا اختيار مرجعي مقترح، وليس إنشاء فرع تنفيذ أو دمجًا. بعد إذن المالك، تُنقل مهارات وملفات التجهيز فقط من PR303 إلى فرع مبني على الأساس المعتمد، مع إعداد preview مستقل لا يحمل إعدادات إنتاج. PR302 ليس جزءًا معتمدًا من الأساس: يحتاج إصلاحًا مستقلًا وإعادة اختبارات وموافقة. لا يُنقل التطبيق القديم من PR303 إلى main. لا تغيير أو نشر قبل الإذن.

## أدلة الفروع
| الطلب | النتيجة |
|---|---|
| 298 | merged main: 38ba304e9ab696fa149ea5df7df1dfee6c236c67 — تعطيل المرحليات |
| 300 | merged main: e25a65ba74ed4b1a364a7e682e38cd02a485171b — تعطيل المساعد |
| 301 | merged main: abf290d4a64541cf8bd539d28737d4eaf9f2d102 — نقل الدعم إلى التذييل بجوار واتساب |
| 302 | draft open, not merged, head f0f48225dbbe87a34e116e23872b84970a470b65, 12 files, run 48082808525 failure |
| 303 | draft open, not merged, reviewed head 99467fc32f8419890ea513f4b4d523b8e8f01082, base preview, 100 files before this report |

Git tree inspection: main 650 blobs, 119 component TSX, 134 lib, 27 migrations; preview 658 blobs, 125 component TSX, 133 lib, 27 migrations. Preview→main: 17 added, 25 removed, 77 modified. See inventory.json for the exact complete file list and differences. PR303 before M01: 99 added and one modified (AGENTS), not application changes.
Workers and DB binding names differ: main mishkat/mishkat-db; preview mishkat-preview/mishkat-preview-db. Preserve separation; no copied production credentials or student data.

## جرد الوظائف (static source inventory)
| المجال | السلوك الحالي الواجب حفظه | مصدر رئيسي |
|---|---|---|
| الدخول والجلسات | تسجيل الدخول، تذكر الجهاز، خروج جهاز/كل الجلسات، MFA للمالك عند الإعداد، قبول السياسة، تجميد الحساب | mishkat.functions.ts, mishkat.server.ts, security.server.ts, account-sessions, account-freeze |
| الجهات | تبديل الجهات المصرح بها، إنشاء/تسمية جهة للمالك، عزل D1 لكل جهة | complexes.functions.ts, complex-scope.server.ts |
| الحسابات | إنشاء وتعديل وحذف الطلاب والشيوخ والمشرفين، البحث، بيانات الطالب، بيانات الاعتماد، صلاحيات المشرف، سجل العمليات | attendance.functions.ts, account-settings, student-search, AccountInfo |
| الحلقات | إنشاء وتعديل وحذف حلقة، إسناد الشيخ، بديل اليوم، نقل طالب مع التحقق من الحلقة السابقة | attendance.functions.ts, transfer-contact |
| الحضور | حالات حاضر/غائب/مستأذن/متأخر، تسجيل اليوم للشيخ، حفظ وتاريخ وتقرير، حضور الشيخ | attendance, attendance-history, teacher-attendance |
| التسميع | حفظ ومراجعة، نطاق سورة/آية، تسميع سابق، سطور/أوجه، تقييم، حفظ مؤكد، إغلاق الجلسة | RecitationPanel, attendance.functions.ts, daily-report |
| مقدار الحفظ | 30 سطر حفظ و30 مراجعة افتراضيًا، مقادير مستقلة وتاريخها، اتجاه legacy/ascending/descending | workload, workload-history, recitation-measure, LearningDirectionSelect |
| بداية الحفظ | main يحفظ حقلي memorization_start/review_start؛ PR302 يقترح محدد سورة وآية مستقلاً لكل منهما؛ غير معتمد بسبب الاختبار | attendance, LearningStartSelect في PR302 |
| المصحف | القرآن ونطاق الآيات، قراءة، حفظ/مراجعة شخصية، تكرار، تلاوة، تجويد، تنقل، حالات خطأ الصوت | HifzReader, MushafPage, progressSave |
| لوحات الإدارة | مؤشرات الجهات والطلاب والشيوخ والمشرفين، إحصائيات الحضور والتسميع، تخصيص البطاقات | ManagementDashboard, management, dashboard-preferences |
| الطالب | الرئيسية والورد، المصحف والتقدم، سجل شخصي، مهام اليوم، الإشعارات والإعدادات | StudentDashboard, studentDashboard, studentTodayTasks |
| ولي الأمر | متابعة سجلات حساب الطالب فقط، إنجازات وتقارير مؤكدة؛ ليست مصادقة مستقلة | FamilyDashboard, familyOverview |
| التقارير | فترة/حلقة/فرد، سجل حضور، حفظ ومراجعة، عدم التسميع المصرح، خطة قادمة، تقرير يومي وإرساله وتصحيحه | reports, missing-recitation, daily-report, ReportPreview |
| الرسائل | قوالب، مفاتيح الإرسال، إعلانات وإشعارات، رسائل خاصة، إعدادات واتساب، إيقاف رسائل الطالب وموافقته | message-templates, student-messages, private-messages, notification-center, whatsapp |
| الاستدعاءات | طلبات استدعاء الشيخ وإقراره وسجلها | summons |
| الأرشيف والفصل | أرشفة واستعادة، سياسة الفصل واستعادة الطالب | management, dismissal |
| التفضيلات | المظهر واللوحة الشخصية وتخطيط الجهة، تصميم عام لصلاحيات محددة | palette, dashboard-preferences, appearance |
| الأمان والإدارة | سجل التدقيق، الجلسات، تجميد، صحة النظام، الاسترجاع، سلة المحذوفات، تراجع العمليات | audit, account-sessions, account-freeze, system-health, recovery, trash, operation-history |
| الخصوصية والتصدير | طلب خصوصية، تصدير، نسخة أعمال للمالك (ليست نسخة D1 كاملة)، عدم كشف البيانات الخاصة | privacy, export-records, backup |
| الدعم وPWA | التذييل يعرض البريد وواتساب، التوقيع، السياسات؛ تثبيت PWA، shell عام عند انقطاع الاتصال، لا تخزين خاص | PolicyFooter, SupportContact, InstallApp, public/sw.js |
| الميزات المتوقفة | المساعد والمرحليات؛ RPCs قديمة ترفض الطلبات؛ بيانات تاريخية محفوظة وتُمنع إعادة تفعيلها | assistant.functions.ts, retired-milestones, milestones, milestone-exams, retired-history-handling.md |

## مصفوفة الدور والصلاحية
أربعة أدوار مصادقة في Role: owner/supervisor/teacher/student. المدير مشرف معين لكل جهة، والنائب مشرف بعلم deputyOwner، ولا يُعامل أي منهما كمالك. ولي الأمر حاليًا واجهة داخل حساب الطالب، وليس دور مصادقة منفصلاً. لا نضيف دورًا أو نوسع الصلاحيات في التصميم.

| المجال | المالك | المدير | المشرف | الشيخ | الطالب/متابعة ولي الأمر |
|---|---|---|---|---|---|
| الجهة | كل الجهات المصرح بها للمالك، الإنشاء والتسمية والتعيين | الجهة الحالية | الجهة المصرح بها | الجهة والحلقات المسندة/بديل | الحساب والجهة |
| لوحة الإدارة | نعم | نعم للجهة؛ بيانات الحضور مشروطة | ليست افتراضية إلا بالتعيين | لا | لوحة شخصية |
| إنشاء/تعديل المشرف والصلاحيات | فقط المالك | لا | لا | لا | لا |
| حسابات الشيخ/الطالب | نعم | accounts عند التفويض | accounts عند التفويض | لا | بيانات الحساب الخاصة وفق العقد |
| الحلقات / النقل | نعم | classes/enroll حسب التفويض | classes/enroll حسب التفويض | المسندة للعرض والعمل | لا |
| حضور وتسميع | نعم | attendance عند التفويض | attendance عند التفويض | الحلقة المسندة/البديل، اليوم فقط | السجل الشخصي للعرض |
| مقدار الحفظ والخطة | نعم | milestones key عند التفويض | milestones key عند التفويض | عرض ما يلزم للتسميع | عرض ما يخصه |
| تقارير إدارة | نعم | attendance حسب التفويض | attendance حسب التفويض | عمل الحلقة اليوم حسب mayRecord | تقارير الحساب فقط |
| إعداد واتساب/قوالب | نعم | whatsapp حسب التفويض | whatsapp حسب التفويض | قوالب وإعداد رسالة ضمن نطاقه لا إعداد المزوّد | إيقاف رسائله حسب العقد |
| نشر إشعار | نعم | attendance حسب التفويض | attendance حسب التفويض | قراءة ما يخصه | قراءة ما يخصه |
| استدعاء | نعم | summons حسب التفويض | summons حسب التفويض | قراءة وإقرار ما يخصه | لا |
| التدقيق | نعم | audit حسب التفويض والنطاق | audit حسب التفويض والنطاق | لا | لا |
| الجلسات الإدارية، تجميد، استرجاع، تصدير، صحة النظام | المالك فقط | لا | لا | لا | لا |
| المصحف والتقدم | لا كتابة لتقدم حساب آخر عبر progressSave | لا | لا | تسميع وليس progressSave | الطالب صاحب الحساب |
| المظهر | شخصي/جهات حسب العقد | شخصي/جهة حسب العقد | شخصي حسب العقد | شخصي حسب العقد | شخصي حسب العقد |

مفاتيح المشرف الفعلية: accounts, classes, enroll, attendance, milestones, audit, whatsapp, summons, deputyOwner. المفتاح القديم milestones محفوظ لمقدار الحفظ والمراجعة والخطة؛ لا يُحذف أو يعاد تفسيره باعتباره إذن امتحانات. milestoneMessages وaiDevelopment مرفوضان في permit/parsePermissions. مصفوفة وصفية لا تثبت كل حالات الوصول؛ M02 يتولى اختبار العقود والحالات السلبية وعدم التوسع.

## عناصر تحتاج حسمًا
- PR302: run 48082808525 failed, browser job 147535114595, scripts/test-learning-start-browser.mjs:31 بعد reset. actual '1', expected ''. تم رصد الدليل ولم يُصلح في M01. لا نغيّر اختبارًا لإخفاء الفشل. اختبار الأمان نجح؛ بقيت اختبارات لاحقة skipped. إصلاح مستقل تحت إذن خاص، ثم اختبارات جميع المقاسات/الاتجاهات وحفظ القيم السابقة.
- main يحتوي واجهة دعم بالبريد إلى جوار واتساب، لا واتساب وحده. نحافظ على الحالة البرمجية المعتمدة حاليًا إلى أن يبت المالك في أي اختلاف مع طلباته الأحدث.
- لا تحقق من النشر الميداني أو محتويات D1؛ هذه مراجعة git لا إثبات نشر. لا نسخ بيانات حقيقية. لا تغيير أو حذف تاريخ مرحليات/مساعد.
- بعض اختبارات main القديمة تتضمن أسماء milestone؛ لا نعد الاسم دليلاً على تشغيل ميزة. توجد حواجز fail-closed ومرجع retired-history-handling. مراجعة التغطية الدقيقة في M02.
- الأدوات الحديثة في حدود smoke/discovery؛ 40 داخل المستودع و42 في بيئة المراجعة. لا استدعاء نموذج أو تفعيل Hooks.

## الأدلة والاختبارات
main push 47896369955 success. PR303 tested prior head 9a3ddb5ee9acb663602e15e9fb62fe7ff4a505d1: 145/145 steps including setup. Prep head 99467fc32f8419890ea513f4b4d523b8e8f01082: 48130329079 tool smoke success; 48130328914 integrity success; 48130329003 discovery success; 48130328952 comprehensive in progress at inspection, security success. Do not claim new report commit tests before matching CI. 
Skills read at instruction level: mishkat-rebuild-orchestrator, mishkat-rtl-responsive-quran, mishkat-playwright-e2e; AGENTS. Used actual GitHub tree/PR/API reads and log inspections. No external skill/model invocation, deployment, edits to source or database. File inventory covers all paths, RPC index is module-level not exhaustive access proof. No start of M02. Owner approval required for next stage or separate repair of PR302.
