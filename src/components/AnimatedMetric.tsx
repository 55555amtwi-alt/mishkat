import {useEffect,useRef,useState} from 'react';
import {motionAllowed} from '../lib/ui-motion';
function numeric(value:string|number){if(typeof value==='number')return Number.isFinite(value)?{n:value,suffix:'',digits:Number.isInteger(value)?0:2}:null;const m=value.match(/^(-?\d+(?:\.\d+)?)([%٪]?)$/);return m?{n:Number(m[1]),suffix:m[2],digits:m[1].split('.')[1]?.length??0}:null;}
export function AnimatedMetric({value}:{value:string|number}){
 const target=numeric(value);
 const [shown,setShown]=useState<string|number>(()=>target&&motionAllowed()?0+target.suffix:value);
 const current=useRef(0),started=useRef(false);
 useEffect(()=>{let live=true,stop:(()=>void)|undefined;const t=numeric(value);
 if(!t||!motionAllowed()){setShown(value);current.current=t?.n??0;started.current=!!t;return;}
 const from=started.current?current.current:0;started.current=true;
 if(from===t.n){setShown(value);return;}
 void import('motion').then(({animate})=>{if(!live)return;if(!motionAllowed()){current.current=t.n;setShown(value);return;}const a=animate(from,t.n,{duration:1.15,ease:[.16,1,.3,1],onUpdate:n=>{if(live){current.current=n;setShown(n.toFixed(t.digits)+t.suffix);}},onComplete:()=>{if(live){current.current=t.n;setShown(value);}}});stop=()=>a.stop();}).catch(()=>{if(live){current.current=t.n;setShown(value);}});
 return()=>{live=false;stop?.();};},[value]);
 return <strong className="animated-metric" aria-label={String(value)}><span aria-hidden="true">{shown}</span></strong>;
}
