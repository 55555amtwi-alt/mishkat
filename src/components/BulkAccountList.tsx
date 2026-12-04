import {SelectionCheckbox,SelectionCount} from './AccountSelection';
import {useRef,useState,type ReactNode} from 'react';
import {UiIcon} from './Ui';
type Row={id:string;name:string;label:string;eligible:boolean};
const LIMIT=20;
export function BulkAccountList({rows,enabled,busy=false,demo=false,onStart,onBusy,onDelete,children}:{rows:Row[];enabled:boolean;busy?:boolean;demo?:boolean;onStart?:()=>void;onBusy?:(busy:boolean)=>void;onDelete:(ids:string[])=>Promise<string>;children:ReactNode}){
 const [mode,setMode]=useState(false),[selected,setSelected]=useState<string[]>([]),[review,setReview]=useState<Row[]|null>(null),[result,setResult]=useState(''),[running,setRunning]=useState(false);
 const lock=useRef(false);
 const eligible=rows.filter(r=>r.eligible),chosen=eligible.filter(r=>selected.includes(r.id));
 const blocked=busy||running;
 const reset=()=>{setMode(false);setSelected([]);setReview(null);setResult('');};
 async function confirm(){
  if(lock.current||blocked||!enabled||!review?.length||review.length>LIMIT)return;
  // Recheck the exact reviewed snapshot, never substitute new matching rows.
  if(!review.every(r=>eligible.some(e=>e.id===r.id&&e.name===r.name))){setReview(null);setSelected([]);setResult('تغيرت القائمة؛ راجع الحسابات وحددها من جديد.');return;}
  const ids=review.map(r=>r.id);lock.current=true;setRunning(true);onBusy?.(true);setResult('');
  try{setResult(await onDelete(ids));}catch{setResult('تعذر تأكيد العملية. تحقق من القائمة قبل إعادة المحاولة.');}
  finally{setReview(null);setSelected([]);setMode(false);setRunning(false);lock.current=false;onBusy?.(false);}
 }
 if(!enabled)return <>{children}</>;
 return <><section className="staff-form bulk-account-panel" data-m40-panel="" aria-busy={running}>
 <button type="button" className={'plain '+(mode?'selected':'')} disabled={blocked} aria-expanded={mode} onClick={()=>{if(mode)reset();else{onStart?.();setMode(true);setResult('');}}}><UiIcon name={mode?'close':'trash'}/>{mode?'إلغاء التحديد':'حذف جماعي للحسابات'}</button>
 {mode&&<div className="bulk-account-controls"><p className="muted">{demo?'محاكاة محلية فقط؛ لن تُحذف حسابات حقيقية.':'تُنقل الحسابات المحددة وسجلاتها إلى سلة المحذوفات لمدة ٣٠ يومًا.'} الحد ٢٠ حسابًا في العملية الواحدة.</p>
 <div className="actions"><button type="button" className="plain" disabled={blocked||!!review||!eligible.length} onClick={()=>setSelected(eligible.slice(0,LIMIT).map(r=>r.id))}>تحديد النتائج الظاهرة (حتى ٢٠)</button><button type="button" className="plain" disabled={blocked||!!review||!selected.length} onClick={()=>setSelected([])}>إلغاء الكل</button></div>
 <SelectionCount count={chosen.length}/>
 {review?<div className="staff-form bulk-delete-review" role="group" aria-label="مراجعة الحسابات المحددة"><h3>تأكيد النقل إلى سلة المحذوفات</h3><p>{demo?'هذه الأسماء وهمية.':'راجع الأسماء التالية؛ لن تتمكن الحسابات المحذوفة من تسجيل الدخول.'}</p><ul>{review.map(r=><li key={r.id}>{r.name}</li>)}</ul><button type="button" className="plain danger" disabled={blocked} onClick={()=>void confirm()}><UiIcon name="trash"/>{running?'جارٍ تنفيذ الحذف…':'تأكيد حذف '+review.length+' حساب'}</button><button type="button" className="plain" disabled={blocked} onClick={()=>setReview(null)}>رجوع للتحديد</button></div>:<button type="button" className="plain danger" disabled={blocked||!chosen.length} onClick={()=>setReview(chosen.map(r=>({...r})))}><UiIcon name="trash"/>مراجعة حذف المحدد</button>}</div>}
 {result&&<p role="status" className="bulk-account-result">{result}</p>}</section>
 {mode?rows.map(r=><label key={r.id} className="staff-person bulk-account-row" data-m40-row="" data-m33-result=""><SelectionCheckbox checked={selected.includes(r.id)} disabled={blocked||!!review||!r.eligible||(!selected.includes(r.id)&&chosen.length>=LIMIT)} onChange={e=>setSelected(old=>e.target.checked?[...new Set([...old,r.id])].slice(0,LIMIT):old.filter(id=>id!==r.id))}/><span>{r.name}<small>{r.label}</small>{!r.eligible&&<small>غير متاح للحذف</small>}</span></label>):children}</>;
}
