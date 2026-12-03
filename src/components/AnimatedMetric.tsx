import {useEffect,useRef,useState} from 'react';
import {motionAllowed,preloadGSAP} from '../lib/ui-motion';
import {metricFormat} from '../lib/metric-format';
export function AnimatedMetric({value,inline=false}:{value:string|number;inline?:boolean}){
 const [shown,setShown]=useState(String(value)),node=useRef<HTMLElement|null>(null),current=useRef<number|null>(null);
 useEffect(()=>{let live=true,stop:(()=>void)|undefined,observer:IntersectionObserver|undefined;
 const f=metricFormat(value),finish=()=>{if(live){setShown(String(value));current.current=f?.target??null;}};
 if(!f||!motionAllowed()){finish();return;}
 setShown(f.frame(current.current??0));
 const start=()=>{if(!live)return;observer?.disconnect();if(!motionAllowed()){finish();return;}const from=current.current??0;if(from===f.target){finish();return;}
 setShown(f.frame(from));void preloadGSAP().then(async g=>{if(!live)return;if(!motionAllowed()){finish();return;}if(g){const n={value:from};const ctx=g.context(()=>{g.to(n,{value:f.target,duration:1.15,ease:'power3.out',onUpdate:()=>{if(live){current.current=n.value;setShown(f.frame(n.value));}},onComplete:finish});},node.current??undefined);stop=()=>ctx.revert();return;}const {animate}=await import('motion');if(!live||!motionAllowed()){finish();return;}const a=animate(from,f.target,{duration:1.15,ease:[.16,1,.3,1],onUpdate:n=>{if(live){current.current=n;setShown(f.frame(n));}},onComplete:finish});stop=()=>a.stop();}).catch(finish);};
 if(node.current&&'IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{threshold:0});observer.observe(node.current);}else start();
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');const reduce=()=>{if(media.matches){observer?.disconnect();stop?.();finish();}};media.addEventListener('change',reduce);
 return()=>{live=false;observer?.disconnect();stop?.();media.removeEventListener('change',reduce);};
 },[value]);
 const Tag=inline?'span':'strong';return <Tag ref={el=>{node.current=el;}} className="animated-metric" aria-label={String(value)}><span aria-hidden="true">{shown}</span></Tag>;
}
