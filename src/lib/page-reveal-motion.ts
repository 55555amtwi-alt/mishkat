import {motionAllowed,preloadGSAP} from './ui-motion';

// M15: animate only initial visible UI blocks, never Quran/reader content or live form changes.
const allowed=new Set(['home','dashboard','progress','settings','security','recovery','family','notices']);
const selector=':scope > .welcome,:scope > .stats,:scope > h1,:scope > h2,:scope > .staff-form,:scope > .dashboard-view-slot .dashboard-heading,:scope > .dashboard-view-slot .dashboard-metrics,:scope > .dashboard-view-slot .dashboard-group,:scope > .family-dashboard > .dashboard-heading,:scope > .family-dashboard > .dashboard-group';
export function revealPageSections(root:HTMLElement,view:string){
 if(!allowed.has(view)||!motionAllowed()||!root.isConnected)return;
 const candidates=Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(el=>{
  if(el.matches('[data-m21-grid]')||el.querySelector('[data-m21-grid]'))return false;
  if(el.closest('[hidden],.hifz-study,.hifz-reader,.surah-list,[role="alert"],[aria-live]')||el.querySelector('.hifz-study,.hifz-reader,dialog[open]'))return false;
  const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;
 });
 const blocks=candidates.filter(el=>!candidates.some(other=>other!==el&&other.contains(el))).slice(0,6);
 if(!blocks.length)return;
 let live=true,context:ReturnType<NonNullable<Awaited<ReturnType<typeof preloadGSAP>>>['context']>|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);context?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m15Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 const fallback=()=>{
  if(!live||!motionAllowed()||!root.isConnected){stop();return;}
  if(!blocks.every(b=>typeof b.animate==='function')){stop();return;}
  root.dataset.m15Motion='waapi';
  animations=blocks.map((b,i)=>b.animate([{opacity:.72,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:380,delay:i*40,easing:'cubic-bezier(.2,.9,.34,1)',fill:'backwards'}));
  void Promise.allSettled(animations.map(a=>a.finished)).then(stop);
 };
 void preloadGSAP().then(g=>{
  if(!live||!motionAllowed()||!root.isConnected){stop();return;}
  if(!g){fallback();return;}
  root.dataset.m15Motion='gsap';
  context=g.context(()=>{
   const tl=g.timeline({defaults:{ease:'power3.out',overwrite:'auto'},onComplete:stop});
   tl.fromTo(blocks,{y:12,opacity:.72},{y:0,opacity:1,duration:.42,stagger:{amount:Math.min(.20,(blocks.length-1)*.04),from:'start'}});
  },root);
 }).catch(fallback);
 return stop;
}
