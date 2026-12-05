import {useEffect,useRef} from 'react';
import {UiIcon} from './Ui';
import {validHifzRange} from '../lib/hifz-range';
import {bindSelectionMotion} from '../lib/account-selection-motion';
import '../m62-hifz-range.css';
const fmt=(n:number)=>n.toLocaleString('ar-SA');
// The selected count is exact at every frame. Only its decorative cue moves.
export function HifzRangeSummary({surah,from,to,max}:{surah:number;from:number;to:number;max:number}){
 const valid=validHifzRange(from,to,max),count=valid?to-from+1:0;
 const marker=useRef<HTMLSpanElement>(null),revision=JSON.stringify([surah,from,to,max]),previous=useRef(revision);
 useEffect(()=>{
  const changed=previous.current!==revision;previous.current=revision;
  if(changed&&valid&&marker.current)return bindSelectionMotion(marker.current,'count');
 },[revision,valid]);
 return <div className="hifz-range-summary m62-range-summary" data-m62-count={count}><span ref={marker} data-m62-cue="" aria-hidden="true"><UiIcon name="book"/></span><div><div role="status" aria-atomic="true"><b data-m62-exact="">{fmt(count)} آية محددة</b></div><small>إجمالي آيات السورة: {fmt(max)}</small>{valid&&<><progress aria-label="مقدار النطاق المحدد من السورة، وليس إنجاز الحفظ" value={count} max={max}/><small>النطاق المحدد من السورة — ليس إنجاز الحفظ</small></>}</div></div>;
}
