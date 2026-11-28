export const stages=['ابتدائي','متوسط','ثانوي'] as const;
const ordinals=['أول','ثاني','ثالث','رابع','خامس','سادس'];
export function grades(stage:string){return stages.includes(stage as typeof stages[number])?ordinals.slice(0,stage==='ابتدائي'?6:3).map(v=>v+' '+stage):[];}
export const validGrades=stages.flatMap(grades);
export const saudiToday=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(t=>p.find(v=>v.type===t)?.value||'').join('-');};
export const normalizeSearch=(value:string)=>value.normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
export const searchName=(name:string,query:string)=>{const normalized=normalizeSearch(name);return normalizeSearch(query).split(' ').filter(Boolean).every(part=>normalized.includes(part));};

export function alphabeticalDescending<T extends {full_name:string}>(rows:T[]){return [...rows].sort((a,b)=>b.full_name.localeCompare(a.full_name,'ar',{sensitivity:'base'}));}
