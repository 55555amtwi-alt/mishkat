import {useEffect,useRef} from 'react';
import {periodChoices,type PeriodChoice} from '../lib/period-choices';
import {bindPeriodSelection} from '../lib/period-selection-motion';
import '../m26-period-selection.css';

export function PeriodQuickSelect({today,start,end,onSelect}:{today:string;start:string;end:string;onSelect:(choice:PeriodChoice)=>void}){
 const root=useRef<HTMLDivElement|null>(null);
 const choices=periodChoices(today);
 const selected=choices.find(p=>p.start===start&&p.end===end)?.id;
 useEffect(()=>{if(root.current&&selected)return bindPeriodSelection(root.current);},[selected,start,end]);
 return <div className="m26-period" ref={root} role="group" aria-label="اختيار فترة سريعة">
  <div className="m26-period-title">فترات سريعة</div>
  <div className="m26-period-options">{choices.map(p=><button key={p.id} type="button" className="plain m26-period-option" aria-pressed={selected===p.id} onClick={()=>onSelect(p)}><span>{p.label}</span><span data-m26-indicator="" aria-hidden="true"/></button>)}</div>
 </div>;
}
