import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m94-assistant-icon.css';
export function assistantLauncherLabel(open:boolean,unread:number){return (open?'إغلاق مساعد مشكاة':'فتح مساعد مشكاة')+(unread>0?' · '+unread+' إشعار تطوير غير مقروء':'');}
export function useAssistantIconMotion(open:boolean){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef(open);
 useEffect(()=>{const changed=previous.current!==open;previous.current=open;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[open]);
 return cue;
}
