import {motionAllowed,preloadGSAP} from './ui-motion';
export function toastRemaining(started:number,expires:number,now:number){
 const duration=expires-started;
 const ms=Number.isFinite(duration)&&duration>0?Math.max(0,Math.min(duration,expires-now)):0;
 return {ms,fraction:duration>0&&Number.isFinite(duration)?ms/duration:0};
}
// The existing expiry timer owns lifetime; animation only reflects its absolute deadline.
export function bindToastDuration(el:HTMLElement,started:number,expires:number){
 if(!el.isConnected)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 let live=true,version=0,ctx:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined,animation:Animation|undefined;
 const clear=()=>{ctx?.revert();ctx=undefined;animation?.cancel();animation=undefined;};
 const snapshot=()=>toastRemaining(started,expires,Date.now());
 const setStatic=()=>{el.dataset.m78Engine='static';el.style.transform='scaleX('+snapshot().fraction+')';};
 const css=()=>{const {ms}=snapshot();el.style.animationDelay=-(Math.max(0,expires-started-ms))+'ms';el.style.transform='';el.dataset.m78Engine='css';};
 function sync(){
  const token=++version;clear();if(!live||!el.isConnected)return;setStatic();
  if(media.matches||document.visibilityState==='hidden'||!snapshot().ms)return;
  const usable=()=>live&&token===version&&el.isConnected&&motionAllowed()&&document.visibilityState!=='hidden';
  const fallback=()=>{if(!usable())return;const {ms,fraction}=snapshot();if(!ms){setStatic();return;}if(typeof el.animate!=='function'){css();return;}
   try{el.dataset.m78Engine='native';el.style.transform='scaleX('+fraction+')';animation=el.animate([{transform:'scaleX('+fraction+')'},{transform:'scaleX(0)'}],{duration:ms,easing:'linear',fill:'forwards'});}catch{css();}};
  void preloadGSAP().then(g=>{if(!usable())return;const {ms,fraction}=snapshot();if(!ms){setStatic();return;}if(!g){fallback();return;}
   el.dataset.m78Engine='gsap';ctx=g.context(()=>{g.fromTo(el,{scaleX:fraction},{scaleX:0,duration:ms/1000,ease:'none',overwrite:'auto'});},el);
  }).catch(()=>{if(!usable())return;clear();fallback();});
 }
 media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
 return()=>{live=false;version++;media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);clear();delete el.dataset.m78Engine;el.style.removeProperty('transform');};
}
