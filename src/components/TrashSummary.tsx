import {useEffect,useRef} from 'react';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import {UiIcon} from './Ui';
import '../m92-trash-recovery.css';
export type TrashKind='account'|'circle';
export type TrashSummaryState='loading'|'restoring'|'stale'|'ready';
export function trashSummaryState(loading:boolean,restoring:boolean,needsReload:boolean):TrashSummaryState{return loading?'loading':restoring?'restoring':needsReload?'stale':'ready';}
export function TrashSummary({kind,count,state}:{kind:TrashKind;count:number;state:TrashSummaryState}){
 const cue=useRef<HTMLSpanElement>(null),previous=useRef<string|null>(null);
 const signature=kind+':'+count;
 useEffect(()=>{if(state!=='ready')return;const changed=previous.current!==signature;previous.current=signature;if(!changed||!cue.current||document.visibilityState==='hidden')return;const stop=bindSelectionMotion(cue.current,'count');const hidden=()=>{if(document.visibilityState==='hidden')stop?.();};document.addEventListener('visibilitychange',hidden);return()=>{document.removeEventListener('visibilitychange',hidden);stop?.();};},[signature,state]);
 const label=kind==='account'?'الحسابات':'الحلقات';
 return <div className="m92-trash-summary" data-m92-state={state}><span ref={cue} className="m92-trash-cue" aria-hidden="true"><UiIcon name="trash"/></span><div className="m92-trash-copy"><strong>{label} المحذوفة</strong><small role="status">{state==='loading'?'جارٍ تحديث القائمة…':state==='restoring'?'جارٍ تنفيذ طلب الاسترجاع…':state==='stale'?'القائمة بحاجة إلى تحديث قبل أي استرجاع آخر.':'عدد العناصر في القائمة المحمّلة: '+count.toLocaleString('ar-SA')}</small></div>{state==='ready'&&<strong className="m92-trash-count" aria-hidden="true">{count.toLocaleString('ar-SA')}</strong>}</div>;
}
