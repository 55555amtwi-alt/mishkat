import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m48-excused-button.css';
// Students select a draft; teachers retain their existing server-confirmed state.
export function ExcusedButton({mode,selected,disabled,pending=false,showSaved=selected,onClick}:{mode:'student'|'teacher';selected:boolean;disabled:boolean;pending?:boolean;showSaved?:boolean;onClick:()=>void}){
 const icon=useRef<HTMLSpanElement>(null),requested=useRef(false);
 useEffect(()=>{
  if(pending)return;
  if(!requested.current)return;
  requested.current=false;
  if(selected&&showSaved&&icon.current)return bindSelectionMotion(icon.current,'check');
 },[selected,pending,showSaved]);
 const className=mode==='student'?'plain status-select '+(selected?'excused':''):'plain attendance-state '+(pending?'excused attendance-pending':showSaved?'excused teacher-marked':'');
 return <button type="button" className={className} disabled={disabled} aria-pressed={selected} aria-busy={mode==='teacher'?pending:undefined} data-attendance-tone="excused" data-m48-excused={mode} onClick={()=>{if(disabled)return;if(!selected)requested.current=true;onClick();}}>
  {showSaved&&<span ref={icon} data-m48-icon="" aria-hidden="true"><UiIcon name="check"/></span>}
  {pending&&<span className="attendance-pending-ring" aria-hidden="true"/>}مستأذن{pending&&<small className="attendance-saving-label">جارٍ الحفظ</small>}
 </button>;
}
