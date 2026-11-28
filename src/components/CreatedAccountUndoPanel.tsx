import {useEffect,useState} from 'react';
import {createdAccountsForUndo} from '../lib/operation-history.functions';
import {deletePerson} from '../lib/attendance.functions';
import {dualDate} from '../lib/message-dates';
import {notifySuccess} from '../lib/toasts';
export function CreatedAccountUndoPanel({onChanged}:{onChanged:()=>void}){
 const [rows,setRows]=useState<Awaited<ReturnType<typeof createdAccountsForUndo>>>([]),[busy,setBusy]=useState(true),[note,setNote]=useState('');
 async function load(){setBusy(true);try{setRows(await createdAccountsForUndo());}catch{setNote('تعذر تحميل الحسابات المنشأة.');}finally{setBusy(false);}}useEffect(()=>{void load();},[]);
 return <section className="staff-form"><h2>التراجع عن إنشاء الحسابات</h2><p>الحسابات المنشأة خلال آخر ٣٠ يومًا. يُنقل الحساب إلى السلة فقط إذا لم يُستخدم ولم تتعلق به سجلات أو تعديلات أحدث؛ الحسابات المستخدمة تُدار من قسم الحسابات.</p>{rows.map(r=><article className="staff-person" key={r.id}><b>{r.full_name}</b><small>{r.actor_name} · {dualDate(new Date(r.recorded_at))}</small><button className="plain danger" disabled={busy} onClick={async()=>{if(!window.confirm('التراجع عن إنشاء الحساب ونقله إلى السلة؟ لن يتم ذلك إذا استُخدم الحساب أو تغيرت سجلاته.'))return;setBusy(true);setNote('');try{await deletePerson({data:{id:r.target_id,creationAudit:r.id}});notifySuccess('تم التراجع عن إنشاء الحساب.');await load();onChanged();}catch{setNote('تعذر التراجع؛ الحساب مستخدم أو مرتبط بسجلات أو انتهت المدة. لم يُحذف.');}finally{setBusy(false);}}}>التراجع عن الإنشاء</button></article>)}{!busy&&!rows.length&&<p className="empty">لا توجد حسابات منشأة في المدة.</p>}<button className="plain" disabled={busy} onClick={()=>void load()}>تحديث</button>{note&&<p role="status">{note}</p>}</section>;
}
