import {notifySuccess} from '../lib/toasts';
import {measureRecitation} from '../lib/recitation-measure';
import {UiIcon} from './Ui';
import {useEffect,useState} from 'react';
import surahs from '../surahs.json';
import {listRecitations,saveRecitation} from '../lib/attendance.functions';
import {milestoneFor,rangeText,type MilestoneRange} from '../lib/milestone-ranges';
import {alphabeticalDescending} from '../lib/school';
import {useStudentSearch} from './useStudentSearch';
import {WorkloadEditor} from './WorkloadEditor';
import {StudentInfo} from './StudentInfo';
type Verse={surah:number;ayah:number};
type Kind='memorization'|'review';
const grades=['ممتاز','جيد جدًا','جيد','ضعيف'] as const;
type Grade=typeof grades[number];
type Entry=Awaited<ReturnType<typeof listRecitations>>[number];
function VerseInput({title,value,onChange,range}:{title:string;value:Verse;onChange:(v:Verse)=>void;range?:MilestoneRange}){
 return <div className="staff-toolbar"><label>{title} السورة<select value={value.surah} onChange={e=>onChange({surah:Number(e.target.value),ayah:1})}>{(range?surahs.filter(s=>s.number>=range.end&&s.number<=range.start).slice().reverse():surahs).map(s=><option key={s.number} value={s.number}>{s.name}</option>)}</select></label><label>الآية<select value={value.ayah} onChange={e=>onChange({...value,ayah:Number(e.target.value)})}>{Array.from({length:surahs[value.surah-1].count},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label></div>;
}
function EntryForm({circle,date,student,kind,entry,onSaved,range}:{circle:string;date:string;student:string;kind:Kind;entry?:Entry;range?:MilestoneRange;onSaved:(e:Entry)=>void}){
 const valid=(n:number|null|undefined)=>n!=null&&(!range||(n>=range.end&&n<=range.start));
 const [none,setNone]=useState(entry?.from_surah==null),[from,setFrom]=useState<Verse>({surah:valid(entry?.from_surah)?entry!.from_surah!:range?.start??114,ayah:valid(entry?.from_surah)?entry?.from_ayah??1:1}),[to,setTo]=useState<Verse>({surah:valid(entry?.to_surah)?entry!.to_surah!:range?.end??114,ayah:valid(entry?.to_surah)?entry?.to_ayah??1:surahs[(range?.end??114)-1].count}),[busy,setBusy]=useState(false),[note,setNote]=useState(entry?'مسجل سابقًا':''),[grade,setGrade]=useState<Grade|''>(grades.includes(entry?.grade as Grade)?entry!.grade as Grade:'');
 let amount:{lines:number;pages:number}|null=null;if(!none){try{amount=measureRecitation({from,to});}catch{}}
 return <form className="staff-form" onSubmit={async e=>{e.preventDefault();if(!none&&(!amount||!grade))return;setBusy(true);try{const saved=await saveRecitation({data:{circle,day:date,student,kind,range:none?null:{from,to},assessment:none?null:{grade:grade as Grade}}});notifySuccess('تم حفظ رصد التسميع.');onSaved({student_id:student,kind,from_surah:none?null:from.surah,from_ayah:none?null:from.ayah,to_surah:none?null:to.surah,to_ayah:none?null:to.ayah,lines:saved.lines,pages:saved.pages,grade:none?null:grade});}catch{setNote('تعذر الحفظ.');}finally{setBusy(false);}}}><h3>{kind==='memorization'?'الحفظ':'المراجعة'}</h3><label className="staff-check switch-control"><input role="switch" type="checkbox" checked={none} onChange={e=>{setNone(e.target.checked);setNote('');}}/>لم يسمع</label>{!none&&<><VerseInput range={range} title="من" value={from} onChange={setFrom}/><VerseInput range={range} title="إلى" value={to} onChange={setTo}/><div className="stats"><article><small>الأسطر المشمولة (تلقائي)</small><strong>{amount?.lines??'—'}</strong></article><article><small>الأوجه المكتملة (تلقائي)</small><strong>{amount?.pages??'—'}</strong></article></div>{!amount&&<p className="notice">تحقق من ترتيب الآيات.</p>}<label>تقدير {kind==='memorization'?'الحفظ':'المراجعة'}<select required value={grade} onChange={e=>setGrade(e.target.value as Grade| '')}><option value="">اختر التقدير</option>{grades.map(g=><option key={g}>{g}</option>)}</select></label><small className="muted">يحسب الموقع كل سطر تشملُه الآيات المحددة مرة واحدة، والوجه عند اكتمال آياته. لا تُحسب عناوين السور ضمن الأسطر.</small></>}<button className="primary" disabled={busy||(!none&&(!amount||!grade))}><UiIcon name="save"/>حفظ الرصد</button>{note&&<small role="status">{note}</small>}</form>;
}
export function RecitationPanel({circle,date,rows,query,canWorkload=false,canDetails=false}:{circle:string;date:string;rows:{id:string;full_name:string;state:string|null;milestone:string|null;memorization_pages:number|null;review_pages:number|null}[];query:string;canWorkload?:boolean;canDetails?:boolean}){
 const [records,setRecords]=useState<Entry[]|null>(null),[error,setError]=useState(false),[active,setActive]=useState<{id:string;kind:Kind}|null>(null),[section,setSection]=useState<'all'|Kind>('all'),[notice,setNotice]=useState('');
 useEffect(()=>{let live=true;setRecords(null);setError(false);setActive(null);setNotice('');if(circle)listRecitations({data:{circle,day:date}}).then(r=>{if(live)setRecords(r);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[circle,date]);
 const matches=useStudentSearch(query);
 if(!circle)return <p className="empty">اختر حلقة.</p>;
 if(error)return <p className="notice">تعذر تحميل التسميع.</p>;
 if(!records)return <p>جارٍ التحميل...</p>;
 return <><h2>طلاب الحلقة</h2><p className="muted">التكليف العام: حفظ وجه واحد · مراجعة ثلاثة أوجه. اضغط على الحفظ أو المراجعة لرصد الطالب أو تعديل رصده في مكانه.</p><div className="actions" role="group" aria-label="قسم التسميع">{([{id:'all',label:'الكل'},{id:'memorization',label:'الحفظ'},{id:'review',label:'المراجعة'}] as const).map(v=><button type="button" key={v.id} className={'plain '+(section===v.id?'selected':'')} aria-pressed={section===v.id} onClick={()=>{setSection(v.id);setActive(null);}}>{v.label}</button>)}</div>{notice&&<p role="status" className="notice">{notice}</p>}<div className="attendance-list">{alphabeticalDescending(rows.filter(matches)).map(r=>{
 const open=active?.id===r.id?active.kind:null;
 const defaultKind:Kind=section==='review'||r.milestone?'review':'memorization';
 const status=section==='memorization'&&r.milestone?'milestone':section!=='all'&&records.some(v=>v.student_id===r.id&&v.kind===section)?'recorded':'';
 function toggle(k:Kind){setNotice('');setActive(v=>v?.id===r.id&&v.kind===k?null:{id:r.id,kind:k});}
 return <div className={'staff-person recitation-person '+status+(open?' recitation-expanded':'')} key={r.id}><button type="button" className={'plain expand-button student-name '+(open?'selected':'')} aria-expanded={!!open} onClick={()=>open?setActive(null):toggle(defaultKind)}><UiIcon name="book"/><b>{r.full_name}</b><span className="expand-icon">{open?'إغلاق':'رصد'} <UiIcon name="chevron"/></span></button>
 <div className="recitation-state-grid three-status"><span className={'recitation-state attendance-state '+(r.state==='حاضر'?'present':r.state==='غائب'?'absent':r.state==='متأخر'?'late':r.state==='مستأذن'?'excused':'pending')}><UiIcon name="calendar"/>الحضور · {r.state||'لم يرصد'}</span>{(['memorization','review'] as const).map(k=>{const item=records.find(v=>v.student_id===r.id&&v.kind===k),blocked=k==='memorization'&&!!r.milestone;return <button type="button" key={k} disabled={blocked} aria-expanded={open===k} className={'recitation-state '+(blocked?'milestone':item?'recorded':'pending')+(open===k?' active-record':'')} onClick={()=>toggle(k)}><UiIcon name={blocked?'shield':item?'check':'book'}/><span>{k==='memorization'?'الحفظ':'المراجعة'} · {blocked?'مرحلية – لا حفظ':item?(item.from_surah==null?'تم رصد لم يسمع':'تم الرصد · تعديل'):'رصد'}</span></button>;})}</div>
 {r.milestone?<span className="status-pill excused">{r.milestone} · مراجعة فقط</span>:<small>تكليف الحفظ: {r.memorization_pages??1} وجه</small>}<small>تكليف المراجعة: {r.review_pages??3} أوجه</small>{r.milestone&&milestoneFor(r.milestone)&&<small>{rangeText(milestoneFor(r.milestone)!)}</small>}
 {canDetails&&<StudentInfo student={r.id} name={r.full_name}/>}
 {canWorkload&&<WorkloadEditor student={r.id}/>}
 {open&&(!r.milestone||open==='review')&&<>{['غائب','مستأذن'].includes(r.state||'')&&<p className="muted">الطالب غير حاضر.</p>}<EntryForm key={circle+date+r.id+open} circle={circle} date={date} student={r.id} kind={open} range={milestoneFor(r.milestone)} entry={records.find(v=>v.student_id===r.id&&v.kind===open)} onSaved={entry=>{setRecords(old=>[...(old||[]).filter(v=>v.student_id!==entry.student_id||v.kind!==entry.kind),entry]);setActive(v=>v?.id===r.id&&v.kind===open?null:v);setNotice('تم حفظ رصد '+(entry.kind==='memorization'?'الحفظ':'المراجعة')+' للطالب '+r.full_name);}}/></>}</div>;})}{!rows.filter(matches).length&&<p className="empty">لا يوجد طلاب مطابقون.</p>}</div></>;
}
