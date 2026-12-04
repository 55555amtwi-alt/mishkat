import {motionAllowed,preloadGSAP} from './ui-motion';

// Only decorate the newly selected category and visible result rows.
export function bindAccountTabMotion(root:HTMLElement,kind:'tab'|'results'){
 if(!root.isConnected||root.closest('[hidden]')||!motionAllowed())return;
 const targets=kind==='tab'?Array.from(root.querySelectorAll<HTMLElement>('[aria-pressed="true"] [data-m31-indicator]')):Array.from(root.querySelectorAll<HTMLElement>('.staff-person,.empty')).filter(el=>{
  if(el.parentElement?.closest('.staff-person'))return false;
  const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;
 }).slice(0,6);
 if(!targets.length)return;
 let live=true,ctx:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);ctx?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m31Motion;};
 const reduce=()=>{if(media.matches)stop();};media.addEventListener('change',reduce);
 const usable=()=>live&&root.isConnected&&!root.closest('[hidden]')&&motionAllowed();
 const fallback=()=>{if(!live)return;if(!usable()||!targets.every(el=>typeof el.animate==='function')){stop();return;}
  root.dataset.m31Motion='native';
  try{for(const [i,el] of targets.entries())animations.push(el.animate(kind==='tab'?[{transform:'scaleX(.22)'},{transform:'scaleX(1)'}]:[{transform:'translateY(6px)',opacity:.85},{transform:'translateY(0)',opacity:1}],{duration:kind==='tab'?280:330,delay:kind==='results'?i*35:0,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));void Promise.allSettled(animations.map(a=>a.finished)).then(stop);}catch{stop();}
 };
 void preloadGSAP().then(g=>{if(!live)return;if(!usable()){stop();return;}if(!g){fallback();return;}root.dataset.m31Motion='gsap';ctx=g.context(()=>{
  const tl=g.timeline({onComplete:stop});
  if(kind==='tab')tl.fromTo(targets,{scaleX:.22},{scaleX:1,duration:.28,ease:'power3.out',overwrite:'auto'});
  else tl.fromTo(targets,{y:6,opacity:.85},{y:0,opacity:1,duration:.33,stagger:.035,ease:'power3.out',overwrite:'auto'});
 },root);}).catch(()=>{if(ctx)stop();else fallback();});
 return stop;
}
