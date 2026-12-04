import {motionAllowed,preloadGSAP} from './ui-motion';

// M19: animate inner card content only; native buttons remain available immediately.
export function animateComplexChoices(grid:HTMLElement){
 if(!grid.isConnected||!motionAllowed())return;
 const bodies=Array.from(grid.querySelectorAll<HTMLElement>('.m19-complex-body')).filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight;}).slice(0,8);
 if(!bodies.length)return;
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const finish=()=>{context?.revert();context=undefined;if(grid.isConnected)grid.dataset.m19Motion='settled';};
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);finish();};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 void preloadGSAP().then(g=>{
  if(!live||!grid.isConnected||!motionAllowed()){stop();return;}
  if(!g){media.removeEventListener('change',reduce);live=false;return;}
  grid.dataset.m19Motion='gsap';
  context=g.context(()=>{
   const tl=g.timeline({defaults:{overwrite:'auto'},onComplete:finish});
   tl.fromTo(bodies,{opacity:.65,x:12},{opacity:1,x:0,duration:.38,ease:'power3.out',stagger:{amount:Math.min(.21,(bodies.length-1)*.035),from:'start'}});
   const marks=bodies.flatMap(b=>Array.from(b.querySelectorAll<HTMLElement>('.m19-complex-mark')));
   if(marks.length)tl.fromTo(marks,{scale:.9},{scale:1,duration:.38,ease:'back.out(1.25)',stagger:{amount:Math.min(.21,(marks.length-1)*.035),from:'start'}},.04);
  },grid);
 }).catch(()=>{media.removeEventListener('change',reduce);live=false;});
 return ()=>{stop();delete grid.dataset.m19Motion;};
}
