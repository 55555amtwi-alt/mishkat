import {useEffect,useRef} from 'react';
import {animateAssistantWaiting} from '../lib/assistant-waiting-motion';
import '../m97-assistant-loading.css';
export function AssistantWaiting(){const root=useRef<HTMLSpanElement>(null);useEffect(()=>{if(root.current)return animateAssistantWaiting(root.current);},[]);return <span ref={root} className="mishkat-loading-dots m97-waiting-dots" aria-hidden="true"><i/><i/><i/></span>;}
export function AssistantWaitingStatus({waiting}:{waiting:boolean}){return <span className="m97-waiting-status" role="status">{waiting?'جارٍ انتظار رد المساعد…':''}</span>;}
