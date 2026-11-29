import {notifyError,notifySuccess} from '../lib/toasts';
import {useState} from 'react';
import {UiIcon} from './Ui';
import {changeOwnCredentials} from '../lib/account-settings.functions';
export function AccountSettings({username,onCancel,onChanged}:{username:string;role:'teacher'|'supervisor';onCancel:()=>void;onChanged:(name:string)=>void}){
 const [current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 const changed=!!next;
 return <section className="staff-form account-settings"><h2><UiIcon name="edit"/> إعدادات حسابي</h2><p className="muted">يمكنك تغيير رمز الدخول فقط. تغيير اسم المستخدم من صلاحيات المالك وحده. لا تتغير صلاحياتك أو بياناتك التعليمية.</p><form onSubmit={async e=>{e.preventDefault();setNote('');if(next!==confirm){setNote('رمزا الدخول الجديدان غير متطابقين.');return;}if(!window.confirm('سيتم تسجيل خروجك من جميع الأجهزة بعد حفظ التغييرات. هل تريد المتابعة؟'))return;setBusy(true);try{const r=await changeOwnCredentials({data:{username,currentCode:current,newCode:next}});if(r.ok&&'username' in r&&r.username){setCurrent('');setNext('');setConfirm('');notifySuccess('تم تحديث رمز الدخول.');onChanged(r.username);}else {setNote(r.message);notifyError(r.message);}}catch{setNote('تعذر حفظ التغييرات. تحقق من البيانات أو أعد تسجيل الدخول.');notifyError('تعذر حفظ التغييرات.');}finally{setBusy(false);}}}>
 <label>اسم المستخدم<input readOnly value={username} autoComplete="username"/><small className="muted">لا يمكن تعديله إلا بواسطة المالك.</small></label>
 <label>رمز الدخول الحالي<input required type={show?'text':'password'} autoComplete="current-password" value={current} maxLength={128} onChange={e=>setCurrent(e.target.value)}/></label>
 <label>رمز الدخول الجديد<input type={show?'text':'password'} autoComplete="new-password" minLength={10} maxLength={128} pattern="[A-Za-z0-9]{10,128}" value={next} onChange={e=>setNext(e.target.value)} required placeholder="أدخل رمز الدخول الجديد"/><small className="muted">١٠ خانات على الأقل؛ أرقام أو حروف إنجليزية فقط.</small></label>
 {next&&<label>تأكيد رمز الدخول الجديد<input required type={show?'text':'password'} autoComplete="new-password" value={confirm} maxLength={128} onChange={e=>setConfirm(e.target.value)}/></label>}
 <button type="button" className="plain" onClick={()=>setShow(v=>!v)}><UiIcon name={show?'eyeOff':'eye'}/>{show?'إخفاء الرموز':'إظهار الرموز'}</button>
 <p className="muted">بعد الحفظ، يلزم تسجيل الدخول مرة أخرى بالبيانات الجديدة على جميع الأجهزة.</p>{note&&<p className="notice" role="alert">{note}</p>}
 <button className="primary" disabled={busy||!changed||!current||(!!next&&next!==confirm)}><UiIcon name="save"/>{busy?'جارٍ الحفظ...':'حفظ بيانات الدخول'}</button><button type="button" className="plain" disabled={busy} onClick={onCancel}>رجوع</button>
 </form></section>;
}
