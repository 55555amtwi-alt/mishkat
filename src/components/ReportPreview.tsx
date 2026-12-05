import {useEffect,useRef,type ReactNode} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m87-report-preview.css';
export function reportPreviewKey(student:string,start:string,end:string){return JSON.stringify([student,start,end]);}
export function ReportPreview({name,children,onClose}:{name:string;children:ReactNode;onClose:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null),cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  // Only mounted after a committed, authorized report response.
  heading.current?.focus();
  if(!cue.current||document.visibilityState==='hidden')return;
  const stop=bindSelectionMotion(cue.current,'count');
  const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};
  document.addEventListener('visibilitychange',hidden);
  return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};
 },[]);
 return <section className="staff-form m87-preview" data-m87-preview="" aria-label={'معاينة تقرير '+name}>
  <header className="m87-preview-head"><span className="m87-preview-cue" ref={cue} aria-hidden="true"><UiIcon name="book"/></span><h2 ref={heading} tabIndex={-1} data-m87-heading="">تقرير {name}</h2><button type="button" className="plain m87-preview-close" aria-label="إغلاق معاينة التقرير" onClick={onClose}><UiIcon name="close"/><span>إغلاق</span></button></header>
  {children}
  <button type="button" className="plain m87-preview-close" onClick={onClose}>إغلاق التقرير</button>
 </section>;
}
