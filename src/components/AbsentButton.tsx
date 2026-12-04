import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m47-absent-button.css';
// Students select a draft; teachers retain their existing server-confirmed state.
export function AbsentButton({mode,selected,disabled,pending=false,showSaved=selected,onClick}:{mode:'student'|'teacher';selected:boolean;disabled:boolean;pending?:boolean;showSaved?:boolean;onClick:()=>void}){
 const icon=useRef<HTMLSpanElement>(null),requested=useRef(false);
 useEffect(()=>{
  if(pending)return;
  if(!requested.current)return;
  requested.current=false;
  if(selected&&showSaved&&icon.current)return bindSelectionMotion(icon.current,'check');
 },[selected,pending,showSaved]);
 const className=mode==='student'?'plain status-select '+(selected?'absent':''):'plain attendance-state '+(pending?'absent attendance-pending':showSaved?'absent teacher-marked':'');
 return <button type="button" className={className} disabled={disabled} aria-pressed={selected} aria-busy={mode==='teacher'?pending:undefined} data-attendance-tone="absent" data-m47-absent={mode} onClick={()=>{if(disabled)return;if(!selected)requested.current=true;onClick();}}>
  {showSaved&&<span ref={icon} data-m47-icon="" aria-hidden="true"><UiIcon name="check"/></span>}
  {pending&&<span className="attendance-pending-ring" aria-hidden="true"/>}غائب{pending&&<small className="attendance-saving-label">جارٍ الحفظ</small>}
 </button>;
}
