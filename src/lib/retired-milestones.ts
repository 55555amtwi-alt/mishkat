// Retired for every role, including owner; historical rows are not deleted by this release.
export function rejectRetiredMilestones():void{throw Error('Feature retired');}
export const retiredMessageKinds=['exam','reminder','success','examAbsent','examFailed','suspensionExam'] as const;
export const isRetiredMessageKind=(kind:string)=>retiredMessageKinds.some(k=>k===kind);

// Presentation and active-template guard only; never mutate historic message evidence.
export const hasRetiredMilestoneText=(body:string)=>/مرحلي/.test(body.normalize('NFKC').replace(/[\u0640\u064B-\u065F\u0670]/g,''));
export const visibleHistoricalReportBody=(body:string)=>hasRetiredMilestoneText(body)?'محتوى تاريخي محفوظ في السجل وغير معروض ضمن التقارير النشطة.':body;
