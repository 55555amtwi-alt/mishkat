import {motionAllowed,preloadGSAP} from './ui-motion';

type Position={x:number;y:number;width:number};
const positions=new WeakMap<HTMLElement,Position>();
// One indicator reflects real aria-current; resize and scrolling are geometry updates, not navigation.
export function bindActiveIndicator(nav:HTMLElement,indicator:HTMLElement){
 let live=true,sequence=0,frame=0,stop:(()=>void)|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 function place(p:Position){indicator.style.width=p.width+'px';indicator.style.transform='translate('+p.x+'px,'+p.y+'px)';indicator.style.opacity='1';indicator.dataset.ready='true';}
 function update(animate:boolean){
  const token=++sequence;
  const active=nav.querySelector<HTMLButtonElement>('button[aria-current="page"]');
  // Capture current rendered position before reverting a running tween.
  const before=indicator.getBoundingClientRect(),origin=nav.getBoundingClientRect();
  const from=positions.has(indicator)&&Number(getComputedStyle(indicator).opacity)>0?{x:before.left-origin.left+nav.scrollLeft-nav.clientLeft,y:before.top-origin.top+nav.scrollTop-nav.clientTop,width:before.width}:undefined;
  stop?.();stop=undefined;
  if(!active||!active.offsetWidth){positions.delete(indicator);indicator.style.opacity='0';indicator.dataset.ready='false';return;}
  const width=Math.max(12,Math.min(40,active.offsetWidth*.46));
  const p={x:Math.round(active.offsetLeft+(active.offsetWidth-width)/2),y:Math.round(active.offsetTop+active.offsetHeight-5),width};
  const previous=positions.get(indicator);positions.set(indicator,p);
  place(p);
  if(!animate||!from||!previous||!motionAllowed()||(previous.x===p.x&&previous.y===p.y&&previous.width===p.width))return;
  // CSS already provides a fallback transition. Only take ownership if GSAP resolves for this update.
  void preloadGSAP().then(g=>{
   if(!live||token!==sequence||!g||!motionAllowed()||!indicator.isConnected)return;
   indicator.dataset.m14Motion='gsap';
   const ctx=g.context(()=>{g.fromTo(indicator,{x:from.x,y:from.y,width:from.width},{x:p.x,y:p.y,width:p.width,duration:.48,ease:'power3.out',overwrite:'auto'});},nav);
   const tween=g.getTweensOf(indicator)[0];
   const finish=()=>{ctx.revert();delete indicator.dataset.m14Motion;place(p);};
   stop=finish;
   tween?.eventCallback('onComplete',()=>{if(stop===finish){stop=undefined;finish();}});
  }).catch(()=>{});
 }
 update(true);
 // ResizeObserver's first delivery is not a resize: avoid cancelling a just-started navigation tween.
 let first=true;
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{if(first){first=false;return;}cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>update(false));});
 observer?.observe(nav);nav.querySelectorAll('button').forEach(b=>observer?.observe(b));
 const reduce=()=>update(false);
 const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>update(false));};
 window.addEventListener('resize',resize);media.addEventListener('change',reduce);
 return()=>{live=false;++sequence;cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',resize);media.removeEventListener('change',reduce);stop?.();};
}
