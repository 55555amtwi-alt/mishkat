import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m50-recitation-kind.css';

export type RecitationKind='memorization'|'review';
type Section='all'|RecitationKind;
const labels={all:'الكل',memorization:'الحفظ',review:'المراجعة'};
// Animate direct selection only, never imply that a recitation was saved.
function useSelectionFeedback(selected:boolean,disabled=false){
 const target=useRef<HTMLSpanElement>(null),requested=useRef(false);
 useEffect(()=>{
  if(!requested.current)return;
  requested.current=false;
  if(selected&&!disabled&&target.current)return bindSelectionMotion(target.current,'check');
 },[selected,disabled]);
 return {target,activate:(action:()=>void)=>{if(disabled)return;if(!selected)requested.current=true;action();}};
}
export function RecitationSectionButton({section,selected,onClick}:{section:Section;selected:boolean;onClick:()=>void}){
 const {target,activate}=useSelectionFeedback(selected);
 return <button type="button" className={'plain '+(selected?'selected':'')} aria-pressed={selected} data-m50-section={section} onClick={()=>activate(onClick)}><span ref={target} data-m50-feedback="">{labels[section]}</span></button>;
}
export function RecitationKindButton({kind,expanded,blocked,recorded,noRecitation,onClick}:{kind:RecitationKind;expanded:boolean;blocked:boolean;recorded:boolean;noRecitation:boolean;onClick:()=>void}){
 const {target,activate}=useSelectionFeedback(expanded,blocked);
 return <button type="button" disabled={blocked} aria-expanded={expanded} className={'recitation-state '+(blocked?'milestone':recorded?'recorded':'pending')+(expanded?' active-record':'')} data-m50-kind={kind} onClick={()=>activate(onClick)}><span ref={target} data-m50-feedback="" aria-hidden="true"><UiIcon name={blocked?'shield':recorded?'check':'book'}/></span><span>{labels[kind]} · {blocked?'مرحلية – لا حفظ':recorded?(noRecitation?'تم رصد لم يسمع':'تم الرصد · تعديل'):'رصد'}</span></button>;
}
