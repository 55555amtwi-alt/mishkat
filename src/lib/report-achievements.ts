export type Achievement={memorizedPages:number;reviewedPages:number;testedMilestones:number;passedMilestones:number;examAttempts:number};
export const emptyAchievement=():Achievement=>({memorizedPages:0,reviewedPages:0,testedMilestones:0,passedMilestones:0,examAttempts:0});
export function aggregateAchievements(recitations:{student_id:string;kind:string;pages:number|null}[],exams:{student_id:string;number:number;result:string}[]){
 const map=new Map<string,Achievement>(),tested=new Map<string,Set<number>>(),passed=new Map<string,Set<number>>();
 const get=(id:string)=>{let a=map.get(id);if(!a){a=emptyAchievement();map.set(id,a);}return a;};
 for(const r of recitations){const a=get(r.student_id),n=Math.max(0,r.pages??0);if(r.kind==='memorization')a.memorizedPages+=n;else if(r.kind==='review')a.reviewedPages+=n;}
 for(const e of exams){const a=get(e.student_id);if(e.result!=='passed'&&e.result!=='failed')continue;a.examAttempts++;const t=tested.get(e.student_id)??new Set<number>();t.add(e.number);tested.set(e.student_id,t);a.testedMilestones=t.size;if(e.result==='passed'){const p=passed.get(e.student_id)??new Set<number>();p.add(e.number);passed.set(e.student_id,p);a.passedMilestones=p.size;}}
 return map;
}
