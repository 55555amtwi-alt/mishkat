import {motionAllowed,preloadGSAP} from './ui-motion';

// M20: animate the public confirmation only, after the session has ended.
export function animateLogoutTransition(root:HTMLElement){
 if(!root.isConnected||!motionAllowed())return;
 const symbol=root.querySelector<HTMLElement>('.m20-logout-symbol'),path=root.querySelector<SVGPathElement>('path'),copy=root.querySelector<HTMLElement>('.m20-logout-copy');
 if(!symbol||!path||!copy)return;
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);context?.revert();context=undefined;root.dataset.m20Motion='settled';};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 void preloadGSAP().then(g=>{
  if(!live||!root.isConnected||!motionAllowed()){stop();return;}
  if(!g){live=false;media.removeEventListener('change',reduce);return;}
  root.dataset.m20Motion='gsap';
  context=g.context(()=>{
   const tl=g.timeline({defaults:{overwrite:'auto'},onComplete:stop});
   tl.fromTo(symbol,{scale:.82,opacity:.7},{scale:1,opacity:1,duration:.4,ease:'back.out(1.3)'},0)
     .fromTo(path,{strokeDashoffset:1},{strokeDashoffset:0,duration:.32,ease:'power2.out'},.07)
     .fromTo(copy,{y:6,opacity:.72},{y:0,opacity:1,duration:.32,ease:'power3.out'},.08);
  },root);
 }).catch(()=>{live=false;media.removeEventListener('change',reduce);});
 return ()=>{stop();delete root.dataset.m20Motion;};
}
