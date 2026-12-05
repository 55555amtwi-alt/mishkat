import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m72-hifz-mark.css';

export type HifzMark='memorized'|'review'|'none';
export type MarkFeedback={key:string;action:HifzMark;phase:'pending'|'success'|'error'};
const labels:Record<HifzMark,string>={memorized:'تم الحفظ',review:'تحتاج مراجعة',none:'إلغاء العلامة'};
export function HifzMarkActions({verseKey,saving,disabled,feedback,notice,demo,onMark}:{verseKey:string;saving:boolean;disabled:boolean;feedback:MarkFeedback|null;notice:string;demo:boolean;onMark:(state:HifzMark)=>void}){
 const result=feedback?.key===verseKey?feedback:null;
 const phase=saving?'pending':result&&notice&&result.phase!=='pending'?result.phase:'idle';
 const active=saving?result:phase!=='idle'?result:null;
 const cue=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(phase==='success'&&active&&cue.current)return bindSelectionMotion(cue.current,'check');},[phase,active]);
 return <div className="m72-mark-panel" data-m72-phase={phase}>
  <div className="m72-mark-actions" role="group" aria-label="علامة تقدم الآية" aria-busy={saving}>
   <button type="button" className="primary" data-m72-action="memorized" disabled={saving||disabled} onClick={()=>onMark('memorized')}><UiIcon name="book"/>{labels.memorized}</button>
   <button type="button" className="plain" data-m72-action="review" disabled={saving||disabled} onClick={()=>onMark('review')}><UiIcon name="refresh"/>{labels.review}</button>
   <button type="button" className="plain" data-m72-action="none" disabled={saving||disabled} onClick={()=>onMark('none')}><UiIcon name="close"/>{labels.none}</button>
  </div>
  {phase!=='idle'&&<div className="m72-mark-status" data-m72-status={phase} data-m72-result={active?.action} role={phase==='error'?'alert':'status'} aria-atomic="true">
   <span ref={cue} data-m72-cue="" aria-hidden="true"><UiIcon name={phase==='pending'?'refresh':phase==='error'?'alert':'check'}/></span>
   <div>{active&&<small>{phase==='pending'?'العملية المطلوبة: ':phase==='success'?(demo?'آخر عملية محاكاة: ':'آخر عملية مؤكدة: '):'العملية غير المكتملة: '}{labels[active.action]}</small>}<p>{phase==='pending'?(active?'جارٍ حفظ التقدم…':'جارٍ إكمال عملية لآية أخرى…'):notice}</p></div>
  </div>}
 </div>;
}
