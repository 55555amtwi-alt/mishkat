import {motionAllowed,preloadGSAP} from './ui-motion';

// M21: preserve DOM order, data and layout; animate only visible metric articles.
export function animateDashboardCards(grid:HTMLElement){
 if(!grid.isConnected||!motionAllowed()||grid.closest('[hidden]'))return;
 const cards=Array.from(grid.querySelectorAll<HTMLElement>(':scope > article')).filter(el=>{
  const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight;
 }).slice(0,8);
 if(!cards.length)return;
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);context?.revert();animations.forEach(a=>a.cancel());delete grid.dataset.m21Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 const fallback=()=>{
  if(!live||!grid.isConnected||!motionAllowed()){stop();return;}
  if(!cards.every(el=>typeof el.animate==='function')){stop();return;}
  grid.dataset.m21Motion='waapi';
  animations=cards.map((el,i)=>el.animate([{opacity:.76,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:420,delay:i*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));
  void Promise.allSettled(animations.map(a=>a.finished)).then(stop);
 };
 void preloadGSAP().then(g=>{
  if(!live||!grid.isConnected||!motionAllowed()||grid.closest('[hidden]')){stop();return;}
  if(!g){fallback();return;}
  grid.dataset.m21Motion='gsap';
  context=g.context(()=>{
   const tl=g.timeline({defaults:{overwrite:'auto'},onComplete:stop});
   tl.fromTo(cards,{y:12,opacity:.76},{y:0,opacity:1,duration:.42,ease:'power3.out',stagger:{amount:Math.min(.315,(cards.length-1)*.045),from:'start'}});
  },grid);
 }).catch(fallback);
 return stop;
}
