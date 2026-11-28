// Tab-local only: survives reload, never sends or commits a draft automatically.
const prefix='mishkat-draft:v1:';
const ttl=24*60*60*1000;
export function draftKey(...parts:string[]){return prefix+JSON.stringify(parts);}
export function readDraft<T>(key:string,baseline:string,validate:(x:unknown)=>x is T):T|null{
 try{const raw=sessionStorage.getItem(key);if(!raw)return null;const r=JSON.parse(raw);if(!Number.isFinite(r.at)||Date.now()-r.at>=ttl||r.at>Date.now()+60000||r.baseline!==baseline||!validate(r.value)){sessionStorage.removeItem(key);return null;}return r.value;}catch{return null;}
}
export function writeDraft<T>(key:string,baseline:string,value:T){try{sessionStorage.setItem(key,JSON.stringify({at:Date.now(),baseline,value}));return true;}catch{return false;}}
export function clearDraft(key:string){try{sessionStorage.removeItem(key);}catch{}}
export function clearAllDrafts(){try{for(let i=sessionStorage.length-1;i>=0;i--){const k=sessionStorage.key(i);if(k?.startsWith(prefix))sessionStorage.removeItem(k);}}catch{}}
export type AttendanceDraft={id:string;state:string;markedAt?:number}[];
export function attendanceBaseline(rows:{id:string;state:string|null}[]){return JSON.stringify(rows.map(r=>[r.id,r.state]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));}
export function validAttendanceDraft(value:unknown):value is AttendanceDraft{return Array.isArray(value)&&value.length<=300&&new Set(value.map(r=>r?.id)).size===value.length&&value.every(r=>r&&typeof r.id==='string'&&r.id.length<=100&&['','حاضر','غائب','متأخر','مستأذن'].includes(r.state)&&(r.markedAt===undefined||Number.isSafeInteger(r.markedAt)&&r.markedAt>0));}
