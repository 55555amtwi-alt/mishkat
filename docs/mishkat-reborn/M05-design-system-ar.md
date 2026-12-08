# M05 — مقترح الهوية ونظام التصميم | لا تطبيق تشغيلي
2026-12-08 — M04 approved by owner; M05 only. Parent c39ad30b0d6d5872ca48a95e73ca867238859235. لا دمج أو نشر أو تعديل src/public/D1/package أو تفضيلات أو شعار أو خطوط أو قواعد أو صلاحيات. M06 مغلقة.
## تصحيح قراءة خط الأساس
M04 قرأ ثوابت fallback في mishkat.css؛ المظهر الفعلي يعتمد src/lib/appearance.ts وpalettes.ts وpalettes.css. p11 السكري والأخضر البترولي هو الافتراضي الفعلي، light هو المظهر الافتراضي. يوجد 36 palette (p1–p36)، محفوظة كلها حرفيًا. p2 أخضر/ذهبي خيار قائم وليس الافتراضي. لا نغيّر الاختيار أو ترتيب اللوحات أو هوية أي جهة. النموذج A عينة ألوان p11 من المصدر وليس screenshot أو نسخة للواجهة الحالية؛ B اقتراح محلي على نفس الأصل. لا اعتماد قبل قرار المالك.
## اتجاه الفن
A: عينة p11 الحالية مع هندسة مبسطة للمقارنة. B: الوقار والتركيز، مساحات متدرجة، أسطح بسيطة، حدود وظيفية واضحة، لون بترولي للإجراء وذهبي محدود للهوية. يجمع الاتجاهات M04: لوحة عمل للشيخ والمشرف، مؤشر تنفيذي للمالك والمدير، قراءة هادئة للطالب وولي الأمر، دخول واضح للزائر. الحفاظ على شعار وصورة الدخول الفعليين وخط Tajawal المحلي بأوزان 400/500/700. لا تغيير النص القرآني ولا توليد آيات؛ النموذج لا يعرض آيات ولا يستبدل عارض المصحف. اقتراح استخدام CSS الحالي وsemantic tokens، لا Tailwind أو تبعيات جديدة في التطبيق.
## المقاييس
Typography: 0.875/1/1.125/1.5/2rem، line-height 1.65، عناوين 1.35–1.4، لا letter-spacing سالب للعربية. Spacing 4/8/12/16/24/32/48/64 CSS px. Radius 6/10/16. Controls 44 CSS px هدف تصميم؛ WCAG 2.2 AA الحد 24 CSS px مع استثناءات. Focus 3px واضح مع offset 3px. لون وظيفي + نص أو أيقونة. شاشات 320/360/390/768/1024/1440؛ عمود واحد على الهاتف وعمودان عند الاتساع، عرض أقصى 1280 للنموذج فقط. أرقام مختلطة bdi/dir=ltr عند الحاجة. لا اقتراح لتغيير اتجاه الحفظ أو المراجعة. التقارير تحفظ المقامات والتعريفات. حفظ الطالب لا يساوي تسميع الشيخ، لا توسيع صلاحيات المدير/المشرف أو ولي الأمر.
## ألوان B (مقترح، لا تغيير لأي palette قائمة)
| الرمز | النهاري | الليلي |
|---|---|---|
| bg | #F5F0E6 | #142828 |
| panel | #FFFDF7 | #294747 |
| ink | #172E2D | #F5FFFA |
| muted | #465D59 | #D0E2DD |
| primary | #165557 | #B5E9E0 |
| onPrimary | #FFFDF7 | #142828 |
| border | #597B75 | #85A9A5 |
| focus | #165557 | #B5E9E0 |
| gold | #80591F | #E5C58B |
| success | #17633D | #9CE6B5 |
| error | #A52828 | #FFC0BA |
| warning | #80591F | #F3D18C |
| info | #245A83 | #B8DFFF |
حساب WCAG للألوان الصلبة: 28 زوجًا؛ نص عادي 4.5:1، حدود/تركيز وظيفي 3:1. النتيجة الحسابية قبل commit: 28/28. لا تعني مطابقة كاملة أو اختبار كل ألوان اللوحات الـ36. 
- light ink/bg: 12.62:1 (minimum 4.5:1)
- light ink/panel: 14.09:1 (minimum 4.5:1)
- light muted/panel: 6.95:1 (minimum 4.5:1)
- light primary/panel: 8.35:1 (minimum 4.5:1)
- light onPrimary/primary: 8.35:1 (minimum 4.5:1)
- light gold/panel: 6.13:1 (minimum 4.5:1)
- light success/panel: 7.15:1 (minimum 4.5:1)
- light error/panel: 7.04:1 (minimum 4.5:1)
- light warning/panel: 6.13:1 (minimum 4.5:1)
- light info/panel: 7.21:1 (minimum 4.5:1)
- light border/panel: 4.57:1 (minimum 3:1)
- light border/bg: 4.1:1 (minimum 3:1)
- light focus/panel: 8.35:1 (minimum 3:1)
- light focus/bg: 7.48:1 (minimum 3:1)
- dark ink/bg: 15.08:1 (minimum 4.5:1)
- dark ink/panel: 9.86:1 (minimum 4.5:1)
- dark muted/panel: 7.48:1 (minimum 4.5:1)
- dark primary/panel: 7.52:1 (minimum 4.5:1)
- dark onPrimary/primary: 11.51:1 (minimum 4.5:1)
- dark gold/panel: 6.08:1 (minimum 4.5:1)
- dark success/panel: 6.9:1 (minimum 4.5:1)
- dark error/panel: 6.47:1 (minimum 4.5:1)
- dark warning/panel: 6.86:1 (minimum 4.5:1)
- dark info/panel: 7.21:1 (minimum 4.5:1)
- dark border/panel: 3.94:1 (minimum 3:1)
- dark border/bg: 6.02:1 (minimum 3:1)
- dark focus/panel: 7.52:1 (minimum 3:1)
- dark focus/bg: 11.51:1 (minimum 3:1)
## المكونات والحركة
أزرار primary/secondary/disabled، حقل اختيار أصلي، سطوح، عناصر قائمة ومؤشرات، أيقونات متسقة مع UiIcon الحالي (24px, 1.8 stroke)، حالات idle/pending/success/error/empty/disabled. النموذج يمنع إجراء demo في pending/disabled، لا نجاح تشغيلي، لا اتصال أو كتابة. نموذج مؤشرات وهمية فقط. المكونات الحقيقية والتحقق من API وARIA/قارئ الشاشة لاحقًا. CSS press 120ms / feedback 180ms (مواصفة) / reveal 240ms؛ reduced 0. GSAP 3.15.1 الحالي للتسلسل المركب عند إذن M16؛ لا محرك جديد أو حركة على النص القرآني أو delay للحفظ. UI Moments: مرجع interaction.css الموثق مسبقًا في docs/ui-moments-adaptation.md؛ أفكار فقط، لا نسخ demo أو استيراد خارجي. [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) و[WCAG 2.2](https://www.w3.org/TR/WCAG22/) و[Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast) و[Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) تمت مراجعة وثائقها العامة.
## المهارات
قراءة AGENTS وM04 و10 إرشادات محلية: frontend-design, taste-skill, minimalist-ui, tailwind-design-tokens (المبادئ فقط بلا Tailwind), RTL Quran, impeccable, UI Moments, GSAP motion, designlang, axe accessibility. ومراجعة taste v1 وminimalist-ui الأصليتين (opt-in؛ استرشاد نصي لا تنفيذ نموذج/CLI). لا تفعيل hook أو تحليل مواقع خاصة؛ أولوية شروط المستخدم عند اختلاف تعليمات المهارات. لا ادعاء تشغيل Designlang/Impeccable/Taste على النموذج؛ smoke/discovery منفصلة. Playwright مثبت فقط في runner مستقل بإصدار 1.56.1 المعتمد في verify.yml.
## النماذج والاختبارات
M05-preview.html يعمل من checkout محلي (الأصول النسبية من public، بدون تبعيات أو شبكة). نموذج A وB، سبعة أدوار، وضعان، ستة عروض؛ كل التركيبات 168 تستهدفها اختبارات Chromium. لقطات كاملة عند 390 و1440 لكل نموذج ودور ومظهر (56) في artifact خاص للاختبار، لا نشر موقع. اختبار تحميل الشعار والخط وصورة الدخول، حدود العرض و44px، الألوان المحسوبة للنموذج B، الحالات الست، التركيز بلوحة المفاتيح وتقليل الحركة، منع اتصال HTTP. لا ادعاء النتائج قبل CI. الفحص الحسابي يثبت source palette IDs وبصمات assets وملفات المصدر والمقارنة بين JSON وHTML. لا بيانات حقيقية ولا طلبات RPC أو تخزين محلي. لا اختبار Safari/Android/iOS/PWA ميداني أو axe كامل أو WCAG كامل أو اختبار مستخدم. لا تنفيذ M06. 
## قرار المالك
اختيار A أو B أو طلب تعديل، مع حفظ الـ36 لوحة والهوية الحالية والـPR302 مستقلًا، ثم M06 فقط بإذن جديد. لا تُستبدل أو تُربط المواصفات بالتطبيق تلقائيًا. النجاح البرمجي ليس موافقة تصميم.
