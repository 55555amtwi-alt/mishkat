import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m69-mushaf-open.css';

export function MushafDisclosure({checked,hidden,onChange}:{checked:boolean;hidden:boolean;onChange:(checked:boolean)=>void}){
 const cue=useRef<HTMLSpanElement>(null),requested=useRef<boolean|null>(null);
 useEffect(()=>{const direct=requested.current===checked;requested.current=null;if(direct&&cue.current)return bindSelectionMotion(cue.current,'check');},[checked]);
 return <div className="m69-disclosure" data-m69-disclosure={checked?(hidden?'concealed':'open'):'closed'}><label className="staff-check"><input type="checkbox" checked={checked} onChange={e=>{requested.current=e.target.checked;onChange(e.target.checked);}}/><span ref={cue} data-m69-cue="" aria-hidden="true"><UiIcon name="book"/></span> عرض صفحة المصحف</label>{checked&&hidden&&<small role="status">عرض المصحف مؤجل أثناء إخفاء الآية للتسميع.</small>}</div>;
}
