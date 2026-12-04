import {motionAllowed,preloadGSAP} from './ui-motion';

// A single entrance owns panel expansion and its initial visible controls.
export function animateAccountMenu(panel:HTMLElement){
 if(!panel.isConnected)return;
 // Clamp horizontal placement against the viewport while retaining the trigger-relative top.
 const fit=()=>{panel.style.left='0px';panel.style.right='auto';const r=panel.getBoundingClientRect();const x=Math.max(8,Math.min(r.left,window.innerWidth-8-r.width));panel.style.left=(x-r.left)+'px';};
 fit();window.addEventListener('resize',fit);
 const releaseFit=()=>window.removeEventListener('resize',fit);
 if(!motionAllowed())return releaseFit;
 const rows=Array.from(panel.querySelectorAll<HTMLElement>(':scope > button,:scope > a')).filter(e=>e.getClientRects().length).slice(0,6);
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const finish=()=>{context?.revert();context=undefined;if(panel.isConnected)panel.dataset.m16Motion='settled';};
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);finish();delete panel.dataset.m16Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 void preloadGSAP().then(g=>{
  if(!live||!g||!panel.isConnected||!motionAllowed()){stop();return;}
  panel.dataset.m16Motion='gsap';
  context=g.context(()=>{
   const tl=g.timeline({defaults:{ease:'power3.out',overwrite:'auto'},onComplete:finish});
   // M17: one bounded spring on the existing panel, not a second competing tween.
   tl.fromTo(panel,{scaleY:.88,y:-5,opacity:.8},{scaleY:1,y:0,opacity:1,duration:.42,ease:'back.out(1.15)'},0);
   if(rows.length)tl.fromTo(rows,{y:-4,opacity:.75},{y:0,opacity:1,duration:.28,stagger:{amount:Math.min(.14,(rows.length-1)*.035),from:'start'}},.05);
  },panel);
 }).catch(stop);
 return ()=>{stop();releaseFit();};
}
