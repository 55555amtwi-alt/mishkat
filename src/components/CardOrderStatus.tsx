import {useEffect,useRef} from 'react';
import {bindOrderConfirmation} from '../lib/card-order-motion';
import '../m28-card-order.css';

export function CardOrderStatus({active,busy,confirmed}:{active:boolean;busy:boolean;confirmed:boolean}){
 const root=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{if(active&&confirmed&&root.current)return bindOrderConfirmation(root.current);},[active,confirmed]);
 if(!busy&&!confirmed)return null;
 return <div className="m28-save-status" data-state={confirmed?'confirmed':'pending'} ref={root} role="status">
  {confirmed?<><span data-m28-confirm-icon="" aria-hidden="true">✓</span><span>تم حفظ ترتيب البطاقات.</span></>:<><span className="m28-pending-icon" aria-hidden="true">…</span><span>جارٍ حفظ ترتيب البطاقات…</span></>}
 </div>;
}
