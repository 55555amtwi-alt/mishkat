import {motionAllowed} from './ui-motion';
import {startMetricCount} from './metric-count-motion';

export function normalizeProgress(value:number,max:number){
 if(!Number.isFinite(value)||!Number.isFinite(max)||max<=0)return null;
 return Math.max(0,Math.min(100,value/max*100));
}
const previous=new WeakMap<SVGCircleElement,number>();
// M23 reuses M22's bounded GSAP interpolation and its native fallback.
export function bindProgressRing(root:HTMLElement,arc:SVGCircleElement,target:number){
 const exact=Math.max(0,Math.min(100,target));
 let live=true,started=false,stop:(()=>void)|undefined,observer:IntersectionObserver|undefined;
 const paint=(n:number)=>{
  const v=Math.max(0,Math.min(100,n));
  arc.setAttribute('stroke-dashoffset',String(100-v));
  arc.setAttribute('stroke-opacity',v===0?'0':'1');
  previous.set(arc,v);
 };
 const finish=()=>{if(live){paint(exact);delete root.dataset.m23Motion;}};
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(!motionAllowed()){finish();return;}
 const start=()=>{
  if(!live||started||!root.isConnected)return;
  started=true;observer?.disconnect();
  if(!motionAllowed()){finish();return;}
  const from=previous.get(arc)??0;
  if(from===exact){finish();return;}
  paint(from);root.dataset.m23Motion='running';
  stop=startMetricCount(from,exact,n=>{if(live)paint(n);},finish);
 };
 // The server-rendered arc already shows the real ratio until it becomes visible.
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{threshold:0});observer.observe(root);}else start();
 const reduce=()=>{if(media.matches){started=true;observer?.disconnect();stop?.();finish();}};
 media.addEventListener('change',reduce);
 return()=>{live=false;observer?.disconnect();stop?.();media.removeEventListener('change',reduce);delete root.dataset.m23Motion;};
}
