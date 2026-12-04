import {useEffect,useRef,useState} from 'react';
import {motionAllowed} from '../lib/ui-motion';
import {metricFormat} from '../lib/metric-format';
import {startMetricCount} from '../lib/metric-count-motion';
import '../m22-metric-count.css';

export function AnimatedMetric({value,inline=false}:{value:string|number;inline?:boolean}){
 const [shown,setShown]=useState(String(value)),node=useRef<HTMLElement|null>(null),current=useRef<number|null>(null);
 useEffect(()=>{
  let live=true,started=false,stop:(()=>void)|undefined,observer:IntersectionObserver|undefined;
  const f=metricFormat(value),raw=String(value);
  const finish=()=>{if(live){current.current=f?.target??null;setShown(raw);}};
  if(!f||!motionAllowed()){finish();return;}
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const start=()=>{
   if(!live||started)return;started=true;observer?.disconnect();
   if(!motionAllowed()){finish();return;}
   const from=current.current??0;
   if(from===f.target){finish();return;}
   setShown(f.frame(from));
   stop=startMetricCount(from,f.target,n=>{if(live){current.current=n;setShown(old=>{const next=f.frame(n);return old===next?old:next;});}},finish);
  };
  // Keep the actual value readable while offscreen; animate once upon entry.
  setShown(raw);
  if(node.current&&'IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{threshold:0});observer.observe(node.current);}else start();
  const reduce=()=>{if(media.matches){started=true;observer?.disconnect();stop?.();finish();}};
  media.addEventListener('change',reduce);
  return()=>{live=false;observer?.disconnect();stop?.();media.removeEventListener('change',reduce);};
 },[value]);
 const Tag=inline?'span':'strong';return <Tag ref={el=>{node.current=el;}} className="animated-metric" aria-label={String(value)}><span aria-hidden="true">{shown}</span></Tag>;
}
