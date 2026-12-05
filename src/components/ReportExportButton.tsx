import {useEffect,useRef,useState} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m86-report-export.css';
type ExportKind='csv'|'print';
type Phase='idle'|'requested'|'error';
export function requestReportExport(action:()=>void):'requested'|'error'{try{action();return 'requested';}catch{return 'error';}}
export function ReportExportButton({kind,label,disabled=false,onClick}:{kind:ExportKind;label:string;disabled?:boolean;onClick:()=>void}){
 const [phase,setPhase]=useState<Phase>('idle'),cue=useRef<HTMLSpanElement>(null),locked=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),stop=useRef<(()=>void)|undefined>(undefined);
 useEffect(()=>{const cleanup=()=>{stop.current?.();stop.current=undefined;};const hidden=()=>{if(document.visibilityState==='hidden')cleanup();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);cleanup();clearTimeout(timer.current);locked.current=false;};},[]);
 function activate(){
  if(disabled||locked.current)return;
  locked.current=true;stop.current?.();stop.current=undefined;
  // Keep browser download/print inside the original trusted activation.
  const next=requestReportExport(onClick);setPhase(next);
  if(next==='requested'&&cue.current&&document.visibilityState!=='hidden')stop.current=bindSelectionMotion(cue.current,'count');
  timer.current=setTimeout(()=>{locked.current=false;setPhase('idle');},1800);
 }
 const feedback=phase==='error'?'تعذر طلب التصدير. حاول مجددًا.':phase==='requested'?(kind==='csv'?'تم طلب التنزيل من المتصفح.':'تم طلب الطباعة من المتصفح.'):'';
 return <span className="m86-export-action" data-m86-kind={kind}><button type="button" className="plain m86-export-button" disabled={disabled} aria-disabled={disabled||phase!=='idle'} data-m86-phase={phase} onClick={activate}><span ref={cue} className="m86-export-cue" aria-hidden="true"><UiIcon name={kind==='csv'?'download':'print'}/></span><span>{label}</span></button><small role="status" className="m86-export-status">{feedback}</small></span>;
}
