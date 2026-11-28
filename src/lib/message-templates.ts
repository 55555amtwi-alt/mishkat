export const messageKinds=['followup','absence','late','excused','exam','reminder','success','dismissal','weekly','restore','general','suspension','suspensionExam','exitToday','exitChange'] as const;
export type MessageKind=typeof messageKinds[number];
export const messageLabels:Record<MessageKind,string>={followup:'المتابعة اليومية',absence:'الغياب',late:'التأخر',excused:'الاستئذان',exam:'موعد اختبار المرحلية',reminder:'تذكير بالاختبار',success:'اجتياز المرحلية',dismissal:'فصل الطالب',weekly:'التقرير الأسبوعي',restore:'إعادة الطالب',general:'رسالة عامة',suspension:'تعليق الدراسة للجميع',suspensionExam:'تعليق الدراسة مع استثناء الاختبارات',exitToday:'خروج مبكر أو استثنائي اليوم',exitChange:'تغيير موعد الخروج للأيام القادمة'};
export const announcementKinds=['suspension','suspensionExam','exitToday','exitChange','general'] as const;
const opening='السلام عليكم ورحمة الله وبركاته،\nالمكرم ولي أمر الطالب: *{{student}}*\nالحلقة: *{{circle}}*\n',closing='\n──────────\n*مِشْكَاة | حلقات تحفيظ القرآن الكريم*\nنسأل الله أن يبارك في أبنائنا ويجعلهم من أهل القرآن.\nللتواصل: https://wa.me/966500980496\nhttps://mishkat.55555amtwi.workers.dev/\nلإيقاف الإشعارات، تواصل مع الإدارة.\n{{sentdate}}';
export const defaults:Record<MessageKind,string>={
 followup:opening+'🌿 *ثمار يوم مع القرآن*\n{{period}}\n{{attendance}}\n{{memorization}}\n{{review}}\n{{nextmemorization}}\n{{nextreview}}'+closing,
 weekly:opening+'🌿 *حصاد الأسبوع القرآني*\n{{period}}\n{{attendance}}\n{{memorization}}\n{{review}}\n{{nextmemorization}}\n{{nextreview}}'+closing,
 absence:opening+'📌 *إشعار الغياب*\n{{details}}\nنأمل متابعة انتظام ابنكم وإشعارنا في حال وجود عذر، فاستمرار الحضور يعين على إتقان كتاب الله.'+closing,
 late:opening+'🕒 *إشعار التأخر*\n{{details}}\nنأمل الحرص على الحضور المبكر والالتزام بوقت الحلقة، شاكرين تعاونكم.'+closing,
 excused:opening+'📋 *إشعار الاستئذان*\n{{details}}\nشكرًا لتعاونكم وحرصكم.'+closing,
 exam:opening+'📖 *موعد اختبار المرحلية*\nيسعدنا إشعاركم بأن ابنكم لديه اختبار المرحلية رقم {{stage}} يوم {{date}} بإذن الله.\nالمقرر: {{range}}\nنأمل تشجيعه على الاستعداد وإتقان المراجعة.'+closing,
 reminder:opening+'⏳ *تذكير بموعد الاختبار*\n{{details}}\nنسعد بمتابعتكم وتحفيزكم لابنكم.'+closing,
 success:opening+'🎉 *تهنئة بالإنجاز*\nنبارك لكم اجتياز ابنكم اختبار المرحلية: {{details}}.\nهنيئًا لكم هذا الإنجاز، وإلى مزيد من التميز مع كتاب الله.'+closing,
 dismissal:opening+'📋 *إشعار إداري*\nنفيدكم بقرار فصل ابنكم من الحلقة: {{details}}.\nنقدّر تعاونكم ويمكنكم التواصل مع الإدارة للاستفسار.'+closing,
 restore:opening+'🌱 *إشعار العودة للحلقة*\nنفيدكم بإعادة ابنكم إلى الحلقة: {{details}}.\nنسعد بعودته ونتطلع إلى انتظامه وتميزه.'+closing,
 general:opening+'📢 *إشعار من إدارة مشكاة*\n{{details}}'+closing,
 suspension:opening+'⚠️ *تنبيه مهم | تعليق الدراسة*\nتقرر تعليق الدراسة في حلقات التحفيظ {{eventday}}.\nشاكرين لكم تفهمكم وتعاونكم.'+closing,
 suspensionExam:opening+'⚠️ *تنبيه مهم | تعليق الدراسة*\nتقرر تعليق الدراسة في حلقات التحفيظ {{eventday}}، ويستثنى من لديه اختبار مرحلية وتم التنسيق معه مسبقًا؛ فيحضر للاختبار بالجامع وفق الموعد المتفق عليه.\nشاكرين لكم تفهمكم وتعاونكم.'+closing,
 exitToday:opening+'🕒 *تنبيه | موعد خروج استثنائي*\nسيكون خروج الطلاب {{eventday}} بشكل استثنائي الساعة *{{exittime}}*.\nنأمل ترتيب استلام الأبناء في الموعد المحدد.'+closing,
 exitChange:opening+'🕒 *تنبيه | تحديث موعد الخروج*\nسيكون خروج الطلاب اعتبارًا من {{eventday}} وللأيام القادمة الساعة *{{exittime}}*.\nنأمل مراعاة الموعد الجديد، وشكرًا لتعاونكم.'+closing
};
export const allowedFields=Object.fromEntries(messageKinds.map(k=>[k,templateFields(defaults[k])])) as Record<MessageKind,string[]>;
export function sentDate(){return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())+' هـ';}
export function renderMessage(template:string,values:Record<string,string>){return template.replace(/\{\{([a-z]+)\}\}/g,(_,k:string)=>k==='sentdate'?sentDate():values[k]??'غير مسجل').split('\n').filter(l=>l.trim()).join('\n');}
export const fieldLabels:Record<string,string>={student:'اسم الطالب',circle:'اسم الحلقة',period:'الفترة / التاريخ',attendance:'بيانات الحضور',memorization:'قسم الحفظ (يظهر حسب الحالة)',review:'قسم المراجعة (يظهر حسب الحالة)',nextmemorization:'الحفظ القادم',nextreview:'المراجعة القادمة',stage:'رقم المرحلية',date:'تاريخ الاختبار',range:'مقرر الاختبار',details:'تفاصيل الإشعار',eventday:'يوم التنبيه وتاريخه',exittime:'ساعة الخروج',sentdate:'تاريخ تجهيز الرسالة'};
export function templateFields(body:string){return [...body.matchAll(/\{\{([a-z]+)\}\}/g)].map(m=>m[1]);}
export function validTemplate(kind:MessageKind,body:string){const found=templateFields(body),expected=allowedFields[kind];return found.length===expected.length&&found.every((v,i)=>v===expected[i])&&!/[{}]/.test(body.replace(/\{\{[a-z]+\}\}/g,''));}
export function splitTemplate(body:string){return body.split(/(\{\{[a-z]+\}\})/);}

// Preserve previously edited wording when adding the new required circle variable.
export function withCircleVariable(kind:MessageKind,body:string){if(validTemplate(kind,body))return body;if(!templateFields(body).includes('circle')&&templateFields(body).includes('student')){const next=body.replace(/\{\{student\}\}(\*?)/,'{{student}}$1\nالحلقة: *{{circle}}*');if(validTemplate(kind,next))return next;}return defaults[kind];}
export function includeCircle(body:string,circle:string|null|undefined){const label=circle||'غير معيّن بحلقة';return body.includes('الحلقة: *'+label+'*')?body:'الحلقة: *'+label+'*\n'+body;}
