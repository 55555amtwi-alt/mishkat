import {useEffect,useRef,type ReactNode} from 'react';
import {bindCustomizationMotion} from '../lib/card-customization-motion';
import '../m27-card-customization.css';

export function CardCustomizationPanel({active,selected,total,children}:{active:boolean;selected:number;total:number;children:ReactNode}){
 const root=useRef<HTMLElement|null>(null);
 useEffect(()=>{if(active&&root.current)return bindCustomizationMotion(root.current,'panel');},[active]);
 return <section className="staff-form m27-customization" ref={root}>
  <div className="m27-summary"><b>البطاقات المختارة للعرض</b><span><bdi>{selected} / {total}</bdi></span></div>
  <p className="muted m27-draft-note">معاينة الاختيارات فقط؛ لا تُطبّق التغييرات إلا بعد حفظها بنجاح.</p>
  {children}
 </section>;
}
export function CardCustomizationRow({active,selected,children}:{active:boolean;selected:boolean;children:ReactNode}){
 const root=useRef<HTMLDivElement|null>(null),previous=useRef(selected);
 useEffect(()=>{const changed=previous.current!==selected;previous.current=selected;if(active&&changed&&root.current)return bindCustomizationMotion(root.current,'selection');},[active,selected]);
 return <div className="dashboard-preference-row m27-preference-row" ref={root} data-m27-row="" data-selected={selected}>
  {children}
  <span className="m27-selection-state" data-m27-marker="" aria-hidden="true">{selected?'✓ ظاهر':'— مخفي'}</span>
 </div>;
}
