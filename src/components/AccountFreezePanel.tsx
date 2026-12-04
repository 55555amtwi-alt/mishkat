import {useEffect,useRef,useState} from 'react';
import {listFreezableAccounts,setAccountFrozen} from '../lib/account-freeze.functions';
import {notifyError,notifySuccess} from '../lib/toasts';
import {SearchField,UiIcon} from './Ui';
import {FreezeStatus,FreezePending} from './FreezeStatus';
type Row=Awaited<ReturnType<typeof listFreezableAccounts>>[number];
export function AccountFreezePanel(){
 const [rows,setRows]=useState<Row[]>([]),[query,setQuery]=useState(''),[pending,setPending]=useState<{id:string;freezing:boolean}|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const lock=useRef(false),live=useRef(false),loadEpoch=useRef(0);
 async function load(){
  if(lock.current)return;const epoch=++loadEpoch.current;setLoading(true);setError('');
  try{const next=await listFreezableAccounts();if(live.current&&epoch===loadEpoch.current)setRows(next);}
  catch{if(live.current&&epoch===loadEpoch.current){setError('تعذر تحميل الحسابات.');notifyError('تعذر تحميل الحسابات.');}}
  finally{if(live.current&&epoch===loadEpoch.current)setLoading(false);}
 }
 useEffect(()=>{live.current=true;void load();return()=>{live.current=false;loadEpoch.current++;};},[]);
 async function toggle(p:Row){
  if(lock.current||loading||error)return;const frozen=p.frozen_at===null;
  if(!window.confirm((frozen?'تجميد الحساب وإنهاء جلساته؟ ':'فك تجميد الحساب؟ ')+p.full_name))return;
  lock.current=true;setPending({id:p.id,freezing:frozen});setError('');let changed=false;
  try{
   const confirmed=await setAccountFrozen({data:{id:p.id,frozen}});if(confirmed!==true)throw Error('Unconfirmed account state');
   changed=true;if(!live.current)return;
   const next=await listFreezableAccounts();if(!live.current)return;
   setRows(next);
   const actual=next.find(r=>r.id===p.id);
   if(!actual||(actual.frozen_at!==null)!==frozen){const message='تغيرت حالة الحساب؛ راجع الحالة الحالية قبل أي إجراء آخر.';notifyError(message);return;}
   notifySuccess(frozen?'تم تجميد الحساب وإنهاء جلساته.':'تم فك تجميد الحساب.');
  }catch{
   if(live.current){const message=changed?'تم تغيير الحالة، لكن تعذر تحديث القائمة. أعد تحميلها قبل أي إجراء آخر.':'تعذر تأكيد تغيير حالة الحساب. أعد تحميل القائمة للتحقق قبل إعادة المحاولة.';setError(message);notifyError(message);}
  }finally{lock.current=false;if(live.current)setPending(null);}
 }
 const shown=rows.filter(p=>p.full_name.includes(query.trim()));
 return <section className="staff-form account-freeze-panel" data-m43-panel="" aria-busy={loading||!!pending}><h2><UiIcon name="shield"/> تجميد الحسابات</h2><p className="muted">إيقاف الدخول والعمليات داخل الجهة الحالية دون حذف بيانات الحساب أو سجلاته. لا يمكن تجميد حساب المالك الأساسي.</p><SearchField value={query} onChange={v=>{if(!lock.current)setQuery(v);}} placeholder="ابحث باسم الحساب" count={shown.length}/>{loading?<p role="status">جارٍ تحميل الحسابات…</p>:error?<><p role="alert" className="m43-error">{error}</p><button type="button" className="plain" disabled={!!pending} onClick={()=>void load()}>إعادة المحاولة</button></>:shown.length?shown.map(p=><article className="freeze-row" data-m43-row="" data-frozen={p.frozen_at!==null} key={p.id}><div><strong>{p.full_name}</strong><small>{p.isDeputy?'نائب المالك':p.role==='supervisor'?'مشرف':p.role==='teacher'?'شيخ':'طالب'} · <FreezeStatus frozen={p.frozen_at!==null}/></small></div><button type="button" className={'plain '+(p.frozen_at===null?'danger':'')} disabled={!!pending} aria-busy={pending?.id===p.id} onClick={()=>void toggle(p)}>{pending?.id===p.id?<FreezePending freezing={pending.freezing}/>:<><UiIcon name={p.frozen_at===null?'pause':'play'}/>{p.frozen_at===null?'تجميد':'فك التجميد'}</>}</button></article>):<p className="muted">لا توجد حسابات مطابقة.</p>}</section>;
}
