import {useEffect,useRef,useState} from 'react';
import {bindMessageSendMotion} from '../lib/message-send-motion';
import {notifyError} from '../lib/toasts';
import '../m79-message-send.css';
export function MessageSendButton({className='plain',disabled=false,label,pendingLabel='جارٍ التحقق وتجهيز الرسالة…',confirmText,onSend}:{className?:string;disabled?:boolean;label:string;pendingLabel?:string;confirmText?:string;onSend:()=>void|Promise<void>}){
 const [pending,setPending]=useState(false),locked=useRef(false),cue=useRef<HTMLSpanElement>(null),live=useRef(true);
 useEffect(()=>{live.current=true;return()=>{live.current=false;};},[]);
 useEffect(()=>{if(pending&&cue.current)return bindMessageSendMotion(cue.current);},[pending]);
 async function activate(){if(disabled||locked.current)return;if(confirmText&&!window.confirm(confirmText))return;locked.current=true;setPending(true);
  try{await onSend();}catch{if(live.current)notifyError('تعذر إكمال طلب الرسالة.');}finally{locked.current=false;if(live.current)setPending(false);}
 }
 return <button type="button" className={className+' m79-send-button'} data-m79-send={pending?'pending':'idle'} disabled={disabled||pending} aria-busy={pending} onClick={()=>void activate()}><span ref={cue} data-m79-cue="" aria-hidden="true"><svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/></svg></span><span>{pending?pendingLabel:label}</span></button>;
}
