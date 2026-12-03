import {directionLabel} from '../lib/recitation-measure';
type Profile={birthDate?:string;age?:number|null;nationality?:string;grade?:string;memorizationStart?:string;reviewStart?:string;memorizationDirection?:string;reviewDirection?:string;memorized?:string;guardianConsent?:boolean};
export function StudentProfileDetails({profile}:{profile:Profile}){
 const personal=[['تاريخ الميلاد',profile.birthDate||'غير مسجل'],['العمر',profile.age==null?'غير مسجل':String(profile.age)+' سنة'+(!profile.birthDate?' (العمر المسجل سابقًا)':'')],['الجنسية',profile.nationality||'غير مسجلة'],['الصف',profile.grade||'غير مسجل']];
 const learning=[['بداية الحفظ',profile.memorizationStart||'غير مسجلة'],['بداية المراجعة',profile.reviewStart||'غير مسجلة'],...(profile.memorizationDirection!==undefined?[['اتجاه الحفظ',directionLabel(profile.memorizationDirection)]]:[]),...(profile.reviewDirection!==undefined?[['اتجاه المراجعة',directionLabel(profile.reviewDirection)]]:[]),...(profile.memorized?[['الحفظ السابق',profile.memorized]]:[])];
 return <div className="student-profile-details" aria-label="بيانات الطالب">
 {[[ 'البيانات الشخصية',personal],['البيانات القرآنية',learning]].map(([title,rows])=><section key={title as string} className="student-profile-section" aria-label={title as string}><h3>{title as string}</h3><div className="student-profile-grid">{(rows as string[][]).map(([label,value])=><small className="student-profile-value" key={label}>{label}: <b dir={label==='تاريخ الميلاد'&&profile.birthDate?'ltr':'auto'}>{value}</b></small>)}</div></section>)}
 {profile.guardianConsent!==undefined&&<small className="student-profile-value">موافقة التقارير: <b>{profile.guardianConsent?'نعم':'لا'}</b></small>}</div>;
}
