import {TrashSummary,trashSummaryState} from './TrashSummary';
import {notifySuccess,notifyError} from '../lib/toasts';
import {useEffect,useRef,useState} from 'react';
import {listTrash,restoreTrash} from '../lib/trash.functions';
import {dualDate} from '../lib/message-dates';
import {scrollAfterSave} from '../lib/ui-motion';
import {runTrashRestore,type RestoreOutcome} from '../lib/trash-restore-flow';
import {RestoreFeedback,RestorePending} from './RestoreFeedback';
type Row=Awaited<ReturnType<typeof listTrash>>[number];
export function TrashPanel(){
 const [rows,setRows]=useState<Row[]>([]),[kind,setKind]=useState<'account'|'circle'>('account'),[loading,setLoading]=useState(true),[pending,setPending]=useState<string|null>(null),[note,setNote]=useState(''),[outcome,setOutcome]=useState<RestoreOutcome|null>(null),[needsReload,setNeedsReload]=useState(false);
 const lock=useRef(false),live=useRef(false),epoch=useRef(0),root=useRef<HTMLElement>(null);
 const busy=loading||pending!==null;
 async function load(){
  if(lock.current)return;const request=++epoch.current;setLoading(true);setNote('');setOutcome(null);
  try{const next=await listTrash();if(live.current&&request===epoch.current){setRows(next);setNeedsReload(false);}}
  catch{if(live.current&&request===epoch.current){setNote('تعذر تحميل سلة المحذوفات.');setNeedsReload(true);}}
  finally{if(live.current&&request===epoch.current)setLoading(false);}
 }
 useEffect(()=>{live.current=true;void load();return()=>{live.current=false;epoch.current++;};},[]);
 async function restore(r:Row){
  if(lock.current||loading||needsReload||r.expires_at<=Date.now())return;
  if(!window.confirm('استرجاع '+r.title+' وسجلاته المحفوظة؟'))return;
  lock.current=true;setPending(r.id);setNote('');setOutcome(null);
  try{
   const result=await runTrashRestore(()=>restoreTrash({data:{id:r.id,confirm:'استرجاع'}}),()=>{if(!live.current)throw Error('View closed');return listTrash();});
   if(!live.current)return;
   if(result.rows!==undefined)setRows(result.rows);
   else {setNeedsReload(true);}
   setOutcome(result.outcome);
   if(result.outcome==='success'){notifySuccess('تم الاسترجاع.');if(root.current?.isConnected)scrollAfterSave();}
   else if(result.outcome==='refresh-error')notifySuccess('تم الاسترجاع، لكن تعذر تحديث السلة.');
   else if(result.outcome==='error')notifyError('تعذر تأكيد الاسترجاع.');
  }finally{lock.current=false;if(live.current)setPending(null);}
 }
 const visible=rows.filter(r=>r.kind===kind),roles:Record<string,string>={supervisor:'مشرف',teacher:'شيخ',student:'طالب'};
 return <section ref={root} className="staff-form" data-m44-trash="" aria-busy={busy}><h2>سلة المحذوفات · ٣٠ يومًا</h2><p>استرجاع المحذوفات في الجهة الحالية للمالك فقط. تبدأ المدة من وقت الحذف.</p><div className="actions"><button type="button" className={'plain '+(kind==='account'?'selected':'')} aria-pressed={kind==='account'} disabled={pending!==null} onClick={()=>setKind('account')}>استرجاع الحسابات ({rows.filter(r=>r.kind==='account').length})</button><button type="button" className={'plain '+(kind==='circle'?'selected':'')} aria-pressed={kind==='circle'} disabled={pending!==null} onClick={()=>setKind('circle')}>استرجاع الحلقات ({rows.filter(r=>r.kind==='circle').length})</button></div><TrashSummary kind={kind} count={visible.length} state={trashSummaryState(loading,pending!==null,needsReload)}/><small>تُستعاد السجلات المحذوفة التابعة للحساب أو الحلقة. لا تُستعاد جلسات الدخول السابقة أو تكليف المدير والبديل أو توزيع الطلاب وتعيين الشيخ على حلقات أخرى تلقائيًا؛ راجعها بعد الاسترجاع. أي تعارض مع بيانات موجودة يمنع الاسترجاع دون استبدالها.</small>{note&&<p role="alert">{note}</p>}{outcome&&<RestoreFeedback outcome={outcome}/>} {loading&&<p role="status">جارٍ تحميل السلة…</p>}{visible.map(r=><article className="staff-person" data-m44-row="" key={r.id}><b>{r.title} {r.role?'· '+(roles[r.role]??r.role):''}</b><small>حذف بواسطة: {r.deleted_name} · {dualDate(new Date(r.deleted_at))}</small><small>الاسترجاع متاح حتى: {dualDate(new Date(r.expires_at))} · {Math.max(0,Math.ceil((r.expires_at-Date.now())/86400000))} يومًا متبقيًا</small><small>السجلات المحفوظة: {r.records}</small><button type="button" className="primary" disabled={busy||needsReload||r.expires_at<=Date.now()} aria-busy={pending===r.id} onClick={()=>void restore(r)}>{pending===r.id?<RestorePending/>:'استرجاع'}</button></article>)}{!visible.length&&!busy&&!needsReload&&<p className="empty">لا توجد محذوفات قابلة للاسترجاع في هذا القسم.</p>}<button type="button" className="plain" disabled={busy} onClick={()=>void load()}>تحديث السلة</button></section>;
}
