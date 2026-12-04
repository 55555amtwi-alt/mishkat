import {motionAllowed,preloadGSAP} from './ui-motion';
// Decorate only committed selection state. No changes to checkbox values or actions.
export function bindSelectionMotion(target:HTMLElement,kind:'check'|'count'){
 if(!target.isConnected||target.closest('[hidden]')||!motionAllowed())return;
 const r=target.getBoundingClientRect();if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
 let live=true,ctx:{revert:()=>void}|undefined,animation:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animation?.cancel();delete target.dataset.m40Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&target.isConnected&&!target.closest('[hidden]')&&motionAllowed();
 const scale=kind==='check'?1.12:1.08;
 const fallback=()=>{if(!live)return;if(!usable()||typeof target.animate!=='function'){stop();return;}
  try{target.dataset.m40Motion='native';animation=target.animate([{transform:'scale(1)'},{transform:'scale('+scale+')'},{transform:'scale(1)'}],{duration:240,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'});void animation.finished.then(stop,stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}
  target.dataset.m40Motion='gsap';ctx=g.context(()=>{g.timeline({onComplete:stop}).to(target,{scale,duration:.09,ease:'power2.out'}).to(target,{scale:1,duration:.15,ease:'power3.out'});},target);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
