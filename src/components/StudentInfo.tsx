import {useEffect,useState} from 'react';
import {personDetails} from '../lib/attendance.functions';
import {UiIcon} from './Ui';
type Details=Awaited<ReturnType<typeof personDetails>>;
export function StudentInfo({student,name,asName=false,defaultOpen=false,hideToggle=false,compact=false}:{student:string;name:string;asName?:boolean;defaultOpen?:boolean;hideToggle?:boolean;compact?:boolean}){
 const [open,setOpen]=useState(defaultOpen),[details,setDetails]=useState<Details|null>(null),[error,setError]=useState(false);
 useEffect(()=>{let live=true;setDetails(null);setError(false);if(open)personDetails({data:{id:student}}).then(v=>{if(live)setDetails(v);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[open,student]);
 return <div className="student-info">{!hideToggle&&<button type="button" className="plain" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><UiIcon name={asName?'users':'eye'}/>{asName?name:open?'إخفاء معلومات الطالب':'معلومات الطالب'}</button>}{open&&<div className="student-info-details">{error?<small role="alert">تعذر عرض المعلومات.</small>:!details?<small role="status">جارٍ تحميل المعلومات...</small>:<>{!compact&&<><b>{details.full_name}</b><small>اسم المستخدم: <b dir="ltr">{details.username}</b></small></>}<small>رقم الهوية أو الجواز: <b dir="ltr">{details.identityNumber||'غير مسجل'}</b></small><small>جوال ولي الأمر: <b dir="ltr">{details.phone||'غير مسجل'}</b></small>{!compact&&<><small>العمر: {details.age??'غير مسجل'}</small><small>الصف: {details.grade||'غير مسجل'}</small><small>الحفظ السابق: {details.memorized||'غير مسجل'}</small><small>موافقة التقارير: {details.guardianConsent?'نعم':'لا'}</small></>}</>}</div>}</div>;
}
