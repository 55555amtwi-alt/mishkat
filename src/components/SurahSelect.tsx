import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m51-surah-select.css';
type Option={number:number;name:string};
// Native selection remains authoritative; animate only a direct, reflected change.
export function SurahSelect({title,value,options,onChange}:{title:string;value:number;options:readonly Option[];onChange:(value:number)=>void}){
 const target=useRef<HTMLSpanElement>(null),requested=useRef<number|null>(null);
 useEffect(()=>{
  const direct=requested.current===value;requested.current=null;
  if(direct&&target.current)return bindSelectionMotion(target.current,'check');
 },[value]);
 return <label data-m51-surah=""><span className="m51-surah-label"><span ref={target} data-m51-feedback="" aria-hidden="true"><UiIcon name="book"/></span>{title} السورة</span><select value={value} onChange={e=>{const next=Number(e.target.value);if(next!==value)requested.current=next;onChange(next);}}>{options.map(s=><option key={s.number} value={s.number}>{s.name}</option>)}</select></label>;
}
