import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {animateComplexChoices} from '../lib/complex-choice-motion';
import '../m19-complex-choice.css';

export function ComplexChoiceCards({choices,onChoose,onCancel}:{choices:readonly {id:string;name:string}[];onChoose:(id:string)=>void;onCancel:()=>void}){
 const grid=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(grid.current)return animateComplexChoices(grid.current);},[choices]);
 return <section className="staff-form m19-complex-picker" aria-labelledby="m19-complex-heading">
  <h2 id="m19-complex-heading">اختر جهة التحفيظ</h2>
  <p className="muted">اختر الجهة التي تريد الدخول إليها. ستظهر فقط الجهات المصرح لك بها.</p>
  <div className="m19-complex-grid" ref={grid}>
   {choices.map(c=><button type="button" className="plain m19-complex-card" key={c.id} onClick={()=>onChoose(c.id)}>
    <span className="m19-complex-body"><span className="m19-complex-mark" aria-hidden="true"><UiIcon name="layers"/></span><span className="m19-complex-name">{c.name}</span><span className="m19-complex-arrow" aria-hidden="true"><UiIcon name="chevron"/></span></span>
   </button>)}
  </div>
  <button type="button" className="plain m19-complex-cancel" onClick={onCancel}>إلغاء وتسجيل الخروج</button>
 </section>;
}
