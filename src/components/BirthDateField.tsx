import {ageFromBirthDate,saudiToday,validStudentBirthDate} from '../lib/school';
export function BirthDateField({value,onChange,required=true}:{value:string;onChange:(value:string)=>void;required?:boolean}){
 const today=saudiToday(),age=ageFromBirthDate(value,today),valid=validStudentBirthDate(value,today);
 return <label className="student-birth-date">تاريخ الميلاد (ميلادي)<input type="date" dir="ltr" required={required} max={today} min={(Number(today.slice(0,4))-101)+'-01-01'} value={value} aria-invalid={!!value&&!valid} onChange={e=>{const next=e.target.value;e.target.setCustomValidity(next&&!validStudentBirthDate(next)?'أدخل تاريخ ميلاد صحيحًا لعمر من 3 إلى 100 سنة.':'');onChange(next);}}/><small className="muted">{valid?'العمر المحسوب: '+age+' سنة':value?'أدخل تاريخًا صحيحًا لعمر من 3 إلى 100 سنة.':'يُحسب العمر تلقائيًا من تاريخ الميلاد.'}</small></label>;
}
