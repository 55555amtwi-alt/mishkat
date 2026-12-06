import {hasRetiredMilestoneText,isRetiredMessageKind} from './retired-milestones';
import {dualDate} from './message-dates';
const legacyMessageKinds=['followup','absence','late','excused','escape','exam','reminder','success','examAbsent','examFailed','dismissal','weekly','restore','general','suspension','suspensionExam','exitToday','exitChange'] as const;
export type MessageKind=typeof legacyMessageKinds[number];
export const messageKinds=legacyMessageKinds.filter(k=>!isRetiredMessageKind(k));
export const messageLabels:Record<MessageKind,string>={followup:'المتابعة اليومية',absence:'الغياب',late:'التأخر',excused:'الاستئذان والانصراف المبكر',escape:'الهروب / الخروج دون إذن',exam:'موعد اختبار المرحلية',reminder:'تذكير بالاختبار',success:'نجاح الطالب في اختبار المرحلية',examAbsent:'عدم حضور اختبار المرحلية',examFailed:'الرسوب في اختبار المرحلية',dismissal:'فصل الطالب',weekly:'التقرير الأسبوعي',restore:'إعادة الطالب',general:'رسالة عامة',suspension:'تعليق الدراسة للجميع',suspensionExam:'تعليق الدراسة مع استثناء الاختبارات',exitToday:'خروج مبكر أو استثنائي اليوم',exitChange:'تغيير موعد الخروج للأيام القادمة'};
export const privateMessageKinds=['late','escape','exam','examAbsent','success','examFailed'] as const;
export const privateExamKinds=['exam','examAbsent','success','examFailed'] as const;
export const isPrivateExamKind=(kind:string)=>privateExamKinds.some(k=>k===kind);
export const announcementKinds=['suspension','exitToday','exitChange','general'] as const;
const opening='السلام عليكم ورحمة الله وبركاته،\nالمكرم ولي أمر الطالب: {{student}}\n\n{{circle}}\n\n',closing='\n\n──────────\nمِشْكَاة | حلقات تحفيظ القرآن الكريم\nنسأل الله أن يبارك في أبنائنا ويجعلهم من أهل القرآن.\n{{sentdate}}';
export const defaults:Record<MessageKind,string>={
 followup:opening+'🌿 ثمار يوم مع القرآن\n\n{{attendance}}\n\n{{memorization}}\n\n{{review}}\n\nالورد القادم:\n\nالحفظ: {{nextmemorization}}\n\nالمراجعة: {{nextreview}}'+closing,
 weekly:opening+'🌿 حصاد الأسبوع القرآني\n{{period}}\n\n{{attendance}}\n\n{{memorization}}\n\n{{review}}\n\nالورد القادم:\n\nالحفظ: {{nextmemorization}}\n\nالمراجعة: {{nextreview}}'+closing,
 absence:opening+'📌 إشعار الغياب\n{{details}}\nنأمل متابعة انتظام ابنكم وإشعارنا في حال وجود عذر، فاستمرار الحضور يعين على إتقان كتاب الله.'+closing,
 late:opening+'🕒 إشعار التأخر\n{{details}}\nنأمل الحرص على الحضور المبكر والالتزام بوقت الحلقة، شاكرين تعاونكم.'+closing,
 excused:opening+'🕒 إشعار الاستئذان والانصراف المبكر\n\n{{details}}\n\nنأمل التأكد من وصول ابنكم بالسلامة. شكرًا لتعاونكم.'+closing,
 escape:opening+'⚠️ إشعار عاجل | الخروج دون إذن\n\n{{details}}\n\nنرجو التواصل مع إدارة الحلقة فورًا للاطمئنان على سلامة ابنكم.'+closing,
 exam:opening+'📖 تذكير باختبار المرحلية\n\nنذكّركم بأن اختبار ابنكم للمرحلية رقم {{stage}} سيكون {{date}} بإذن الله.\n\nالمقرر: {{range}}\n\nنأمل تشجيعه على الاستعداد وإتقان المراجعة.\nنسأل الله له التوفيق والسداد.'+closing,
 reminder:opening+'⏳ تذكير بموعد الاختبار\n{{details}}\nنسعد بمتابعتكم وتحفيزكم لابنكم.'+closing,
 success:opening+'🎉 تهنئة بالإنجاز\nنبارك لكم اجتياز ابنكم اختبار {{details}}.\nهنيئًا لكم هذا الإنجاز، وإلى مزيد من التميز مع كتاب الله.'+closing,
 examAbsent:opening+'📋 إشعار عدم حضور اختبار المرحلية\n\nنحيطكم علمًا بأن ابنكم لم يحضر اختبار المرحلية رقم {{stage}} بتاريخ {{date}}.\n\nنأمل التواصل مع الإدارة لترتيب موعد مناسب للاختبار.\n{{details}}'+closing,
 examFailed:opening+'🌿 نتيجة اختبار المرحلية\n\nنفيدكم بأن ابنكم لم يجتز اختبار المرحلية رقم {{stage}} بتاريخ {{date}}.\n\nنأمل تشجيعه على مراجعة المقرر والاستعداد للمحاولة القادمة. نسأل الله له التوفيق.\n{{details}}'+closing,
 dismissal:opening+'📋 إشعار إداري\nنفيدكم بقرار فصل ابنكم من الحلقة: {{details}}.\nنقدّر تعاونكم ويمكنكم التواصل مع الإدارة للاستفسار.'+closing,
 restore:opening+'🌱 إشعار العودة للحلقة\nنفيدكم بإعادة ابنكم إلى الحلقة: {{details}}.\nنسعد بعودته ونتطلع إلى انتظامه وتميزه.'+closing,
 general:opening+'📢 إشعار من إدارة مشكاة\n{{details}}'+closing,
 suspension:opening+'⚠️ تنبيه مهم | تعليق الدراسة\nتقرر تعليق الدراسة في حلقات التحفيظ {{eventday}}.\nشاكرين لكم تفهمكم وتعاونكم.'+closing,
 suspensionExam:opening+'⚠️ تنبيه مهم | تعليق الدراسة\nتقرر تعليق الدراسة في حلقات التحفيظ {{eventday}}، ويستثنى من لديه اختبار مرحلية وتم التنسيق معه مسبقًا؛ فيحضر للاختبار بالجامع وفق الموعد المتفق عليه.\nشاكرين لكم تفهمكم وتعاونكم.'+closing,
 exitToday:opening+'🕒 تنبيه | موعد خروج استثنائي\nسيكون خروج الطلاب {{eventday}} بشكل استثنائي الساعة {{exittime}}.\nنأمل ترتيب استلام الأبناء في الموعد المحدد.'+closing,
 exitChange:opening+'🕒 تنبيه | تحديث موعد الخروج\nسيكون خروج الطلاب اعتبارًا من {{eventday}} وللأيام القادمة الساعة {{exittime}}.\nنأمل مراعاة الموعد الجديد، وشكرًا لتعاونكم.'+closing
};
export const allowedFields=Object.fromEntries(legacyMessageKinds.map(k=>[k,[...new Set([...templateFields(defaults[k]),...(isPrivateExamKind(k)?['stage','date','range','details']:[])])]])) as Record<MessageKind,string[]>;
export function sentDate(){return dualDate(new Date());}
export function ensureMessageDate(body:string){const date=sentDate();return body.includes(date)?body.trim():body.trim()+'\n\nالتاريخ: '+date;}
export function renderMessage(template:string,values:Record<string,string>){return ensureMessageDate(template.replace(/\{\{([a-z]+)\}\}/g,(_,k:string)=>k==='sentdate'?sentDate():values[k]??'غير مسجل').replace(/\n{3,}/g,'\n\n').trim());}
export const fieldLabels:Record<string,string>={student:'اسم الطالب',circle:'اسم الحلقة',period:'الفترة / التاريخ',attendance:'بيانات الحضور',memorization:'قسم الحفظ (يظهر حسب الحالة)',review:'قسم المراجعة (يظهر حسب الحالة)',nextmemorization:'الحفظ القادم',nextreview:'المراجعة القادمة',stage:'رقم المرحلية',date:'تاريخ الاختبار',range:'مقرر الاختبار',details:'تفاصيل الإشعار',eventday:'يوم التنبيه وتاريخه',exittime:'ساعة الخروج',sentdate:'تاريخ تجهيز الرسالة'};
export function templateFields(body:string){return [...body.matchAll(/\{\{([a-z]+)\}\}/g)].map(m=>m[1]);}
export function validTemplate(kind:MessageKind,body:string){const found=templateFields(body),expected=allowedFields[kind];return (isRetiredMessageKind(kind)||!hasRetiredMilestoneText(body))&&found.includes('student')&&found.every(v=>expected.includes(v))&&!/[{}]/.test(body.replace(/\{\{[a-z]+\}\}/g,''));}
export function splitTemplate(body:string){return body.split(/(\{\{[a-z]+\}\})/);}

// Remove legacy decoration and contact footer, preserving other customized wording.
export function cleanMessage(body:string){return body.replace(/\*/g,'').split('\n').filter(l=>!/^\s*(?:للتواصل\s*:|لإيقاف الإشعارات|https?:\/\/)/.test(l)).join('\n').replace(/\n{3,}/g,'\n\n').trim();}
export function withCircleVariable(kind:MessageKind,body:string){const next=cleanMessage(body);return validTemplate(kind,next)?next:defaults[kind];}
export function includeCircle(body:string,_circle:string|null|undefined){return ensureMessageDate(cleanMessage(body));}
