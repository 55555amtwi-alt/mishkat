import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m54-grade-select.css';

// Selecting a grade edits the draft; it does not confirm a saved assessment.
export function GradeSelect<G extends string>({kind,value,options,onChange}:{kind:'memorization'|'review';value:G|'';options:readonly G[];onChange:(value:G|'')=>void}){
 const target=useRef<HTMLSpanElement>(null),requested=useRef<G|''|null>(null);
 useEffect(()=>{
  const direct=requested.current===value;requested.current=null;
  if(direct&&value!==''&&target.current)return bindSelectionMotion(target.current,'check');
 },[value]);
 return <label data-m54-grade=""><span className="m54-grade-label"><span ref={target} data-m54-feedback="" aria-hidden="true"><UiIcon name="book"/></span>تقدير {kind==='memorization'?'الحفظ':'المراجعة'}</span><select required value={value} onChange={e=>{
  const next=e.target.value;if(next!==''&&!options.includes(next as G))return;
  const grade=next as G|'';if(grade!==value)requested.current=grade;onChange(grade);
 }}><option value="">اختر التقدير</option>{options.map(g=><option key={g}>{g}</option>)}</select></label>;
}
