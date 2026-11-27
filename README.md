# مشكاة | منصة تحفيظ القرآن الكريم
مشروع مستقل باستخدام React وTanStack Start وCloudflare Workers وD1.
## التشغيل
1. npm install
2. أنشئ قاعدة D1 باسم mishkat-db وأضف معرفها الحقيقي إلى wrangler.jsonc ضمن d1_databases وباسم الربط DB.
3. طبّق ملفات migrations بالترتيب عبر npm run db:migrate.
4. اضبط MISHKAT_OWNER_CODE في Secrets داخل إعدادات Worker، بكلمة مرور جديدة قوية، وليس في المستودع.
5. npm run typecheck ثم npm run build ثم npm run deploy.
للربط من GitHub: جذر المشروع /، أمر البناء npm run build، أمر النشر `npx wrangler d1 migrations apply DB --remote && npx wrangler deploy`. يجب أن يملك رمز البناء صلاحية D1 Edit عند تنفيذ التهيئة. لا تطبق ملفات SQL يدويًا بالتوازي مع migrations.
النص القرآني محفوظ محليًا في data/quran-part-*.b64، ويستخرج تلقائيًا عند البناء. صور الصفحات والتلاوة تعتمد على مصادر خارجية كما في النسخة السابقة.
هذه نسخة برمجية من النظام الحالي، لا تتضمن سجلات المستخدمين الحقيقية أو أسرارهم. يجب اختبار جميع الرتب والوظائف قبل نقل بيانات الطلاب. ربط واتساب واحتساب الخطط آليًا غير مكتملين. يجب تقوية رموز حسابات الطلاب قبل التشغيل الفعلي.
