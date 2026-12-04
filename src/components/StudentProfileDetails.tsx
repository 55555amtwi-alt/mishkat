import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindStudentCardMotion} from '../lib/student-card-motion';
import '../m34-student-card.css';
import {directionLabel} from '../lib/recitation-measure';
type Profile={birthDate?:string;age?:number|null;nationality?:string;grade?:string;memorizationStart?:string;reviewStart?:string;memorizationDirection?:string;reviewDirection?:string;memorized?:string;guardianConsent?:boolean};
export function StudentProfileDetails({profile}:{profile:Profile}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return bindStudentCardMotion(root.current);},[]);
 const personal=[['تاريخ الميلاد',profile.birthDate||'غير مسجل'],['العمر',profile.age==null?'غير مسجل':String(profile.age)+' سنة'+(!profile.birthDate?' (العمر المسجل سابقًا)':'')],['الجنسية',profile.nationality||'غير مسجلة'],['الصف',profile.grade||'غير مسجل']];
 const learning=[['بداية الحفظ',profile.memorizationStart||'غير مسجلة'],['بداية المراجعة',profile.reviewStart||'غير مسجلة'],...(profile.memorizationDirection!==undefined?[['اتجاه الحفظ',directionLabel(profile.memorizationDirection)]]:[]),...(profile.reviewDirection!==undefined?[['اتجاه المراجعة',directionLabel(profile.reviewDirection)]]:[]),...(profile.memorized?[['الحفظ السابق',profile.memorized]]:[])];
 return <div className="student-profile-details" data-m34-profile="" ref={root} aria-label="بيانات الطالب">
 {[[ 'البيانات الشخصية',personal],['البيانات القرآنية',learning]].map(([title,rows])=><section key={title as string} className="student-profile-section" data-m34-reveal="" aria-label={title as string}><h3><UiIcon name={title==='البيانات الشخصية'?'user':'book'}/>{title as string}</h3><div className="student-profile-grid">{(rows as string[][]).map(([label,value])=><small className="student-profile-value" key={label}>{label}: <b dir={label==='تاريخ الميلاد'&&profile.birthDate?'ltr':'auto'}>{value}</b></small>)}</div></section>)}
 {profile.guardianConsent!==undefined&&<small className="student-profile-value">موافقة التقارير: <b>{profile.guardianConsent?'نعم':'لا'}</b></small>}</div>;
}
