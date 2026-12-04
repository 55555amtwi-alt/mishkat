import {motionAllowed,preloadGSAP} from './ui-motion';

// M27: animate presentation only; never delay checkbox, order or save state.
export function bindCustomizationMotion(root:HTMLElement,mode:'panel'|'selection'){
 if(!root.isConnected||root.closest('[hidden]')||!motionAllowed())return;
 const targets=mode==='panel'
  ?Array.from(root.querySelectorAll<HTMLElement>('[data-m27-row]')).filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;}).slice(0,8)
  :Array.from(root.querySelectorAll<HTMLElement>('[data-m27-marker]'));
 if(!targets.length)return;
 let live=true,context:{revert:()=>void}|undefined,animations:Animation[]=[];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const stop=()=>{if(!live)return;live=false;media.removeEventListener('change',reduce);context?.revert();animations.forEach(a=>a.cancel());delete root.dataset.m27Motion;};
 const reduce=()=>{if(media.matches)stop();};
 media.addEventListener('change',reduce);
 const duration=mode==='panel'?360:260,stagger=mode==='panel'?35:0;
 const fallback=()=>{
  if(!live)return;
  if(!motionAllowed()||!root.isConnected||root.closest('[hidden]')||!targets.every(el=>typeof el.animate==='function')){stop();return;}
  root.dataset.m27Motion='native';
  try{
   for(const [i,el] of targets.entries())animations.push(el.animate(mode==='panel'?[{transform:'translateY(7px)',opacity:.78},{transform:'translateY(0)',opacity:1}]:[{transform:'scale(.65)'},{transform:'scale(1)'}],{duration,delay:i*stagger,easing:'cubic-bezier(.2,.9,.34,1)',fill:'both'}));
   void Promise.allSettled(animations.map(a=>a.finished)).then(stop);
  }catch{stop();}
 };
 void preloadGSAP().then(g=>{
  if(!live)return;
  if(!motionAllowed()||!root.isConnected||root.closest('[hidden]')){stop();return;}
  if(!g){fallback();return;}
  root.dataset.m27Motion='gsap';
  context=g.context(()=>{
   const tl=g.timeline({onComplete:stop});
   if(mode==='panel')tl.fromTo(targets,{y:7,opacity:.78},{y:0,opacity:1,duration:duration/1000,stagger:stagger/1000,ease:'power3.out',overwrite:'auto'});
   else tl.fromTo(targets,{scale:.65},{scale:1,duration:duration/1000,ease:'power3.out',overwrite:'auto'});
  },root);
 }).catch(()=>{if(context)stop();else fallback();});
 return stop;
}
