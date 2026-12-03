import {useEffect,type RefObject} from 'react';
import {motionAllowed,preloadGSAP} from '../lib/ui-motion';
// Animate presentation only, never Quran text, audio state, or save success.
export function useHifzMotion(root:RefObject<HTMLElement|null>,started:boolean,mode:string,repeat:number,reciter:string){
 useEffect(()=>{
  const el=root.current;if(!el||!motionAllowed())return;
  let cancelled=false,stop:(()=>void)|undefined;const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanup=()=>{cancelled=true;stop?.();delete el.dataset.hifzMotion;};
  const reduce=()=>{if(media.matches)cleanup();};
  media.addEventListener('change',reduce);
  void preloadGSAP().then(g=>{
   if(cancelled||!el.isConnected||!motionAllowed())return;
   const targets=Array.from(el.querySelectorAll<HTMLElement>(started?'.stats>article,.hifz-repeat-progress':'.hifz-range-card,.hifz-listening-mode,.hifz-reciter-card,.hifz-repeat-card')).filter(n=>n.getBoundingClientRect().height>0).slice(0,4);
   if(!targets.length)return;
   if(g){el.dataset.hifzMotion='gsap';const ctx=g.context(()=>{g.fromTo(targets,{y:8,opacity:.72},{y:0,opacity:1,duration:.45,stagger:.055,ease:'power3.out',overwrite:'auto'});},el);stop=()=>ctx.revert();}
   else if(typeof el.animate==='function'){el.dataset.hifzMotion='native';const animations=targets.map(n=>n.animate([{transform:'translateY(8px)',opacity:.72},{transform:'translateY(0)',opacity:1}],{duration:320,easing:'ease-out'}));stop=()=>animations.forEach(a=>a.cancel());}
  });
  return()=>{media.removeEventListener('change',reduce);cleanup();};
 },[root,started]);
 useEffect(()=>{
  const el=root.current;if(!el||started||!motionAllowed())return;
  let cancelled=false,stop:(()=>void)|undefined;const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanup=()=>{cancelled=true;stop?.();};
  const reduce=()=>{if(media.matches)cleanup();};media.addEventListener('change',reduce);
  void preloadGSAP().then(g=>{if(!g||cancelled||!el.isConnected||!motionAllowed())return;
   const target=el.querySelector<HTMLElement>('.hifz-listening-option.selected>.ui-icon');const count=el.querySelector<HTMLElement>('.hifz-repeat-value strong');
   const selectedReciter=el.querySelector<HTMLElement>('.hifz-reciter-option.selected .hifz-reciter-icon');
   const nodes=[target,count,selectedReciter].filter((n):n is HTMLElement=>!!n);if(!nodes.length)return;
   const ctx=g.context(()=>{g.fromTo(nodes,{scale:.92},{scale:1,duration:.28,ease:'power2.out',overwrite:'auto'});},el);stop=()=>ctx.revert();
  });
  return()=>{media.removeEventListener('change',reduce);cleanup();};
 },[root,started,mode,repeat,reciter]);
}
