import {useEffect,useRef,useState} from 'react';
import {listFreezableAccounts,setAccountFrozen} from '../lib/account-freeze.functions';
import {notifyError,notifySuccess} from '../lib/toasts';
import {SearchField,UiIcon} from './Ui';
type Row=Awaited<ReturnType<typeof listFreezableAccounts>>[number];
export function AccountFreezePanel(){
 const [rows,setRows]=useState<Row[]>([]),[query,setQuery]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),lock=useRef(false);
 async function load(){setLoading(true);setError('');try{setRows(await listFreezableAccounts());}catch{setError('تعذر تحميل الحسابات.');notifyError('تعذر تحميل الحسابات.');}finally{setLoading(false);}}
 useEffect(()=>{void load();},[]);
 async function toggle(p:Row){if(lock.current)return;const frozen=p.frozen_at===null;if(!window.confirm((frozen?'تجميد الحساب وإنهاء جلساته؟ ':'فك تجميد الحساب؟ ')+p.full_name))return;lock.current=true;setBusy(true);try{await setAccountFrozen({data:{id:p.id,frozen}});setRows(old=>old.map(r=>r.id===p.id?{...r,frozen_at:frozen?Date.now():null}:r));notifySuccess(frozen?'تم تجميد الحساب وإنهاء جلساته.':'تم فك تجميد الحساب.');}catch{notifyError('تعذر تغيير حالة الحساب.');}finally{lock.current=false;setBusy(false);}}
 const shown=rows.filter(p=>p.full_name.includes(query.trim()));
 return <section className="staff-form account-freeze-panel"><h2><UiIcon name="shield"/> تجميد الحسابات</h2><p className="muted">إيقاف الدخول والعمليات داخل الجهة الحالية دون حذف بيانات الحساب أو سجلاته. لا يمكن تجميد حساب المالك الأساسي.</p><SearchField value={query} onChange={setQuery} placeholder="ابحث باسم الحساب" count={shown.length}/>{loading?<p role="status">جارٍ تحميل الحسابات…</p>:error?<><p role="alert">{error}</p><button className="plain" onClick={()=>void load()}>إعادة المحاولة</button></>:shown.length?shown.map(p=><article className="freeze-row" key={p.id}><div><strong>{p.full_name}</strong><small>{p.isDeputy?'نائب المالك':p.role==='supervisor'?'مشرف':p.role==='teacher'?'شيخ':'طالب'} · {p.frozen_at!==null?'مجمّد':'نشط'}</small></div><button type="button" className={'plain '+(p.frozen_at===null?'danger':'')} disabled={busy} onClick={()=>void toggle(p)}><UiIcon name={p.frozen_at===null?'pause':'play'}/>{p.frozen_at===null?'تجميد':'فك التجميد'}</button></article>):<p className="muted">لا توجد حسابات مطابقة.</p>}</section>;
}
