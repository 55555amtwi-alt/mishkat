# M06 — مكتبة المكونات المشتركة المستقلة
المالك اعتمد M05 وسمح بـ M06 فقط؛ parent d77c03f240de099c97a6bcfcdab89301e50c5e44. جميع الملفات الجديدة في docs/mishkat-reborn وworkflow مقيد. لا استبدال src أو public أو package أو server أو D1 أو نشر أو دمج أو بدء M07.
## المنهج
قراءة AGENTS وM05 وUi.tsx وSectionDrawer وOperationToasts وNoticeList وConnectivityNotice وappearance وui-motion ومصدر UI Moments interaction.css الحالي (blob cd04af6dd5ff5527258a92628d71d5c82b05f344) ومصدر توثيق الترخيص الموجود. أخذ مبدأ press/return/focus فقط، لا استيراد demo أو نسخ CSS كامل. 11 مهارة محلية شاد سي إن/راديكس/React Bits/GSAP/UI Moments/axe/Playwright/RTL/component-discovery/orchestrator/Storybook، وgsap-core/performance. تطبيق مبادئها لا تثبيت تلك المكتبات. اختيار DOM primitives الأصلية المستقلة لإثبات السلوك قبل React adapters في مرحلة مأذون بها؛ لا تغيير معماري للتطبيق. لا Storybook أو Radix أو React Bits أو Tailwind مثبتة. GSAP 3.15.1 الفعلي في runner فقط، انتقالات CSS البسيطة 120ms؛ GSAP سياق قابل للإلغاء مع reduced-motion. لا استيراد خارجي أثناء العرض.
## المكونات (14)
| Primitive | العقد |
|---|---|
| Button | primary/secondary/danger/disabled، busy من الحالة، لا تكرار |
| Field | label/hint/error/aria-invalid، لا إرسال قيم |
| SelectField | اختيار أصلي مع label |
| Card | عنوان وتسلسل واضح |
| Disclosure | details/summary طبيعي |
| ConfirmDialog | dialog native، إلغاء افتراضي، Escape، focus return، لا حذف |
| Notice | status/alert ومعنى نصي |
| DataTable | caption/headers/empty، overflow محلي عند الحاجة |
| Metric | عرض قيمة معطاة دون إعادة حساب |
| Progress | progress أصلي مع تسمية |
| StatePanel | idle/pending/success/error/empty/disabled contract |
| Tabs | RTL roving tabindex، ArrowLeft/Right وHome/End |
| Switch | checkbox role=switch وحالة محلية |
| EmptyState | رسالة صريحة دون استنتاج حذف |
حالات empty/disabled معروضة عبر EmptyState والأزرار المعطلة؛ StatePanel يدعمها في العقد ولا يدعي أنها حالات خادم. النجاح في المثال بعد نتيجة اصطناعية صريحة، لا بمجرد الضغط. الحفظ أولًا، لا نص قرآني مولد. لا استيراد auth/RPC؛ الرصد والتفويض واحتساب المقاييس من التطبيق لاحقًا دون تغيير. لا مساعد أو مرحليات.
## الألوان
p11 يستخدم قيم M05 المعتمدة حرفيًا. الـ35 الباقية تحتفظ bg/panel من المصدر وتعرض قيمًا وظيفية مشتقة في المعمل فقط؛ إن لم يجتز اللون التباين نختار لونًا صالحًا من قائمة محددة. لا تغيير palettes.css أو إعدادات المستخدم ولا اعتماد تغيير ألوان أي لوحة تشغيلية. 15 زوجًا لكل مظهر ولكل لوحة = 1080 فحصًا حسابيًا أوليًا، ليس كل ألوان التطبيق. RTL، خط Tajawal الأصلي، 44px هدف تحكم، focus 3px، 6 مقاسات.
## الاختبارات
M06 workflow: guard الأصلي + M05 static + M06 static؛ 432 تركيبة (36×2×6) و12 تسلسلًا تفاعليًا p11 و12 فحص axe (WCAG tags 2.0/2.1 A/AA) و24 لقطة مستهدفة. الأداة على localhost 127.0.0.1 مع allowlist ملفات وGET فقط، CSP، لا تخزين، لا طلبات خارجية. فحص loading/retry/duplicate/focus/Escape/tabs/switch/filter/reduced motion/GSAP. ملفات الأدلة تنتج من CI؛ لا ادعاء نجاح قبل السجل. فحوصات axe ليست شهادة WCAG 2.2؛ الحالات غير الحاسمة في JSON. لا اختبار أجهزة مادية أو Safari/Firefox أو PWA مثبت أو مستخدمين فعليين، ولا إثبات صلاحيات إنتاج من نموذج منفصل. النموذج ليس React production library بعد؛ لا ربط أو استبدال دون إذن. كل الميزات والعقود محفوظة ببصمات M03. M07 مغلقة.
## التشغيل المحلي
بعد تثبيت الأدوات المثبتة الإصدارات في مجلد مؤقت كما في workflow، اضبط M06_TOOLS إلى node_modules المؤقت وM06_ARTIFACT_DIR ثم شغّل node docs/mishkat-reborn/test-m06-components.mjs. الخادم يبدأ ويغلق أثناء الاختبار فقط. لا نشر أو خادم دائم. 

## تصحيح مثبت في CI
48164669121: نجحت فحوصات التباين والحماية، لكن CSP script-src 'self' منع حقن axe كسكربت inline. الحل: خدمة ملف axe-core المثبت محليًا من مسار GET محدد على نفس origin، ثم التحقق من توفر axe.run. لا bypassCSP ولا unsafe-inline للسكربتات ولا تخفيف assert. إعادة الاختبارات على الرأس الجديد.

## تصحيح الجولة الثانية
48164992975: تجاوز CSP وبدأت جولات المتصفح، ورفع 13 ملفًا جزئيًا. أخفق شرط aria-invalid للحقل الفارغ بعد جولات سابقة (false بدل true). معالجة احتمال تسابق حدث close وإعادة التركيز مع الجولة التالية: لا سرقة للتركيز بعد الانتقال إلى عنصر آخر؛ علامة settled وانتظار الإغلاق واستعادة التركيز في الاختبار؛ إبقاء الضغط الفعلي وجميع assertions؛ إضافة تشخيص العرض والمظهر والحالة وسجل اجتياز التركيبات. السبب الزمني مرجح وليس مؤكدًا إلى أن تنجح إعادة الاختبار. لا تغيير في التطبيق.
