# M02 — مراجعة عقود البيانات والأمان | MISHKAT REBORN 2.0
تاريخ الفحص: 2026-12-08. تقرير قراءة ومقارنة واختبار قبول ثابت على شجرتي Git، مع مراجعة سجلات CI الفعلية للإصدارين. لا تعديل لكود التطبيق، لا اتصال ببيانات الإنتاج، لا نشر أو دمج، لا بدء M03.

## 1. خط الأساس والتوافق
main: abf290d4a64541cf8bd539d28737d4eaf9f2d102 (اعتمده المالك مرجعًا). PR302: 9b53b9e1faaf4d3e12c218c9dd152c60a3c0b07a (draft, not merged). PR303: 43d9c28aae42d046e81c0a1a5e5a2e730c9248e6 قبل إضافة هذا التقرير (draft, based on older preview). لا يُعتبر PR303 أساس التطبيق. PR302 غيّر 13 ملفًا فقط. في attendance.functions.ts أضيف سطر استيراد parseLearningStart وسطر رفض قيم البداية غير الصحيحة عند إنشاء الطالب؛ عند حذف السطرين من النص المرشح يطابق ملف main حرفيًا. لا تغيير في editPerson/saveRecitation ولا صلاحيات actor/permit. package dependencies/devDependencies/engines مطابقة؛ تغيير scripts للاختبار. مقارنة بصمات 105 ملفات محمية (تشمل 27 migration، بيانات القرآن، public، غالبية server contracts) = 105/105، صفر اختلاف. القائمة الدقيقة في M02-contract-inventory.json. الفحص ليس مقارنة محتوى D1.

## 2. عقود المصادقة والنطاق
- Role: owner/supervisor/teacher/student. المدير مشرف معين في mishkat_director، وليس دورًا مطلقًا؛ نائب المالك علم تفويض. ولي الأمر واجهة حساب الطالب. actor() يستخرج الشخص من الجلسة المقبولة ويطابق id/username في الجهة، ويرفض الأدوار غير المعروفة. permit لا يمنح صلاحية مفوضة إلا لمشرف بتفويض JSON صالح أو مالك، ويستثني مفاتيح الميزات المتقاعدة.
- rawAccount: hash الجلسة، expiry، MFA marker/tag عند الإعداد، منع المجمد، ثم policy acceptance في account(). PBKDF2 SHA-256 100000 iterations مع salt. Secure HttpOnly SameSite Strict. حجز الدخول ذري 8/15 دقيقة؛ التمديد بالنشاط وفق العقد. لا تغيير لرموز الدخول الحالية. أرقام الهاتف الأولية خطر معروف يحتاج خطة منفصلة.
- requestedScope يرفض النطاق غير الصالح أو تعارض header/query/referrer أو إشارات cross/same-site غير المصرح بها لـRPC؛ requestComplex يثبت وجود الجهة؛ AsyncLocalStorage يمرر نطاق الطلب؛ scopeSql يعيد كتابة أسماء الجداول المسموحة فقط. العضوية والجلسة والصلاحية لا تستنتج من مجرد معرفة اسم الجهة. globalDatabase للعمليات العامة المحددة، ومنها دليل الجهات وتفضيلات scope_id؛ يجب الحفاظ على المفاتيح المركبة.
- mayRecord: المالك أو المشرف المفوض attendance؛ الشيخ حلقته أو البديل المعتمد في يومه فقط. saveRecitation يتحقق من الطالب والحلقة والحساب النشط وحدود الآيات ثم يحسب السطور/الأوجه في الخادم ويجمع السجل والتقييم والتدقيق. familyOverview يقيد جميع سجلاته بـ actor.id. progressSave يقبل الطالب نفسه ويربط username من الجلسة؛ لا ID طالب من العميل.
- PR302 createPerson: صلاحية accounts للمشرف في حساب الطالب/الشيخ، المالك فقط للمشرفين، enroll لإسناد الحلقة، milestones القديم لمقدار غير افتراضي. valid canonical surah/ayah لكل من الحفظ والمراجعة قبل batch؛ الأعمدة الحالية والنص القديم والتعديل محفوظة. لا نقل أو إعادة كتابة تاريخية.
- الرسائل: موافقة الولي وعدم الإيقاف ونطاق المستلم والتقرير، ومراجعة الحالة قبل الإرسال API؛ تشفير إعداد المزوّد AES-GCM؛ حالات accepted/rejected/unknown منفصلة، لا تشغيل إرسال حي. لا إعادة مرحليات أو مساعد؛ fail-closed للـRPC القديمة ومفتاح milestones يبقى للمقدار والخطة.

## 3. جرد قواعد البيانات والقيود الواجب حفظها
تم الاطلاع على 27 ملف ترحيل، وأيضًا تعريفات runtime في security.server.ts وcomplex-schema.ts وpalette-store.server.ts. توجد 57 أسماء جداول في مصفوفة CREATE TABLE scoped schema؛ لا يعني ذلك عدد جداول D1 الفعلية. بعض جداول التهيئة تُنشأ وقت التشغيل، لذا لا تكفي ملفات migration لوحدها. لا تشغيل ensureSecurity على الإنتاج في هذه المراجعة.
| مجموعة | مفاتيح/عقود لا تُغير |
|---|---|
| المصادقة | roster id/username UNIQUE؛ sessions id؛ expires؛ attempts، MFA marker، freezes |
| الحلقات والحضور | classes id؛ attendance (circle_id,student_id,day)، attendance_days (circle_id,day)، حالة حضور معتمدة؛ substitutes (circle_id,teacher_id) |
| القرآن الشخصي | progress (username,surah,ayah)، state memorized/review/none (none يحذف العلامة فقط)، changed |
| التسميع | recitations وrecitation_assessment (circle_id,student_id,day,kind)، نطاق آية كامل أو null، نوع حفظ/مراجعة، تقييم وقياس خادمي |
| الطالب والخطة | student_details student_id، الحقول القديمة memorization_start/review_start، learning_directions student_id، workload/review_workload/history، next_plans student_id |
| الإدارة | director جهة، سجل العمليات والأجزاء، audit، archive، trash، restoration دون إحياء جلسات |
| التقارير | delivery (circle_id,student_id,day)، history token، API attempts token، status موثق، منع التكرار |
| الخصوصية | guardian_consent_log، policy_acceptance، privacy_requests، contacts، message_pause؛ لا بيانات حقيقية في CI |
| العامة | complex_directory؛ palette/layout حسب scope_id؛ personal palette (scope_id,person_id) |
| المتقاعد | جداول الامتحانات والمرحليات والمساعد تاريخية فقط؛ لا إتلاف أو استعادة للوظيفة |

## 4. حماية نص القرآن
بصمات data/quran-part-01/02/03.b64 وsrc/surahs.json وquran-layout.json وquran-pages.json مطابقة في main وPR302؛ recitation-measure.ts مطابق. CI أكد 114 سورة و6236 آية، 604 حدود صفحات والسطور، اتجاه ascending/descending/legacy. لا يُستبدل النص أو ترقيمه أو تقسيم الصفحات. لا يُفسر نجاح الفحص على أنه مراجعة مستقلة لجميع مصادر النص القرآني. 

## 5. أدلة القبول
- main push 47896369955: verify 101/101, security 10/10.
- PR302 48137577279: verify 102/102, security 10/10. مجموع الإصدارين 223/223 خطوة بما فيها الإعداد والتنظيف، وليست 223 حالة اختبار مستقلة. راجعت job logs 147730121349 و147730122222.
- نتائج السجل: Complex schema, routing, account, session and report isolation; M103 strict permissions/session identity/roles/cross-complex circle; conflicting origin guards + atomic scoped privacy cap; M102 atomic login reservation/expiry/isolation/stale-clear + owner session transfer MFA guards; exact recitation pages/lines; canonical round-trip 6236; actual create handler synthetic writes rejects invalid/unauthorized before writes; legacy edit preserved; line workload rollback; recovery, trash and operation journal; M108 synthetic encrypted backup/SQLite restore; 16 sensitive HTTP path checks; built Worker headers; PWA network-only shell; historical scan 0 high-confidence matches; npm audit --omit=dev --audit-level=high reports 0 vulnerabilities. CI scoped synthetic tests only.
- new M02 static acceptance: actual GitHub tree fetch for exact commits, full protected blob compare 105/105, exact two-line server diff verified, dependency/devDependency/engine equality verified. This check was executed in the review tool, not a new application build. No app changes in report.
- PR303 four runs at review parent all success: 48131406572 / 48131406972 / 48131406732 / 48131406694. New report commit CI if created must be separately tracked; no implication of changed application baseline.
- Skills read: Mishkat orchestrator, RTL Quran, Vitest workflow (actual tests use existing project Node/Chromium tooling, not claimed Vitest executable). Read five main security documents and SECURITY-ACCEPTANCE.md.

## 6. قيود ومخاطر واجبة الإغلاق قبل الإصدار
| أولوية | المتبقي | إجراء القبول المطلوب |
|---|---|---|
| حرجة للإطلاق | نسخة D1 مشفرة فعلية واستعادة معزولة | إثبات مزود بإذن مستقل، لا بيانات في Git؛ لا اختبار استعادة إنتاج |
| عالية | مصفوفة رفض كل RPC/object/role/complex، بما في ذلك التزامن | اختبار سلبي إيجابي شامل على بيانات اصطناعية؛ لا اعتبار CI الحالي اختبار اختراق |
| عالية | تفعيل MFA للمالك والاسترداد، مخزون الأسرار والتدوير | مراجعة مزود دون كشف الأسرار؛ لا فرض تغييرات قبل إذن |
| عالية | كلمات المرور الهاتفية، مدة الجلسة، منع إساءة الاستخدام الموزع | خطة انتقال تحافظ على الحسابات، قرار مالك؛ لا تغيير الآن |
| عالية | CSP script policy الصارمة report-only | nonce migration واختبارات مستقلة قبل enforce؛ baseline headers مطبقة برمجيًا |
| عالية | الخصوصية وموافقة الولي والاحتفاظ وضوابط المعالجة | موافقة الجهة والمراجعة النظامية؛ ليس شهادة امتثال |
| متوسطة | تطابق النشر الفعلي وPWA والأجهزة والرسائل | تحقق Cloudflare وإصدار البناء وأجهزة حقيقية وقناة اختبار بعد إذن |
| متوسطة | فصل preview القديم وملفات المهارات | M03 فقط بعد إذن؛ لا دمج preview إلى main، لا نقل تطبيقه القديم |

قرار M02: توافق PR302 مع main مثبت ضمن مراجعة المصدر والاختبارات المتاحة. لا مبرر لتعديل البيانات أو الصلاحيات في هذه المرحلة؛ لا ثغرة جديدة مثبتة تتطلب تغييرًا ضمن نطاق الفحص، وليس إعلان خلو النظام من الثغرات. يبقى PR302 غير مدمج. لا اعتماد أمني للإنتاج قبل إغلاق البوابات أعلاه. توقف عند إذن المالك.
