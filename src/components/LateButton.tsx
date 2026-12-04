import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m49-late-button.css';
// Late is a student-only draft selection, never a teacher attendance state.
export function LateButton({selected,disabled,onClick}:{selected:boolean;disabled:boolean;onClick:()=>void}){
 const icon=useRef<HTMLSpanElement>(null),requested=useRef(false);
 useEffect(()=>{
  if(!requested.current)return;
  requested.current=false;
  if(selected&&icon.current)return bindSelectionMotion(icon.current,'check');
 },[selected]);
 return <button type="button" className={'plain status-select '+(selected?'late':'')} disabled={disabled} aria-pressed={selected} data-attendance-tone="late" data-m49-late="student" onClick={()=>{if(disabled)return;if(!selected)requested.current=true;onClick();}}>
  {selected&&<span ref={icon} data-m49-icon="" aria-hidden="true"><UiIcon name="check"/></span>}متأخر
 </button>;
}
