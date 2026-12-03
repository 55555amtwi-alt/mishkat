export function NationalityField({value,onChange,required=true}:{value:string;onChange:(v:string)=>void;required?:boolean}){
 return <label className="student-nationality">الجنسية<input type="text" required={required} maxLength={100} value={value} placeholder="اكتب الجنسية" autoComplete="off" aria-invalid={!!value&&value.trim().length<2} onChange={e=>{const v=e.target.value;e.target.setCustomValidity((v.trim().length<2&&(required||!!v))?'اكتب الجنسية بحرفين على الأقل.':'');onChange(v);}}/><small className="muted">أدخل الجنسية كما هي في الوثيقة الرسمية.</small></label>;
}
