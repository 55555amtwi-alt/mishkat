import {bindStudentCardMotion} from '../lib/student-card-motion';
import {StudentProfileDetails} from './StudentProfileDetails';
import {useEffect,useState,useRef,useId} from 'react';
import {personDetails} from '../lib/attendance.functions';
import {UiIcon} from './Ui';
type Details=Awaited<ReturnType<typeof personDetails>>;
export function StudentInfo({student,name,asName=false,defaultOpen=false,hideToggle=false,compact=false}:{student:string;name:string;asName?:boolean;defaultOpen?:boolean;hideToggle?:boolean;compact?:boolean}){
 const regionId=useId(),root=useRef<HTMLDivElement>(null);
 const [open,setOpen]=useState(defaultOpen),[details,setDetails]=useState<Details|null>(null),[error,setError]=useState(false);
 useEffect(()=>{let live=true;setDetails(null);setError(false);if(open)personDetails({data:{id:student}}).then(v=>{if(live)setDetails(v);}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[open,student]);
 useEffect(()=>{if(open&&details&&root.current)return bindStudentCardMotion(root.current);},[open,details]);
 return <div className="student-info">{!hideToggle&&<button type="button" className="plain" aria-expanded={open} aria-controls={open?regionId:undefined} onClick={()=>setOpen(v=>!v)}><UiIcon name={asName?'users':'eye'}/>{asName?name:open?'إخفاء معلومات الطالب':'معلومات الطالب'}</button>}{open&&<div className="student-info-details" data-m34-details="" id={regionId} ref={root}>{error?<small role="alert">تعذر عرض المعلومات.</small>:!details?<small role="status">جارٍ تحميل المعلومات...</small>:<>{!compact&&<><b data-m34-reveal="">{details.full_name}</b><small data-m34-reveal="">اسم المستخدم: <b dir="ltr">{details.username}</b></small></>}<small data-m34-reveal="">رقم الهوية أو الجواز: <b dir="ltr">{details.identityNumber||'غير مسجل'}</b></small><small data-m34-reveal="">جوال ولي الأمر: <b dir="ltr">{details.phone||'غير مسجل'}</b></small>{!compact&&details.role==='student'&&<StudentProfileDetails profile={details}/>}</>}</div>}</div>;
}
