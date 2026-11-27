import {UiIcon} from './Ui';
import {useEffect,useState} from 'react';
import surahs from '../surahs.json';
import {listRecitations,saveRecitation} from '../lib/attendance.functions';
import {milestoneFor,rangeText,type MilestoneRange} from '../lib/milestone-ranges';
import {searchName} from '../lib/school';
type Verse={surah:number;ayah:number};
type Kind='memorization'|'review';
type Entry=Awaited<ReturnType<typeof listRecitations>>[number];
function VerseInput({title,value,onChange,range}:{title:string;value:Verse;onChange:(v:Verse)=>void;range?:MilestoneRange}){
 return <div className="staff-toolbar"><label>{title} السورة<select value={value.surah} onChange={e=>onChange({surah:Number(e.target.value),ayah:1})}>{(range?surahs.filter(s=>s.number>=range.end&&s.number<=range.start).slice().reverse():surahs).map(s=><option key={s.number} value={s.number}>{s.name}</option>)}</select></label><label>الآية<select value={value.ayah} onChange={e=>onChange({...value,ayah:Number(e.target.value)})}>{Array.from({length:surahs[value.surah-1].count},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label></div>;
}
function EntryForm({circle,date,student,kind,entry,onSaved,range}:{circle:string;date:string;student:string;kind:Kind;entry?:Entry;range?:MilestoneRange;onSaved:(e:Entry)=>void}){
 const valid=(n:number|null|undefined)=>n!=null&&(!range||(n>=range.end&&n<=range.start));
 const [none,setNone]=useState(entry?.from_surah==null),[from,setFrom]=useState<Verse>({surah:valid(entry?.from_surah)?entry!.from_surah!:range?.start??114,ayah:valid(entry?.from_surah)?entry?.from_ayah??1:1}),[to,setTo]=useState<Verse>({surah:valid(entry?.to_surah)?entry!.to_surah!:range?.end??114,ayah:valid(entry?.to_surah)?entry?.to_ayah??1:surahs[(range?.end??114)-1].count}),[busy,setBusy]=useState(false),[note,setNote]=useState(entry?'مسجل سابقًا':'');
 return <form className="staff-form" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await saveRecitation({data:{circle,day:date,student,kind,range:none?null:{from,to}}});onSaved({student_id:student,kind,from_surah:none?null:from.surah,from_ayah:none?null:from.ayah,to_surah:none?null:to.surah,to_ayah:none?null:to.ayah});setNote('تم حفظ التسميع.');}catch{setNote('تعذر الحفظ.');}finally{setBusy(false);}}}><h3>{kind==='memorization'?'الحفظ':'المراجعة'}</h3><label className="staff-check switch-control"><input role="switch" type="checkbox" checked={none} onChange={e=>{setNone(e.target.checked);setNote('');}}/>لم يسمع</label>{!none&&<><VerseInput range={range} title="من" value={from} onChange={setFrom}/><VerseInput range={range} title="إلى" value={to} onChange={setTo}/></>}<button className="primary" disabled={busy}><UiIcon name="save"/>حفظ {kind==='memorization'?'الحفظ':'المراجعة'}</button>{note&&<small role="status">{note}</small>}</form>;
}
export function RecitationPanel({circle,date,rows,query}:{circle:string;date:string;rows:{id:string;full_name:string;state:string|null;milestone:string|null;memorization_pages:number|null}[];query:string}){
 const [records,setRecords]=useState<Entry[]|null>(null),[error,setError]=useState(false),[active,setActive]=useState('');
 useEffect(()=>{let live=true;setRecords(null);setError(false);setActive('');if(circle)listRecitations({data:{circle,day:date}}).then(r=>{if(live)setRecords(r);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[circle,date]);
 if(!circle)return <p className="empty">اختر حلقة.</p>;
 if(error)return <p className="notice">تعذر تحميل التسميع.</p>;
 if(!records)return <p>جارٍ التحميل...</p>;
 return <div className="attendance-list">{rows.filter(r=>searchName(r.full_name,query)).map(r=><div className="staff-person" key={r.id}><button type="button" className={'plain expand-button '+(active===r.id?'selected':'')} aria-expanded={active===r.id} onClick={()=>setActive(v=>v===r.id?'':r.id)}><UiIcon name="book"/>{r.full_name} · {active===r.id?'إغلاق':'التسميع'}<span className="expand-icon"><UiIcon name="chevron"/></span></button>{r.milestone?<span className="status-pill excused">{r.milestone} · مراجعة فقط</span>:r.memorization_pages?<small>مقدار الحفظ: {r.memorization_pages} أوجه</small>:null}{r.milestone&&milestoneFor(r.milestone)&&<small>{rangeText(milestoneFor(r.milestone)!)}</small>}{active===r.id&&<>{['غائب','مستأذن'].includes(r.state||'')?<p className="muted">الطالب غير حاضر.</p>:null}{(['memorization','review'] as const).filter(k=>!r.milestone||k==='review').map(k=><EntryForm key={circle+date+r.id+k} circle={circle} date={date} student={r.id} kind={k} range={milestoneFor(r.milestone)} entry={records.find(v=>v.student_id===r.id&&v.kind===k)} onSaved={entry=>setRecords(old=>[...(old||[]).filter(v=>v.student_id!==entry.student_id||v.kind!==entry.kind),entry])}/>)}</>}</div>)}</div>;
}
