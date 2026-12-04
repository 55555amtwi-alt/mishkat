import {useEffect,useRef,useState} from 'react';
import {UiIcon} from './Ui';
import {motionAllowed} from '../lib/ui-motion';
import {startMetricCount} from '../lib/metric-count-motion';
import '../m53-recitation-metrics.css';

type Amount={lines:number;pages:number}|null;
// Only the view interpolates. The form's measured range remains authoritative.
export function RecitationCount({value}:{value:number|null}){
 const [shown,setShown]=useState(value),current=useRef<number|null>(value),node=useRef<HTMLElement>(null);
 useEffect(()=>{
  let live=true;
  const finish=()=>{if(live){current.current=value;setShown(value);}};
  const from=current.current,rect=node.current?.getBoundingClientRect();
  if(value===null||from===null||from===value||!motionAllowed()||!rect||!rect.width||!rect.height||rect.bottom<=0||rect.top>=window.innerHeight){finish();return;}
  const stop=startMetricCount(from,value,n=>{if(live){current.current=n;setShown(Math.round(n));}},finish);
  return()=>{live=false;stop();};
 },[value]);
 // Invalid range must hide any previous count immediately, including before effects run.
 return <strong ref={node} className="m53-count" aria-label={value===null?'غير محدد':String(value)}><span aria-hidden="true">{value===null?'—':shown??value}</span></strong>;
}
export function RecitationMetrics({amount}:{amount:Amount}){
 return <div className="stats m53-recitation-metrics" role="group" aria-label="مقدار نطاق الرصد قبل الاعتماد" data-m53-valid={amount!==null}>
  <article data-m53-metric="lines"><small><span aria-hidden="true"><UiIcon name="layers"/></span>الأسطر المشمولة (تلقائي)</small><RecitationCount value={amount?.lines??null}/></article>
  <article data-m53-metric="pages"><small><span aria-hidden="true"><UiIcon name="book"/></span>الأوجه المكتملة (تلقائي)</small><RecitationCount value={amount?.pages??null}/></article>
 </div>;
}
