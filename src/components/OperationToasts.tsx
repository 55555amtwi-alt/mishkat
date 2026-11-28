import {useEffect,useRef,useState} from 'react';
import {toastEvent,type ToastDetail} from '../lib/toasts';
import {UiIcon} from './Ui';
type Item=ToastDetail&{id:number;expires:number;started:number};
export function OperationToasts({scope}:{scope:string}){
 const [items,setItems]=useState<Item[]>([]),seq=useRef(0);
 useEffect(()=>{setItems([]);const receive=(event:Event)=>{const d=(event as CustomEvent<ToastDetail>).detail;if(!d||typeof d.message!=='string'||!Number.isFinite(d.duration))return;const started=Date.now(),id=++seq.current;setItems(old=>[...old.filter(i=>i.expires>started),{...d,id,started,expires:started+d.duration}].sort((a,b)=>a.expires-b.expires||a.id-b.id));};window.addEventListener(toastEvent,receive);return()=>window.removeEventListener(toastEvent,receive);},[scope]);
 useEffect(()=>{if(!items.length)return;const timer=window.setTimeout(()=>setItems(old=>old.filter(i=>i.expires>Date.now())),Math.max(0,items[0].expires-Date.now())+10);return()=>window.clearTimeout(timer);},[items]);
 return <div className="operation-toasts" role="region" aria-label="تنبيهات العمليات" aria-live="polite">{items.map(i=><article className="operation-toast" key={i.id}><UiIcon name="check"/><span>{i.message}</span><button type="button" className="toast-close" aria-label="إغلاق التنبيه" onClick={()=>setItems(old=>old.filter(x=>x.id!==i.id))}><UiIcon name="close"/></button><div className="toast-track" aria-hidden="true"><i style={{animationDuration:i.duration+'ms'}}/></div></article>)}</div>;
}
