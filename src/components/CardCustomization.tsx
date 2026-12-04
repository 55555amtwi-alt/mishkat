import {useEffect,useLayoutEffect,useRef,type ReactNode} from 'react';
import {captureCardOrder,bindCardOrderMotion,type CardOrderSnapshot} from '../lib/card-order-motion';
import {bindCustomizationMotion} from '../lib/card-customization-motion';
import '../m27-card-customization.css';

export function CardCustomizationPanel({active,selected,total,orderKey='',children}:{active:boolean;selected:number;total:number;orderKey?:string;children:ReactNode}){
 const root=useRef<HTMLElement|null>(null);
 const snapshot=useRef<CardOrderSnapshot|null>(null),lastOrder=useRef(orderKey),entrance=useRef<(()=>void)|undefined>(undefined);
 useEffect(()=>{if(active&&root.current){entrance.current=bindCustomizationMotion(root.current,'panel');return()=>{entrance.current?.();entrance.current=undefined;};}},[active]);
 useLayoutEffect(()=>{
  const el=root.current;if(!active||!el){snapshot.current=null;lastOrder.current=orderKey;return;}
  const before=snapshot.current,changed=lastOrder.current!==orderKey;
  if(changed){entrance.current?.();entrance.current=undefined;}
  snapshot.current=captureCardOrder(el);lastOrder.current=orderKey;
  if(changed&&before)return bindCardOrderMotion(el,before);
 },[active,orderKey]);
 return <section className="staff-form m27-customization" ref={root}>
  <div className="m27-summary"><b>البطاقات المختارة للعرض</b><span><bdi>{selected} / {total}</bdi></span></div>
  <p className="muted m27-draft-note">معاينة الاختيارات فقط؛ لا تُطبّق التغييرات إلا بعد حفظها بنجاح.</p>
  {children}
 </section>;
}
export function CardCustomizationRow({active,selected,metricKey,children}:{active:boolean;selected:boolean;metricKey?:string;children:ReactNode}){
 const root=useRef<HTMLDivElement|null>(null),previous=useRef(selected);
 useEffect(()=>{const changed=previous.current!==selected;previous.current=selected;if(active&&changed&&root.current)return bindCustomizationMotion(root.current,'selection');},[active,selected]);
 return <div className="dashboard-preference-row m27-preference-row" ref={root} data-m27-row="" data-m28-key={metricKey} data-selected={selected}>
  {children}
  <span className="m27-selection-state" data-m27-marker="" aria-hidden="true">{selected?'✓ ظاهر':'— مخفي'}</span>
 </div>;
}
