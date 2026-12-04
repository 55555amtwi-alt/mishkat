import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m52-verse-page.css';
// Feedback follows the controlled value, not a saved-record state.
function useRangeFeedback<T>(value:T,allowed=true){
 const target=useRef<HTMLSpanElement>(null),requested=useRef<{value:T}|null>(null);
 useEffect(()=>{const direct=requested.current!==null&&requested.current.value===value;requested.current=null;if(direct&&allowed&&target.current)return bindSelectionMotion(target.current,'check');},[value,allowed]);
 return {target,request:(next:T)=>{if(next!==value)requested.current={value:next};}};
}
export function RangeModeButton({mode,selected,onClick}:{mode:'verses'|'pages';selected:boolean;onClick:()=>void}){
 const {target,request}=useRangeFeedback(selected);
 return <button type="button" className={'plain '+(selected?'selected':'')} aria-pressed={selected} data-m52-mode={mode} onClick={()=>{request(true);onClick();}}><span ref={target} data-m52-feedback="" aria-hidden="true"><UiIcon name={mode==='verses'?'book':'layers'}/></span>{mode==='verses'?'من آية إلى آية':'من صفحة إلى صفحة'}</button>;
}
export function AyahSelect({title,value,options,onChange}:{title:string;value:number;options:readonly number[];onChange:(value:number)=>void}){
 const {target,request}=useRangeFeedback(value);
 return <label data-m52-ayah=""><span className="m52-label"><span ref={target} data-m52-feedback="" aria-hidden="true"><UiIcon name="book"/></span>{title} الآية</span><select value={value} onChange={e=>{const next=Number(e.target.value);request(next);onChange(next);}}>{options.map(n=><option key={n}>{n}</option>)}</select></label>;
}
export function PageRangeInput({title,value,placeholder,validRange,onChange}:{title:string;value:string;placeholder:string;validRange:boolean;onChange:(value:string)=>void}){
 const target=useRef<HTMLSpanElement>(null),initial=useRef<string|null>(null),cleanup=useRef<(()=>void)|undefined>(undefined);
 useEffect(()=>()=>cleanup.current?.(),[]);
 return <label data-m52-page=""><span className="m52-label"><span ref={target} data-m52-feedback="" aria-hidden="true"><UiIcon name="layers"/></span>{title} صفحة</span><input type="text" inputMode="numeric" maxLength={3} value={value} placeholder={placeholder} onFocus={()=>{initial.current=value;cleanup.current?.();}} onChange={e=>onChange(e.target.value)} onBlur={()=>{const changed=initial.current!==null&&initial.current!==value;initial.current=null;if(changed&&validRange&&target.current){cleanup.current?.();cleanup.current=bindSelectionMotion(target.current,'check');}}}/></label>;
}
