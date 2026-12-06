import {useEffect,useRef,type ReactNode} from 'react';
import {animateAssistantWindow} from '../lib/assistant-window-motion';
import {UiIcon} from './Ui';
import '../m95-assistant-window.css';
export function AssistantWindow({children,onClose}:{children:ReactNode;onClose:()=>void}){
 const panel=useRef<HTMLElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true});if(panel.current)return animateAssistantWindow(panel.current);},[]);
 return <section ref={panel} id="m95-assistant-window" className="assistant-dialog m95-assistant-window" data-m95-window="" role="dialog" aria-modal="false" aria-labelledby="m95-assistant-title" onKeyDown={e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!e.nativeEvent.isComposing){e.preventDefault();e.stopPropagation();onClose();}}}><div className="dashboard-heading"><h2 id="m95-assistant-title" ref={heading} tabIndex={-1}>مشكاة · مساعد الموقع</h2><button type="button" className="plain m95-assistant-close" onClick={onClose} aria-label="إغلاق"><UiIcon name="close"/></button></div>{children}</section>;
}
