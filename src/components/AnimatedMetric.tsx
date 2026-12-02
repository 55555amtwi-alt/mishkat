import {useEffect,useRef,useState} from 'react';
import {motionAllowed} from '../lib/ui-motion';
import {metricFormat} from '../lib/metric-format';
export function AnimatedMetric({value,inline=false}:{value:string|number;inline?:boolean}){
 const [shown,setShown]=useState(String(value)),node=useRef<HTMLElement|null>(null),current=useRef<number|null>(null);
 useEffect(()=>{let live=true,stop:(()=>void)|undefined,observer:IntersectionObserver|undefined;
 const f=metricFormat(value),finish=()=>{if(live){setShown(String(value));current.current=f?.target??null;}};
 if(!f||!motionAllowed()){finish();return;}
 setShown(f.frame(current.current??0));
 const start=()=>{if(!live)return;observer?.disconnect();if(!motionAllowed()){finish();return;}const from=current.current??0;if(from===f.target){finish();return;}
 setShown(f.frame(from));void import('motion').then(({animate})=>{if(!live)return;if(!motionAllowed()){finish();return;}const a=animate(from,f.target,{duration:1.15,ease:[.16,1,.3,1],onUpdate:n=>{if(live){current.current=n;setShown(f.frame(n));}},onComplete:finish});stop=()=>a.stop();}).catch(finish);};
 if(node.current&&'IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{threshold:0});observer.observe(node.current);}else start();
 return()=>{live=false;observer?.disconnect();stop?.();};
 },[value]);
 const Tag=inline?'span':'strong';return <Tag ref={el=>{node.current=el;}} className="animated-metric" aria-label={String(value)}><span aria-hidden="true">{shown}</span></Tag>;
}
