import {motionAllowed,preloadGSAP} from './ui-motion';

// The selected state is rendered by React; motion only decorates its indicator.
export function bindPeriodSelection(root:HTMLElement){
 const target=root.querySelector<HTMLElement>('[aria-pressed="true"] [data-m26-indicator]');
 if(!target||!motionAllowed())return;
 let live=true,ctx:{revert:()=>void}|undefined,animation:Animation|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animation?.cancel();delete root.dataset.m26Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 const fallback=()=>{
  if(!live)return;
  if(!motionAllowed()||!root.isConnected||typeof target.animate!=='function'){stop();return;}
  try{root.dataset.m26Motion='native';animation=target.animate([{transform:'scaleX(.15)'},{transform:'scaleX(1)'}],{duration:280,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'});void animation.finished.then(stop,stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{
  if(!live)return;
  if(!motionAllowed()||!root.isConnected){stop();return;}
  if(!g){fallback();return;}
  root.dataset.m26Motion='gsap';
  ctx=g.context(()=>{g.fromTo(target,{scaleX:.15},{scaleX:1,duration:.28,ease:'power3.out',overwrite:'auto',onComplete:stop});},root);
 }).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
