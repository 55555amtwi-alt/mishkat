import surahs from '../surahs.json';
import {parseLearningStart} from '../lib/learning-plan';
type Direction=''|'ascending'|'descending';
export function directionLabel(value:string|null|undefined){return value==='descending'?'من سورة الناس إلى سورة البقرة':value==='ascending'?'من سورة البقرة إلى سورة الناس':'غير محدد (السلوك السابق)';}
export function DirectionSelect({title,value,onChange,required=false}:{title:string;value:Direction;onChange:(value:Direction)=>void;required?:boolean}){return <label>{title}<select required={required} value={value} onChange={e=>onChange(e.target.value as Direction)}><option value="">{required?'اختر الاتجاه':'غير محدد (السلوك السابق)'}</option><option value="descending">من سورة الناس إلى سورة البقرة</option><option value="ascending">من سورة البقرة إلى سورة الناس</option></select></label>;}

export function LearningStart({title,value,onChange}:{title:string;value:string;onChange:(value:string)=>void}){
 const parsed=parseLearningStart(value);
 const surah=parsed?.surah??0,ayah=parsed?.ayah??1;
 return <fieldset className="staff-form"><legend>{title}</legend><label>السورة<select required={!value} value={surah||''} onChange={e=>onChange(e.target.value?e.target.value+': 1':'')}><option value="">اختر السورة</option>{surahs.map(s=><option key={s.number} value={s.number}>{s.name}</option>)}</select></label>{surah>0&&<label>الآية<select required value={ayah} onChange={e=>onChange(surah+': '+e.target.value)}>{Array.from({length:surahs[surah-1].count},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>}{value&&!parsed&&<label>القيمة السابقة (اختر السورة لتحديثها)<input value={value} readOnly/></label>}</fieldset>;
}
export function learningStartLabel(value:string|null|undefined){const parsed=parseLearningStart(value);return parsed?surahs[parsed.surah-1].name+'، الآية '+parsed.ayah:value||'غير مسجلة';}
