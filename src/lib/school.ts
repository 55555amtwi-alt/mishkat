export const stages=['ابتدائي','متوسط','ثانوي'] as const;
const ordinals=['أول','ثاني','ثالث','رابع','خامس','سادس'];
export function grades(stage:string){return stages.includes(stage as typeof stages[number])?ordinals.slice(0,stage==='ابتدائي'?6:3).map(v=>v+' '+stage):[];}
export const validGrades=stages.flatMap(grades);
export const saudiToday=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(t=>p.find(v=>v.type===t)?.value||'').join('-');};
export const searchName=(name:string,query:string)=>{const norm=(s:string)=>s.replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();return norm(name).includes(norm(query));};
