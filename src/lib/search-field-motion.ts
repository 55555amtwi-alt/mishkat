import {motionAllowed,preloadGSAP} from './ui-motion';

// Motion decorates focus and the clear affordance, never the query or results.
export function bindSearchFieldMotion(root:HTMLElement,kind:'focus'|'clear'){
 const target=root.querySelector<SVGElement|HTMLElement>(kind==='focus'?'[data-m32-search-icon] .ui-icon':'[data-m32-clear]');
 if(!target||!root.isConnected||root.closest('[hidden]')||!motionAllowed())return;
 let live=true,ctx:{revert:()=>void}|undefined,animation:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animation?.cancel();delete target.dataset.m32Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&target.isConnected&&!root.closest('[hidden]')&&motionAllowed();
 const fallback=()=>{
  if(!live)return;if(!usable()||typeof target.animate!=='function'){stop();return;}
  try{target.dataset.m32Motion='native';animation=target.animate(kind==='focus'?[{transform:'scale(.88)'},{transform:'scale(1)'}]:[{transform:'scale(.72)',opacity:.75},{transform:'scale(1)',opacity:1}],{duration:kind==='focus'?260:300,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'});void animation.finished.then(stop,stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{
  if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}
  target.dataset.m32Motion='gsap';
  ctx=g.context(()=>{g.fromTo(target,kind==='focus'?{scale:.88}:{scale:.72,opacity:.75},kind==='focus'?{scale:1,duration:.26,ease:'power3.out',onComplete:stop}:{scale:1,opacity:1,duration:.3,ease:'power3.out',onComplete:stop});},root);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
