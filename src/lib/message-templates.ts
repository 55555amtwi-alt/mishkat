export const messageKinds=['followup','absence','late','excused','exam','reminder','success','dismissal','weekly','restore','general'] as const;
export type MessageKind=typeof messageKinds[number];
export const messageLabels:Record<MessageKind,string>={followup:'المتابعة اليومية',absence:'الغياب',late:'التأخر',excused:'الاستئذان',exam:'موعد اختبار المرحلية',reminder:'تذكير بالاختبار',success:'اجتياز المرحلية',dismissal:'فصل الطالب',weekly:'التقرير الأسبوعي',restore:'إعادة الطالب',general:'رسالة عامة'};
const opening='السلام عليكم ورحمة الله وبركاته،\nولي أمر الطالب {{student}}،\n',closing='\nنسأل الله له التوفيق والسداد.\nإدارة مشكاة – حلقات تحفيظ القرآن الكريم.';
export const defaults:Record<MessageKind,string>={
 followup:opening+'متابعة ابنكم للفترة {{period}}:\n{{attendance}}\nالحفظ: {{memorization}}\nالمراجعة: {{review}}'+closing,
 weekly:opening+'التقرير الأسبوعي للفترة {{period}}:\n{{attendance}}\nالحفظ: {{memorization}}\nالمراجعة: {{review}}'+closing,
 absence:opening+'نحيطكم بحالة غياب ابنكم في التاريخ الموضح: {{details}}.\nنأمل متابعة انتظامه في الحلقة.'+closing,
 late:opening+'نحيطكم بتأخر ابنكم في التاريخ الموضح: {{details}}.\nنأمل الحرص على الحضور في الموعد.'+closing,
 excused:opening+'تم تسجيل استئذان ابنكم في التاريخ الموضح: {{details}}.'+closing,
 exam:opening+'نفيدكم بأن ابنكم لديه اختبار المرحلية رقم {{stage}} بإذن الله يوم {{date}}.\nمقرر الاختبار: {{range}}.\nنأمل متابعته وتشجيعه على الاستعداد والمراجعة.'+closing,
 reminder:opening+'نذكركم بموعد اختبار المرحلية لابنكم: {{details}}.'+closing,
 success:opening+'نبارك لكم اجتياز ابنكم اختبار المرحلية: {{details}}.'+closing,
 dismissal:opening+'نفيدكم بقرار فصل ابنكم من الحلقة: {{details}}.\nيمكنكم التواصل مع الإدارة للاستفسار.'+closing,
 restore:opening+'نفيدكم بإعادة ابنكم إلى الحلقة: {{details}}.'+closing,
 general:opening+'{{details}}'+closing
};
export const allowedFields:Record<MessageKind,string[]>={followup:['student','period','attendance','memorization','review'],weekly:['student','period','attendance','memorization','review'],exam:['student','stage','date','range'],absence:['student','details'],late:['student','details'],excused:['student','details'],reminder:['student','details'],success:['student','details'],dismissal:['student','details'],restore:['student','details'],general:['student','details']};
export function renderMessage(template:string,values:Record<string,string>){return template.replace(/\{\{([a-z]+)\}\}/g,(_,k:string)=>values[k]??'غير مسجل');}

export const fieldLabels:Record<string,string>={student:'اسم الطالب',period:'الفترة / التاريخ',attendance:'بيانات الحضور',memorization:'مقدار الحفظ وتقديره أو لم يسمع',review:'مقدار المراجعة وتقديرها أو لم يسمع',stage:'رقم المرحلية',date:'تاريخ الاختبار',range:'مقرر الاختبار',details:'تفاصيل الرسالة'};
export function templateFields(body:string){return [...body.matchAll(/\{\{([a-z]+)\}\}/g)].map(m=>m[1]);}
export function validTemplate(kind:MessageKind,body:string){const found=templateFields(body),expected=allowedFields[kind];return found.length===expected.length&&found.every((v,i)=>v===expected[i])&&!/[{}]/.test(body.replace(/\{\{[a-z]+\}\}/g,''));}
export function splitTemplate(body:string){return body.split(/(\{\{[a-z]+\}\})/);}
