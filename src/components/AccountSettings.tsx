import {useState} from 'react';
import {UiIcon} from './Ui';
import {changeOwnCredentials} from '../lib/account-settings.functions';
import {normalizeDigits} from '../lib/normalize';
export function AccountSettings({username,role,onCancel,onChanged}:{username:string;role:'teacher'|'supervisor';onCancel:()=>void;onChanged:(name:string)=>void}){
 const [name,setName]=useState(username),[current,setCurrent]=useState(''),[next,setNext]=useState(''),[confirm,setConfirm]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[note,setNote]=useState('');
 const changed=normalizeDigits(name.trim())!==username||!!next;
 return <section className="staff-form account-settings"><h2><UiIcon name="edit"/> إعدادات حسابي</h2><p className="muted">{role==='supervisor'?'اسم المستخدم هو رقم الهوية، ويمكنك تغيير رمز الدخول فقط.':'يمكنك تغيير اسم المستخدم أو رمز الدخول أو كليهما.'} لا تتغير صلاحياتك أو بياناتك التعليمية.</p><form onSubmit={async e=>{e.preventDefault();setNote('');if(next!==confirm){setNote('رمزا الدخول الجديدان غير متطابقين.');return;}if(!window.confirm('سيتم تسجيل خروجك من جميع الأجهزة بعد حفظ التغييرات. هل تريد المتابعة؟'))return;setBusy(true);try{const r=await changeOwnCredentials({data:{username:name,currentCode:current,newCode:next}});if(r.ok&&'username' in r&&r.username){setCurrent('');setNext('');setConfirm('');onChanged(r.username);}else setNote(r.message);}catch{setNote('تعذر حفظ التغييرات. تحقق من البيانات أو أعد تسجيل الدخول.');}finally{setBusy(false);}}}>
 <label>{role==='supervisor'?'رقم الهوية (اسم المستخدم)':'اسم المستخدم'}<input required readOnly={role==='supervisor'} autoComplete="username" value={name} onChange={e=>setName(e.target.value)} minLength={3} maxLength={60}/>{role==='teacher'&&<small className="muted">٣ إلى ٦٠ حرفًا إنجليزيًا أو رقمًا، ويمكن استخدام النقطة والشرطة والشرطة السفلية.</small>}</label>
 <label>رمز الدخول الحالي<input required type={show?'text':'password'} autoComplete="current-password" value={current} maxLength={128} onChange={e=>setCurrent(e.target.value)}/></label>
 <label>رمز الدخول الجديد (اختياري)<input type={show?'text':'password'} autoComplete="new-password" minLength={10} maxLength={128} value={next} onChange={e=>setNext(e.target.value)} placeholder="اتركه فارغًا للإبقاء على الرمز الحالي"/><small className="muted">١٠ خانات على الأقل، وفق القاعدة الحالية.</small></label>
 {next&&<label>تأكيد رمز الدخول الجديد<input required type={show?'text':'password'} autoComplete="new-password" value={confirm} maxLength={128} onChange={e=>setConfirm(e.target.value)}/></label>}
 <button type="button" className="plain" onClick={()=>setShow(v=>!v)}><UiIcon name={show?'eyeOff':'eye'}/>{show?'إخفاء الرموز':'إظهار الرموز'}</button>
 <p className="muted">بعد الحفظ، يلزم تسجيل الدخول مرة أخرى بالبيانات الجديدة على جميع الأجهزة.</p>{note&&<p className="notice" role="alert">{note}</p>}
 <button className="primary" disabled={busy||!changed||!current||(!!next&&next!==confirm)}><UiIcon name="save"/>{busy?'جارٍ الحفظ...':'حفظ بيانات الدخول'}</button><button type="button" className="plain" disabled={busy} onClick={onCancel}>رجوع</button>
 </form></section>;
}
