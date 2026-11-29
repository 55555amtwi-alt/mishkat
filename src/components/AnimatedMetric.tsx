import {useEffect,useRef,useState} from 'react';
import {motionAllowed} from '../lib/ui-motion';

// Only animate actual numeric metrics (including percentages), never placeholders or labels.
function parseMetric(value:string|number){
 if(typeof value==='number')return Number.isFinite(value)?{number:value,suffix:'',digits:String(value).split('.')[1]?.length??0}:null;
 const match=/^(-?\d+(?:\.\d+)?)(%)?$/.exec(value);
 return match&&Number.isFinite(Number(match[1]))?{number:Number(match[1]),suffix:match[2]??'',digits:match[1].split('.')[1]?.length??0}:null;
}
export function AnimatedMetric({value}:{value:string|number}){
 const [shown,setShown]=useState(value);
 const displayed=useRef<string|number>(value),started=useRef(false);
 useEffect(()=>{
  let live=true,stop:(()=>void)|undefined;
  const target=parseMetric(value),current=parseMetric(displayed.current);
  const first=!started.current;
  started.current=true;
  const update=(next:string|number)=>{if(live){displayed.current=next;setShown(next);}};
  if(!target||!motionAllowed()){update(value);return;}
  const from=first?0:current&&current.suffix===target.suffix?current.number:0;
  if(from===target.number){update(value);return;}
  const format=(n:number)=>target.suffix?n.toFixed(target.digits)+target.suffix:Number(n.toFixed(target.digits));
  update(format(from));
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduce=()=>{if(preference.matches){stop?.();update(value);}};
  preference.addEventListener('change',reduce);
  void import('motion').then(({animate})=>{
   if(!live||!motionAllowed()){update(value);return;}
   const a=animate(from,target.number,{duration:first ? .92 : .68,ease:[.16,1,.3,1],onUpdate:n=>update(format(n)),onComplete:()=>update(value)});
   stop=()=>a.stop();
  }).catch(()=>update(value));
  return()=>{live=false;preference.removeEventListener('change',reduce);stop?.();};
 },[value]);
 return <strong className="animated-metric" aria-label={String(value)}><span aria-hidden="true">{shown}</span></strong>;
}
