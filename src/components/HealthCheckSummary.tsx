import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m93-system-health.css';
export type HealthState='pending'|'unknown'|'error'|'review'|'ready';
export function healthState(busy:boolean,error:boolean,health:{databaseOk:boolean;rosterOk:boolean}|null):HealthState{return busy?'pending':error?'error':!health?'unknown':health.databaseOk&&health.rosterOk?'ready':'review';}
export function integrityState(busy:boolean,error:boolean,scan:{checks:readonly {ok:boolean;count:number|null}[]}|null):HealthState{return busy?'pending':error?'error':!scan||!scan.checks.length?'unknown':scan.checks.every(c=>c.ok&&c.count===0)?'ready':'review';}
const labels={health:{pending:'جارٍ قياس صحة النظام…',unknown:'لم تظهر نتيجة فحص بعد',error:'تعذر طلب فحص الصحة',review:'بعض فحوص الصحة تعذرت',ready:'نجح فحص قاعدة البيانات وقراءة الحسابات'},integrity:{pending:'جارٍ فحص سلامة البيانات…',unknown:'لم تظهر نتيجة فحص السلامة بعد',error:'تعذر طلب فحص السلامة',review:'توجد ملاحظات أو فحوص متعذرة',ready:'الفحوص المنفذة بلا ملاحظات'}} as const;
export function HealthCheckSummary({kind,state,checkedAt}:{kind:'health'|'integrity';state:HealthState;checkedAt:number|null}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef<string|null>(null);
 useEffect(()=>{if(checkedAt===null||!(state==='ready'||state==='review'))return;const signature=kind+':'+checkedAt+':'+state,changed=previous.current!==signature;previous.current=signature;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[kind,state,checkedAt]);
 return <div className="m93-health-summary" data-m93-kind={kind} data-m93-state={state}><span className="m93-health-cue" ref={cue} aria-hidden="true"><UiIcon name={state==='ready'?'check':state==='review'||state==='error'?'alert':'shield'}/></span><div><strong>{kind==='health'?'نتيجة فحص الصحة':'نتيجة فحص سلامة البيانات'}</strong><small role="status">{labels[kind][state]}</small></div></div>;
}
