import {MilestoneCards} from './MilestoneCards';
import {notifySuccess} from '../lib/toasts';
import {MilestoneExams} from './MilestoneExams';
import {UiIcon,SearchField} from './Ui';
import {useEffect,useState} from 'react';
import {milestoneView,assignMilestone,finishMilestone} from '../lib/milestones.functions';
import {milestoneRanges,milestoneFor,rangeText} from '../lib/milestone-ranges';
import {useStudentSearch} from './useStudentSearch';
import {WorkloadEditor} from './WorkloadEditor';
type Data=Awaited<ReturnType<typeof milestoneView>>;
export function MilestonePanel({canSendNotices=false}:{canSendNotices?:boolean}){
 const [data,setData]=useState<Data|null>(null),[query,setQuery]=useState(''),[student,setStudent]=useState(''),[number,setNumber]=useState(1),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 const selected=data?.students.find(p=>p.id===student);
 const match=useStudentSearch(query);
 const matches=data?.students.filter(match)??[];
 const activeCards=data?.active.filter(match)??[];
 function pick(id:string){const p=data?.students.find(p=>p.id===id);if(!p)return;setStudent(p.id);setQuery('');setNote('');}
 function clearStudent(){setStudent('');setQuery('');setNote('');}
 async function load(){setData(await milestoneView());}
 useEffect(()=>{void load().catch(()=>setNote('تعذر تحميل المرحليات.'));},[]);
 async function run(fn:()=>Promise<unknown>,msg:string){setBusy(true);setNote('');try{await fn();await load();setNote(msg);notifySuccess(msg);}catch{setNote('تعذر تنفيذ الطلب.');}finally{setBusy(false);}}
 return <section><h2>المرحليات ومقدار المراجعة</h2>{note&&<p className="notice" role="status">{note}</p>}<div className="staff-form"><div className="search-label"><span>بحث عن الطالب</span>{selected?<div className="picked-student"><UiIcon name="check"/><div><b>{selected.full_name}</b><small>{selected.circle_name||'دون حلقة'}</small></div><button type="button" className="plain" disabled={busy} onClick={clearStudent}>تغيير</button></div>:<><SearchField value={query} onChange={setQuery} placeholder="الاسم أو الهوية / الجواز أو الجوال" count={data?matches.length:undefined}/><div className="student-search-results" aria-label="نتائج البحث عن الطلاب" aria-busy={!data}>{!data?<p className="muted">جارٍ تحميل الطلاب...</p>:matches.length===0?<p className="empty">{query.trim()?'لا توجد نتائج مطابقة.':'لا يوجد طلاب متاحون.'}</p>:matches.map(p=><button type="button" className="student-result" disabled={busy} key={p.id} onClick={()=>pick(p.id)}><UiIcon name="users"/><span><b>{p.full_name}</b><small>{p.circle_name||'دون حلقة'}</small></span><UiIcon name="plus"/></button>)}</div></>}</div><form onSubmit={e=>{e.preventDefault();void run(()=>assignMilestone({data:{student,number}}),'تم تعيين المرحلية. التسميع للمراجعة فقط.');}}><label>رقم المرحلية<select required value={number} onChange={e=>setNumber(Number(e.target.value))}>{milestoneRanges.map(r=><option key={r.number} value={r.number}>{r.number} · {rangeText(r)}</option>)}</select></label><p className="notice">{rangeText(milestoneRanges[number-1])}</p><p className="muted">يُوقف الحفظ الجديد إلى أن ينهي المشرف المرحلية. يظهر للشيخ اسم المرحلية والمراجعة فقط.</p><button className="primary" disabled={!selected||busy}><UiIcon name="check"/>تعيين المرحلية</button></form>{selected&&<WorkloadEditor key={selected.id} student={selected.id}/>}</div><MilestoneExams canSendNotices={canSendNotices} students={(data?.students??[]).map(p=>({...p,milestone:data?.active.find(m=>m.student_id===p.id)?.label??null}))}/><h3>المرحليات الجارية</h3>{data?.active.length===0&&<p className="muted">لا توجد مرحليات جارية.</p>}<MilestoneCards ids={activeCards.map(p=>p.id)}>{activeCards.map(p=><div className="staff-person" data-m81-id={p.id} key={p.id}><b>{p.full_name}</b><span className="status-pill excused">{p.label}</span><small>{milestoneFor(p.label)?rangeText(milestoneFor(p.label)!):"مرحلية سابقة غير محددة النطاق"} · من {p.starts} · مراجعة فقط</small><button className="plain" disabled={busy} onClick={()=>{if(window.confirm('إنهاء المرحلية وإعادة الحفظ المعتاد؟'))void run(()=>finishMilestone({data:{id:p.id}}),'تم إنهاء المرحلية.');}}><UiIcon name="check"/>إنهاء المرحلية</button></div>)}</MilestoneCards></section>;
}
