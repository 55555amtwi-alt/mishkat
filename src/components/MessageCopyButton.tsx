import {useEffect,useRef,useState} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m80-message-copy.css';
export type CopyPhase='idle'|'pending'|'copied'|'error';
export async function copyConfirmed(authorize:()=>Promise<boolean>,write:()=>Promise<void>){if(!await authorize())throw Error('Paused');await write();}
export function MessageCopyButton({disabled=false,onCopy}:{disabled?:boolean;onCopy:()=>Promise<boolean>}){
 const [phase,setPhase]=useState<CopyPhase>('idle'),locked=useRef(false),live=useRef(true),cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{live.current=true;return()=>{live.current=false;};},[]);
 useEffect(()=>{if(phase!=='copied'&&phase!=='error')return;const timer=window.setTimeout(()=>setPhase('idle'),1800);return()=>window.clearTimeout(timer);},[phase]);
 useEffect(()=>{if(phase!=='copied'||disabled||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'check');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[phase,disabled]);
 async function activate(){if(disabled||locked.current)return;locked.current=true;setPhase('pending');try{const copied=await onCopy();if(live.current)setPhase(copied?'copied':'error');}catch{if(live.current)setPhase('error');}finally{locked.current=false;}}
 const shown=disabled&&phase!=='pending'?'idle':phase;
 return <button type="button" className="plain m80-copy-button" disabled={disabled||phase==='pending'} aria-busy={phase==='pending'} data-m80-phase={shown} onClick={()=>void activate()}><span ref={cue} className="m80-copy-cue" aria-hidden="true">{shown==='copied'?<UiIcon name="check"/>:shown==='error'?<UiIcon name="alert"/>:<svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>}</span><span aria-live="polite">{shown==='pending'?'جارٍ نسخ الرسالة…':shown==='copied'?'تم نسخ الرسالة':shown==='error'?'تعذر النسخ — حاول مجددًا':'نسخ الرسالة'}</span></button>;
}
