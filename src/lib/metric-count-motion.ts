import {motionAllowed,preloadGSAP} from './ui-motion';

// M22: bounded, monotonic interpolation. Formatting remains the caller's responsibility.
export function startMetricCount(from:number,target:number,onFrame:(n:number)=>void,onDone:()=>void){
 let live=true,raf=0,tween:{kill:()=>void}|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const duration=800;
 const cancel=()=>{if(!live)return;live=false;cancelAnimationFrame(raf);tween?.kill();media.removeEventListener('change',reduce);};
 const finish=()=>{if(!live)return;cancel();onFrame(target);onDone();};
 const reduce=()=>{if(media.matches)finish();};
 const frame=(n:number)=>{if(live)onFrame(Math.max(Math.min(from,target),Math.min(Math.max(from,target),n)));};
 if(!motionAllowed()||from===target){finish();return cancel;}
 media.addEventListener('change',reduce);
 const fallback=()=>{
  if(!live)return;
  if(!motionAllowed()){finish();return;}
  const start=performance.now();
  const tick=(now:number)=>{if(!live)return;if(!motionAllowed()){finish();return;}const p=Math.max(0,Math.min(1,(now-start)/duration));if(p===1){finish();return;}frame(from+(target-from)*(1-Math.pow(1-p,3)));raf=requestAnimationFrame(tick);};
  raf=requestAnimationFrame(tick);
 };
 void preloadGSAP().then(g=>{
  if(!live)return;
  if(!motionAllowed()){finish();return;}
  if(!g){fallback();return;}
  const state={n:from};
  tween=g.to(state,{n:target,duration:duration/1000,ease:'power2.out',overwrite:'auto',onUpdate:()=>frame(state.n),onComplete:finish});
 }).catch(fallback);
 return cancel;
}
