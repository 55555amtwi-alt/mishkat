import {animateErrorToast} from '../lib/error-toast-motion';
import '../m77-error-toast.css';
import {animateSuccessToast} from '../lib/success-toast-motion';
import '../m76-success-toast.css';
import {useEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import {toastEvent,type ToastDetail} from '../lib/toasts';
import {UiIcon} from './Ui';
type Item=ToastDetail&{id:number;expires:number;started:number};
export function ToastSymbol({error}:{error:boolean}){const ref=useRef<HTMLSpanElement|null>(null);useEffect(()=>{if(ref.current)return error?animateErrorToast(ref.current):animateSuccessToast(ref.current);},[error]);return <span ref={ref} data-m76-success={error?undefined:""} data-m77-error={error?"":undefined} aria-hidden="true" className={"toast-symbol "+(error?"toast-symbol-error":"toast-symbol-success")}><UiIcon name={error?'alert':'check'}/></span>;}
export function OperationToasts({scope}:{scope:string}){
 const [items,setItems]=useState<Item[]>([]),seq=useRef(0);
 useEffect(()=>{setItems([]);const receive=(event:Event)=>{const d=(event as CustomEvent<ToastDetail>).detail;if(!d||typeof d.message!=='string'||!Number.isFinite(d.duration))return;const started=Date.now(),id=++seq.current;setItems(old=>[...old.filter(i=>i.expires>started),{...d,id,started,expires:started+d.duration}].sort((a,b)=>a.expires-b.expires||a.id-b.id));};window.addEventListener(toastEvent,receive);return()=>window.removeEventListener(toastEvent,receive);},[scope]);
 useEffect(()=>{if(!items.length)return;const timer=window.setTimeout(()=>setItems(old=>old.filter(i=>i.expires>Date.now())),Math.max(0,items[0].expires-Date.now())+10);return()=>window.clearTimeout(timer);},[items]);
 return <div className="operation-toasts" role="region" aria-label="تنبيهات العمليات" aria-live="polite">{items.map(i=><article className={'operation-toast '+(i.kind==='error'?'toast-error':'toast-success')} key={i.id} role={i.kind==='error'?'alert':'status'}><ToastSymbol error={i.kind==='error'}/><div className="toast-copy"><strong>{i.kind==='error'?'تعذر التنفيذ':'تم بنجاح'}</strong><span>{i.message}</span></div><button type="button" className="toast-close" aria-label="إغلاق التنبيه" onClick={()=>setItems(old=>old.filter(x=>x.id!==i.id))}><UiIcon name="close"/></button><div className="toast-track" aria-hidden="true"><i style={{...({'--toast-duration':i.duration+'ms'} as CSSProperties),animationDuration:i.duration+'ms',animationDelay:-Math.max(0,Math.min(i.duration,Date.now()-i.started))+'ms'}}/></div></article>)}</div>;
}
