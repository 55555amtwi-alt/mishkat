import {motionAllowed,preloadGSAP} from './ui-motion';

// Return true for section buttons so generic whole-button scale is never applied.
const active=new WeakMap<SVGElement,()=>void>();
export function animateSectionIcon(control:HTMLElement):boolean{
 if(!control.matches('.mishkat-main-nav button,.staff-section-drawer button.staff-tab'))return false;
 const icon=control.querySelector<SVGElement>('svg.ui-icon');
 if(!icon||control.matches(':disabled')||!motionAllowed())return true;
 active.get(icon)?.();
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);context?.revert();delete icon.dataset.m13Motion;if(active.get(icon)===stop)active.delete(icon);};
 const reduce=()=>{if(media.matches)stop();};
 active.set(icon,stop);media.addEventListener('change',reduce);
 void preloadGSAP().then(g=>{
  if(!live||!g||!icon.isConnected||!motionAllowed()||!icon.getClientRects().length){stop();return;}
  icon.dataset.m13Motion='gsap';
  context=g.context(()=>{
   const timeline=g.timeline({defaults:{overwrite:'auto'},onComplete:stop});
   timeline.fromTo(icon,{scale:.88,rotation:-7,transformOrigin:'50% 50%'},{scale:1.13,rotation:5,duration:.20,ease:'power2.out'})
    .to(icon,{scale:1,rotation:0,duration:.26,ease:'back.out(1.4)'});
  },icon.parentElement||control);
 }).catch(stop);
 return true;
}
