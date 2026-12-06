// Retired for every role, including owner; historical rows are not deleted by this release.
export function rejectRetiredMilestones():void{throw Error('Feature retired');}
export const retiredMessageKinds=['exam','reminder','success','examAbsent','examFailed','suspensionExam'] as const;
export const isRetiredMessageKind=(kind:string)=>retiredMessageKinds.some(k=>k===kind);
