import {useEffect,useRef,useState} from 'react';
import {notifySuccess} from '../lib/toasts';
import {sessionClosure,closeSession} from '../lib/daily-report.functions';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m60-session-closure.css';
type Closure=Awaited<ReturnType<typeof sessionClosure>>;
type Snapshot=Pick<Closure,'students'|'incomplete'|'waiting'|'closed'>;
export function closureBlocked(data:Snapshot|null,busy:boolean){return busy||!data||(!data.closed&&(!data.students||!!data.incomplete||!!data.waiting));}
// Mutation acknowledgement and refreshed status are separate; never retry automatically.
export async function confirmClosure<T extends Snapshot>(close:boolean,mutate:()=>Promise<unknown>,read:()=>Promise<T>){
 try{if(await mutate()!==true)throw Error('Unconfirmed closure');}catch{return {state:'mutation-error' as const};}
 try{const data=await read();return {state:!!data.closed===close?'confirmed' as const:'changed' as const,data};}catch{return {state:'refresh-error' as const};}
}
export function ClosureStatus({data,confirmed=false}:{data:Closure;confirmed?:boolean}){
 const cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(confirmed&&cue.current)return bindSelectionMotion(cue.current,'check');},[confirmed,data.closed]);
 return <div className="m60-state" data-m60-state={data.closed?'closed':'open'}><span ref={cue} data-m60-cue="" aria-hidden="true"><UiIcon name={data.closed?'lock':'book'}/></span><div><b>{data.closed?'معتمدة بواسطة '+data.closed.closed_name:'مفتوحة'}</b><small>الطلاب: {data.students}</small></div></div>;
}
export function SessionClosure({circle,day,reportBusy=false}:{circle:string;day:string;reportBusy?:boolean}){
 const [data,setData]=useState<Closure|null>(null),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false);
 const lock=useRef(false),seq=useRef(0);
 function begin(){if(lock.current)return null;lock.current=true;const id=++seq.current;setBusy(true);setNote('');setConfirmed(false);return id;}
 function finish(id:number){if(id===seq.current){lock.current=false;setBusy(false);}}
 async function load(){const id=begin();if(id===null)return;try{const fresh=await sessionClosure({data:{circle,day}});if(id===seq.current)setData(fresh);}catch{if(id===seq.current){setData(null);setNote('تعذر تحميل حالة اعتماد الحلقة.');}}finally{finish(id);}}
 useEffect(()=>{setData(null);void load();return()=>{seq.current++;lock.current=false;};},[circle,day]);
 async function change(){
  if(closureBlocked(data,busy||reportBusy)||lock.current||!data)return;
  const close=!data.closed;
  if(!window.confirm(data.closed?'إعادة فتح الحلقة؟':'اعتماد اكتمال أعمال الحلقة اليوم؟'))return;
  const id=begin();if(id===null)return;
  try{
   const result=await confirmClosure(close,()=>closeSession({data:{circle,day,close}}),()=>sessionClosure({data:{circle,day}}));
   if(id!==seq.current)return;
   if(result.state==='confirmed'){setData(result.data);setConfirmed(true);setNote('تم حفظ حالة الحلقة.');notifySuccess('تم حفظ حالة الحلقة.');}
   else if(result.state==='changed'){setData(result.data);setNote('تم تنفيذ الطلب، لكن حالة الحلقة تغيرت. راجع الحالة الحالية.');}
   else {setData(null);setNote(result.state==='refresh-error'?'تم قبول الطلب، لكن تعذر تحديث حالة الحلقة. حدّث الحالة قبل أي محاولة أخرى.':'تعذر اعتماد الحلقة. تحقق من اكتمال الرصد والتقارير وحدّث الحالة قبل إعادة المحاولة.');}
  }finally{finish(id);}
 }
 return <section className="staff-form m60-session" data-m60-session="" aria-busy={busy}><h3><UiIcon name="calendar"/> اعتماد إغلاق الحلقة اليومية</h3><p>اعتماد الرصد بعد اكتمال الحضور والتسميع والتقارير المسموح بإرسالها. تعديل الرصد يعيد فتح الحلقة.</p>{data&&<><ClosureStatus data={data} confirmed={confirmed}/><div className="m60-checklist"><div><small>رصد غير مكتمل</small><b>{data.incomplete}</b></div><div><small>تقارير بانتظار الإرسال أو التأكيد</small><b>{data.waiting}</b></div><div><small>تقارير مستثناة/غير جاهزة</small><b>{data.excluded}</b></div></div><button type="button" className="primary" data-m60-action="" disabled={closureBlocked(data,busy||reportBusy)} aria-busy={busy} onClick={()=>void change()}><UiIcon name={busy?'refresh':data.closed?'refresh':'lock'}/>{busy?'جارٍ التحقق من حالة الحلقة…':data.closed?'إعادة فتح الحلقة':'إغلاق الحلقة واعتماد اليوم'}</button></>}{!data&&busy&&<p role="status">جارٍ تحميل حالة الاعتماد…</p>}{reportBusy&&<small>انتظر انتهاء عملية التقارير قبل اعتماد الحلقة.</small>}<button type="button" className="plain" disabled={busy||reportBusy} onClick={()=>void load()}><UiIcon name="refresh"/>تحديث حالة الاعتماد</button>{note&&<p role="status">{note}</p>}<small>المسودات المحلية لا تُعتمد تلقائيًا بإغلاق الحلقة.</small></section>;
}
